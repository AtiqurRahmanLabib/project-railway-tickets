# Railway Express — API Authorization

| Field | Value |
|---|---|
| Version | 0.1 (Proposed) |
| Status | For approval |
| Scope | Authentication boundary, roles, permissions, object-level access, step-up, system actors |
| Basis | USER_ROLES.md (R-01 – R-12, S-01 – S-05), BUSINESS_RULES.md (BR-ADM-*), ADR-021 |
| Companion | API_SPECIFICATION.md, API_ERROR_FORMAT.md, OPENAPI_GENERATION.md |

> **Rule.** Authentication answers *who you are*. Authorization answers *what you
> may do to this specific object*. The API performs both on every request, on the
> server, regardless of what the UI shows.

---

## 1. Model

### 1.1 Two decisions, never merged

| Decision | Owner | Mechanism | Failure |
|---|---|---|---|
| Authentication | Better Auth (ADR-021) | Session cookie, MFA, session validity | `401` |
| Authorization | Application policy layer | Role + permission + object scope + step-up | `403` or `404` |

A valid session is **not** permission. A passenger with a valid session calling
`/admin/users` is authenticated and forbidden.

### 1.2 Principals

| Principal | Identity | Credential | May call |
|---|---|---|---|
| Anonymous | None | None | Public read endpoints only |
| Passenger | `userId` from session | Session cookie | Own resources, public read |
| Staff | `userId` + roles | Session cookie + MFA | Role-scoped staff endpoints |
| System actor | `actorId` (non-human) | Signature or device credential | Narrowly scoped endpoints |
| Job | Service identity | No HTTP; runs in-process | None over HTTP |

### 1.3 Deny by default

- Every route is registered with an explicit policy.
- A route registered without a policy **fails application startup**.
- An unknown permission is a startup error, not a runtime `false`.
- The default for a missing policy is `deny`, never `allow`.
- Public routes are explicitly marked `public`, with a reason in code review.

This is the single most important control: a forgotten policy cannot silently
expose an endpoint.

---

## 2. Permission model

### 2.1 Naming

```
<resource>:<action>[:<scope>]
```

| Part | Values | Example |
|---|---|---|
| `resource` | singular domain noun | `booking`, `refund`, `station` |
| `action` | `read`, `create`, `update`, `delete`, `cancel`, `approve`, `publish`, `verify`, `reissue` | `cancel` |
| `scope` | `own`, `any` (omitted = the action is inherently global) | `own` |

Examples: `booking:read:own`, `booking:read:any`, `refund:approve`,
`route:publish`, `ticket:verify`.

`own` is **not** a filter the client sends. It is resolved server-side from the
session and the resource's owner field.

### 2.2 Permission catalogue

| Permission | Meaning |
|---|---|
| `station:read` / `station:write` | Read / create-update-retire stations |
| `train:read` / `train:write` | Read / create-update-retire trains |
| `route:read` / `route:write` / `route:publish` | Read / edit drafts / publish or retire versions |
| `schedule:read` / `schedule:write` | Read / create-update-retire schedules |
| `trip:read` / `trip:write` / `trip:disrupt` | Read admin trip / edit trip / disrupt trip |
| `trip:search` | Search sellable trips |
| `inventory:read` | Availability and seat map |
| `manifest:read` | Trip manifest |
| `hold:create` / `hold:read:own` / `hold:delete:own` | Hold lifecycle |
| `booking:create` | Create a booking from a hold |
| `booking:read:own` / `booking:read:any` | Read a booking |
| `booking:cancel:own` / `booking:cancel:any` | Cancel a booking |
| `booking:lookup` | PNR + contact lookup |
| `payment:create:own` | Initiate payment for own booking |
| `payment:read:own` / `payment:read:any` | Read a payment |
| `payment:verify:own` | Trigger a status verification |
| `refund:read:own` / `refund:read:any` | Read a refund |
| `refund:initiate` | Request an exception refund |
| `refund:approve` | Approve or reject a refund |
| `refund:retry` | Retry a failed refund |
| `ticket:read:own` / `ticket:read:any` | Read a ticket |
| `ticket:download:own` | Download the ticket PDF |
| `ticket:issue` / `ticket:reissue` | Issue / reissue |
| `ticket:verify` | Perform a verification |
| `user:read` / `user:write` | Administer users |
| `role:read` / `role:write` | Administer role assignments |
| `config:read` / `config:write` | Administer configuration |
| `audit:read:own` / `audit:read:any` | Read the audit trail |
| `fare:read` / `fare:write` | Administer fare versions |
| `policy:read` / `policy:write` | Administer cancellation policies |
| `report:read` | Read reports |
| `report:export` | Export reports |
| `dashboard:read` | Read operational dashboards |
| `import:write` | Start a timetable or fare import |
| `reconciliation:read` | Read gateway reconciliation |
| `openapi:read` | Read the generated OpenAPI document (Q-84) |

