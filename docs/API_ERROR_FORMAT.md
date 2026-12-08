# Railway Express — API Error Format

| Field | Value |
|---|---|
| Version | 0.1 (Proposed) |
| Status | For approval |
| Applies to | Every `/api/v1` response that is not 2xx |
| Media type | `application/problem+json` |
| Basis | RFC 9457 (Problem Details for HTTP APIs) |
| Companion | API_SPECIFICATION.md, API_AUTHORIZATION.md, OPENAPI_GENERATION.md |

> **Rule.** There is exactly one error shape in this API. A 400 from the router, a
> 409 from the seat allocator, a 429 from the rate limiter and a 503 from the
> database all serialize to the same envelope. A client parses one thing.

---

## 1. Principles

| # | Principle | Consequence |
|---|---|---|
| E1 | **One envelope** | No `{ error: "..." }`, no bare string, no HTML error page |
| E2 | **Machine first, human second** | `code` is stable; `detail` may change |
| E3 | **Stable codes** | A code is never reused for a different meaning |
| E4 | **No internal leakage** | No stack traces, driver messages, hostnames, SQL/BSON, secrets |
| E5 | **Actionable** | The client can tell "fix input" from "retry" from "re-authenticate" |
| E6 | **Correlated** | Every error carries a `correlationId` that appears in logs |
| E7 | **Complete validation** | Return all field errors, not the first |
| E8 | **Idempotent replay** | A stored failure replays identically |
| E9 | **No enumeration** | 404 for "unknown" and "not yours" where existence is sensitive |
| E10 | **No PII in errors** | Never echo a full card number, ID number, email or phone |

---

## 2. Media type and envelope

### 2.1 Content type

| Case | `Content-Type` |
|---|---|
| Every error | `application/problem+json; charset=utf-8` |
| A client that sent `Accept: application/json` | Still `application/problem+json` |
| A HEAD request | Same headers, empty body |
| A 204 | No body, no content type |

`application/problem+json` is not negotiable. A client that cannot parse it is
not a supported client.

### 2.2 Envelope

```json
{
  "type": "urn:railway:error:seat-unavailable",
  "title": "Seat unavailable",
  "status": 409,
  "detail": "Seat C1/2A is no longer available for the requested segment.",
  "instance": "/api/v1/holds",
  "code": "SEAT_UNAVAILABLE",
  "correlationId": "req_01JB7Z3K9QW4M2T8",
  "retryable": false,
  "errors": [
    {
      "pointer": "/passengers/0/seatKey",
      "code": "SEAT_TAKEN",
      "message": "Seat is held by another passenger.",
      "meta": { "seatKey": "C1/2A", "blockingUntil": "2026-03-01T09:52:20Z" }
    }
  ],
  "meta": {
    "unavailable": [
      { "seatKey": "C1/2A", "reason": "held" },
      { "seatKey": "C1/2B", "reason": "sold" }
    ]
  }
}
```

### 2.3 Member reference

| Member | Type | Required | Purpose |
|---|---|---|---|
| `type` | string (URI) | Yes | Stable identifier of the error **class** |
| `title` | string | Yes | Short, human-readable summary; constant per `code` |
| `status` | integer | Yes | Duplicates the HTTP status; guards against proxies |
| `detail` | string | Yes | Human-readable, request-specific explanation |
| `instance` | string | Yes | Request path, no query string (may contain PII) |
| `code` | string | Yes | **Machine-readable** error code (`SCREAMING_SNAKE_CASE`) |
| `correlationId` | string | Yes | Trace id, also in `X-Correlation-Id` |
| `retryable` | boolean | Yes | Whether the same request may succeed on retry |
| `errors` | array | No | Field-level violations |
| `meta` | object | No | Structured, error-specific data |

`type` is derived deterministically:

```
urn:railway:error:<code with underscores replaced by hyphens, lowercased>
```

Example: `SEAT_UNAVAILABLE` → `urn:railway:error:seat-unavailable`. Clients
should branch on `code`; `type` exists for RFC 9457 compliance and for generic
problem-details tooling.

### 2.4 What is deliberately absent

| Field | Why absent |
|---|---|
| `stack` | Leaks internals |
| `exception` | Leaks internals |
| `query` / `bson` | Leaks schema and data |
| `timestamp` | Use `Date` header; one clock source |
| `path` with query string | Query may contain PNR or email |
| `requestBody` | May contain PII |
| `documentationUrl` | Stable `type` URI is the documentation key |

---

## 3. Field-level errors

`errors[]` is present when the failure is attributable to specific request
fields. It is absent for state conflicts that are not field-specific.

| Member | Type | Required | Meaning |
|---|---|---|---|
| `pointer` | string | Yes | RFC 6901 JSON Pointer into the request |
| `code` | string | Yes | Field violation code (closed set, §3.2) |
| `message` | string | Yes | Human-readable, safe to display |
| `meta` | object | No | Bounds, allowed values, conflicting value |

### 3.1 Pointer rules

