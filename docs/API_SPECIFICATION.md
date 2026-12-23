# Railway Express — API Specification

| Field | Value |
|---|---|
| Version | 0.1 (Proposed) |
| Status | For approval — **no endpoints implemented** |
| API style | REST over HTTPS, JSON |
| Base path | `/api/v1` |
| Contract | OpenAPI 3.1.1, generated from Zod 4 schemas |
| Related | SYSTEM_ARCHITECTURE.md, USER_ROLES.md, BUSINESS_RULES.md, DATA_DICTIONARY.md, BOOKING_LIFECYCLE.md |
| Companions | API_ERROR_FORMAT.md, API_AUTHORIZATION.md, OPENAPI_GENERATION.md |

> **What this document is.** The complete REST surface: methods, paths, request
> and response schemas, query parameters, status codes, pagination, idempotency
> and versioning. Zod is the source of truth; this document names the schemas and
> their rules, and `OPENAPI_GENERATION.md` explains how the specification is
> produced from them.
>
> **What it is not.** It is not an implementation. No Express router, controller,
> repository or middleware is written here. The schema excerpts are contract
> shapes, not code to ship.
>
> **Basis.** Requirements remain Draft v0.1. Where an endpoint depends on an
> undecided policy, the question id is named and the endpoint states its
> provisional behaviour.

---

## 1. Design principles

| # | Principle | Consequence |
|---|---|---|
| P1 | **The server is the only authority** | Price, availability, refund and seat assignment are never accepted from the client |
| P2 | **One schema, two uses** | The same Zod object validates the request at runtime and generates the OpenAPI component |
| P3 | **Resources, not verbs** | Actions that are not CRUD become sub-resources (`/cancellations`, `/decisions`, `/publication`) |
| P4 | **Explicit state transitions** | A status change is a named resource creation, never a free-form `PATCH status` |
| P5 | **Every money or seat mutation is idempotent** | `Idempotency-Key` is mandatory on the paths listed in §6.4 |
| P6 | **Errors are machine-readable** | RFC 9457 problem details with a stable `code` (API_ERROR_FORMAT.md) |
| P7 | **Lists are cursor-paginated** | No offset scans on request paths; offset only on small admin tables |
| P8 | **Additive within a major version** | `/api/v1` never breaks; breaking changes require `/api/v2` |
| P9 | **Authorization is server-side and resource-aware** | Role is necessary, not sufficient; ownership and scope are checked (API_AUTHORIZATION.md) |
| P10 | **No internal detail leaks** | No stack traces, Mongo errors, hostnames or PII in responses |

---

## 2. Base URL, transport and versioning

### 2.1 Base URL

| Environment | Base URL |
|---|---|
| Production | `https://app.example.com/api/v1` |
| Preview | `https://<preview>.vercel.app/api/v1` (synthetic data, mock auth — Q-74) |
| Local | `http://localhost:3000/api/v1` |

The browser sees **one origin**: `/` is the Next.js web app, `/api/*` is routed to
the Express project by Vercel (ADR-022). The API is never called cross-origin from
the first-party web app, so cookies stay `SameSite=Lax`.

### 2.2 Transport rules

| Rule | Value |
|---|---|
| Protocol | HTTPS only; HTTP redirects or is refused |
| Request content type | `application/json; charset=utf-8` (except webhooks and file downloads) |
| Response content type | `application/json`; errors `application/problem+json`; PDFs `application/pdf` |
| Encoding | UTF-8 |
| Compression | `gzip`/`br` accepted |
| Request size | ≤ 1 MB JSON; larger imports use the async import resource |
| Timeouts | Server 25 s hard cap; client 10 s default, 30 s for payment initiation |

### 2.3 Versioning strategy

The **major version is in the path**: `/api/v1`. There is no `X-API-Version`
header and no media-type versioning. One mechanism only.

| Change | Allowed in v1? | Example |
|---|---|---|
| Add an endpoint | Yes | `GET /trips/{id}/fares` |
| Add an optional request field | Yes | `?includeCancellationQuote=true` |
| Add a response field | Yes | New `ticket.delivery` object |
| Add a new error code | Yes | `SEAT_BLOCKED` |
| Add an enum value to a **response** | Yes, if clients tolerate unknown values | New `payment.status` value |
| Add an enum value to a **request** | Yes | New `passenger.category` |
| Remove or rename a field | **No** | Requires v2 |
| Change a field type or format | **No** | Requires v2 |
| Make an optional field required | **No** | Requires v2 |
| Remove an enum value | **No** | Requires v2 |
| Change a status code or its meaning | **No** | Requires v2 |
| Tighten validation on an existing field | **No** | Requires v2 |

**Enum tolerance is a client obligation.** Every generated client and every
hand-written consumer must handle an unknown enum value without crashing, because
response enums may grow within v1. This is stated in the client contract.

### 2.4 Deprecation

| Stage | Mechanism | Minimum window |
|---|---|---|
| Announce | `Deprecation: true`, `Sunset: <HTTP-date>`, `Link: <successor>; rel="deprecation"` | 6 months |
| Document | Changelog entry and OpenAPI `deprecated: true` | 6 months |
| Remove | Only in the next major version | — |

A deprecated endpoint keeps working for the full window. A major version runs in
parallel with its predecessor for at least one full migration window (Q-85).

### 2.5 Contract version vs API version

| Field | Meaning |
|---|---|
| `/api/v1` | The **major API version**; changes only on a breaking release |
| `info.version` in OpenAPI | The **specification version** (semver), incremented on every contract change, including additive ones |
| `X-Correlation-Id` | Per-request trace id, unrelated to versioning |

---

## 3. Resource model and naming

### 3.1 Naming rules

| Rule | Example |
|---|---|
| Plural nouns | `/stations`, `/bookings` |
| Lowercase, hyphenated path segments | `/fare-versions`, `/audit-events` |
| No verbs in paths | `POST /bookings/{id}/cancellations`, not `/cancelBooking` |
| Actions are sub-resources | `/publication`, `/activation`, `/decisions`, `/verification` |
| IDs are opaque strings | Never expose Mongo `_id` semantics in the contract |
| Nested only for true ownership | `/bookings/{id}/tickets`; not deep chains beyond two levels |

### 3.2 Resource map

```
/api/v1
├── /auth/*                      Better Auth-owned (library contract)
├── /me                          identity profile, sessions, exports
├── /stations                    reference data
├── /trains
├── /routes
│   └── /{routeId}/versions
├── /schedules
├── /trips                       search + detail
│   ├── /{tripId}/stops
│   ├── /{tripId}/availability
│   ├── /{tripId}/seat-map
│   ├── /{tripId}/fares
│   └── /{tripId}/manifest       staff
├── /holds                       temporary reservations
├── /bookings
│   ├── /{bookingId}/confirmation
│   ├── /{bookingId}/cancellation-quote
│   ├── /{bookingId}/cancellations
│   ├── /{bookingId}/payments
│   ├── /{bookingId}/tickets
│   └── /{bookingId}/refunds
├── /booking-lookups             PNR + contact retrieval
├── /payments
│   └── /{paymentId}/verification
├── /cancellations
├── /refunds
├── /tickets
│   ├── /{ticketId}/pdf
│   ├── /{ticketId}/reissue
│   └── /{ticketId}/scans
├── /ticket-verifications        examiner/scanner action
├── /webhooks/payments/{gateway} system actor
├── /admin/*                     staff administration
└── /healthz, /readyz            unversioned probes
```

### 3.3 Terminology

| API term | Domain term | Note |
|---|---|---|
| **Hold** | Hold / temporary reservation | The user-facing "reservation" is a hold. One term, one aggregate. |
| **Booking** | Booking | Commercial commitment; may exist before payment |
| **Trip** | Trip | The only sellable run |
| **Segment** | Segment | `fromSeq`/`toSeq` or station pair; both accepted at the boundary |
| **Verification** | Scan / verification | A verification attempt, not a ticket mutation endpoint |

---

## 4. Common conventions

### 4.1 Identifiers

| Kind | Format | Example |
|---|---|---|
| Internal resource id | 24-char lowercase hex (Mongo ObjectId as string) | `665f1c2a9b1e4a0012ab3500` |
| Public reference | Prefixed ULID | `hld_01J...`, `pay_01J...`, `rfd_01J...` |
| PNR | 6 chars from an unambiguous alphabet | `7QK2M9` |
| Ticket number | Prefixed, human-readable | `TKT-8F2K-7QK2` |
| Station code | 2–8 uppercase alphanumeric | `NGT` |
| Trip key | `{trainNumber}:{serviceDate}:{direction}` | `214:2026-03-14:out` |
| Idempotency key | Client-generated UUID/ULID, 16–128 chars | `01J...` |
| Correlation id | Client-supplied or server-generated, ≤ 128 chars | `req_01J...` |

Path parameters are validated with a strict regex; a malformed id is a **400**,
not a 404.

### 4.2 Money

```json
{ "amountMinor": 100000, "currency": "USD" }
```

- Integer minor units only. Never a float, never a string.
- `currency` is ISO-4217, uppercase, 3 letters.
- The client never computes a total, tax, fee, discount or refund.
- A response that includes money always includes the currency, even if it is
  constant for the deployment.

### 4.3 Time

| Concept | Format | Example |
|---|---|---|
| Instant | RFC 3339 / ISO 8601 UTC, `Z` suffix | `2026-03-14T01:45:00Z` |
| Service date | `YYYY-MM-DD` | `2026-03-14` |
| Station-local display | Instant + IANA timezone + `dayOffset` | `2026-03-14T07:15:00+05:30`, `dayOffset: 1` |
| Duration | Integer seconds | `durationSeconds: 10500` |

The API never returns a bare local time without a date and offset. Overnight and
multi-day journeys are represented by `dayOffset`, not by an ambiguous clock
(Q-66).

### 4.4 Enumerations

All enums are **closed sets** in Zod and OpenAPI. The values are lowercase
`snake_case` and are listed in `DATA_DICTIONARY.md`. Adding a value is an
additive contract change; clients must tolerate unknown response values (§2.3).

### 4.5 Standard request headers

| Header | Required | Purpose |
|---|---|---|
| `Accept` | No | `application/json` (default) or `application/pdf` |
| `Content-Type` | On bodies | `application/json; charset=utf-8` |
| `X-Correlation-Id` | No | Trace id; generated if absent; echoed |
| `Idempotency-Key` | On listed mutations | Deduplication (§6.4) |
| `If-Match` | On versioned admin updates | Optimistic concurrency (§6.5) |
| `If-None-Match` | On cacheable reference data | Conditional GET |
| `Accept-Language` | No | Message language (English in MVP) |
| `X-CSRF-Token` | On cookie-authenticated unsafe requests | Double-submit CSRF token |

### 4.6 Standard response headers

| Header | When | Meaning |
|---|---|---|
| `X-Correlation-Id` | Always | Echo or generated trace id |
| `Location` | 201/202 | URL of the created or accepted resource |
| `ETag` | Cacheable GET, versioned resources | Entity tag for `If-None-Match`/`If-Match` |
| `Cache-Control` | Always | `no-store` on booking/payment/ticket; `public, max-age` on reference data |
| `Retry-After` | 429/503 | Seconds or HTTP-date |
| `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` | Rate-limited routes | Current quota |
| `Idempotency-Replayed` | Replayed mutation | `true` when the stored response was returned |
| `Deprecation`, `Sunset`, `Link` | Deprecated route | Migration signal |
| `WWW-Authenticate` | 401/403 step-up | `Session` or `StepUp` challenge |

### 4.7 Caching policy

| Resource class | `Cache-Control` | Notes |
|---|---|---|
| Stations, trains, routes, schedules, fares | `public, max-age=300, stale-while-revalidate=60` | ETag; safe to cache |
| Trip search | `public, max-age=30` | Advisory availability; revalidate at hold |
| Availability, seat map | `no-store` | Time-sensitive; holds change constantly |
| Holds, bookings, payments, tickets, refunds | `no-store` | Personal and financial |
| Admin | `no-store` | Privileged |

---

## 5. Authentication boundary

Authentication is **owned by Better Auth**, mounted in the Express API
(ADR-021). This specification does **not** redefine Better Auth's schemas;
duplicating them would create two sources of truth (ADR-013). The API documents
the boundary, the session semantics and the application-level identity endpoints
that are Zod-owned.

### 5.1 Session model

| Aspect | Decision |
|---|---|
| Credential | `HttpOnly`, `Secure`, `SameSite=Lax` session cookie set by Better Auth |
| Browser storage | No access token in `localStorage`; no bearer token in the web app |
| Session refresh | Better Auth sliding session; no custom refresh endpoint |
| CSRF | Same-site cookie + `Origin`/`Sec-Fetch-Site` check + `X-CSRF-Token` on unsafe methods |
| MFA | TOTP for staff and administrators (FR-ACC-07); `amr` claim records it |
| Step-up | Sensitive actions require recent MFA (§API_AUTHORIZATION.md) |
| Guest | R-01 can search and view availability; cannot hold, book or pay in MVP (Q-15) |