### 2.3 Role to permission map

Only roles in MVP are granted; future roles are shown for completeness.

| Permission | R-01 | R-02 | R-04 | R-06 | R-07 | R-08 | R-10 | R-11* | R-12* |
|---|---|---|---|---|---|---|---|---|---|
| `station:read` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `station:write` | — | — | — | — | — | ✅ | ✅ | — | ✅ |
| `train:read` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `train:write` | — | — | — | — | — | ✅ | ✅ | — | ✅ |
| `route:read` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `route:write` | — | — | — | — | — | ✅ | ✅ | — | ✅ |
| `route:publish` | — | — | — | — | — | ✅ | ✅ | — | ✅ |
| `schedule:read` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `schedule:write` | — | — | — | — | — | ✅ | ✅ | — | ✅ |
| `trip:search` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `trip:read` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `trip:write` | — | — | — | — | — | ✅ | ✅ | — | ✅ |
| `trip:disrupt` | — | — | — | — | — | ✅ | ✅ | — | ✅ |
| `inventory:read` | ✅ | ✅ | ✅ | ✅ | — | ✅ | ✅ | ✅ | ✅ |
| `manifest:read` | — | — | ✅† | ✅ | — | ✅ | ✅ | ✅ | ✅ |
| `hold:create` | — | ✅ | — | — | — | — | — | — | — |
| `hold:read:own` | — | ✅ | — | — | — | — | — | — | — |
| `hold:delete:own` | — | ✅ | — | — | — | — | — | — | — |
| `booking:create` | — | ✅ | — | — | — | — | — | — | — |
| `booking:read:own` | — | ✅ | — | — | — | — | — | — | — |
| `booking:read:any` | — | — | — | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `booking:cancel:own` | — | ✅ | — | — | — | — | — | — | — |
| `booking:cancel:any` | — | — | — | ✅ | — | — | ✅ | — | ✅ |
| `booking:lookup` | — | — | — | ✅ | — | — | ✅ | — | ✅ |
| `payment:create:own` | — | ✅ | — | — | — | — | — | — | — |
| `payment:read:own` | — | ✅ | — | — | — | — | — | — | — |
| `payment:read:any` | — | — | — | ✅ | ✅ | — | ✅ | ✅ | ✅ |
| `payment:verify:own` | — | ✅ | — | — | — | — | — | — | — |
| `refund:read:own` | — | ✅ | — | — | — | — | — | — | — |
| `refund:read:any` | — | — | — | ✅ | ✅ | — | ✅ | ✅ | ✅ |
| `refund:initiate` | — | ✅‡ | — | ✅ | ✅ | — | ✅ | — | ✅ |
| `refund:approve` | — | — | — | — | ✅ | — | ✅ | — | ✅ |
| `refund:retry` | — | — | — | — | ✅ | — | ✅ | — | ✅ |
| `ticket:read:own` | — | ✅ | — | — | — | — | — | — | — |
| `ticket:read:any` | — | — | ✅ | ✅ | — | — | ✅ | ✅ | ✅ |
| `ticket:download:own` | — | ✅ | — | — | — | — | — | — | — |
| `ticket:issue` | — | — | — | ✅ | — | — | ✅ | — | ✅ |
| `ticket:reissue` | — | — | — | ✅ | — | — | ✅ | — | ✅ |
| `ticket:verify` | — | — | ✅ | — | — | — | ✅ | — | ✅ |
| `user:read` / `user:write` | — | — | — | — | — | — | ✅ | — | ✅ |
| `role:read` / `role:write` | — | — | — | — | — | — | ✅ | — | ✅ |
| `config:read` / `config:write` | — | — | — | — | — | — | ✅ | — | ✅ |
| `audit:read:own` | — | — | — | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `audit:read:any` | — | — | — | — | — | — | ✅ | ✅ | ✅ |
| `fare:read` | — | ✅ | — | — | ✅ | ✅ | ✅ | ✅ | ✅ |
| `fare:write` | — | — | — | — | — | — | ✅ | — | ✅ |
| `policy:read` | — | ✅ | — | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `policy:write` | — | — | — | — | — | — | ✅ | — | ✅ |
| `report:read` | — | — | — | — | ✅ | ✅ | ✅ | ✅ | ✅ |
| `report:export` | — | — | — | — | ✅ | ✅ | ✅ | ✅ | ✅ |
| `dashboard:read` | — | — | — | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `import:write` | — | — | — | — | — | ✅ | ✅ | — | ✅ |
| `reconciliation:read` | — | — | — | — | ✅ | — | ✅ | ✅ | ✅ |
| `openapi:read` | Q-84 | Q-84 | Q-84 | Q-84 | Q-84 | Q-84 | Q-84 | Q-84 | Q-84 |