| Location | Pointer form | Example |
|---|---|---|
| Body field | `/<field>` | `/contact/email` |
| Array element | `/<array>/<index>/<field>` | `/passengers/0/dateOfBirth` |
| Whole body | `""` (empty string) | Body is not an object |
| Query parameter | `#/query/<name>` | `#/query/limit` |
| Header | `#/header/<Name>` | `#/header/Idempotency-Key` |
| Path parameter | `#/path/<name>` | `#/path/bookingId` |

A pointer that does not resolve is a server bug; tests assert every emitted
pointer resolves against the rejected payload.

### 3.2 Field violation codes

| Code | Meaning | Example |
|---|---|---|
| `REQUIRED` | Missing or `null` where required | `email` absent |
| `INVALID_TYPE` | Wrong JSON type | number where string expected |
| `INVALID_FORMAT` | Right type, wrong shape | bad date, bad UUID |
| `INVALID_ENUM` | Value outside the allowed set | `classCode: "XYZ"` |
| `TOO_SHORT` | Below minimum length | PNR of 5 chars |
| `TOO_LONG` | Above maximum length | reason > 1,000 chars |
| `OUT_OF_RANGE` | Numeric bound violated | `limit: 500` |
| `NOT_UNIQUE` | Duplicate within the request | two passengers with index 1 |
| `UNKNOWN_FIELD` | Field not permitted by the strict schema | `total` supplied by client |
| `CONFLICT` | Valid alone, conflicts with another field | `seatKey` with `auto` |
| `SEAT_TAKEN` | Seat claimed by another active allocation | hold failure |
| `SEAT_BLOCKED` | Seat blocked operationally | maintenance block |
| `SEAT_NOT_FOUND` | Seat key not on this trip | typo |
| `SEAT_CLASS_MISMATCH` | Seat is not in the requested class | C1/2A is `1AC`, asked `STD` |
| `UNSUPPORTED_VALUE` | Recognised but not supported here | payment method not enabled |

`errors[].code` is **not** the same namespace as the top-level `code`. The
top-level code says what kind of failure occurred; the field code says what is
wrong with the value. A response may have `VALIDATION_FAILED` at the top and
`INVALID_FORMAT` on a field.

---

## 4. Error code catalogue

Codes are grouped by domain. `HTTP` is the status the code always carries.
`Retry` is the value of `retryable`.

### 4.1 Transport and request shape

| Code | HTTP | Retry | Meaning | Client action |
|---|---|---|---|---|
| `MALFORMED_JSON` | 400 | No | Body is not valid JSON | Fix the body |
| `UNSUPPORTED_MEDIA_TYPE` | 415 | No | Not `application/json` | Set the header |
| `PAYLOAD_TOO_LARGE` | 413 | No | Body over the limit | Reduce or use an import |
| `VALIDATION_FAILED` | 400 | No | One or more fields invalid | Read `errors[]` |
| `UNKNOWN_FIELD` | 400 | No | Strict schema rejected a field | Remove it |
| `UNKNOWN_QUERY_PARAMETER` | 400 | No | Parameter not allow-listed | Remove it |
| `DUPLICATE_PARAMETER` | 400 | No | Scalar repeated in query | Send once, or comma-separate |
| `INVALID_CURSOR` | 400 | No | Cursor malformed or bound to other filters | Restart the list |
| `INVALID_SORT` | 400 | No | Sort field not allow-listed | Use a documented sort |
| `NOT_ACCEPTABLE` | 406 | No | `Accept` cannot be satisfied | Request JSON |
| `METHOD_NOT_ALLOWED` | 405 | No | Wrong method for the path | Fix the method |
| `NOT_FOUND` | 404 | No | No route matches the path | Fix the path |
| `REQUEST_TIMEOUT` | 408 | Yes | Client took too long to send | Retry |

### 4.2 Authentication and session

| Code | HTTP | Retry | Meaning | Client action |
|---|---|---|---|---|
| `UNAUTHENTICATED` | 401 | No | No session | Sign in |
| `SESSION_EXPIRED` | 401 | No | Session no longer valid | Sign in, return to page |
| `INVALID_CREDENTIALS` | 401 | No | Wrong email/password | Correct input |
| `EMAIL_NOT_VERIFIED` | 403 | No | Account exists, email unverified | Resend verification |
| `MFA_REQUIRED` | 403 | No | TOTP required to continue | Complete MFA |
| `STEP_UP_REQUIRED` | 403 | No | Recent MFA required for this action | Re-authenticate, retry once |
| `CSRF_FAILED` | 403 | No | Missing or wrong CSRF token | Refresh token, retry |
| `ACCOUNT_LOCKED` | 403 | No | Locked after failed attempts | Wait or contact support |
| `ACCOUNT_SUSPENDED` | 403 | No | Administratively suspended | Contact support |
| `FORBIDDEN` | 403 | No | Authenticated, not permitted | Do not retry |
| `NOT_RESOURCE_OWNER` | 403 | No | Resource belongs to another principal | Do not retry |
| `INSUFFICIENT_ROLE` | 403 | No | Role lacks the capability | Do not retry |