### 5.2 Better Auth-owned endpoints

These are served by the library at `/api/v1/auth/*`. They are included in the
published OpenAPI document as an **external contract** (`x-owner: better-auth`),
not regenerated from application Zod schemas.

| Method | Path | Purpose | Success | Notes |
|---|---|---|---|---|
| POST | `/auth/sign-up/email` | Register with email and password | 201 | Verification email sent |
| POST | `/auth/sign-in/email` | Password sign-in | 200 | Sets session cookie |
| POST | `/auth/sign-out` | End session | 204 | Idempotent |
| GET | `/auth/get-session` | Current session and user | 200 | 401 if absent |
| GET | `/auth/verify-email` | Verify email token | 200 | Token in query |
| POST | `/auth/send-verification-email` | Resend verification | 202 | Rate-limited |
| POST | `/auth/request-password-reset` | Start reset | 202 | Always 202 to avoid enumeration |
| POST | `/auth/reset-password` | Complete reset | 200 | Token + new password |
| POST | `/auth/two-factor/enable` | Begin TOTP enrolment | 200 | Staff/admin only |
| POST | `/auth/two-factor/verify-totp` | Verify TOTP | 200 | Completes sign-in |
| POST | `/auth/two-factor/disable` | Disable TOTP | 200 | Requires step-up |
| GET | `/auth/callback/{provider}` | Federated callback (future) | 302 | FR-ACC-09, not MVP |

**The pinned Better Auth version is authoritative for this inventory.** This
table records the routes the application depends on; it is not a redefinition of
the library contract. If the library adds or renames a route, the document is
updated to match, not the other way round.

**Status codes:** 200/201/202/204 success; 400 malformed; 401 invalid credentials;
403 unverified or MFA required; 409 account exists; 429 rate-limited.

**Rate limits:** sign-in 10/min/IP and 5/min/account; sign-up 5/min/IP; password
reset 3/min/account. Responses never reveal whether an email exists.

### 5.3 Zod-owned identity endpoints

| Method | Path | Purpose | Access | Success |
|---|---|---|---|---|
| GET | `/me` | Profile, roles, effective permissions, MFA state | R-02+ | 200 |
| PATCH | `/me` | Update display name, contact, locale | R-02+ | 200 |
| DELETE | `/me` | Request account deletion/anonymisation | R-02+ | 202 |
| POST | `/me/exports` | Request a data export (FR-ACC-10) | R-02+ | 202 |
| GET | `/me/exports/{exportId}` | Export status and download link | Owner | 200 |
| GET | `/me/sessions` | List active sessions | R-02+ | 200 |
| DELETE | `/me/sessions/{sessionId}` | Revoke a session | Owner | 204 |
| GET | `/me/bookings` | Paginated booking history | R-02+ | 200 |
| GET | `/me/travellers` | Saved co-passengers (FR-ACC-05) | R-02+ | 200 |
| POST | `/me/travellers` | Create saved traveller | R-02+ | 201 |
| PATCH | `/me/travellers/{travellerId}` | Update saved traveller | Owner | 200 |
| DELETE | `/me/travellers/{travellerId}` | Delete saved traveller | Owner | 204 |

`GET /me` returns a **permission summary**, not a policy document:

```json
{
  "userId": "usr_01J...",
  "displayName": "Asha",
  "email": "asha@example.com",
  "emailVerified": true,
  "mfaEnabled": false,
  "roles": ["R-02"],
  "permissions": ["booking:read:own", "hold:create", "payment:create:own"],
  "operatorId": "op_default"
}
```

The client may hide UI based on `permissions`, but the server re-checks every
request. UI hiding is never authorization.

---

## 6. Errors, pagination, filtering and idempotency (summary)

### 6.1 Error envelope

Every non-2xx response is `application/problem+json` following RFC 9457, with
these extension members:

```json
{
  "type": "urn:railway:error:seat-unavailable",
  "title": "Seat unavailable",
  "status": 409,
  "detail": "Seat C1/2A is no longer available for the requested segment.",
  "instance": "/api/v1/holds",
  "code": "SEAT_UNAVAILABLE",
  "correlationId": "req_01J...",
  "retryable": false,
  "errors": [
    { "pointer": "/passengers/0/seatKey", "code": "SEAT_TAKEN", "message": "Seat is held by another passenger." }
  ],
  "meta": { "unavailable": [{ "seatKey": "C1/2A", "reason": "held" }] }
}
```

The full catalogue, status mapping and examples are in `API_ERROR_FORMAT.md`.
This document uses the codes but does not redefine them.

### 6.2 Pagination

All list endpoints use **cursor pagination**.

**Request query parameters:**

| Parameter | Type | Default | Rules |
|---|---|---|---|
| `limit` | integer | 20 | 1–100 public; 1–200 admin |
| `cursor` | string | absent | Opaque base64url; never constructed by clients |
| `sort` | string | endpoint-specific | Allow-listed values, e.g. `departureAt:asc` |

**Response envelope:**

```jsonc
{
  "data": [ /* items */ ],
  "page": {
    "nextCursor": "eyJpZCI6IjY2NWY...",
    "hasMore": true,
    "limit": 20
  }
}
```

Rules:

1. `nextCursor` is `null` on the last page.
2. A cursor is opaque and encodes the sort key plus the tiebreaker (`_id`).
3. A changed `sort` or filter invalidates the cursor; the server returns **400**
   `INVALID_CURSOR` rather than silently mixing orders.
4. `total` is **not** returned on public lists. Admin tables may include
   `page.total` when the count is cheap and bounded.
5. Offset pagination (`page`, `pageSize`) is allowed **only** for small admin
   tables (audit, users, config) and is documented per endpoint.
6. An empty page is `200` with `data: []` and `nextCursor: null`.

### 6.3 Filtering and sorting

- Every filter is an **explicit allow-listed parameter**. There is no raw query
  passthrough, no Mongo operator syntax and no `filter=` JSON blob.
- Unknown query parameters are rejected with **400** `UNKNOWN_QUERY_PARAMETER`.
  Silent ignoring hides client bugs.
- Array filters are comma-separated and validated against an enum:
  `?status=confirmed,cancelled`.
- Date ranges are half-open: `from` inclusive, `to` exclusive, ISO 8601.
- `sort` accepts only documented fields; an unknown sort is **400**
  `INVALID_SORT`.
- Text search uses `q` and is prefix/substring per endpoint; no unanchored regex
  on large collections.

### 6.4 Idempotency

`Idempotency-Key` is **mandatory** on:

| Operation | Scope key |
|---|---|
| `POST /holds` | `hold.place` |
| `POST /bookings` | `booking.create` |
| `POST /bookings/{id}/payments` | `payment.initiate` |
| `POST /bookings/{id}/confirmation` | `booking.confirm` |
| `POST /bookings/{id}/cancellations` | `cancellation.create` |
| `POST /admin/refunds/{id}/decisions` | `refund.decide` |
| `POST /admin/refunds/{id}/retry` | `refund.retry` |
| `POST /tickets/{id}/reissue` | `ticket.reissue` |
| `POST /admin/trips/{id}/disruptions` | `disruption.create` |

Semantics:

| Case | Response |
|---|---|
| Same key, same request body, completed | Stored status and body; `Idempotency-Replayed: true` |
| Same key, different body | **409** `IDEMPOTENCY_KEY_REUSED` |
| Same key, still in progress | **409** `IDEMPOTENCY_IN_PROGRESS` with `Retry-After: 1` |
| Same key, previous attempt failed permanently | Stored failure is replayed; a new key is required to retry |
| Key absent | **400** `IDEMPOTENCY_KEY_REQUIRED` |
| Key malformed | **400** `VALIDATION_FAILED` |

- The key is scoped to **principal + route + request body hash**. A passenger
  cannot replay another passenger's key.
- TTL: 24 hours general; 7 days for payment-affecting scopes.
- Webhooks do not use `Idempotency-Key`; the gateway event id is the idempotency
  identity (§15.1).
- A key is single-use per logical action. Reusing a key for a new action is a
  client bug and returns 409.

### 6.5 Concurrency and preconditions

| Mechanism | Use |
|---|---|
| `ETag` + `If-Match` | Admin `PATCH`/`PUT` on stations, routes, schedules, config, fares, trips |
| `If-Match: *` | Explicit "overwrite regardless" only for documented admin actions |
| Missing `If-Match` on a required route | **428** `PRECONDITION_REQUIRED` |
| Stale `If-Match` | **412** `PRECONDITION_FAILED` |

Seat claims do **not** use `If-Match`. The hold endpoint's conditional write is
the concurrency control; a client retrying with a stale ETag would be wrong.

### 6.6 Rate limits

| Class | Examples | Limit (initial) | Key |
|---|---|---|---|
| Public read | stations, trips, availability | 120/min | IP |
| Authenticated read | `/me`, bookings | 240/min | User |
| Hold creation | `POST /holds` | 10/min | User |
| Booking creation | `POST /bookings` | 10/min | User |
| Payment initiation | `POST .../payments` | 5/min | User + booking |
| Cancellation | `POST .../cancellations` | 5/min | User + booking |
| Verification | `POST /ticket-verifications` | 120/min | Device |
| Admin mutation | `/admin/*` writes | 60/min | User |
| Webhook | `/webhooks/*` | 600/min | Gateway |

Limits are **shared across API instances** (ADR-018 amended): database-backed in
MVP, Redis later. `429` carries `Retry-After` and `RateLimit-*` headers. Limits
are configuration, not contract constants; changing a numeric limit is not a
breaking change.

## 7. Reference data endpoints

Reference data is public read, staff write. Writes are versioned where history
matters (routes, fares, config) and status-based where it does not (stations,
trains).

### 7.1 Stations

| Method | Path | Purpose | Access | Request | Success | Key errors |
|---|---|---|---|---|---|---|
| GET | `/stations` | List/search stations | Public | `StationListQuery` | 200 `StationPage` | 400 |
| GET | `/stations/{stationId}` | Station detail | Public | — | 200 `Station` | 404 |
| POST | `/admin/stations` | Create station | R-08, R-10 | `StationCreate` | 201 `Station` + `Location` | 409 `STATION_CODE_EXISTS`, 422 |
| PATCH | `/admin/stations/{stationId}` | Update name/timezone/coordinates/status | R-08, R-10 | `StationUpdate` + `If-Match` | 200 `Station` | 404, 409 `STATION_CODE_IMMUTABLE`, 412, 428 |
| DELETE | `/admin/stations/{stationId}` | Deactivate (soft) | R-08, R-10 | — | 204 | 404, 409 `STATION_IN_USE` |

`StationListQuery`: `q`, `status`, `country`, `cursor`, `limit`, `sort`
(`code:asc|name:asc`). `code` is immutable after creation.

### 7.2 Trains

| Method | Path | Purpose | Access | Request | Success | Key errors |
|---|---|---|---|---|---|---|
| GET | `/trains` | List/search trains | Public | `TrainListQuery` | 200 `TrainPage` | 400 |
| GET | `/trains/{trainId}` | Train detail | Public | — | 200 `Train` | 404 |
| POST | `/admin/trains` | Create train | R-08, R-10 | `TrainCreate` | 201 `Train` | 409 `TRAIN_NUMBER_EXISTS`, 422 |
| PATCH | `/admin/trains/{trainId}` | Update name/status | R-08, R-10 | `TrainUpdate` + `If-Match` | 200 `Train` | 404, 412, 428 |
| DELETE | `/admin/trains/{trainId}` | Retire (soft) | R-08, R-10 | — | 204 | 404, 409 `TRAIN_IN_USE` |

> **Current implementation note (2026-12-17):** the current single-role app
> implements operator train management as `POST /api/v1/operator/trains` and
> `PATCH`/`DELETE /api/v1/operator/trains/{trainId}` (`operator`/`admin`); see
> `docs/ui-ux/SCREEN_INVENTORY.md`. Create accepts validated train details and
> returns `201 Train` (`400 VALIDATION_FAILED`, `409 TRAIN_NUMBER_EXISTS`).
> `PATCH` accepts full validated train details and returns `200 Train`
> (`400 VALIDATION_FAILED`, `404 TRAIN_NOT_FOUND`, `409 TRAIN_NUMBER_EXISTS`);
> `DELETE` returns `204` or `404 TRAIN_NOT_FOUND`. Malformed train ids return
> `404 TRAIN_NOT_FOUND`. The API records the authenticated creator as
> server-owned `createdBy` and ignores any client-supplied creator value;
> `confirmedCount` and `createdAt` are also server-owned, and updates only
> change validated train details plus `updatedAt`. `GET
> /api/v1/operator/trains` and the update/delete endpoints are owner-scoped for
> `operator` users; admins see and manage all trains. Existing trains without
> `createdBy` are admin-visible only. Public `GET /api/v1/trains` excludes
> `createdBy`. `DELETE` is currently a hard delete because no schedules or trips
> exist to reference trains; this deviates from the target soft-retire contract
> above and must be revisited under change control when schedules/trips are
> modelled. The `/admin/trains` contract above remains the target model.