R-01 is shown for completeness. A guest has no authenticated principal and holds
no permissions; public endpoints are authorized by the `public` marker in the
route policy, not by a guest role.

\* R-11 Auditor and R-12 Super Administrator are **not in MVP**; the columns show
the intended model so the schema does not need redesign later.
† R-04 sees the manifest only for a trip they are assigned to (§4.4).
‡ R-02 may initiate a refund only for their own booking.

### 2.4 Role assignment rules

| Rule | Detail |
|---|---|
| Source of truth | Role assignments stored in the application role store, referenced by Better Auth user id |
| Multiple roles | Allowed; effective permission is the **union** |
| Deny precedence | An explicit deny (suspension, SOD) overrides any grant |
| Grant authority | R-10, with step-up; R-12 future |
| Audit | Every grant and revoke writes an audit event in the same transaction |
| Propagation | Permission changes take effect on the next request; sessions are not trusted to carry roles |
| Suspension | Suspension invalidates sessions and blocks all authenticated endpoints |
| Last admin | Removing the final R-10 is rejected with `409 LAST_ADMIN` |

Roles are **not** embedded in the session cookie or a JWT claim that the client
can read. The API resolves roles server-side per request (cached briefly, keyed
by user id, invalidated on change).

---

## 3. Endpoint authorization matrix

`Public` = no session. `Auth` = any authenticated principal. `Owner` = resource
ownership required. `Perm` = named permission required.

### 3.1 Reference data

| Endpoint | Policy |
|---|---|
| `GET /stations`, `/stations/{id}` | Public |
| `GET /trains`, `/trains/{id}` | Public |
| `GET /routes`, `/routes/{id}`, `/routes/{id}/versions*` | Public |
| `GET /schedules`, `/schedules/{id}` | Public |
| `POST/PATCH/DELETE /admin/stations*` | `station:write` |
| `POST/PATCH/DELETE /admin/trains*` | `train:write` |
| `POST/PATCH /admin/routes*` | `route:write` |
| `POST /admin/route-versions/{id}/publication` | `route:publish` |
| `POST /admin/route-versions/{id}/retirement` | `route:publish` |
| `POST/PATCH/DELETE /admin/schedules*` | `schedule:write` |
| `POST /admin/trip-generations` | `schedule:write` |

> **Current implementation note (2026-12-17):** the current single-role app
> exposes train management as `POST /api/v1/operator/trains` and
> `PATCH`/`DELETE /api/v1/operator/trains/{trainId}`, allowed for `operator` and
> `admin` (see `docs/ui-ux/SCREEN_INVENTORY.md`). The API stores the
> authenticated creator on each train as server-owned `createdBy`. An `operator`
> may read or manage only trains they created; an `admin` retains full
> network-train visibility and management. Trains without `createdBy` are
> admin-only. Non-owner or unknown train ids return `404 TRAIN_NOT_FOUND`.
> Public `GET /api/v1/trains` remains public and excludes `createdBy`. The
> current `DELETE` is a hard delete because schedules/trips do not yet reference
> trains; this deviates from the target soft-retire contract and requires
> change control when schedules/trips are modelled. The full `/admin/trains`
> `train:write` contract above remains the target model pending change control.

### 3.2 Trips, availability and manifest