`UNAUTHENTICATED` and `SESSION_EXPIRED` both carry
`WWW-Authenticate: Session realm="api"`. `STEP_UP_REQUIRED` carries
`WWW-Authenticate: StepUp realm="api", max_age=300`.

### 4.3 Preconditions and idempotency

| Code | HTTP | Retry | Meaning | Client action |
|---|---|---|---|---|
| `PRECONDITION_REQUIRED` | 428 | No | `If-Match` missing on a versioned write | Fetch, resend with ETag |
| `PRECONDITION_FAILED` | 412 | No | `If-Match` did not match | Re-read, merge, retry |
| `IDEMPOTENCY_KEY_REQUIRED` | 400 | No | Header missing on a required route | Generate and send a key |
| `IDEMPOTENCY_KEY_REUSED` | 409 | No | Same key, different body | Use a new key |
| `IDEMPOTENCY_IN_PROGRESS` | 409 | Yes | First attempt still running | Wait `Retry-After`, poll |
| `VERSION_CONFLICT` | 409 | No | Optimistic concurrency lost | Re-read and merge |

### 4.4 Reference data

| Code | HTTP | Retry | Meaning |
|---|---|---|---|
| `STATION_NOT_FOUND` | 404 | No | Unknown station id or code |
| `STATION_CODE_EXISTS` | 409 | No | Station code already used |
| `STATION_CODE_IMMUTABLE` | 409 | No | Attempt to change `code` |
| `STATION_IN_USE` | 409 | No | Referenced by a route version |
| `TRAIN_NOT_FOUND` | 404 | No | Unknown train |
| `TRAIN_NUMBER_EXISTS` | 409 | No | Train number already used |
| `TRAIN_IN_USE` | 409 | No | Referenced by a schedule or trip |
| `ROUTE_NOT_FOUND` | 404 | No | Unknown route |
| `ROUTE_CODE_EXISTS` | 409 | No | Route code already used |
| `ROUTE_VERSION_NOT_FOUND` | 404 | No | Unknown version |
| `ROUTE_VERSION_IMMUTABLE` | 409 | No | Edit of a published version |
| `ROUTE_VERSION_NOT_DRAFT` | 409 | No | Publish/retire requires draft or published state |
| `ROUTE_VERSION_IN_USE` | 409 | No | Version used by a live trip |
| `DRAFT_VERSION_EXISTS` | 409 | No | A draft already exists for this route |
| `SCHEDULE_NOT_FOUND` | 404 | No | Unknown schedule |
| `SCHEDULE_KEY_EXISTS` | 409 | No | Duplicate schedule key |
| `SCHEDULE_HAS_TRIPS` | 409 | No | Calendar change would orphan trips |
| `SCHEDULE_IN_USE` | 409 | No | Schedule has generated trips |
| `GENERATION_NOT_FOUND` | 404 | No | Unknown trip generation |

### 4.5 Trips, fares and inventory

| Code | HTTP | Retry | Meaning |
|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | No | Unknown trip |
| `TRIP_NOT_SELLABLE` | 422 | No | Trip is draft, suspended or not on sale |
| `TRIP_CANCELLED` | 422 | No | Trip cancelled |
| `TRIP_DEPARTED` | 422 | No | Departure already passed |
| `BOOKING_CUTOFF_PASSED` | 422 | No | Past the booking cut-off |
| `INVALID_SEGMENT` | 422 | No | Stations equal, reversed, or not both on the trip |
| `STATION_NOT_ON_TRIP` | 422 | No | One station is not a stop |
| `BOARDING_NOT_ALLOWED` | 422 | No | Origin stop does not allow boarding |
| `ALIGHTING_NOT_ALLOWED` | 422 | No | Destination stop does not allow alighting |
| `CLASS_NOT_OFFERED` | 422 | No | Class not sold on this trip |
| `COACH_NOT_ON_TRIP` | 422 | No | Coach not in the composition |
| `FARE_NOT_AVAILABLE` | 422 | No | No fare for segment/class/category |
| `TRIP_HAS_BOOKINGS` | 409 | No | Change would rewrite sold history |
| `COACH_HAS_ACTIVE_ALLOCATIONS` | 409 | No | Composition change would orphan seats |
| `DISRUPTION_ALREADY_OPEN` | 409 | No | A disruption is already in progress |
| `DISRUPTION_NOT_FAILED` | 409 | No | Retry only applies to a failed disruption |
| `DISRUPTION_NOT_FOUND` | 404 | No | Unknown disruption |

### 4.6 Holds and seats