### 7.3 Routes and route versions

A route is the ordered pattern; a route version is the immutable published stop
sequence. **Published versions are never edited** (BR-ROUTE-01).

| Method | Path | Purpose | Access | Request | Success | Key errors |
|---|---|---|---|---|---|---|
| GET | `/routes` | List routes | Public | `RouteListQuery` | 200 `RoutePage` | 400 |
| GET | `/routes/{routeId}` | Route with current version | Public | — | 200 `Route` | 404 |
| GET | `/routes/{routeId}/versions` | Version history | Public | `RouteVersionListQuery` | 200 `RouteVersionPage` | 404 |
| GET | `/routes/{routeId}/versions/{version}` | One version with stops | Public | — | 200 `RouteVersion` | 404 |
| POST | `/admin/routes` | Create route + draft version | R-08, R-10 | `RouteCreate` | 201 `Route` | 409 `ROUTE_CODE_EXISTS`, 422 |
| PATCH | `/admin/routes/{routeId}` | Update route metadata | R-08, R-10 | `RouteUpdate` + `If-Match` | 200 `Route` | 404, 412, 428 |
| POST | `/admin/routes/{routeId}/versions` | Create draft version | R-08, R-10 | `RouteVersionCreate` | 201 `RouteVersion` | 404, 409 `DRAFT_VERSION_EXISTS`, 422 |
| PATCH | `/admin/route-versions/{versionId}` | Edit a draft version | R-08, R-10 | `RouteVersionUpdate` + `If-Match` | 200 `RouteVersion` | 404, 409 `ROUTE_VERSION_IMMUTABLE`, 412, 428 |
| POST | `/admin/route-versions/{versionId}/publication` | Publish draft | R-08, R-10 | `RouteVersionPublication` | 200 `RouteVersion` | 404, 409 `ROUTE_VERSION_NOT_DRAFT`, 422 |
| POST | `/admin/route-versions/{versionId}/retirement` | Retire published version | R-08, R-10 | `RetirementRequest` | 200 `RouteVersion` | 404, 409 `ROUTE_VERSION_IN_USE` |

`RouteVersionCreate`/`Update` body includes `stops[]`:

```json
{
  "stops": [
    { "stationId": "...", "distanceKm": 0, "arrivalOffsetMin": null, "departureOffsetMin": 0, "dayOffset": 0, "boarding": true, "alighting": false },
    { "stationId": "...", "distanceKm": 120, "arrivalOffsetMin": 115, "departureOffsetMin": 120, "dayOffset": 0, "boarding": true, "alighting": true }
  ]
}
```

Validation: 2–50 stops, unique `stationId`, contiguous `seq` assigned by the
server, strictly increasing `distanceKm` and `departureOffsetMin`, `dayOffset`
non-decreasing, first stop must allow boarding, last must allow alighting.

### 7.4 Schedules and trip generation

| Method | Path | Purpose | Access | Request | Success | Key errors |
|---|---|---|---|---|---|---|
| GET | `/schedules` | List schedules | Public | `ScheduleListQuery` | 200 `SchedulePage` | 400 |
| GET | `/schedules/{scheduleId}` | Schedule detail | Public | — | 200 `Schedule` | 404 |
| POST | `/admin/schedules` | Create schedule | R-08, R-10 | `ScheduleCreate` | 201 `Schedule` | 409 `SCHEDULE_KEY_EXISTS`, 422 |
| PATCH | `/admin/schedules/{scheduleId}` | Update calendar/status | R-08, R-10 | `ScheduleUpdate` + `If-Match` | 200 `Schedule` | 404, 409 `SCHEDULE_HAS_TRIPS`, 412, 428 |
| DELETE | `/admin/schedules/{scheduleId}` | Retire (soft) | R-08, R-10 | — | 204 | 404, 409 `SCHEDULE_IN_USE` |
| POST | `/admin/trip-generations` | Generate trips for a date range | R-08, R-10 | `TripGenerationCreate` | 202 `TripGeneration` + `Location` | 404, 422, 429 |
| GET | `/admin/trip-generations/{generationId}` | Generation status | R-08, R-10 | — | 200 `TripGeneration` | 404 |

Trip generation is asynchronous because a 60-day horizon can create thousands of
trips. The request is idempotent by `(scheduleId, fromDate, toDate)`; a duplicate
request returns the existing generation with **200**.

### 7.5 Trips (admin lifecycle)

| Method | Path | Purpose | Access | Request | Success | Key errors |
|---|---|---|---|---|---|---|
| GET | `/admin/trips` | List trips including non-scheduled | R-08, R-10 | `AdminTripListQuery` | 200 `AdminTripPage` | 400 |
| GET | `/admin/trips/{tripId}` | Trip detail with generation state | R-08, R-10 | — | 200 `AdminTripDetail` | 404 |
| PATCH | `/admin/trips/{tripId}` | Change status, platform, cutoff | R-08, R-10 | `AdminTripUpdate` + `If-Match` | 200 `AdminTripDetail` | 404, 409 `TRIP_HAS_BOOKINGS`, 412, 428 |
| GET | `/admin/trips/{tripId}/coaches` | Current composition | R-08, R-10 | — | 200 `TripCoachList` | 404 |
| PUT | `/admin/trips/{tripId}/coaches` | Replace composition | R-08, R-10 | `TripCoachReplace` + `If-Match` | 200 `TripCoachList` | 404, 409 `COACH_HAS_ACTIVE_ALLOCATIONS`, 412, 428 |
| POST | `/admin/trips/{tripId}/disruptions` | Cancel/truncate/divert a trip | R-08, R-10 | `DisruptionCreate` + idempotency | 202 `Disruption` | 404, 409 `DISRUPTION_ALREADY_OPEN`, 422 |
| GET | `/admin/disruptions/{disruptionId}` | Disruption progress | R-08, R-10 | — | 200 `Disruption` | 404 |
| POST | `/admin/disruptions/{disruptionId}/retry` | Retry failed bookings | R-08, R-10 | `DisruptionRetry` + idempotency | 202 `Disruption` | 404, 409 `DISRUPTION_NOT_FAILED` |

`TRIP_HAS_BOOKINGS` guards changes that would rewrite sold history: changing the
route version, origin/destination or stop order. Status and platform changes are
allowed with audit.

---

## 8. Trip search and availability

### 8.1 Search

| Method | Path | Purpose | Access | Request | Success | Key errors |
|---|---|---|---|---|---|---|
| GET | `/trips` | Search sellable trips | Public | `TripSearchQuery` | 200 `TripSearchPage` | 400, 422 |
| GET | `/trips/{tripId}` | Trip detail with stops | Public | — | 200 `TripDetail` | 404 |
| GET | `/trips/{tripId}/stops` | Stop list | Public | — | 200 `TripStopList` | 404 |
| GET | `/trips/{tripId}/fares` | Fare options for a segment | Public | `FareQuery` | 200 `FareOptionList` | 400, 404, 422 |
| GET | `/trips/{tripId}/availability` | Per-class availability | Public | `AvailabilityQuery` | 200 `AvailabilityResponse` | 400, 404, 422 |
| GET | `/trips/{tripId}/seat-map` | Seat-level map for a segment | Public | `SeatMapQuery` | 200 `SeatMapResponse` | 400, 404, 422 |
| GET | `/trips/{tripId}/manifest` | Trip manifest | R-04, R-06, R-08, R-10 | `ManifestQuery` | 200 `ManifestPage` | 403, 404 |

`TripSearchQuery` (required: `originStationId`, `destinationStationId`,
`serviceDate`):

| Parameter | Type | Rules |
|---|---|---|
| `originStationId` | id | Must be a boarding stop |
| `destinationStationId` | id | Must be an alighting stop after origin |
| `serviceDate` | date | `YYYY-MM-DD`; within the booking horizon |
| `departureAfter`, `departureBefore` | time | Station-local `HH:mm` window |
| `arrivalAfter`, `arrivalBefore` | time | Station-local `HH:mm` window |
| `classCode` | enum | Filter to trips with that class |
| `maxFareMinor` | integer | ≥ 0; applies to the cheapest matching class |
| `sort` | enum | `departureAt:asc` (default), `duration:asc`, `fare:asc`, `availability:desc` |
| `cursor`, `limit` | — | Pagination |

Search results are **advisory**. Each result carries `availability.asOf` and
`availability.authoritative: false`. The hold is the authoritative check
(FR-SRCH-11).

### 8.2 Availability

`AvailabilityQuery`:

| Parameter | Type | Required | Rules |
|---|---|---|---|
| `fromStationId` | id | Yes | Stop on the trip |
| `toStationId` | id | Yes | Stop after `fromStationId` |
| `classCode` | enum | No | Omit for all classes |

`AvailabilityResponse`:

```json
{
  "tripId": "...",
  "segment": { "fromSeq": 0, "toSeq": 3, "fromStationCode": "NGT", "toStationCode": "SMV" },
  "asOf": "2026-03-01T09:42:20Z",
  "authoritative": true,
  "classes": [
    {
      "classCode": "STD",
      "totalSeats": 120,
      "availableSeats": 37,
      "status": "available",
      "lowestFare": { "amountMinor": 100000, "currency": "USD" }
    }
  ]
}
```

`status`: `available`, `limited` (≤ 10% remaining), `sold_out`, `not_offered`.
`authoritative: true` means computed from live seat documents; `false` means a
read model and must be revalidated before a hold.

### 8.3 Seat map

`SeatMapQuery`: `fromStationId`, `toStationId`, optional `classCode`.

Response groups coaches and seats. A seat's `status` is **relative to the
requested segment**, not the whole trip:

```json
{
  "tripId": "...",
  "segment": { "fromSeq": 0, "toSeq": 3 },
  "asOf": "2026-03-01T09:42:20Z",
  "coaches": [
    {
      "coachCode": "C1",
      "classCode": "STD",
      "layout": "2+2",
      "seats": [
        { "seatKey": "C1/2A", "seatLabel": "2A", "status": "available", "attributes": { "window": true, "lower": false, "accessible": false } },
        { "seatKey": "C1/2B", "seatLabel": "2B", "status": "held", "attributes": { "window": false, "lower": false, "accessible": false } },
        { "seatKey": "C1/3A", "seatLabel": "3A", "status": "sold", "attributes": { "window": true, "lower": false, "accessible": false } }
      ]
    }
  ]
}
```

`status`: `available`, `held`, `sold`, `blocked`, `not_applicable`. The map is
advisory; the hold decides.

---

## 9. Holds (temporary reservations)

A **hold** is the API's reservation. It is created before payment, expires
automatically, and is converted into a booking.

| Method | Path | Purpose | Access | Request | Success | Key errors |
|---|---|---|---|---|---|---|
| POST | `/holds` | Place a hold | R-02 | `HoldCreateRequest` + idempotency | 201 `HoldResponse` + `Location` | 409 `SEAT_UNAVAILABLE`, 409 `HOLD_LIMIT_REACHED`, 422 `TRIP_NOT_SELLABLE`, 422 `BOOKING_CUTOFF_PASSED`, 422 `INVALID_SEGMENT` |
| GET | `/holds/{holdRef}` | Hold status | Owner | — | 200 `HoldResponse` | 403, 404 |
| DELETE | `/holds/{holdRef}` | Release a hold | Owner | — | 204 | 403, 404 |

### 9.1 Create hold

```json
{
  "tripId": "665f1c2a9b1e4a0012ab3400",
  "fromStationId": "...",
  "toStationId": "...",
  "classCode": "STD",
  "seatPreference": "explicit",
  "passengers": [
    { "index": 1, "category": "adult", "seatKey": "C1/2A" },
    { "index": 2, "category": "child", "seatKey": "C1/2B" }
  ],
  "quoteRef": "qte_01J..."
}
```

Rules:

1. `passengers` has 1–6 entries (Q-17); `index` values are unique and contiguous
   from 1.
2. `seatPreference: "explicit"` requires a `seatKey` on every passenger;
   `"auto"` forbids `seatKey` and lets the server assign.
3. `fromStationId` and `toStationId` must be distinct, served by the trip, and
   ordered (`fromSeq < toSeq`), with boarding/alighting allowed.
4. `classCode` must be offered on the trip and must match every seat.
5. `quoteRef`, when present, must match the trip, segment, class and passenger
   category and must not be expired.