| Endpoint | Policy |
|---|---|
| `GET /trips`, `/trips/{id}`, `/stops`, `/fares` | Public |
| `GET /trips/{id}/availability`, `/seat-map` | Public |
| `GET /trips/{id}/manifest` | `manifest:read` + trip assignment (§4.4) |
| `GET /admin/trips*` | `trip:read` |
| `PATCH /admin/trips/{id}` | `trip:write` |
| `PUT /admin/trips/{id}/coaches` | `trip:write` |
| `POST /admin/trips/{id}/disruptions` | `trip:disrupt` |
| `POST /admin/disruptions/{id}/retry` | `trip:disrupt` |

### 3.3 Holds, bookings, payments

| Endpoint | Policy |
|---|---|
| `POST /holds` | `hold:create` |
| `GET /holds/{ref}` | `hold:read:own` + ownership |
| `DELETE /holds/{ref}` | `hold:delete:own` + ownership |
| `POST /bookings` | `booking:create` |
| `GET /bookings/{id}` | `booking:read:own` + ownership, or `booking:read:any` |
| `GET /me/bookings` | `booking:read:own` (filtered to self) |
| `POST /booking-lookups` | Public + rate limit + limited projection (§4.6) |
| `POST /bookings/{id}/confirmation` | `booking:read:own` + ownership |
| `GET /bookings/{id}/cancellation-quote` | `booking:read:own` + ownership, or `booking:cancel:any` |
| `POST /bookings/{id}/cancellations` | `booking:cancel:own` + ownership, or `booking:cancel:any` |
| `GET /bookings/{id}/cancellations` | read policy for the booking |
| `GET /bookings/{id}/payments` | `payment:read:own` + ownership, or `payment:read:any` |
| `GET /bookings/{id}/tickets` | `ticket:read:own` + ownership, or `ticket:read:any` |
| `GET /bookings/{id}/refunds` | `refund:read:own` + ownership, or `refund:read:any` |
| `POST /bookings/{id}/payments` | `payment:create:own` + ownership |
| `GET /payments/{id}` | `payment:read:own` + ownership, or `payment:read:any` |
| `POST /payments/{id}/verification` | `payment:verify:own` + ownership |
| `GET /payments/{id}/receipt` | `payment:read:own` + ownership |

### 3.4 Cancellations, refunds, tickets

| Endpoint | Policy |
|---|---|
| `GET /cancellations/{id}` | Read policy for the parent booking |
| `GET /refunds/{id}` | `refund:read:own` + ownership, or `refund:read:any` |
| `GET /admin/refunds` | `refund:read:any` |
| `POST /admin/refunds/{id}/decisions` | `refund:approve` + SOD-01 |
| `POST /admin/refunds/{id}/retry` | `refund:retry` |
| `GET /admin/reconciliation/payments` | `reconciliation:read` |
| `GET /tickets/{id}` | `ticket:read:own` + ownership, or `ticket:read:any` |
| `GET /tickets/{id}/pdf` | `ticket:download:own` + ownership, or `ticket:read:any` |
| `POST /tickets/{id}/reissue` | `ticket:reissue` |
| `GET /tickets/{id}/scans` | `ticket:read:any` |
| `POST /ticket-verifications` | `ticket:verify` + SOD-04 |

### 3.5 Administration

| Endpoint group | Policy |
|---|---|
| `/admin/users*` | `user:read` / `user:write` |
| `/admin/users/{id}/roles*` | `role:read` / `role:write` |
| `/admin/config*` | `config:read` / `config:write` |
| `/admin/audit-events*` | `audit:read:any`; own actions with `audit:read:own` |
| `/admin/fare-versions*` | `fare:read` / `fare:write` |
| `/admin/cancellation-policies*` | `policy:read` / `policy:write` |
| `/admin/reports/*` | `report:read`; export requires `report:export` |
| `/admin/dashboard/*` | `dashboard:read` |
| `/admin/imports*` | `import:write` |
| `GET /api/v1/openapi.json`, `/api/v1/docs` | `openapi:read` or public per Q-84 |

### 3.6 System and infrastructure

| Endpoint | Policy |
|---|---|
| `POST /webhooks/payments/{gateway}` | S-01 signature; no session |
| `GET /healthz`, `/readyz` | Public; no data |
| Better Auth `/auth/*` | Library policy; not re-implemented here |

---

## 4. Object-level authorization

Role checks are necessary and insufficient. Every resource read or write resolves
the object and checks the caller's relationship to it.

### 4.1 Ownership resolution