| Code | HTTP | Retry | Meaning | Client action |
|---|---|---|---|---|
| `HOLD_NOT_FOUND` | 404 | No | Unknown, purged, or not yours | Re-select |
| `HOLD_EXPIRED` | 409 | No | `blockingUntil` passed | New hold |
| `HOLD_NOT_ACTIVE` | 409 | No | Released or consumed | New hold |
| `HOLD_ALREADY_BOOKED` | 409 | No | Hold consumed by a booking | Open the booking |
| `HOLD_LIMIT_REACHED` | 409 | No | Too many active holds | Release one |
| `SEAT_UNAVAILABLE` | 409 | No | At least one seat could not be claimed | Re-select; see `meta.unavailable` |
| `SEAT_BLOCKED` | 409 | No | Operationally blocked for the segment | Re-select |
| `SEAT_CLASS_MISMATCH` | 422 | No | Seat not in the requested class | Re-select |
| `SEAT_NOT_FOUND` | 422 | No | Seat key not on the trip | Re-select |
| `QUOTE_EXPIRED` | 409 | No | Fare quote expired | Re-quote |
| `QUOTE_MISMATCH` | 409 | No | Quote does not match trip/segment/class | Re-quote |

### 4.7 Bookings

| Code | HTTP | Retry | Meaning |
|---|---|---|---|
| `BOOKING_NOT_FOUND` | 404 | No | Unknown, or not visible to the caller |
| `BOOKING_NOT_PAYABLE` | 409 | No | Wrong state for payment |
| `PASSENGER_LIMIT_EXCEEDED` | 422 | No | More than the configured maximum |
| `DUPLICATE_PASSENGER` | 422 | No | Same name and date of birth twice |
| `INVALID_PASSENGER_DATA` | 422 | No | Age/category/ID inconsistency |
| `CONTACT_REQUIRED` | 422 | No | Neither email nor phone supplied |
| `TERMS_NOT_ACCEPTED` | 422 | No | `acceptTerms` not `true` |
| `ALREADY_CANCELLED` | 409 | No | Booking already cancelled |
| `CANCELLATION_CUTOFF_PASSED` | 422 | No | Past the cancellation cut-off |
| `QUOTE_STALE` | 409 | No | Cancellation charge changed materially |
| `NOT_CONFIRMED` | 409 | No | Action requires a confirmed booking |
| `BOOKING_LOOKUP_FAILED` | 404 | No | PNR/contact pair does not match |

`BOOKING_LOOKUP_FAILED` is deliberately indistinguishable from "unknown PNR".
It prevents enumeration of valid PNRs.

### 4.8 Payments

| Code | HTTP | Retry | Meaning |
|---|---|---|---|
| `PAYMENT_NOT_FOUND` | 404 | No | Unknown payment, or not visible |
| `PAYMENT_IN_PROGRESS` | 409 | No | A pending payment already exists |
| `PAYMENT_ALREADY_CAPTURED` | 409 | No | Already paid |
| `PAYMENT_NOT_CAPTURED` | 409 | No | Confirmation attempted before capture |
| `PAYMENT_STATE_CONFLICT` | 409 | No | Illegal payment transition |
| `PAYMENT_DECLINED` | 402 | No | Gateway declined |
| `UNSUPPORTED_PAYMENT_METHOD` | 422 | No | Method not enabled |
| `GATEWAY_UNAVAILABLE` | 503 | Yes | Gateway unreachable or timing out |
| `GATEWAY_ERROR` | 502 | Yes | Gateway returned an invalid response |
| `RECEIPT_NOT_AVAILABLE` | 409 | No | Receipt not issued for this state |
| `RECONCILIATION_UNAVAILABLE` | 503 | Yes | Gateway report cannot be fetched |

`402 Payment Required` is used only for a genuine decline. It is not used for
"you must pay first"; that is `409 PAYMENT_NOT_CAPTURED` or `BOOKING_NOT_PAYABLE`.

### 4.9 Cancellations and refunds

| Code | HTTP | Retry | Meaning |
|---|---|---|---|
| `CANCELLATION_NOT_FOUND` | 404 | No | Unknown cancellation |
| `REFUND_NOT_FOUND` | 404 | No | Unknown refund |
| `REFUND_NOT_APPROVABLE` | 409 | No | Wrong state for a decision |
| `REFUND_NOT_RETRYABLE` | 409 | No | Not in a failed state |
| `REFUND_AMOUNT_EXCEEDS_ELIGIBLE` | 422 | No | Approved amount above the eligible amount |
| `REFUND_ALREADY_SETTLED` | 409 | No | Refund already succeeded |
| `SOD_VIOLATION` | 403 | No | Separation-of-duties rule broken |
| `POLICY_NOT_FOUND` | 404 | No | Unknown cancellation policy |

### 4.10 Tickets and verification

| Code | HTTP | Retry | Meaning |
|---|---|---|---|
| `TICKET_NOT_FOUND` | 404 | No | Unknown ticket, or not visible |
| `TICKET_NOT_REISSUABLE` | 409 | No | State does not allow reissue |
| `TICKET_ALREADY_USED` | 409 | No | Used ticket cannot be reissued |
| `TICKET_NOT_DOWNLOADABLE` | 409 | No | PDF not available in this state |
| `TICKET_REVOKED` | 409 | No | Ticket revoked by a disruption |
| `VERIFICATION_IDENTIFIER_REQUIRED` | 422 | No | Neither `code` nor `pnr` supplied |
| `VERIFICATION_IDENTIFIER_AMBIGUOUS` | 422 | No | Both supplied |
| `SCAN_DEVICE_UNKNOWN` | 403 | No | Device not registered |