6. The trip must be sellable: not cancelled, not departed, before the booking
   cut-off (BR-BOOK-14, BR-TRIP-05).
7. A user may hold at most the configured number of active holds; exceeding it is
   `409 HOLD_LIMIT_REACHED`.

The response returns the **authoritative** assignment and price:

```json
{
  "holdRef": "hld_01J...",
  "state": "active",
  "tripId": "...",
  "tripKey": "214:2026-03-14:out",
  "segment": { "fromSeq": 0, "toSeq": 3, "fromStationCode": "NGT", "toStationCode": "SMV" },
  "classCode": "STD",
  "items": [
    {
      "allocationId": "9f4c...",
      "passengerIndex": 1,
      "seat": { "coachCode": "C1", "seatLabel": "2A", "seatKey": "C1/2A", "classCode": "STD" },
      "fare": { "baseMinor": 100000, "taxesMinor": 0, "feesMinor": 0, "discountMinor": 0, "totalMinor": 100000, "currency": "USD" }
    }
  ],
  "total": { "baseMinor": 100000, "taxesMinor": 0, "feesMinor": 0, "discountMinor": 0, "totalMinor": 100000, "currency": "USD" },
  "expiresAt": "2026-03-01T09:52:20Z",
  "blockingUntil": "2026-03-01T09:52:20Z",
  "createdAt": "2026-03-01T09:42:20Z"
}
```

`409 SEAT_UNAVAILABLE` includes `meta.unavailable[]` listing the seats that could
not be claimed and why (`held`, `sold`, `blocked`, `not_found`). The client
should re-select, not retry blindly.

### 9.2 Hold lifecycle over HTTP

| State | `GET` returns | Client action |
|---|---|---|
| `placing` | 200, claim still in progress | Poll once after a short delay; never pay yet |
| `active` | 200, `expiresAt` in the future | Proceed to booking/payment |
| `expired` | 200, `state: "expired"` | Re-select seats |
| `released` | 200, `state: "released"` | Re-select seats |
| `consumed` | 200, `state: "consumed"`, `bookingId` | Navigate to booking |
| unknown/purged | 404 | Re-select seats |

Expiry is evaluated at read time. A hold is never returned as `active` after
`blockingUntil` has passed, even if the sweeper has not run.

---

## 10. Bookings

| Method | Path | Purpose | Access | Request | Success | Key errors |
|---|---|---|---|---|---|---|
| POST | `/bookings` | Create booking from a hold | R-02 | `BookingCreateRequest` + idempotency | 201 `BookingResponse` + `Location` | 409 `HOLD_EXPIRED`, 409 `HOLD_NOT_ACTIVE`, 409 `HOLD_ALREADY_BOOKED`, 422 `PASSENGER_LIMIT_EXCEEDED`, 422 `DUPLICATE_PASSENGER`, 422 `INVALID_PASSENGER_DATA` |
| GET | `/bookings/{bookingId}` | Booking detail | Owner, R-06, R-07, R-08, R-10 | — | 200 `BookingResponse` | 403, 404 |
| GET | `/me/bookings` | Own booking history | R-02 | `MyBookingListQuery` | 200 `BookingSummaryPage` | 400 |
| POST | `/booking-lookups` | Retrieve by PNR + contact | Public, rate-limited | `BookingLookupRequest` | 200 `BookingLookupResponse` | 404, 429 |
| POST | `/bookings/{bookingId}/confirmation` | Request confirmation after payment | Owner | `BookingConfirmationRequest` + idempotency | 200 `BookingResponse`; 202 if verifying | 409 `PAYMENT_NOT_CAPTURED`, 409 `HOLD_EXPIRED` |
| GET | `/bookings/{bookingId}/cancellation-quote` | Preview cancellation charge/refund | Owner, R-06, R-10 | — | 200 `CancellationQuote` | 403, 404 |
| POST | `/bookings/{bookingId}/cancellations` | Cancel a booking | Owner, R-06, R-10 | `CancellationCreateRequest` + idempotency | 201 `CancellationResponse` | 409 `ALREADY_CANCELLED`, 409 `QUOTE_STALE`, 422 `CANCELLATION_CUTOFF_PASSED`, 422 |
| GET | `/bookings/{bookingId}/cancellations` | Cancellation history | Owner, R-06, R-10 | `CancellationListQuery` | 200 `CancellationPage` | 403, 404 |
| GET | `/bookings/{bookingId}/payments` | Payment attempts | Owner, R-06, R-07, R-10 | `PaymentListQuery` | 200 `PaymentPage` | 403, 404 |
| GET | `/bookings/{bookingId}/tickets` | Tickets for a booking | Owner, R-04, R-06, R-10 | — | 200 `TicketList` | 403, 404 |
| GET | `/bookings/{bookingId}/refunds` | Refunds for a booking | Owner, R-06, R-07, R-10 | `RefundListQuery` | 200 `RefundPage` | 403, 404 |

### 10.1 Create booking

> **Current implementation note (2026-12-23):** a draft-save endpoint is
> implemented at `POST /api/v1/bookings` (`requireAuth`). It accepts
> `trainId` (required 24-hex id), optional `serviceDate`, `fromStationId`,
> `toStationId` and `classCode`, `contact` (`email`, `phone`, optional `name`
> defaulting to the lead passenger) and `passengers` (1–6 entries:
> `fullName`, `age`, optional `gender`, optional `idNumber`). The API looks up
> the train (unknown ids return `404 TRAIN_NOT_FOUND`), persists the booking
> with a server-owned `status: "unpaid"` and a train snapshot plus a
> server-derived `total` (`fare × passengers`), takes `accountId` from the
> session, ignores any client-supplied status, and returns `201` with
> `data.bookingId` plus a `Location` header. The response never exposes
> `_id`, `accountId` or passenger `idHash`. The raw passenger `idNumber` is
> never stored — only `idLast4` and a keyed `idHash`.
>
> A detail endpoint is implemented at `GET /api/v1/bookings/{bookingId}`
> (`requireAuth`), owner-scoped. Unknown, malformed or other accounts' bookings
> return `404 BOOKING_NOT_FOUND`; the response uses the same sanitized
> projection as creation. The web booking form saves through a Server Action
> (`web/app/(site)/trips/[trainId]/actions.ts`) and redirects on success to the
> payment review page `/bookings/[bookingId]/payment`, which shows the booking
> data and a **Pay Now** button (payment initiation is not connected yet).
> Holds, fare quotes/breakdowns, cancellation terms, payment, confirmation and
> ticketing are not yet implemented; the contract below remains the target
> model.

```json
{
  "holdRef": "hld_01J...",
  "contact": { "name": "Asha", "email": "asha@example.com", "phone": "+94771234567" },
  "passengers": [
    {
      "index": 1,
      "fullName": "Asha Perera",
      "category": "adult",
      "dateOfBirth": "1990-01-01",
      "idType": "national_id",
      "idNumber": "901234567V"
    }
  ],
  "acceptTerms": true
}
```

Rules:

1. `holdRef` must be `active` and not expired; a consumed hold is
   `409 HOLD_ALREADY_BOOKED`.
2. Passenger `index` values must exactly match the hold's indices.
3. Passenger data is validated: age bounds by category, required ID format where
   configured, no duplicate `(fullName, dateOfBirth)` in one booking.
4. `idNumber` is **write-only**: the server stores a keyed hash and `idLast4`,
   and never returns the full document number, not even to its owner.
5. `contact` must be reachable; email or phone is required (BR-BOOK-16).
6. `acceptTerms` must be `true`; the policy version is recorded server-side.
7. The booking total is copied from the hold; the client cannot supply money.

Response status is `awaiting_payment`. The booking is **not** confirmed until a
verified payment is captured and confirmation succeeds.

### 10.2 PNR lookup

`POST /booking-lookups` avoids putting a PNR and contact in a URL and lets the
server rate-limit and audit the attempt.

```json
{ "pnr": "7QK2M9", "contact": { "email": "asha@example.com" } }
```

Response is a **limited projection**: PNR, trip summary, status, passenger count,
masked passenger names, ticket availability. It never returns payment details or
full PII. A wrong contact returns **404** to avoid enumeration.

### 10.3 Cancellation quote

`GET /bookings/{bookingId}/cancellation-quote` always returns `200` for a booking
the caller may see, with eligibility expressed in the body:

```json
{
  "quoteId": "cqt_01J...",
  "bookingId": "...",
  "eligible": true,
  "reasonCode": null,
  "charge": { "amountMinor": 10000, "currency": "USD" },
  "refund": { "amountMinor": 90000, "currency": "USD" },
  "breakdown": [{ "itemId": "itm_01", "chargeMinor": 10000, "refundMinor": 90000 }],
  "policyVersionId": "...",
  "expiresAt": "2026-03-01T09:57:20Z"
}
```

If ineligible, `eligible: false` and `reasonCode` is one of
`CUTOFF_PASSED`, `ALREADY_CANCELLED`, `NOT_CONFIRMED`, `NON_REFUNDABLE`.
These values belong to `CancellationQuoteReason`, a quote enum, not to the
problem-details error catalogue; the two namespaces are distinct.
The quote is advisory and short-lived; the cancellation revalidates it.

---

## 11. Payments

| Method | Path | Purpose | Access | Request | Success | Key errors |
|---|---|---|---|---|---|---|
| POST | `/bookings/{bookingId}/payments` | Initiate a payment | Owner | `PaymentCreateRequest` + idempotency | 201 `PaymentResponse` + `Location` | 409 `BOOKING_NOT_PAYABLE`, 409 `PAYMENT_IN_PROGRESS`, 409 `PAYMENT_ALREADY_CAPTURED`, 422 `UNSUPPORTED_PAYMENT_METHOD`, 503 `GATEWAY_UNAVAILABLE` |
| GET | `/payments/{paymentId}` | Payment status | Owner, R-06, R-07, R-10 | — | 200 `PaymentResponse` | 403, 404 |
| POST | `/payments/{paymentId}/verification` | Re-check gateway status | Owner | `PaymentVerificationRequest` | 200 `PaymentResponse`; 202 if pending | 409 `PAYMENT_STATE_CONFLICT`, 503 |
| GET | `/payments/{paymentId}/receipt` | Receipt/invoice PDF | Owner | — | 200 `application/pdf` | 404, 409 `RECEIPT_NOT_AVAILABLE` |

### 11.1 Initiate payment

```json
{ "method": "card", "returnUrl": "https://app.example.com/checkout/return" }
```

The body **never** contains an amount. The server reads the authoritative booking
total (FR-PAY-02).

Response:

```json
{
  "paymentId": "pay_01J...",
  "bookingId": "...",
  "status": "pending",
  "amount": { "amountMinor": 100000, "currency": "USD" },
  "method": "card",
  "nextAction": { "type": "redirect", "url": "https://gateway.example/...", "expiresAt": "2026-03-01T09:52:20Z" },
  "createdAt": "2026-03-01T09:43:00Z",
  "expiresAt": "2026-03-01T09:52:20Z"
}
```

`nextAction` is a discriminated union:

| `type` | Fields | Meaning |
|---|---|---|
| `redirect` | `url`, `expiresAt` | Send the browser to the gateway |
| `client` | `token`, `provider` | Gateway SDK completes in-page |
| `none` | — | No further client action (e.g. bank transfer instructions) |

A second initiation for the same booking while a payment is `pending` returns
**409 `PAYMENT_IN_PROGRESS`**, not a second charge.

### 11.2 Verification and webhooks

The client may call `POST /payments/{paymentId}/verification` after returning
from the gateway. The server performs an **authoritative status lookup**, never
trusts the redirect, and may confirm the booking. The endpoint is idempotent and
safe to poll.

The gateway webhook (§15) is the primary signal. Both paths converge on the same
domain service and the same idempotency identity, so a webhook and a client
verification cannot double-confirm.

---

## 12. Cancellations and refunds

| Method | Path | Purpose | Access | Request | Success | Key errors |
|---|---|---|---|---|---|---|
| GET | `/cancellations/{cancellationId}` | Cancellation detail | Owner, R-06, R-07, R-10 | — | 200 `CancellationResponse` | 403, 404 |
| GET | `/refunds/{refundId}` | Refund status | Owner, R-06, R-07, R-10 | — | 200 `RefundResponse` | 403, 404 |
| GET | `/admin/refunds` | Refund ledger | R-07, R-10 | `RefundListQuery` | 200 `RefundPage` | 400 |
| POST | `/admin/refunds/{refundId}/decisions` | Approve/reject an exception refund | R-07, R-10 | `RefundDecisionRequest` + idempotency | 200 `RefundResponse` | 403 `SOD_VIOLATION`, 409 `REFUND_NOT_APPROVABLE`, 422 |
| POST | `/admin/refunds/{refundId}/retry` | Retry a failed refund | R-07, R-10 | `RefundRetryRequest` + idempotency | 202 `RefundResponse` | 404, 409 `REFUND_NOT_RETRYABLE` |
| GET | `/admin/reconciliation/payments` | Gateway vs ledger reconciliation | R-07, R-10 | `ReconciliationQuery` | 200 `ReconciliationReport` | 400, 503 |