| Resource | Owner field | `own` satisfied when |
|---|---|---|
| Hold | `hold.accountId` | equals actor `userId` |
| Booking | `booking.accountId` | equals actor `userId` |
| Payment | `payment.bookingId → booking.accountId` | parent booking is owned |
| Ticket | `ticket.bookingId → booking.accountId` | parent booking is owned |
| Refund | `refund.bookingId → booking.accountId` | parent booking is owned |
| Cancellation | `cancellation.bookingId → booking.accountId` | parent booking is owned |
| Traveller | `saved_travellers.accountId` | equals actor `userId` |
| Export job | not yet persisted (Q-89) | — |
| Session | Better Auth session `userId` | equals actor `userId` |

`accountId` stores the Better Auth `user.id`; the actor's `userId` is the same
value. Domain collections use `accountId`; the profile collection uses `userId`.
Ownership is resolved from the **database object**, never from a request body or
query parameter. A `userId` in a body is rejected by the strict schema.

### 4.2 Staff scope

| Role | Scope limit |
|---|---|
| R-04 Examiner | Only trips they are assigned to; manifest and verification only |
| R-06 Support | Any booking, but PII masked; cannot approve refunds |
| R-07 Refund Officer | Refund ledger and decisions; cannot create or cancel bookings except through the refund flow |
| R-08 Operations | Timetable and trips; no passenger PII beyond manifest needs; no refunds |
| R-10 Administrator | All, except self-approval (SOD-01) and last-admin removal |

"Any booking" for R-06 is deliberate: support must diagnose. It does **not**
grant unmasked PII (§6).

### 4.3 Parent-child resolution

A nested route must resolve the parent and authorize against it:

```
GET /bookings/{bookingId}/tickets/{ticketId}
  1. load booking
  2. authorize booking read for actor
  3. load ticket
  4. assert ticket.bookingId === booking._id
  5. authorize ticket read for actor
```

Step 4 prevents a ticket id from another booking being used under a booking the
caller owns. Skipping it is a classic IDOR.

### 4.4 Trip assignment (examiner)

`R-04` may read a manifest and verify tickets only for a trip they are assigned
to. Assignment is a server-side record — either a scoped role assignment or a
dedicated assignment collection (Q-87) — never a client claim. An unassigned
trip is `403 INSUFFICIENT_ROLE` (the role exists but the scope does not). This is
not `404`; the trip is public.

### 4.5 Ownership failures

| Case | Response |
|---|---|
| Passenger requests another passenger's booking | `404 BOOKING_NOT_FOUND` |
| Passenger requests another passenger's hold | `404 HOLD_NOT_FOUND` |
| Passenger requests another passenger's payment | `404 PAYMENT_NOT_FOUND` |
| Staff without the role calls an admin endpoint | `403 INSUFFICIENT_ROLE` |
| Examiner unassigned to the trip | `403 INSUFFICIENT_ROLE` |
| Examiner assigned, ticket belongs to another trip | `422` / verification outcome `wrong_trip` |

Hiding existence for passenger-owned resources prevents enumeration. Revealing
it for public reference data is fine.

### 4.6 PNR lookup

`POST /booking-lookups` is public but constrained:

1. Requires PNR **and** a matching contact (email or phone).
2. Rate-limited per IP and per PNR (§8).
3. Returns a limited projection: PNR, trip summary, status, passenger count,
   masked names, ticket availability.
4. Never returns payment data, full contact, ID numbers or seat-level PII beyond
   the caller's own.
5. A mismatch is `404 BOOKING_LOOKUP_FAILED`, identical for unknown PNR and wrong
   contact.
6. Successful lookups are audited with a hashed PNR, not the raw value.

### 4.7 Verification

`POST /ticket-verifications`:

- Requires `ticket:verify` (R-04, R-10, S-05).
- SOD-04: the account that owns the booking cannot verify its own ticket.
- A device credential must be bound to a staff user; an unbound device is
  `403 SCAN_DEVICE_UNKNOWN`.
- Offline replays are idempotent by `offlineId`; a replay returns the original
  outcome, not a second `used` transition.

---

## 5. Step-up authentication

### 5.1 Principle

A long-lived staff session is not enough for actions that change money,
privilege or published inventory. Those require **recent** proof of the second
factor.

| Field | Value |
|---|---|
| Freshness window | 5 minutes (configurable) |
| Mechanism | TOTP re-entry or full re-authentication |
| Evidence | `auth_time` and `amr` in the server-side session, not a client claim |
| Failure | `403 STEP_UP_REQUIRED` with `WWW-Authenticate: StepUp realm="api", max_age=300` |
| Retry | The client completes step-up and retries the **same** request once |
| Audit | Step-up success and failure are audited |