An **invalid ticket is not an error**. `POST /ticket-verifications` returns
`200` with `outcome: "invalid"`. The codes above are for a malformed or
unauthorized verification request, not for a negative verification result.

### 4.11 Administration

| Code | HTTP | Retry | Meaning |
|---|---|---|---|
| `USER_NOT_FOUND` | 404 | No | Unknown user |
| `ROLE_ALREADY_GRANTED` | 409 | No | Duplicate role assignment |
| `ROLE_NOT_FOUND` | 404 | No | Unknown role or assignment |
| `LAST_ADMIN` | 409 | No | Would remove the last administrator |
| `CONFIG_KEY_NOT_FOUND` | 404 | No | Unknown configuration key |
| `CONFIG_VERSION_CONFLICT` | 409 | No | Concurrent version creation |
| `FARE_VERSION_EXISTS` | 409 | No | Duplicate fare version |
| `FARE_VERSION_IMMUTABLE` | 409 | No | Edit of an active version |
| `FARE_VERSION_NOT_DRAFT` | 409 | No | Activation requires a draft |
| `POLICY_NOT_DRAFT` | 409 | No | Activation requires a draft |
| `IMPORT_INVALID` | 422 | No | Import content failed validation |
| `IMPORT_NOT_FOUND` | 404 | No | Unknown import job |
| `IMPORT_IN_PROGRESS` | 409 | No | Duplicate import already running |
| `AUDIT_INTEGRITY_FAILED` | 503 | No | Hash chain cannot be verified |

### 4.12 Webhooks

| Code | HTTP | Retry | Meaning |
|---|---|---|---|
| `UNKNOWN_GATEWAY` | 404 | No | No adapter for the path segment |
| `INVALID_SIGNATURE` | 401 | No | Signature missing or wrong |
| `STALE_WEBHOOK` | 401 | No | Timestamp outside ±300 s |
| `INVALID_PAYLOAD` | 400 | No | Body does not match the gateway schema |
| `WEBHOOK_REPLAY` | 200 | — | Duplicate event; acknowledged, not processed |

A duplicate webhook is **not** an error. It returns `200` with
`{ "received": true, "duplicate": true }`.

### 4.13 System and dependencies

| Code | HTTP | Retry | Meaning |
|---|---|---|---|
| `INTERNAL_ERROR` | 500 | Maybe | Unexpected server failure |
| `NOT_IMPLEMENTED` | 501 | No | Documented but not built |
| `DEPENDENCY_UNAVAILABLE` | 503 | Yes | A required external service is down |
| `DATABASE_UNAVAILABLE` | 503 | Yes | Atlas unreachable or failover |
| `RATE_LIMITED` | 429 | Yes | Quota exceeded; see `Retry-After` |
| `SERVICE_DEGRADED` | 503 | Yes | Read-only or shed-load mode |
| `MAINTENANCE` | 503 | Yes | Planned maintenance window |

`INTERNAL_ERROR.detail` is always a fixed sentence plus the correlation id. It
never contains the exception message.

---

## 5. Status code decision tree

Choosing a status is mechanical. Apply in order.

```
Is the request syntactically parseable?
├─ no  → 400 MALFORMED_JSON
└─ yes
   Is the media type supported?
   ├─ no  → 415
   └─ yes
      Is there a valid session where one is required?
      ├─ no  → 401
      └─ yes
         Is the caller permitted (role, ownership, step-up)?
         ├─ no  → 403
         └─ yes
            Does the path identify an existing resource?
            ├─ no  → 404
            └─ yes
               Does a required precondition header exist/match?
               ├─ missing → 428
               ├─ stale   → 412
               └─ ok
                  Does the body/query satisfy the schema?
                  ├─ no  → 400 (shape) or 422 (semantics)
                  └─ yes
                     Is the current state compatible with the action?
                     ├─ no  → 409
                     └─ yes
                        Is a rate/quota limit exceeded?
                        ├─ yes → 429
                        └─ no  → perform the action
```

### 5.1 400 versus 422

| 400 | 422 |
|---|---|
| Wrong JSON type, missing required field, bad format | Well-formed but semantically impossible |
| Unknown field or query parameter | Trip departed, segment invalid, passenger too old for category |
| Invalid cursor or sort | Refund exceeds eligible amount |
| Body is not an object | Terms not accepted |

Rule of thumb: **400 means "the request is not a valid message"; 422 means "the
message is valid but the business cannot accept it".**

### 5.2 403 versus 404

| Situation | Response |
|---|---|
| Caller is not authenticated | `401` |
| Caller is authenticated and the resource is public | Normal `200` |
| Caller lacks the role entirely (e.g. passenger calls `/admin`) | `403 INSUFFICIENT_ROLE` |
| Caller has the role but the resource is another passenger's booking | `404 BOOKING_NOT_FOUND` |
| Staff with a legitimate need but no assignment | `403` |
| PNR lookup with a wrong contact | `404 BOOKING_LOOKUP_FAILED` |