### 12.1 Cancel

`POST /bookings/{bookingId}/cancellations`:

```json
{ "quoteId": "cqt_01J...", "reason": "Change of plans", "confirm": true }
```

- `quoteId` must be the unexpired quote the passenger saw; the server recomputes
  and rejects a material change with **409 `QUOTE_STALE`**.
- `confirm: true` is required; a missing confirmation is **422**.
- The response includes the cancellation, the refund (if any) and the released
  seats.
- Repeating the same idempotency key replays the result. A different key on an
  already-cancelled booking returns **409 `ALREADY_CANCELLED`**.

### 12.2 Refund decision

```json
{ "decision": "approve", "reason": "Medical exception", "approvedAmount": { "amountMinor": 90000, "currency": "USD" } }
```

Rules:

- `R-07` or `R-10`; the initiator of the refund cannot approve it (SOD-01).
- `approvedAmount` may not exceed the refundable amount; exceeding is **422
  `REFUND_AMOUNT_EXCEEDS_ELIGIBLE`**.
- A rejection requires a `reason`.
- The decision and its audit event are written in one transaction.

---

## 13. Tickets and verification

| Method | Path | Purpose | Access | Request | Success | Key errors |
|---|---|---|---|---|---|---|
| GET | `/tickets/{ticketId}` | Ticket detail | Owner, R-04, R-06, R-10 | — | 200 `TicketResponse` | 403, 404 |
| GET | `/tickets/{ticketId}/pdf` | Download ticket PDF | Owner | — | 200 `application/pdf` | 404, 409 `TICKET_NOT_DOWNLOADABLE` |
| POST | `/tickets/{ticketId}/reissue` | Reissue without a second entitlement | R-06, R-10 | `TicketReissueRequest` + idempotency | 201 `TicketResponse` | 409 `TICKET_NOT_REISSUABLE`, 409 `TICKET_ALREADY_USED` |
| GET | `/tickets/{ticketId}/scans` | Scan history | R-04, R-06, R-10 | `ScanListQuery` | 200 `ScanEventPage` | 403, 404 |
| POST | `/ticket-verifications` | Verify a ticket by code or PNR | R-04, R-10, S-05 | `TicketVerificationRequest` | 200 `TicketVerificationResponse` | 422 `VERIFICATION_IDENTIFIER_REQUIRED`, 429 |

### 13.1 Verification

```json
{
  "code": "TKT-8F2K-7QK2",
  "tripId": "...",
  "deviceId": "dev_01J...",
  "offlineId": "01J...",
  "scannedAt": "2026-03-14T02:10:00Z",
  "location": { "stationCode": "NGT", "lat": 6.9497, "lng": 80.7891 }
}
```

Exactly one of `code` or `pnr` is required. `offlineId` is the device's local
sequence id; it makes an offline replay idempotent.

Response is **200 for every verification outcome**, including invalid, because
the verification itself succeeded:

```json
{
  "verificationId": "ver_01J...",
  "outcome": "already_used",
  "checkedAt": "2026-03-14T02:10:01Z",
  "ticket": {
    "ticketNumber": "TKT-8F2K-7QK2",
    "status": "used",
    "passengerName": "Asha Perera",
    "seat": { "coachCode": "C1", "seatLabel": "2A", "seatKey": "C1/2A" },
    "segment": { "fromStationCode": "NGT", "toStationCode": "SMV" }
  },
  "message": "Ticket was already used at 2026-03-14T02:09:12Z."
}
```

`outcome`: `valid`, `already_used`, `cancelled`, `revoked`, `expired`,
`invalid`, `wrong_trip`. A `valid` outcome flips the ticket to `used` atomically;
a concurrent second scan gets `already_used`.

A verification attempt is **not** a 4xx when the ticket is invalid. It is a
successful verification with a negative outcome. 4xx is reserved for a malformed
request or a missing identifier.

---

## 14. Administration

All admin routes require MFA and are audited. Mutations that change money,
privilege or published inventory require step-up authentication
(API_AUTHORIZATION.md).

### 14.1 Users and roles

| Method | Path | Purpose | Access | Request | Success | Key errors |
|---|---|---|---|---|---|---|
| GET | `/admin/users` | List/search users | R-10 | `UserListQuery` | 200 `UserPage` | 400 |
| GET | `/admin/users/{userId}` | User detail | R-10 | — | 200 `UserDetail` | 404 |
| PATCH | `/admin/users/{userId}` | Suspend/reactivate | R-10 | `UserUpdate` + `If-Match` + step-up | 200 `UserDetail` | 404, 409 `LAST_ADMIN`, 412, 428 |
| GET | `/admin/users/{userId}/roles` | Role assignments | R-10 | — | 200 `RoleAssignmentList` | 404 |
| POST | `/admin/users/{userId}/roles` | Grant a role | R-10 + step-up | `RoleGrantRequest` + idempotency | 201 `RoleAssignment` | 404, 409 `ROLE_ALREADY_GRANTED`, 403 `SOD_VIOLATION` |
| DELETE | `/admin/users/{userId}/roles/{assignmentId}` | Revoke a role | R-10 + step-up | — | 204 | 404, 409 `LAST_ADMIN` |

### 14.2 Configuration

| Method | Path | Purpose | Access | Request | Success | Key errors |
|---|---|---|---|---|---|---|
| GET | `/admin/config` | List effective config | R-10 | `ConfigListQuery` | 200 `ConfigParameterPage` | 400 |
| GET | `/admin/config/{key}` | Current value | R-10 | — | 200 `ConfigParameter` | 404 |
| GET | `/admin/config/{key}/versions` | Version history | R-10 | `ConfigVersionQuery` | 200 `ConfigParameterPage` | 404 |
| PUT | `/admin/config/{key}` | Create a new effective version | R-10 + step-up | `ConfigParameterUpsert` + `If-Match` | 200 `ConfigParameter`; 201 if first | 404, 409 `CONFIG_VERSION_CONFLICT`, 412, 428 |

Configuration changes are **new versions**, never in-place edits. The audit
event and the new version are written in one transaction.

### 14.3 Audit

| Method | Path | Purpose | Access | Request | Success | Key errors |
|---|---|---|---|---|---|---|
| GET | `/admin/audit-events` | Query audit trail | R-10; others see own actions only | `AuditListQuery` | 200 `AuditEventPage` | 400, 403 |
| GET | `/admin/audit-events/{auditId}` | One audit event | R-10; actor sees own | — | 200 `AuditEvent` | 403, 404 |
| GET | `/admin/audit-events/integrity` | Hash-chain verification status | R-10 | — | 200 `AuditIntegrityReport` | 503 |

### 14.4 Fares and cancellation policies

| Method | Path | Purpose | Access | Request | Success | Key errors |
|---|---|---|---|---|---|---|
| GET | `/admin/fare-versions` | List fare versions | R-10 | `FareVersionListQuery` | 200 `FareVersionPage` | 400 |
| POST | `/admin/fare-versions` | Create a draft fare version | R-10 | `FareVersionCreate` | 201 `FareVersion` | 409 `FARE_VERSION_EXISTS`, 422 |
| GET | `/admin/fare-versions/{fareVersionId}` | Fare version detail | R-10 | — | 200 `FareVersion` | 404 |
| PATCH | `/admin/fare-versions/{fareVersionId}` | Edit a draft | R-10 | `FareVersionUpdate` + `If-Match` | 200 `FareVersion` | 404, 409 `FARE_VERSION_IMMUTABLE`, 412, 428 |
| POST | `/admin/fare-versions/{fareVersionId}/activation` | Activate a version | R-10 + step-up | `ActivationRequest` | 200 `FareVersion` | 404, 409 `FARE_VERSION_NOT_DRAFT` |
| GET | `/admin/cancellation-policies` | List policy versions | R-10 | `PolicyListQuery` | 200 `PolicyVersionPage` | 400 |
| POST | `/admin/cancellation-policies` | Create a draft policy | R-10 | `PolicyVersionCreate` | 201 `PolicyVersion` | 409, 422 |
| GET | `/admin/cancellation-policies/{policyVersionId}` | Policy detail | R-10 | — | 200 `PolicyVersion` | 404 |
| POST | `/admin/cancellation-policies/{policyVersionId}/activation` | Activate a policy | R-10 + step-up | `ActivationRequest` | 200 `PolicyVersion` | 404, 409 `POLICY_NOT_DRAFT` |

Refund slabs are supplied by business policy (Q-41). The API stores and applies
them; it does not invent them.

### 14.5 Reports and imports

| Method | Path | Purpose | Access | Request | Success | Key errors |
|---|---|---|---|---|---|---|
| GET | `/admin/reports/daily-sales` | Daily sales and refunds | R-07, R-08, R-10 | `DailySalesQuery` | 200 `DailySalesReport` | 400, 403 |
| GET | `/admin/reports/refunds` | Refund ageing and totals | R-07, R-10 | `RefundReportQuery` | 200 `RefundReport` | 400, 403 |
| GET | `/admin/dashboard/summary` | Operational dashboard metrics | R-06, R-07, R-08, R-10 | `DashboardQuery` | 200 `DashboardSummary` | 400, 403 |
| POST | `/admin/imports` | Start a timetable/fare import | R-08, R-10 | `ImportCreate` (JSON or multipart) | 202 `ImportJob` | 413 `PAYLOAD_TOO_LARGE`, 415, 422 |
| GET | `/admin/imports/{importId}` | Import status | R-08, R-10 | — | 200 `ImportJob` | 404 |

Reports read from read models, not from the hot inventory collections. A report
may be seconds stale; it is labelled with `asOf`.

---

## 15. Webhooks, health and documentation

### 15.1 Payment webhook

| Method | Path | Purpose | Access | Success | Errors |
|---|---|---|---|---|---|
| POST | `/webhooks/payments/{gateway}` | Receive a gateway event | S-01, signature | 200 `WebhookAck` | 400 `INVALID_PAYLOAD`, 401 `INVALID_SIGNATURE`, 429, 503 |

Headers:

| Header | Required | Purpose |
|---|---|---|
| `X-Gateway-Signature` | Yes | HMAC over `timestamp + "." + rawBody` |
| `X-Gateway-Timestamp` | Yes | Unix seconds; reject outside ±300 s |
| `X-Gateway-Event-Id` | Yes | Idempotency identity |

Rules:

1. The raw body is verified **before** parsing.
2. An invalid signature is `401`; an unknown gateway is `404`.
3. A duplicate `(gateway, eventId)` returns `200` and does nothing.
4. The event is recorded durably before processing; processing may be
   asynchronous.
5. The handler never confirms a booking without a verified captured status.
6. A gateway retry after `503` must be safe; the event id makes it so.

### 15.2 Health and readiness

| Method | Path | Purpose | Access | Success | Failure |
|---|---|---|---|---|---|
| GET | `/healthz` | Liveness | Public/internal | 200 `HealthResponse` | 500 only if the process is unhealthy |
| GET | `/readyz` | Readiness (DB reachable) | Public/internal | 200 `ReadinessResponse` | 503 |

These are **unversioned** (`/healthz`, `/readyz`, not `/api/v1/...`) because
probes are infrastructure, not API contract. They return no secrets, hostnames or
versions beyond a build id.

### 15.3 OpenAPI and docs

| Method | Path | Purpose | Access | Success |
|---|---|---|---|---|
| GET | `/api/v1/openapi.json` | Generated OpenAPI 3.1.1 document | Public or restricted (Q-84) | 200 `application/json` |
| GET | `/api/v1/docs` | Interactive reference (Scalar) | Public or restricted (Q-84) | 200 `text/html` |

The document is a **build artifact**, not generated per request. It is served with
`Cache-Control: public, max-age=300` and an `ETag`.

## 16. Zod contract architecture

### 16.1 Package and ownership

Contracts live in one browser-safe package and are consumed by the API, the web
app, the jobs and the tests (ADR-013).

```
packages/contracts/
├── src/
│   ├── primitives/     ids, money, time, enums, pnr, seat-key, trip-key
│   ├── common/         page envelope, problem details, headers, sort
│   ├── auth/           me, session, permission, traveller
│   ├── reference/      station, train, route, route-version, schedule
│   ├── inventory/      trip, stop, fare, availability, seat-map
│   ├── reservation/    hold
│   ├── commercial/     booking, payment, cancellation, refund
│   ├── fulfilment/     ticket, scan, verification
│   ├── admin/          user, role, config, audit, report, import
│   ├── endpoints/      operation definitions: method, path, schemas
│   └── index.ts
├── openapi/            generated document (build artifact, committed)
└── package.json
```