### 5.2 Actions requiring step-up

| Action | Why |
|---|---|
| Grant or revoke a role | Privilege escalation |
| Suspend or reactivate a user | Access control |
| Change configuration | System behaviour |
| Activate a fare version | Money |
| Activate a cancellation policy | Money |
| Approve a refund above threshold | Money |
| Retry a failed refund | Money |
| Disable MFA for a staff account | Security |
| Break-glass access (future) | Highest privilege |

Below-threshold refund approval may use a normal staff session, per Q-41.

### 5.3 Actions that do **not** require step-up

Reading, searching, drafting a fare version, creating a draft policy, issuing or
reissuing a ticket, verification, and ordinary passenger actions.

Step-up is not a substitute for the permission check; it is additional.

---

## 6. Field-level authorization and redaction

A caller may read a resource but not every field.

| Field class | Owner | R-04 | R-06 | R-07 | R-08 | R-10 |
|---|---|---|---|---|---|---|
| Passenger full name | Full | Full (manifest) | Masked | Masked | Masked | Full |
| Date of birth | Full | Masked | Masked | Masked | — | Full |
| ID document number | Full | Last 4 | Last 4 | — | — | Last 4 |
| Contact email/phone | Full | — | Masked | Masked | — | Full |
| Payment method detail | Brand + last4 | — | Brand + last4 | Brand + last4 | — | Brand + last4 |
| Card number / CVV | Never stored | — | — | — | — | — |
| Internal notes | — | — | Full | Full | — | Full |
| Audit before/after | — | — | — | — | — | Full (redacted) |

Rules:

1. Redaction happens in the **serializer**, not in the database query, so the
   same record can be rendered differently for different callers without
   duplicate queries.
2. The response schema has one shape; redacted fields are `null` or masked
   strings, never omitted, so clients do not branch on presence.
3. `idNumber` is masked to `••••1234`; the full value is never returned by the
   API after creation, even to its owner.
4. Payment card data is never stored or returned. Only the gateway token and
   brand/last4 are persisted.
5. Audit events store a hash or masked value, never raw PII.

---

## 7. Session, CSRF and MFA

### 7.1 Session

| Aspect | Decision |
|---|---|
| Cookie | `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/` |
| Lifetime | Sliding idle timeout + absolute maximum |
| Storage | Server-side session record; cookie holds an opaque id |
| Revocation | On logout, password change, role change, suspension, or manual revoke |
| Rotation | Session id rotates on privilege change |
| Client access | JavaScript cannot read the session cookie |
| Multi-device | Allowed; each session listed at `GET /me/sessions` and revocable |

### 7.2 CSRF

Cookie-authenticated unsafe methods (`POST`, `PUT`, `PATCH`, `DELETE`) require:

1. `Origin` (or `Sec-Fetch-Site: same-origin`) matching the deployment origin;
2. `X-CSRF-Token` matching a double-submit token bound to the session.

| Case | Response |
|---|---|
| Missing origin and fetch metadata | `403 CSRF_FAILED` |
| Cross-site origin | `403 CSRF_FAILED` |
| Missing or wrong token | `403 CSRF_FAILED` |
| Webhook route | Exempt; HMAC signature instead |
| Safe methods | Exempt |

CSRF failure is `403`, not `401`: the session may be valid.

### 7.3 MFA

| Role | MFA |
|---|---|
| R-02 Passenger | Optional (recommended) |
| R-04, R-06, R-07, R-08, R-10 | **Required** (FR-ACC-07) |
| R-11, R-12 | Required (future) |
| S-01, S-05 | Not a user; credential-based |

A staff account without MFA cannot complete sign-in; the API returns
`403 MFA_REQUIRED` until enrolment is complete.

### 7.4 Session and role changes

- Changing a role revokes the affected user's sessions.
- Suspending a user revokes all sessions immediately.
- A password change revokes all other sessions.
- The API never trusts a role cached in a cookie; it re-reads the role store.

---

## 8. Rate limiting as an authorization control

Rate limiting is not authorization, but it protects authorization from abuse.