Existence is hidden where it is sensitive: bookings, payments, tickets, holds.
It is not hidden for public reference data: an unknown station is a plain
`404 STATION_NOT_FOUND`.

### 5.3 409 versus 422 for seats

`SEAT_UNAVAILABLE` is **409**, not 422. The request was valid; the world
changed. The client should re-select, not correct input.

### 5.4 402

Only a gateway decline. Never "payment required to proceed".

---

## 6. Error-specific `meta`

`meta` is optional and typed per code. The following shapes are contract.

### 6.1 `SEAT_UNAVAILABLE`

```json
{
  "unavailable": [
    { "seatKey": "C1/2A", "reason": "held", "blockingUntil": "2026-03-01T09:52:20Z" },
    { "seatKey": "C1/2B", "reason": "sold" },
    { "seatKey": "C1/3A", "reason": "blocked", "blockReason": "maintenance" },
    { "seatKey": "C1/9Z", "reason": "not_found" }
  ],
  "retryAfter": 0
}
```

`reason`: `held`, `sold`, `blocked`, `not_found`, `class_mismatch`.
`blockingUntil` is present only for `held`, and only if it is in the future.

### 6.2 `VALIDATION_FAILED`

```json
{
  "fields": 2,
  "truncated": false
}
```

`errors[]` carries the detail. `truncated: true` means more than 50 violations
were found and only the first 50 were returned; this only happens for bulk
imports, never for a single request.

### 6.3 `RATE_LIMITED`

```json
{
  "limit": 10,
  "remaining": 0,
  "resetAt": "2026-03-01T09:43:00Z",
  "scope": "user",
  "bucket": "holds:create"
}
```

Headers `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` and
`Retry-After` carry the same data for clients that do not parse the body.

### 6.4 `REFUND_AMOUNT_EXCEEDS_ELIGIBLE`

```json
{
  "eligible": { "amountMinor": 90000, "currency": "USD" },
  "requested": { "amountMinor": 100000, "currency": "USD" }
}
```

### 6.5 `SOD_VIOLATION`

```json
{
  "rule": "SOD-01",
  "conflict": "initiator_cannot_approve",
  "actorId": "usr_01J..."
}
```

### 6.6 `QUOTE_STALE`

```json
{
  "previous": { "chargeMinor": 10000, "refundMinor": 90000, "currency": "USD" },
  "current": { "chargeMinor": 20000, "refundMinor": 80000, "currency": "USD" },
  "reason": "policy_window_changed"
}
```

### 6.7 `PRECONDITION_FAILED`

```json
{
  "expected": "\"7f3c2a\"",
  "actual": "\"5d1b90\"",
  "resource": "stations/665f1c2a9b1e4a0012ab3500"
}
```

### 6.8 `DEPENDENCY_UNAVAILABLE` / `DATABASE_UNAVAILABLE`

```json
{
  "dependency": "payment_gateway",
  "retryAfter": 15
}
```

Never includes the upstream URL, credentials or raw error.

---

## 7. Idempotent failure replay

An idempotent mutation stores its outcome, including failures that are
deterministic.

| First outcome | Replay with same key and body |
|---|---|
| `201 Created` | Same status and body, `Idempotency-Replayed: true` |
| `409 SEAT_UNAVAILABLE` | Same `409` and same `meta.unavailable` |
| `422 VALIDATION_FAILED` | Same `422` and same `errors[]` |
| `500 INTERNAL_ERROR` | **Not stored**; a retry executes again |
| `503` | **Not stored**; a retry executes again |
| In progress | `409 IDEMPOTENCY_IN_PROGRESS` until the first finishes |

Rules:

1. Only **terminal, deterministic** outcomes are stored.
2. A stored outcome expires per the scope TTL (24 h general, 7 d payment).
3. The stored body is returned byte-for-byte, including `correlationId` of the
   original attempt, plus the replay header.
4. A different body under the same key is `409 IDEMPOTENCY_KEY_REUSED`; the
   response does not reveal the original body.

---

## 8. Rate limiting

| Aspect | Rule |
|---|---|
| Status | `429` |
| Code | `RATE_LIMITED` |
| Headers | `Retry-After`, `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` |
| Body | Standard problem details with `meta` |
| Scope | IP for anonymous, user for authenticated, device for scanners |
| Storage | Shared database-backed counter (ADR-018 amended); not per-instance memory |
| Ordering | Rate limit is checked **after** authentication so the key is correct |

A rate-limited response must not leak whether the underlying action would have
succeeded.

---

## 9. Examples

### 9.1 Validation failure