Rules:

1. `packages/contracts` imports only `zod`. No Node built-ins, no database
   driver, no Express types. It must run in a browser.
2. The API may import contracts; the web app may import contracts; neither may
   import the other's internals.
3. A schema used for a request is used **unchanged** by the API at runtime and
   by the generator at build time. No second definition, no hand-written mirror.

### 16.2 Naming conventions

| Suffix | Meaning | Example |
|---|---|---|
| *(none)* | Full resource as returned | `Station`, `Booking` |
| `Summary` | Reduced list item | `BookingSummary` |
| `Ref` | Minimal reference `{ id, label }` | `StationRef` |
| `Create` | `POST` collection body | `StationCreate` |
| `Update` | `PATCH` body, all optional, at least one | `StationUpdate` |
| `Replace` | `PUT` body, full representation | `TripCoachReplace` |
| `ListQuery` | Validated query string | `TripSearchQuery` |
| `Page` | `{ data, page }` envelope | `StationPage` |
| `Request` | Action body that is not CRUD | `HoldCreateRequest` |
| `Response` | Action result | `HoldResponse` |
| `Problem` | Error body | `Problem` |

Component names in OpenAPI are identical to the Zod schema name via
`.meta({ id })`. There is no mapping table to maintain.

### 16.3 Shared primitives

These are defined once and referenced everywhere. Values in **bold** are
constraints the server enforces.

| Primitive | Wire type | Rules |
|---|---|---|
| `ObjectIdString` | string | **24 lowercase hex** |
| `PrefixedId` | string | **`<prefix>_<26-char Crockford base32>`**, e.g. `hld_01J…` |
| `Money` | object | `amountMinor` **integer ≥ 0**, `currency` **`^[A-Z]{3}$`** |
| `Instant` | string | RFC 3339 UTC, `Z` suffix, **second or millisecond precision** |
| `ServiceDate` | string | **`YYYY-MM-DD`**, real calendar date |
| `LocalTime` | string | **`HH:mm`**, 00:00–23:59 |
| `DurationSeconds` | integer | **≥ 0** |
| `Pnr` | string | **6 chars**, alphabet excludes `0 O 1 I L` |
| `StationCode` | string | **2–8 uppercase alphanumeric** |
| `SeatKey` | string | **`<coachCode>/<seatLabel>`**, 1–16 chars each |
| `TripKey` | string | **`<trainNumber>:<YYYY-MM-DD>:<direction>`**, direction is `out`, `in` or `loop` |
| `TicketNumber` | string | **`TKT-<4>-<4>`**, Crockford base32 groups |
| `Cursor` | string | **base64url**, ≤ 512 chars |
| `IdempotencyKey` | string | **16–128 printable ASCII** |
| `CorrelationId` | string | **≤ 128 chars**, `[A-Za-z0-9._:-]` |
| `Locale` | string | **BCP 47**, e.g. `en`, `en-LK` |
| `Phone` | string | **E.164**, `^\+[1-9]\d{7,14}$` |
| `Email` | string | RFC 5322 practical subset, ≤ 254 chars |

Zod 4 provides `z.iso.datetime()`, `z.iso.date()`, `z.email()`, `z.int()` and
`z.literal()`. The contracts use those rather than deprecated string-chain
validators, because the generator reads their metadata reliably.

### 16.4 Envelope and pagination schemas

```ts
// Contract shape — not shipped code.
const PageMeta = z.looseObject({
  nextCursor: z.string().nullable(),
  hasMore: z.boolean(),
  limit: z.int().min(1).max(200),
  total: z.int().min(0).optional(),   // admin tables only
});

const pageOf = <T extends z.ZodType>(item: T) =>
  z.looseObject({ data: z.array(item).max(200), page: PageMeta });

const ListQuery = z.strictObject({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().max(512).optional(),
  sort: z.string().max(64).optional(),
});
```

`pageOf` is the only way a list response is declared. An endpoint that returns
`{ items, total, offset }` is a contract violation. Admin list schemas extend
`ListQuery` with `limit` up to 200; public lists stay at 100.

### 16.5 Request strictness versus response tolerance

| Direction | Constructor | Unknown fields | Reason |
|---|---|---|---|
| Request body | `z.strictObject` | **Rejected** (`400 UNKNOWN_FIELD`) | A typo must not be silently ignored |
| Query string | `z.strictObject` | **Rejected** (`400 UNKNOWN_QUERY_PARAMETER`) | Matches §6.3 |
| Response body | `z.looseObject` | **Allowed** | Additive growth inside v1 (§2.3) |
| Webhook body | `z.looseObject` | Allowed | Gateways add fields without notice |

A strict request schema and a loose response schema for the same resource are
**different schemas**. `StationCreate` is not `Station`.

### 16.6 Unions and discriminated unions

Closed choices are `z.discriminatedUnion`, which the generator renders as
`oneOf` with a `discriminator`:

| Union | Discriminator | Variants |
|---|---|---|
| `PaymentNextAction` | `type` | `redirect`, `client`, `none` |
| `PaymentStatus` | — | `initiated`, `pending`, `authorised`, `captured`, `failed`, `cancelled`, `partially_refunded`, `refunded` |
| `HoldState` | — | `placing`, `active`, `expired`, `released`, `consumed` |
| `VerificationOutcome` | — | `valid`, `already_used`, `cancelled`, `revoked`, `expired`, `invalid`, `wrong_trip` |
| `RefundStatus` | — | `requested`, `approved`, `submitted`, `completed`, `failed`, `rejected` |
| `DisruptionType` | — | `cancellation`, `truncation`, `diversion` |

A `oneOf` without a discriminator is avoided: it produces ambiguous client
types and slow validation.

### 16.7 Rules that Zod cannot put into OpenAPI

JSON Schema cannot express most cross-field rules. Zod enforces them with
`.superRefine`; OpenAPI documents them in `description` and the endpoint
declares the failure code. The **server is the enforcement point**; the spec is
documentation.

| Rule | Schema-level? | Enforced at | Error |
|---|---|---|---|
| `fromStationId !== toStationId` | No | Zod refine + domain | `422 INVALID_SEGMENT` |
| `fromSeq < toSeq`, both on the trip | No | Domain | `422 INVALID_SEGMENT` |
| Passenger `index` unique and contiguous from 1 | No | Zod refine | `422 VALIDATION_FAILED` |
| `seatPreference: explicit` ⇒ every `seatKey` present | No | Zod refine | `422 VALIDATION_FAILED` |
| `seatPreference: auto` ⇒ no `seatKey` | No | Zod refine | `422 VALIDATION_FAILED` |
| `acceptTerms === true` | Yes | `z.literal(true)` | `422 TERMS_NOT_ACCEPTED` |
| `dateOfBirth` consistent with `category` | No | Domain | `422 INVALID_PASSENGER_DATA` |
| `approvedAmount ≤ eligible` | No | Domain | `422 REFUND_AMOUNT_EXCEEDS_ELIGIBLE` |
| `If-Match` present on versioned PATCH | Header | Middleware | `428 PRECONDITION_REQUIRED` |

**Rule:** a refinement must never be the *only* guard for money, seats or
identity. The domain re-checks it against persisted state.

### 16.8 No transforms in shared contracts

Contracts describe the wire format literally. `.transform`, `.pipe` and
date-object coercion are forbidden in shared schemas because:

- the generator cannot represent both input and output cleanly;
- the web app would receive a different type from the one on the wire;
- a transform hides a business rule inside a parser.

The only exception is `z.coerce` on **query-string scalars** (`limit`, booleans,
numeric filters), because HTTP query values are always strings.

Formatting (dates, currency, seat labels) belongs to the UI, not the contract.

### 16.9 Schema catalogue

Every schema below is a named component in the generated document.

| Domain | Schemas |
|---|---|
| Common | `Problem`, `FieldError`, `PageMeta`, `Money`, `SortDirection`, `IfMatchHeader` |
| Auth | `Me`, `MeUpdate`, `SessionSummary`, `Permission`, `Traveller`, `TravellerCreate`, `TravellerUpdate`, `ExportRequest`, `ExportJob` |
| Stations | `Station`, `StationRef`, `StationCreate`, `StationUpdate`, `StationListQuery`, `StationPage` |
| Trains | `Train`, `TrainCreate`, `TrainUpdate`, `TrainListQuery`, `TrainPage` |
| Routes | `Route`, `RouteVersion`, `RouteStop`, `RouteCreate`, `RouteUpdate`, `RouteVersionCreate`, `RouteVersionUpdate`, `RouteVersionPublication`, `RetirementRequest`, `RouteListQuery`, `RoutePage`, `RouteVersionPage` |
| Schedules | `Schedule`, `ScheduleCreate`, `ScheduleUpdate`, `ScheduleListQuery`, `SchedulePage`, `TripGenerationCreate`, `TripGeneration` |
| Trips | `TripSummary`, `TripDetail`, `TripStop`, `TripSearchQuery`, `TripSearchPage`, `AdminTripDetail`, `AdminTripUpdate`, `AdminTripListQuery`, `AdminTripPage`, `TripCoach`, `TripCoachList`, `TripCoachReplace`, `DisruptionCreate`, `Disruption`, `DisruptionRetry` |
| Fares | `FareOption`, `FareOptionList`, `FareQuery`, `FareVersion`, `FareVersionCreate`, `FareVersionUpdate` |
| Availability | `AvailabilityQuery`, `AvailabilityResponse`, `ClassAvailability`, `SeatMapQuery`, `SeatMapResponse`, `CoachMap`, `SeatMapEntry` |
| Holds | `HoldCreateRequest`, `HoldResponse`, `HoldItem`, `HoldState`, `HoldSegment` |
| Bookings | `BookingCreateRequest`, `BookingResponse`, `BookingItemView`, `BookingSummary`, `BookingSummaryPage`, `BookingLookupRequest`, `BookingLookupResponse`, `BookingConfirmationRequest`, `MyBookingListQuery`, `PassengerInput`, `PassengerView`, `Contact` |
| Payments | `PaymentCreateRequest`, `PaymentResponse`, `PaymentStatus`, `PaymentNextAction`, `PaymentVerificationRequest`, `PaymentListQuery`, `PaymentPage` |
| Cancellations | `CancellationQuote`, `CancellationQuoteReason`, `CancellationCreateRequest`, `CancellationResponse`, `CancellationPage` |
| Refunds | `RefundResponse`, `RefundDecisionRequest`, `RefundRetryRequest`, `RefundListQuery`, `RefundPage`, `RefundStatus` |
| Tickets | `TicketResponse`, `TicketList`, `TicketReissueRequest`, `ScanEvent`, `ScanEventPage`, `TicketVerificationRequest`, `TicketVerificationResponse`, `VerificationOutcome` |
| Admin | `UserSummary`, `UserDetail`, `UserUpdate`, `RoleAssignment`, `RoleGrantRequest`, `RoleAssignmentList`, `ConfigParameter`, `ConfigParameterUpsert`, `AuditEvent`, `AuditEventPage`, `AuditIntegrityReport`, `PolicyVersion`, `PolicyVersionCreate`, `ActivationRequest`, `DailySalesReport`, `RefundReport`, `DashboardSummary`, `ImportCreate`, `ImportJob`, `ReconciliationReport` |
| Webhooks | `WebhookAck`, `WebhookEvent` |
| Health | `HealthResponse`, `ReadinessResponse` |

### 16.10 Reuse boundaries

| Reused by | Schema | Rule |
|---|---|---|
| Web form and API | `HoldCreateRequest`, `BookingCreateRequest` | Identical validation; form-only rules stay in the form |
| Web and API | All response schemas | One definition |
| Jobs and API | Domain enums and `TripKey` | Imported from contracts |
| Tests and API | Every schema | Tests assert the documented examples parse |

The web app must not define a parallel `Booking` interface. If a screen needs a
projection, it is a named schema (`BookingSummary`), not an ad-hoc type.

### 16.11 Core response shapes

These are the projections the API returns. They are **not** the database
documents: internal fields (`_id`, `accountId`, `idHash`, `schemaVersion`,
`operatorId`) are never exposed, and money is always a `Money` object.

**`BookingResponse`**

| Field | Type | Notes |
|---|---|---|
| `bookingId` | string | ObjectId as string |
| `pnr` | string or null | Null until `confirmed` |
| `status` | enum | `pending`, `awaiting_payment`, `confirmed`, `cancelled`, `expired` |
| `trip` | object | `{ tripId, tripKey, serviceDate, trainNumber, routeCode }` |
| `segment` | object | `{ fromSeq, toSeq, fromStationCode, toStationCode, departureAt, arrivalAt }` |
| `contact` | object | `{ name, email, phone }`; masked for staff |
| `items` | array | `BookingItemView[]`, 1–6 |
| `totals` | object | `{ baseMinor, taxesMinor, feesMinor, discountMinor, totalMinor, currency }` |
| `payment` | object or null | `{ paymentId, status, capturedAmountMinor, capturedAt }` |
| `cancellation` | object or null | `{ cancellationId, cancelledAt, refundId }` |
| `expiresAt` | instant or null | Payment deadline while `awaiting_payment` |
| `createdAt`, `updatedAt` | instant | |
| `confirmedAt` | instant or null | |