| Bucket | Key | Purpose |
|---|---|---|
| `auth:signin` | IP + account | Credential stuffing |
| `auth:reset` | IP + account | Reset flooding |
| `booking:lookup` | IP + PNR hash | PNR enumeration |
| `hold:create` | user | Inventory hoarding |
| `payment:initiate` | user + booking | Card testing |
| `ticket:verify` | device | Scanner abuse |
| `admin:write` | user | Accidental or malicious bulk change |

Rules:

1. Counters are shared across instances (ADR-018 amended), not in process memory.
2. The bucket key is chosen after authentication where possible.
3. A `429` never reveals whether the underlying resource exists.
4. Repeated authorization failures (`403`) increment an abuse counter and may
   trigger a temporary block, logged and audited.

---

## 9. System actors

### 9.1 S-01 Payment Gateway (webhook)

| Aspect | Decision |
|---|---|
| Identity | Gateway, not a user |
| Credential | HMAC signature over `timestamp + "." + rawBody` |
| Replay | `(gateway, eventId)` unique; duplicate acknowledged |
| Timestamp | Reject outside ±300 s (`STALE_WEBHOOK`) |
| Scope | Only payment and refund events for the configured gateway |
| Session | None; CSRF not applicable |
| Network | Optional IP allow-list if the gateway publishes ranges; never the only control |
| Failure | `401 INVALID_SIGNATURE`, `400 INVALID_PAYLOAD`, `503` for retry |

A webhook never grants a user permission. It mutates payment state through the
same domain service the API uses, with the gateway event as the idempotency
identity.

### 9.2 S-05 Scanner Client

| Aspect | Decision |
|---|---|
| Identity | Device credential bound to a staff user |
| Transport | HTTPS; device token in a header, not a cookie |
| Scope | `ticket:verify` only, for assigned trips |
| Offline | Local queue with `offlineId`; replay is idempotent |
| Revocation | Device can be revoked independently of the user |
| Audit | Every scan records device id, user id, time and location |

### 9.3 S-02 Notification Provider

Outbound only. It has no API credential and cannot call the API. The API calls
it through an adapter, never the reverse.

### 9.4 Jobs

Scheduled jobs run in-process with the domain modules and the database. They have
no HTTP identity and no session. A job that needs to act "as" a user records the
system actor in the audit event, never impersonates the user's session.

---

## 10. Enforcement architecture

### 10.1 Request pipeline

```
1. Edge            TLS, body size, content type, IP rate limit
2. Correlation     accept or generate X-Correlation-Id
3. Session         resolve Better Auth session → principal | anonymous
4. CSRF            unsafe methods, cookie auth
5. Route policy    required permission (declarative, fail-closed)
6. Object policy   load resource, ownership/scope, parent-child
7. Field policy    redaction for the caller
8. Handler         domain service
9. Audit           privileged action, same transaction where required
10. Serializer     response schema + redaction
11. Error mapper   problem details
```

### 10.2 Policy declaration

Each route declares its policy next to the contract definition:

```ts
// Contract shape — not shipped code.
{
  method: "POST",
  path: "/bookings/{bookingId}/cancellations",
  policy: {
    permission: "booking:cancel:own",
    alternative: "booking:cancel:any",
    object: "booking",
    stepUp: false,
    audit: "booking.cancelled",
  },
}
```

A route without `policy` fails startup. A policy naming an unknown permission
fails startup. A policy with `object` but no loader fails startup.

### 10.3 Decision order and status codes

| Order | Check | Failure |
|---|---|---|
| 1 | Session present when required | `401 UNAUTHENTICATED` |
| 2 | Session valid and not revoked | `401 SESSION_EXPIRED` |
| 3 | Account not suspended | `403 ACCOUNT_SUSPENDED` |
| 4 | MFA satisfied for staff | `403 MFA_REQUIRED` |
| 5 | CSRF valid | `403 CSRF_FAILED` |
| 6 | Permission granted | `403 INSUFFICIENT_ROLE` |
| 7 | Object exists | `404` (resource-specific) |
| 8 | Object in caller's scope | `404` for passenger resources, `403` for staff scope |
| 9 | Step-up fresh when required | `403 STEP_UP_REQUIRED` |
| 10 | SOD satisfied | `403 SOD_VIOLATION` |

Order matters: authorization is checked before business validation so an
unauthorized caller cannot probe business state.

### 10.4 Caching

- Role and permission lookups may be cached per user for ≤ 30 s.
- The cache is invalidated on any role or suspension change.
- Object ownership is **never** cached across requests.
- A cached permission is never used to skip the object check.