```http
HTTP/1.1 400 Bad Request
Content-Type: application/problem+json; charset=utf-8
X-Correlation-Id: req_01JB7Z3K9QW4M2T8

{
  "type": "urn:railway:error:validation-failed",
  "title": "Request validation failed",
  "status": 400,
  "detail": "2 fields are invalid.",
  "instance": "/api/v1/holds",
  "code": "VALIDATION_FAILED",
  "correlationId": "req_01JB7Z3K9QW4M2T8",
  "retryable": false,
  "errors": [
    {
      "pointer": "/passengers/0/seatKey",
      "code": "INVALID_FORMAT",
      "message": "Seat key must look like C1/2A."
    },
    {
      "pointer": "/passengers",
      "code": "TOO_LONG",
      "message": "At most 6 passengers are allowed.",
      "meta": { "max": 6, "actual": 8 }
    }
  ],
  "meta": { "fields": 2, "truncated": false }
}
```

### 9.2 Unauthenticated

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Session realm="api"
Content-Type: application/problem+json

{
  "type": "urn:railway:error:unauthenticated",
  "title": "Authentication required",
  "status": 401,
  "detail": "Sign in to continue.",
  "instance": "/api/v1/holds",
  "code": "UNAUTHENTICATED",
  "correlationId": "req_01JB7Z4A1X",
  "retryable": false
}
```

### 9.3 Seat unavailable

```http
HTTP/1.1 409 Conflict
Content-Type: application/problem+json

{
  "type": "urn:railway:error:seat-unavailable",
  "title": "Seat unavailable",
  "status": 409,
  "detail": "1 of 2 seats could not be claimed.",
  "instance": "/api/v1/holds",
  "code": "SEAT_UNAVAILABLE",
  "correlationId": "req_01JB7Z5B2Y",
  "retryable": false,
  "meta": {
    "unavailable": [
      { "seatKey": "C1/2A", "reason": "held", "blockingUntil": "2026-03-01T09:52:20Z" }
    ]
  }
}
```

### 9.4 Idempotency conflict

```http
HTTP/1.1 409 Conflict
Content-Type: application/problem+json

{
  "type": "urn:railway:error:idempotency-key-reused",
  "title": "Idempotency key reused",
  "status": 409,
  "detail": "This key was already used with a different request body.",
  "instance": "/api/v1/bookings",
  "code": "IDEMPOTENCY_KEY_REUSED",
  "correlationId": "req_01JB7Z6C3Z",
  "retryable": false
}
```

### 9.5 Rate limited

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 37
RateLimit-Limit: 10
RateLimit-Remaining: 0
RateLimit-Reset: 37
Content-Type: application/problem+json

{
  "type": "urn:railway:error:rate-limited",
  "title": "Too many requests",
  "status": 429,
  "detail": "Try again in 37 seconds.",
  "instance": "/api/v1/holds",
  "code": "RATE_LIMITED",
  "correlationId": "req_01JB7Z7D4A",
  "retryable": true,
  "meta": { "limit": 10, "remaining": 0, "resetAt": "2026-03-01T09:43:00Z", "scope": "user", "bucket": "holds:create" }
}
```

### 9.6 Dependency failure

```http
HTTP/1.1 503 Service Unavailable
Retry-After: 15
Content-Type: application/problem+json

{
  "type": "urn:railway:error:gateway-unavailable",
  "title": "Payment service unavailable",
  "status": 503,
  "detail": "The payment provider did not respond. Your booking is unchanged.",
  "instance": "/api/v1/bookings/665f1c2a9b1e4a0012ab3600/payments",
  "code": "GATEWAY_UNAVAILABLE",
  "correlationId": "req_01JB7Z8E5B",
  "retryable": true,
  "meta": { "dependency": "payment_gateway", "retryAfter": 15 }
}
```

The phrase "your booking is unchanged" is deliberate: it tells the user no
money moved.

### 9.7 Internal error

```http
HTTP/1.1 500 Internal Server Error
Content-Type: application/problem+json

{
  "type": "urn:railway:error:internal-error",
  "title": "Unexpected error",
  "status": 500,
  "detail": "An unexpected error occurred. Quote reference req_01JB7Z9F6C to support.",
  "instance": "/api/v1/bookings",
  "code": "INTERNAL_ERROR",
  "correlationId": "req_01JB7Z9F6C",
  "retryable": false
}
```

### 9.8 Webhook signature failure

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/problem+json