**`BookingItemView`**

| Field | Type | Notes |
|---|---|---|
| `itemId` | string | `itm_01` style |
| `seq` | integer | 1-based |
| `passenger` | object | `{ fullName, category, dateOfBirth, idType, idLast4 }` |
| `seat` | object | `{ coachCode, seatLabel, seatKey, classCode }` |
| `segment` | object | Item-level segment snapshot |
| `fare` | object | `{ baseMinor, taxesMinor, feesMinor, discountMinor, totalMinor, currency }` |
| `status` | enum | `pending`, `confirmed`, `cancelled`, `refunded` |
| `ticketId` | string or null | Present once issued |

**`PaymentResponse`**

| Field | Type | Notes |
|---|---|---|
| `paymentId` | string | Prefixed id |
| `bookingId` | string | |
| `status` | enum | `initiated`, `pending`, `authorised`, `captured`, `failed`, `cancelled`, `partially_refunded`, `refunded` |
| `amount` | Money | Authoritative booking total |
| `method` | enum | `card`, `wallet`, `bank_transfer` (Q-27) |
| `nextAction` | union | `PaymentNextAction` |
| `failureCode` | string or null | Gateway-independent code |
| `refundedAmount` | Money or null | |
| `createdAt`, `expiresAt` | instant | |
| `capturedAt` | instant or null | |

**`TicketResponse`**

| Field | Type | Notes |
|---|---|---|
| `ticketId` | string | |
| `ticketNumber` | string | `TKT-<4>-<4>` |
| `bookingId` | string | |
| `status` | enum | `issued`, `used`, `cancelled`, `refunded`, `revoked`, `expired` |
| `passenger` | object | `{ fullName, category }` |
| `trip` | object | `{ tripId, tripKey, serviceDate, trainNumber }` |
| `segment` | object | `{ fromSeq, toSeq, fromStationCode, toStationCode }` |
| `seat` | object | `{ coachCode, seatLabel, seatKey, classCode }` |
| `verification` | object | `{ code, qrPayloadVersion }`; never a signing secret |
| `pdfAvailable` | boolean | |
| `issuedAt`, `usedAt`, `revokedAt` | instant or null | |

**`RefundResponse`**

| Field | Type | Notes |
|---|---|---|
| `refundId` | string | |
| `bookingId` | string | |
| `paymentId` | string | |
| `cancellationId` | string or null | Null for compensation refunds |
| `status` | enum | `requested`, `approved`, `submitted`, `completed`, `failed`, `rejected` |
| `amount` | Money | |
| `allocations` | array | `{ itemId, amountMinor }`, sums to `amount` |
| `reason` | string or null | Decision or failure reason |
| `retryable` | boolean | Matches `status = failed` and attempts remaining |
| `requestedAt`, `completedAt` | instant or null | |

**`TripSummary`**

| Field | Type | Notes |
|---|---|---|
| `tripId` | string | |
| `tripKey` | string | `{trainNumber}:{serviceDate}:{direction}` |
| `train` | object | `{ number, name }` |
| `route` | object | `{ routeId, code, name }` |
| `serviceDate` | date | `YYYY-MM-DD` |
| `direction` | enum | `out`, `in`, `loop` |
| `departure` | object | `{ stationCode, stationName, at, dayOffset }` |
| `arrival` | object | `{ stationCode, stationName, at, dayOffset }` |
| `durationSeconds` | integer | |
| `classes` | array | `{ classCode, name, lowestFare, availability }` |
| `availability` | object | `{ availableSeats, status, asOf, authoritative }` |
| `status` | enum | `scheduled`, `boarding`, `departed`, `completed`, `cancelled`, `truncated` |

`availability.authoritative` is `false` on search results and `true` only on the
availability endpoint. The hold remains the authoritative reservation decision.

---

## 17. Validation rules

### 17.1 Four layers

| Layer | Owner | Checks | Failure |
|---|---|---|---|
| L0 Edge | Vercel/Express | Body ≤ 1 MB, content type, JSON syntax, TLS, header size | `413`, `415`, `400 MALFORMED_JSON` |
| L1 Contract | Zod in `packages/contracts` | Types, formats, ranges, required fields, unknown fields, cross-field refinements | `400 VALIDATION_FAILED` / `400 UNKNOWN_FIELD` |
| L2 Domain | `packages/core` | Invariants, state transitions, authorization, pricing, policy | `403`, `404`, `409`, `422` |
| L3 Persistence | MongoDB | Document validator, unique index, conditional write, transaction | `409` after mapping |

L1 never queries the database. L2 never trusts L1 for business facts. L3 is the
last line for uniqueness and overlap; it is never the first.

### 17.2 Which layer owns which rule

| Rule | L1 | L2 | L3 |
|---|---|---|---|
| Field present and correct type | ✅ | | |
| PNR alphabet and length | ✅ | | |
| Email/phone shape | ✅ | | |
| `limit` within 1–100 | ✅ | | |
| Passenger count 1–6 (Q-17) | ✅ | ✅ | |
| `fromSeq < toSeq` | ✅ | ✅ | |
| Trip is sellable and not departed | | ✅ | |
| Booking cut-off | | ✅ | |
| Seat interval does not overlap | | ✅ | ✅ |
| Hold is active and unexpired | | ✅ | ✅ |
| Payment amount equals booking total | | ✅ | |
| Refund ≤ eligible | | ✅ | |
| Caller owns the booking | | ✅ | |
| One refund per `(paymentId, scopeKey)` | | ✅ | ✅ |
| Role and step-up | | ✅ | |

### 17.3 Server-authoritative fields

These are **never** accepted from a client, on any endpoint. If present in a
request body, the strict schema rejects them.

| Field | Source of truth |
|---|---|
| `total`, `fare`, `taxes`, `fees`, `discount` | Fare engine |
| `status` of booking, payment, ticket, refund | State machine |
| `pnr`, `ticketNumber`, `bookingRef` | Server generator |
| Seat assignment when `seatPreference: auto` | Seat allocator |
| `expiresAt`, `blockingUntil` | Hold policy + server clock |
| `refund.amount` | Cancellation policy |
| `availableSeats` | Live seat documents |
| `createdAt`, `updatedAt`, `version` | Persistence |
| `userId`, `roles`, `permissions` | Better Auth + role store |

A request that tries to set one of these is `400 UNKNOWN_FIELD` (strict object),
not silently ignored.

### 17.4 Normalisation before validation

| Input | Normalisation | Note |
|---|---|---|
| Email | Trim, lowercase | Stored canonical; display preserves nothing |
| Phone | Trim, require `+`, strip spaces/dashes | E.164 only |
| Station code | Trim, uppercase | Case-insensitive input, canonical output |
| Names | Trim, collapse internal whitespace, NFC | Never case-fold for identity |
| PNR | Trim, uppercase | Alphabet excludes confusables |
| Idempotency key | Trim; reject whitespace inside | Hash the canonical body |
| Query enums | Lowercase | Reject unknown values |

Normalisation happens **before** the idempotency body hash so that a cosmetic
difference does not create a second logical request.

### 17.5 Hard limits

| Limit | Value | Enforced at | Failure |
|---|---|---|---|
| JSON body | 1 MB | L0 | `413 PAYLOAD_TOO_LARGE` |
| Import upload | 10 MB | L0 | `413 PAYLOAD_TOO_LARGE` |
| Passengers per booking | 6 (Q-17) | L1 | `422 PASSENGER_LIMIT_EXCEEDED` |
| Stops per route version | 50 (Q-77) | L1 | `422 VALIDATION_FAILED` |
| Public page size | 100 | L1 | `400 VALIDATION_FAILED` |
| Admin page size | 200 | L1 | `400 VALIDATION_FAILED` |
| String fields | 1–256 chars unless stated | L1 | `400 VALIDATION_FAILED` |
| Free-text reason | ≤ 1,000 chars | L1 | `400 VALIDATION_FAILED` |
| Array of seat keys | ≤ 6 | L1 | `400 VALIDATION_FAILED` |
| Header value | ≤ 8 KB | L0 | `400` |

### 17.6 Validation error shape

L1 failures return every field error, not the first, using JSON Pointer:

```json
{
  "type": "urn:railway:error:validation-failed",
  "title": "Request validation failed",
  "status": 400,
  "code": "VALIDATION_FAILED",
  "correlationId": "req_01J...",
  "retryable": false,
  "errors": [
    { "pointer": "/passengers/0/dateOfBirth", "code": "INVALID_FORMAT", "message": "Expected YYYY-MM-DD." },
    { "pointer": "/contact/email", "code": "REQUIRED", "message": "Email or phone is required." }
  ]
}
```

`pointer` is an RFC 6901 JSON Pointer into the **request body**, or `#/query/limit`
for query parameters. The web app maps it directly to a form field. `message` is
for humans; `code` is for programs. The full catalogue is in
`API_ERROR_FORMAT.md`.

---

## 18. Query parameter catalogue

### 18.1 Common parameters

| Parameter | Type | Default | Applies to | Rules |
|---|---|---|---|---|
| `limit` | integer | 20 | Every list | 1–100 public, 1–200 admin |
| `cursor` | string | — | Every cursor list | Opaque; invalid → `400 INVALID_CURSOR` |
| `sort` | enum | endpoint default | Every list | Allow-listed; unknown → `400 INVALID_SORT` |
| `page` | integer | 1 | Offset lists only | ≥ 1; admin audit/users/config |
| `pageSize` | integer | 25 | Offset lists only | 1–200 |
| `q` | string | — | Searchable lists | 1–100 chars, trimmed |
| `from`, `to` | instant/date | — | Range filters | Half-open `[from, to)` |

### 18.2 Per-endpoint allow-list

| Endpoint | Filters | Sorts |
|---|---|---|
| `GET /stations` | `q`, `status`, `country` | `code:asc`, `name:asc` |
| `GET /trains` | `q`, `status`, `classCode` | `number:asc`, `name:asc` |
| `GET /routes` | `q`, `status`, `originStationId`, `destinationStationId` | `code:asc`, `name:asc` |
| `GET /routes/{id}/versions` | `status` | `version:desc`, `effectiveFrom:desc` |
| `GET /schedules` | `routeId`, `trainId`, `status`, `serviceDate` | `code:asc`, `departureOffsetMin:asc` |
| `GET /trips` | `originStationId`, `destinationStationId`, `serviceDate`, `departureAfter`, `departureBefore`, `arrivalAfter`, `arrivalBefore`, `classCode`, `maxFareMinor` | `departureAt:asc`, `duration:asc`, `fare:asc`, `availability:desc` |
| `GET /admin/trips` | `serviceDate`, `status`, `routeId`, `trainId`, `generationId` | `departureAt:asc` or `departureAt:desc` |
| `GET /me/bookings` | `status`, `serviceDateFrom`, `serviceDateTo`, `tripId` | `createdAt:desc`, `departureAt:asc` |
| `GET /bookings/{id}/payments` | `status`, `method` | `createdAt:desc` |
| `GET /bookings/{id}/refunds` | `status` | `createdAt:desc` |
| `GET /bookings/{id}/cancellations` | `status` | `createdAt:desc` |
| `GET /tickets/{id}/scans` | `outcome`, `deviceId`, `from`, `to` | `scannedAt:desc` |
| `GET /admin/users` | `q`, `role`, `status`, `mfaEnabled` | `createdAt:desc`, `email:asc` (offset) |
| `GET /admin/audit-events` | `actorId`, `action`, `resourceType`, `resourceId`, `from`, `to`, `outcome` | `occurredAt:desc` (offset) |
| `GET /admin/config` | `namespace`, `key`, `effectiveAt` | `key:asc` (offset) |
| `GET /admin/refunds` | `status`, `from`, `to`, `bookingId`, `paymentId` | `createdAt:desc`, `amountMinor:desc` |
| `GET /admin/imports` | `status`, `type`, `from`, `to` | `createdAt:desc` (offset) |

### 18.3 Rules

1. Unknown parameter → **400 `UNKNOWN_QUERY_PARAMETER`**.
2. Repeated scalar parameter (`?status=a&status=b`) → **400 `DUPLICATE_PARAMETER`**;
   lists are comma-separated.
3. Empty value (`?q=`) is treated as absent only where documented; otherwise
   **400**.
4. `sort` is `field:direction`; multiple sorts are comma-separated only where the
   endpoint declares them.