---

## 11. Audit requirements

| Action class | Audited | Same transaction |
|---|---|---|
| Authentication success/failure | Yes | No (security log) |
| Role grant/revoke | Yes | Yes |
| Config change | Yes | Yes |
| Fare/policy activation | Yes | Yes |
| Refund decision | Yes | Yes |
| Booking cancellation by staff | Yes | Yes |
| Ticket reissue | Yes | Yes |
| Disruption | Yes | Yes |
| PNR lookup | Yes (hashed) | No |
| Verification | Yes | Yes (with ticket transition) |
| Passenger self-service | Minimal | No |

Audit event fields: `auditId`, `occurredAt`, `actorId`, `actorType`, `roles`,
`action`, `resourceType`, `resourceId`, `outcome`, `reason`, `correlationId`,
`ipHash`, `userAgent`, `beforeHash`, `afterHash`.

Never stored: passwords, tokens, card data, full PII, raw request bodies.

---

## 12. Testing requirements

| Test class | Assertion |
|---|---|
| Role matrix | For every endpoint × role, allow/deny matches §3 |
| Anonymous | Public endpoints succeed; protected endpoints `401` |
| IDOR | A passenger cannot read another's booking, hold, payment, ticket |
| Parent-child | A ticket id under the wrong booking is rejected |
| Scope | Unassigned examiner cannot read a manifest |
| Step-up | Sensitive action without fresh MFA is `403 STEP_UP_REQUIRED` |
| SOD | Initiator cannot approve; owner cannot verify own ticket |
| CSRF | Cross-site and missing-token unsafe requests are `403` |
| Redaction | Support sees masked PII; owner sees own data |
| Fail-closed | A route without a policy prevents startup |
| Suspension | Suspended user's existing session is rejected |
| Role change | Revoked role takes effect on the next request |
| Rate limit | Shared counter blocks across simulated instances |
| Enumeration | Unknown and unauthorized PNR both return the same 404 |

The role matrix test is table-driven from the same permission catalogue used by
the code, so a new endpoint without a matrix entry fails CI.

---

## 13. Anti-patterns (explicitly rejected)

| Anti-pattern | Why rejected |
|---|---|
| Hiding a button as authorization | The API is callable directly |
| Checking role only, not ownership | IDOR |
| Trusting `userId` from the request body | Impersonation |
| Storing roles in a client-readable JWT | Tampering and staleness |
| Long-lived admin tokens | Theft window |
| `*` CORS with credentials | Cross-site data theft |
| Per-instance rate limiting | Bypass by hitting another instance |
| Returning `403` for another user's booking | Enumeration |
| Returning full PII to support "for convenience" | Privacy breach |
| Letting the refund initiator approve | Fraud (SOD-01) |
| Verifying your own ticket | Self-validation (SOD-04) |
| Skipping parent-child resolution | Cross-tenant IDOR |
| Logging the raw `Authorization` header | Credential leak |
| Trusting a webhook without signature verification | Forged payment |

---

## 14. Open questions and approval gates

### 14.1 Open questions affecting authorization

| Question | Impact |
|---|---|
| Q-06 | Whether counter/agent selling (R-05) is in MVP |
| Q-15 | Guest checkout: whether anonymous can hold/book |
| Q-35 | Who verifies tickets: conductor, gate, or both |
| Q-44 | Whether one person may hold R-07 and R-10 in MVP |
| Q-47 | Whether a separate disruption-supervisor role is needed |
| Q-87 | How examiner-to-trip assignment is persisted (manifest and verification scope) |
| Q-67 | MFA and identity-verification policy |
| Q-70 | Retention of sessions, audit and PII |
| Q-84 | Whether the OpenAPI document is public |

### 14.2 Approval gates

- [ ] The permission catalogue in §2.2 is accepted as the v1 set.
- [ ] The role-to-permission map in §2.3 is accepted, including the R-11/R-12
      future columns.
- [ ] The `404` versus `403` rules in §4.5 are accepted.
- [ ] The step-up action list and 5-minute window in §5 are accepted.
- [ ] The redaction matrix in §6 is accepted.
- [ ] The system-actor model in §9 is accepted.
- [ ] Q-15, Q-35, Q-44, Q-47 and Q-67 are resolved or explicitly deferred.
- [ ] This document and `API_ERROR_FORMAT.md` are approved together; the status
      codes are coupled.