{
  "type": "urn:railway:error:invalid-signature",
  "title": "Invalid webhook signature",
  "status": 401,
  "detail": "The signature did not verify.",
  "instance": "/api/v1/webhooks/payments/acme",
  "code": "INVALID_SIGNATURE",
  "correlationId": "req_01JB7ZA07D",
  "retryable": false
}
```

---

## 10. Security and privacy

| Risk | Control |
|---|---|
| Stack trace leakage | Errors are constructed from a catalogue; unknown exceptions map to `INTERNAL_ERROR` |
| Database leakage | Driver errors are logged with the correlation id, never serialized |
| PII in `detail` | Only the caller's own masked data; no email, phone, ID or card in errors |
| PNR enumeration | `BOOKING_LOOKUP_FAILED` for any mismatch |
| Booking enumeration | `404` for another user's booking |
| User enumeration | Sign-in and password reset never distinguish "unknown" from "wrong" |
| Timing oracle | Constant-shape responses for auth failures |
| Reflected input | `detail` never interpolates raw input; `errors[].message` is from a template |
| Log injection | Values are length-bounded and control characters stripped before logging |
| Correlation id abuse | Client-supplied id is validated against `^[A-Za-z0-9._:-]{1,128}$` |

### 10.1 Correlation id

- If the client sends a valid `X-Correlation-Id`, it is reused.
- Otherwise the server generates one.
- It is echoed in the response header and body.
- It is never used as an authorization token.
- It appears in structured logs, traces and the audit event where applicable.

---

## 11. Localisation

| Aspect | MVP decision |
|---|---|
| `title` | English, stable per code |
| `detail` | English, may include a number or a masked value |
| `errors[].message` | English |
| Future | `Accept-Language` selects a message catalogue; `code` never changes |
| Client | May translate by `code`; must not parse `detail` |

The API does not translate in MVP. Codes are the stable interface; messages are
a convenience.

---

## 12. Internal-to-wire mapping

Domain code throws typed errors; one middleware serializes them. The mapping is
explicit and total.

| Internal error | Wire code | HTTP |
|---|---|---|
| `ValidationError` | `VALIDATION_FAILED` | 400 |
| `UnknownFieldError` | `UNKNOWN_FIELD` | 400 |
| `UnauthenticatedError` | `UNAUTHENTICATED` | 401 |
| `ForbiddenError` | `FORBIDDEN` | 403 |
| `OwnershipError` | `NOT_RESOURCE_OWNER` | 403 |
| `StepUpRequiredError` | `STEP_UP_REQUIRED` | 403 |
| `NotFoundError` (resource-specific) | `<RESOURCE>_NOT_FOUND` | 404 |
| `ConflictError` | code supplied by the domain | 409 |
| `BusinessRuleError` | code supplied by the domain | 422 |
| `PreconditionError` | `PRECONDITION_FAILED` | 412 |
| `RateLimitError` | `RATE_LIMITED` | 429 |
| `DependencyError` | `DEPENDENCY_UNAVAILABLE` | 503 |
| `UnknownError` | `INTERNAL_ERROR` | 500 |

Rules:

1. A domain error **must** carry a code from the catalogue. An uncoded error is
   a programming defect and maps to `INTERNAL_ERROR`.
2. A conflict code is never invented at the middleware layer; the domain owns it.
3. The middleware is the only place that writes a problem body.
4. The middleware never serializes `error.message` for a 500.

---

## 13. Client handling contract

| Requirement | Detail |
|---|---|
| Parse by media type | `application/problem+json` |
| Branch on `code` | Never on `detail` or `title` |
| Honour `retryable` | Retry only when `true` and the operation is idempotent |
| Honour `Retry-After` | Seconds or HTTP-date |
| Map `errors[]` | `pointer` → form field |
| Show `correlationId` | On 5xx and on any "contact support" path |
| Do not retry 4xx | Except `429` and `IDEMPOTENCY_IN_PROGRESS` |
| Do not cache errors | Except a `404` for immutable public data |
| Do not log bodies | Bodies may contain PII; log `code` and `correlationId` |

---

## 14. Testing requirements

| Test | Assertion |
|---|---|
| Every catalogue code has a fixture | The code appears in at least one test |
| Every route can emit its declared errors | Contract test per error |
| Envelope conformance | RFC 9457 members present and typed |
| Pointer resolution | Each `errors[].pointer` resolves in the rejected payload |
| No leakage | 500 body contains no stack, driver string, host or secret |
| Content type | Every error is `application/problem+json` |
| Correlation | Header equals body `correlationId` |
| Replay | Stored error replays identically |
| Status tree | Table-driven test of 400/401/403/404/409/412/422/428 |
| Localisation safety | `detail` never contains an email, phone or ID number |

A snapshot test that only asserts the JSON shape is insufficient; the pointer
resolution and leakage tests are mandatory.

---

## 15. Approval gates

- [ ] Q-24 cancellation policy confirmed (charge/refund error semantics).
- [ ] Q-27 payment gateway confirmed (`PAYMENT_DECLINED`, `GATEWAY_*`).
- [ ] Q-41 refund thresholds confirmed (`REFUND_AMOUNT_EXCEEDS_ELIGIBLE`).
- [ ] Q-67 identity verification confirmed (`EMAIL_NOT_VERIFIED`, MFA codes).
- [ ] Q-88 cancellation-policy storage confirmed (`POLICY_NOT_FOUND`, `POLICY_NOT_DRAFT`).
- [ ] Q-89 job-record persistence confirmed (`IMPORT_NOT_FOUND`, `IMPORT_IN_PROGRESS`).
- [ ] Q-84 OpenAPI/docs exposure confirmed (error schema is public either way).
- [ ] The code catalogue is accepted as the closed set for v1.
- [ ] The 400/422 and 403/404 rules in §5 are accepted.