5. Filters compose with **AND**; values inside one filter compose with **OR**.
6. A cursor is bound to its filter and sort. Changing either → **400
   `INVALID_CURSOR`**.
7. `serviceDate` is required for trip search; it is never defaulted to today,
   because "today" depends on the station's timezone.

---

## 19. Frontend API client consumption

### 19.1 Generation pipeline

```
packages/contracts (Zod)
   └─ build ─► openapi/railway.v1.json (OpenAPI 3.1.1)
                 ├─► apps/web/lib/api/schema.d.ts      (openapi-typescript)
                 └─► apps/web/lib/api/client.ts        (openapi-fetch + config)
```

| Artifact | Tool | Committed? |
|---|---|---|
| OpenAPI document | `zod-openapi` | Yes, for diff review |
| Path/type declarations | `openapi-typescript` | Yes, generated |
| Typed fetch client | `openapi-fetch` | Yes, thin wrapper |
| Hand-written types | none | — |

`openapi-typescript` and `openapi-fetch` are chosen because they are maintained,
have no runtime dependency beyond `fetch`, and generate **types plus a thin
client** rather than a framework-specific SDK. The query cache wraps the client;
the client knows nothing about React.

Rejected: a generated hooks library (e.g. Orval) because it couples the contract
artifact to one data-fetching library and duplicates cache policy in generated
code.

### 19.2 Layers in the web app

| Layer | Responsibility | May contain |
|---|---|---|
| `lib/api/client.ts` | Base URL, credentials, CSRF, correlation id, problem parsing | Transport only |
| `lib/api/endpoints/*.ts` | One function per operation, typed request/response | No React |
| `features/*/queries.ts` | Query keys, `staleTime`, invalidation, polling | Cache policy |
| `features/*/mutations.ts` | Idempotency key, optimistic update, error mapping | User intent |
| Components | Render, forms, empty/error states | No `fetch` |

Components never call `fetch` directly and never build a URL by string
concatenation. A path is either generated or absent.

### 19.3 Client construction

```ts
// Contract shape — not shipped code.
const client = createClient<paths>({
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL, // "/api/v1" in the browser
  credentials: "include",
  headers: { Accept: "application/json" },
});
```

| Concern | Browser | Next.js server |
|---|---|---|
| Base URL | `/api/v1` (same origin) | Absolute origin, same region |
| Credentials | Session cookie, `SameSite=Lax` | Forward the incoming `Cookie` header |
| CSRF | `X-CSRF-Token` on unsafe methods | Not applicable to server-to-server GET; mutations are browser-originated |
| Correlation | Generate per user action | Generate per request |
| Caching | Query cache only | `fetch` cache disabled for personal data |

### 19.4 Authentication and authorization on the client

1. `GET /me` runs once per session and populates the permission summary.
2. Navigation and buttons are hidden by `permissions`, but every request is
   still authorized server-side.
3. `401` → clear session state, redirect to sign-in with a `returnTo` that is
   validated as a relative path.
4. `403 STEP_UP_REQUIRED` → open the step-up dialog and retry once with the
   fresh session; never loop.
5. `403` on a resource → show "not available", not "forbidden", to avoid
   leaking existence.
6. The client never decodes a token, never reads a role from a cookie, and never
   trusts a `userId` from local storage.

### 19.5 Error handling on the client

| Server signal | Client behaviour |
|---|---|
| `errors[].pointer` | Map to the form field via React Hook Form `setError` |
| `code: SEAT_UNAVAILABLE` | Re-open the seat map, mark `meta.unavailable[]`, do not retry |
| `code: HOLD_EXPIRED` | Start a new hold flow, preserve passenger data |
| `code: QUOTE_STALE` | Refresh the quote, show the new charge |
| `code: IDEMPOTENCY_IN_PROGRESS` | Wait `Retry-After`, then re-poll the resource |
| `retryable: true` | Retry with exponential backoff, max 3, only for idempotent calls |
| `429` | Honour `Retry-After`; disable the action with a countdown |
| `503` | Show "temporarily unavailable"; keep the draft |
| `500` | Show the correlation id and a support link |

The client must never branch on `detail` or `title`; both are human-facing and
may change. Branch on `code` and `status` only.

### 19.6 Caching and polling

| Data | `staleTime` | Refetch | Note |
|---|---|---|---|
| Stations, trains, routes | 5 min | On focus | Matches `Cache-Control` |
| Trip search | 30 s | On filter change | Advisory |
| Availability, seat map | 0 | On open, on hold failure | Never cached across steps |
| Hold | 0 | Poll at 5 s while paying | Stop at `expiresAt` |
| Booking, payment | 0 | Poll while `pending` | Backoff 2 s → 10 s |
| Ticket | 0 | On view | No shared cache |
| Admin lists | 30 s | On mutation | Invalidate after write |

Rules:

- Personal and financial responses are never persisted to disk, service worker
  or `localStorage`.
- A countdown uses `expiresAt` from the server and the server `Date` header,
  not the device clock.
- Mutations invalidate the smallest correct key set; no global invalidation.

### 19.7 Idempotency on the client

| Action | Key lifecycle |
|---|---|
| Place hold | New key per "Find seats" submission; reused on network retry |
| Create booking | New key per checkout attempt; reused until a booking id exists |
| Initiate payment | New key per payment attempt; a retry after a network error reuses it |
| Cancel | New key per cancellation intent |
| Admin decision | New key per decision dialog submission |

A key is generated with `crypto.randomUUID()` and held in the mutation's scope,
not in component state that remounts. A user who changes seats or passengers
has a **new intent** and gets a new key.

### 19.8 Forms

- React Hook Form with `zodResolver` and the **same** `*Create` schema.
- Form-only rules (password confirmation, "accept terms" checkbox UI) live in a
  local schema that extends the contract; they never weaken it.
- Server `errors[].pointer` is authoritative over client validation.
- A field the server rejects is never silently re-submitted unchanged.

### 19.9 Response validation in development

Generated types are erased at runtime. In development and test builds the client
may `safeParse` responses with the same Zod schema and log a contract violation.
In production it trusts the generated type and the server. This catches drift
without paying validation cost on every request.

### 19.10 Preview environments

Preview deployments use synthetic data and mock authentication (Q-74). The
client is identical; only the base URL and auth provider differ. A preview build
must never point at production Atlas.

---

## 20. Contract governance and approval

### 20.1 CI gates

| Gate | Tool | Fails when |
|---|---|---|
| Contract compiles | `tsc` | A schema or endpoint definition is invalid |
| Document generates | `zod-openapi` | Generation throws |
| Document validates | OpenAPI 3.1 schema validator | Structural error |
| Lint | Spectral with the project ruleset | Missing description, example, tag, or security |
| Breaking change | `oasdiff breaking` against the last release | A v1 breaking change is introduced |
| Examples parse | Zod `safeParse` on every documented example | An example no longer matches its schema |
| Client compiles | `tsc` on generated types | The web app uses a removed field |
| Route coverage | Test | An Express route has no contract entry, or vice versa |

### 20.2 Review rules

1. A contract change is reviewed by the API owner and one consumer owner.
2. Adding a required request field is a breaking change and is rejected in v1.
3. Adding a response field is allowed; the PR must state that clients tolerate it.
4. Removing or renaming anything requires a v2 plan, not an edit.
5. A new error code requires an entry in `API_ERROR_FORMAT.md` and a test.

### 20.3 Persistence dependencies

Every endpoint must map to a collection defined in `DATABASE_DESIGN.md` and
`DATA_DICTIONARY.md`. A resource marked **gap** is specified here but is not yet
represented in the physical design; it is **blocked for implementation** until
the database design is amended and approved.

| API resource | Primary collections |
|---|---|
| `/auth/*` | Better Auth-owned tables (outside `DATA_DICTIONARY.md`) |
| `/me`, `/me/sessions` | `passenger_profiles`; Better Auth session store |
| `/me/travellers` | `saved_travellers` |
| `/me/bookings` | `bookings` |
| `/me/exports` | **gap — Q-89** |
| `/stations` | `stations` |
| `/trains` | `trains` |
| `/routes`, `/routes/{id}/versions` | `routes`, `route_versions` |
| `/schedules` | `schedules` |
| `/trips` (search) | `trips`, `trip_fares`, `rm_trip_availability` |
| `/trips/{id}/availability` | `trip_seats` (derived), `rm_trip_availability` |
| `/trips/{id}/seat-map` | `trip_coaches`, `trip_seats`, `coach_types` |
| `/trips/{id}/fares` | `trip_fares`, `fare_versions` |
| `/trips/{id}/manifest` | `bookings`, `tickets` (derived) |
| `/holds` | `holds`, `trip_seats`, `fare_quotes` |
| `/bookings` | `bookings`, `trip_seats`, `outbox_events`, `idempotency_keys` |
| `/booking-lookups` | `bookings` |
| `/payments` | `payments`, `payment_events`, `outbox_events` |
| `/cancellations` | `cancellations`, `refunds`, `trip_seats` |
| `/refunds` | `refunds`, `payment_events` |
| `/tickets`, `/ticket-verifications` | `tickets`, `scan_events` |
| `/admin/users` | `passenger_profiles`, `role_assignments` (+ Better Auth) |
| `/admin/config` | `config_parameters` |
| `/admin/audit-events` | `audit_events` |
| `/admin/fare-versions` | `fare_versions` |
| `/admin/cancellation-policies` | **gap — Q-88** |
| `/admin/reports/daily-sales` | `rm_daily_sales` |
| `/admin/reports/refunds` | `refunds` (derived) |
| `/admin/dashboard/summary` | `rm_trip_load`, `rm_daily_sales` |
| `/admin/imports` | **gap — Q-89** |
| `/admin/trip-generations` | `trips`, `job_leases`; job-status **gap — Q-89** |
| `/admin/trips/{id}/disruptions` | `trip_disruptions`, `outbox_events` |
| `/admin/reconciliation/payments` | `payments`, `payment_events` |
| `/webhooks/payments/{gateway}` | `payment_events`, `payments`, `refunds` |
| `/healthz`, `/readyz` | none |

| Gap | Endpoints affected | Question | Consequence if unresolved |
|---|---|---|---|
| Examiner trip assignment | manifest, verification scope | Q-87 | R-04 scope cannot be enforced from persisted data |
| Cancellation policy versions | `/admin/cancellation-policies` | Q-88 | Policy cannot be versioned or activated |
| Long-running job records | `/admin/imports`, `/me/exports`, `/admin/trip-generations` | Q-89 | No durable status for 202 responses |

A contract may be **approved** while a persistence gap remains; the affected
endpoint may not be **implemented**. Closing a gap means amending
`DATABASE_DESIGN.md`, `DATA_DICTIONARY.md` and `DATABASE_INDEXES.md` first, then
returning to this document.

### 20.4 Approval gates

This specification is **not approved for implementation** until:

- [ ] Q-15 guest checkout scope is decided (affects `/holds`, `/bookings`, auth).
- [ ] Q-17 maximum passengers per booking is confirmed (schema bound).
- [ ] Q-22 / Q-67 identity and verification policy is confirmed.
- [ ] Q-24 cancellation and refund policy is confirmed (`/cancellation-quote`, refunds).
- [ ] Q-27 payment methods and gateway are confirmed (`/payments`, webhooks).
- [ ] Q-41 refund slabs and approval thresholds are confirmed.
- [ ] Q-50 notification obligations are confirmed (ticket delivery fields).
- [ ] Q-65 trip disruption handling is confirmed (`/admin/disruptions`).
- [ ] Q-70 data retention is confirmed (export and deletion endpoints).
- [ ] Q-73 Atlas tier and region are confirmed (latency budget).
- [ ] Q-77 maximum route length is confirmed (stop bound).
- [ ] Q-78 seat attributes and auto-assignment are confirmed (`/seat-map`).
- [ ] Q-82 currency scope is confirmed.
- [ ] Q-84 OpenAPI document exposure is confirmed.
- [ ] Q-85 major-version parallel-run window is confirmed.
- [ ] Q-86 idempotency retention is confirmed.
- [ ] Q-87 examiner trip-assignment persistence is decided.
- [ ] Q-88 cancellation-policy storage is decided.
- [ ] Q-89 long-running job-record persistence is decided.
- [ ] `API_ERROR_FORMAT.md`, `API_AUTHORIZATION.md` and `OPENAPI_GENERATION.md`
      are approved.
- [ ] The Zod/OpenAPI library choice in `OPENAPI_GENERATION.md` is approved.

### 20.5 What approval does not authorize

Approval of this document authorizes **implementation planning only**. It does
not authorize:

- writing Express routers, controllers or middleware;
- writing Zod schemas as production code;
- generating or committing a client;
- creating migrations, indexes or seed data;
- deploying an endpoint.

Each of those follows the build sequence and its own review.


