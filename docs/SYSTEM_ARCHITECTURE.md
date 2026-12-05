# Railway Express — System Architecture

| Field | Value |
|---|---|
| Version | 0.2 (Draft) |
| Status | For review |
| Style | Modular monolith — Next.js web, Express REST API, MongoDB; deployed on Vercel |
| Related | ARCHITECTURE_DIAGRAM.md, TECH_STACK.md, ARCHITECTURE_DECISIONS.md, STACK_EVALUATION.md |

> **0.2 (2026-12-05).** Vercel is a hard requirement; the client/server split is a
> deployment split. Authentication is Better Auth mounted in the API. Background
> work runs as scheduled functions, not a resident worker. Domain decisions are
> unchanged. See ADR-021 – ADR-023.

---

## 1. Inputs, scope and an explicit gap

### 1.1 Inputs used

- `REQUIREMENTS.md` v0.1 — functional and non-functional requirements.
- `DOMAIN_MODEL.md`, `BUSINESS_RULES.md`, `BOOKING_LIFECYCLE.md` — domain truths.
- `USER_ROLES.md` — roles and permissions.
- `MVP_SCOPE.md` — what is in and out of the first release.
- `OPEN_QUESTIONS.md` — undecided policy.
- `STACK_EVALUATION.md` — evaluation of MongoDB, Better Auth, shadcn/ui, Vercel and the deployment split.

### 1.2 The database-design gap

> **No `DATABASE_DESIGN.md` exists in this repository.** Earlier phases
> deliberately deferred database design. This document therefore defines
> **persistence architecture** — ownership, consistency, indexing strategy and
> atomicity — but **not** a schema, collections, fields or indexes in detail.
>
> A database design is a **prerequisite for implementation** and is listed as an
> open item in §22. Nothing here should be read as an approved schema.

### 1.3 What "approved" means here

The requirements are still marked *Draft v0.1*. This architecture is designed
against them and against the domain rules, and it isolates the areas most likely
to change (refund policy, hold grace, seat handover) behind explicit boundaries so
that policy changes do not force structural change.

### 1.4 Architectural drivers

| Driver | Source | Consequence |
|---|---|---|
| **No double allocation, ever** | NFR-DAT-01, BR-SEAT-01 | Inventory writes must be atomic and strongly consistent |
| **No over-refund, no lost payment** | BR-PAY-08, BR-REF-04 | Financial state changes must be transactional and idempotent |
| **Payment and inventory live in different systems** | Domain | Explicit compensation, outbox and reconciliation |
| **Peak load multiplies several-fold** | CON-14, NFR-SCL-04 | Stateless services, bounded queries, backpressure |
| **Small team, MVP timeline** | CON-08 | One deployable backend, not a distributed system |
| **Auditability** | FR-AUD-01, BR-ADM-02 | Append-only audit stream, correlation everywhere |
| **Manual verification fallback** | FR-TKT-08 | Verification must work with an API lookup, not only a scan |
| **Undecided policy** | Q-22, Q-25, Q-41, Q-65–Q-70 | Policy as configuration and explicit domain rules |

---

## 2. Architectural style

### 2.1 Decision

A **modular monolith**:

- one **Express API** deployable containing all business modules;
- one **Next.js web** deployable, deployed independently;
- one **jobs** deployment of scheduled functions running the same domain code;
- one **MongoDB** replica set;
- REST between browser and API.

Web and API are separate Vercel projects served from one public site; jobs are
triggered by Vercel Cron. The deployment split does not create service boundaries
inside the backend (ADR-022, ADR-023).

### 2.2 Why not microservices

| Force | Monolith | Microservices |
|---|---|---|
| Seat allocation correctness | One process, one transaction boundary | Distributed transaction or saga across services |
| Team size | Small team ships faster | Platform overhead dominates |
| MVP timeline | One deploy pipeline | Service mesh, discovery, contracts, tracing |
| Failure modes | Fewer network partitions | Partial failure everywhere |

The seat-allocation invariant is the strongest argument. Splitting inventory,
booking and payments into separate services would replace an atomic local
decision with a distributed one, in exactly the place where correctness matters
most.

### 2.3 Why modular

The monolith is **not** a single layer of tangled code. Modules:

- own their data and expose a narrow application API;
- cannot read each other's data stores;
- communicate synchronously only where an invariant requires it;
- communicate asynchronously for side effects.

This preserves the option to extract a module later without a rewrite
(see ADR-001).

### 2.4 Module boundary rules

| Rule | Statement |
|---|---|
| MB-1 | A module owns its persisted data; no other module reads or writes it directly. |
| MB-2 | Cross-module reads go through the owning module's application API or a purpose-built read model. |
| MB-3 | Synchronous calls are allowed only on the request path where an invariant must hold. |
| MB-4 | Side effects (notifications, projections, analytics) are asynchronous via domain events. |
| MB-5 | The shared kernel contains only primitives: identifiers, money, time, errors, result types, config. No business rules. |
| MB-6 | Dependency direction is enforced in CI; a forbidden import fails the build. |

---

## 3. System components

### 3.1 Runtime components

| Component | Responsibility | Stateful? | Scales |
|---|---|---|---|
| **Web (Next.js)** | Passenger booking UI, account area, staff verification UI, admin console; SSR shell and client interactions | No (cookies only) | Horizontally on Vercel |
| **API (Express)** | All business capabilities over REST; authentication (Better Auth); authorisation; validation | No | Horizontally as Vercel Functions |
| **Jobs (scheduled functions)** | Hold expiry sweep, outbox dispatch, notifications, refund retries, reconciliation, trip generation | No (leases via DB) | One-minute schedule; leased and idempotent |
| **MongoDB** | System of record for bookings, inventory, tickets, payments, audit | Yes | Replica set; shard later |
| **Redis (optional)** | Rate limiting, short-lived cache, distributed locks | Yes | Deferred (ADR-018) |
| **Vercel edge** | TLS, same-site routing, static assets, coarse request limits | No | Managed |
| **Payment gateway** | Card and local payment methods; refunds | External | Provider |
| **Email / SMS providers** | Ticket and status delivery | External | Provider |
| **Secret store** | Credentials and signing keys | External | Vercel environment secrets |
| **Object storage (optional)** | Invoice or ticket PDF retention, if required later | External | — |

### 3.2 Component interaction summary

- The browser talks to **one site**. Vercel routes `/` to Web and `/api` to the API
  project, so auth cookies stay first-party.
- Next.js server components call the **API's public HTTPS origin** (same region)
  for SSR data, forwarding the user's cookie. There is no private network on
  Vercel, so this hop is public and must be treated as such (ADR-022).
- The API never calls Next.js.
- Jobs never receive user traffic; a schedule invokes them and they consume work
  from the database.
- All third-party calls leave through **adapters**, never from domain logic.

---

## 4. Module responsibilities

### 4.1 Module catalogue

| Module | Responsibility | Owns | Key use cases | Emits |
|---|---|---|---|---|
| **Identity & Access** | Accounts, credentials, sessions, roles, permissions | Accounts, credentials, sessions, role assignments | Register, verify, login, refresh, logout, MFA, role management | AccountVerified, SessionRevoked |
| **Network & Timetable** | Stations, routes, schedules, trips, coach composition | Stations, routes, schedules, trips, trip stops, trip coaches, trip seats | Publish timetable, generate trips, cancel/truncate trip | TripPublished, TripCancelled |
| **Inventory & Seating** | Holds, allocations, availability, seat state | Trip seat occupancy, holds, blocks | Check availability, place/release hold, allocate, release, block seat | HoldPlaced, HoldExpired, SeatAllocated, SeatReleased |
| **Pricing** | Fare rules, versions, quotes, concessions | Fare rules, fare versions, quotes | Quote fare, validate quote, apply concession | FareQuoted |
| **Booking** | Booking aggregate, travellers, PNR, booking state | Bookings, booking items, travellers | Create booking, confirm, retrieve, expire, complete | BookingConfirmed, BookingCancelled, BookingExpired |
| **Payments** | Payment intents, gateway adapter, webhooks, reconciliation | Payments, payment events, reconciliation records | Initiate payment, verify webhook, capture, refund submission | PaymentCaptured, PaymentFailed, RefundCompleted |
| **Ticketing** | Ticket issuance, signed credentials, verification, scans | Tickets, scan events, verification records | Issue tickets, reissue, verify, mark used, revoke | TicketIssued, TicketVerified, TicketRevoked |
| **Cancellation & Refunds** | Cancellation policy, refund calculation, refund lifecycle | Cancellations, refunds, policy versions | Quote cancellation, cancel, approve/refuse refund, track refund | CancellationConfirmed, RefundRequested, RefundFailed |
| **Notifications** | Message composition, delivery orchestration, preferences | Notification intents, templates, delivery attempts | Send ticket, cancellation, refund, disruption notices | NotificationSent, NotificationFailed |
| **Administration & Reporting** | Staff operations, dashboards, exports, read models | Reporting projections, export jobs, settings (non-financial) | Sales report, occupancy, refund ageing, booking search | ReportGenerated |
| **Audit** | Append-only record of privileged and financial actions | Audit events | Record, query, export | — |
| **Platform (shared kernel)** | Cross-cutting primitives and infrastructure | Configuration, idempotency records, outbox, job leases | Request context, error mapping, idempotency, scheduling | — |

### 4.2 Allowed dependencies

```
Booking ──▶ Inventory, Pricing, Payments
Cancellation & Refunds ──▶ Booking, Payments
Ticketing ──▶ Booking (read), Inventory (read)
Network & Timetable ──▶ (none)
Inventory ──▶ Network & Timetable (read reference data only)
Payments ──▶ Booking (amount verification only)
Notifications ──▶ (events only)
Administration & Reporting ──▶ read models (no writes to other modules)
Audit ──▶ (events and explicit audit calls)
```

### 4.3 Forbidden dependencies

| Forbidden | Why |
|---|---|
| Inventory → Booking | Inventory must not know why a seat is held or sold |
| Booking → Ticketing | Confirmation must not depend on credential issuance order |
| Any module → another module's persistence | Breaks ownership and future extraction |
| Domain → Express, MongoDB, gateway SDK | Domain must be testable without infrastructure |
| Reporting → live transactional reads across modules | Analytical queries must not contend with checkout |

### 4.4 The one place modules meet synchronously

Seat allocation is the only cross-module operation that **must** be atomic. On
confirmation:

1. Payments verifies capture.
2. Booking asks Inventory to convert the hold into confirmed allocations.
3. Booking confirms, Ticketing issues credentials, and the outbox records events.

This runs as a short local sequence with compensation, not a long distributed
saga (§13.2, ADR-007 and `BOOKING_LIFECYCLE.md` §9).

---

## 5. Frontend architecture

### 5.1 One application, four route groups

| Route group | Audience | Rendering strategy |
|---|---|---|
| `(public)` | Guests and passengers | Server-rendered search and trip pages; client-side checkout |
| `(account)` | Authenticated passengers | Server-rendered shell, client data for live booking state |
| `(staff)` | Ticket examiners | Mobile-first, minimal JS, large touch targets, fast verification |
| `(admin)` | Operations, support, finance, administrators | Desktop-first, table-heavy, server-rendered lists |

One application for MVP (ADR-015) reduces deployment and design-system overhead.
The route groups have separate layouts, navigation and authorisation gates, and
can be split into separate apps later without changing the API.

### 5.2 Frontend rules

- **No business policy in the browser.** The UI may hide impossible actions, but
  the API decides. Price, availability and refund amounts are always server
  values.
- **Server components for reads**, client components only where interaction
  requires it.
- **No secrets in the browser.** Gateway keys, signing keys and internal URLs stay
  server-side.
- **Verification is a PWA-style route**, designed for one-handed use on a phone
  with poor connectivity.
- **Accessibility is structural**, not a later pass: semantic elements, focus
  management, and no colour-only status.

---

## 6. Frontend/backend communication

### 6.1 Transport

| Aspect | Decision |
|---|---|
| Style | REST over HTTPS, JSON |
| Base path | `/api/v1` |
| Origin | One public site: `/` web, `/api` API, routed by Vercel (ADR-022) |
| Contract | OpenAPI 3.1, generated from shared request/response schemas |
| Types | Generated TypeScript client consumed by web and jobs |
| Versioning | Major version in path; additive changes only within a version |
| Pagination | Cursor-based for lists; offset only for small admin tables |
| Filtering | Explicit allow-listed query parameters, never raw query passthrough |

### 6.2 Interaction patterns

| Pattern | Use |
|---|---|
| Browser → Next.js page | Navigation, SSR shell |
| Next.js server → API | SSR data fetch over the public HTTPS origin in the same region, forwarding the user's auth cookie |
| Browser → API | Mutations, polling of pending states, verification scans |
| API → browser | JSON only, never server-rendered HTML |
| Jobs → API | Not used; jobs share domain code and the database |

### 6.3 Rules

1. **Every mutation is explicit and idempotent.** A client-generated idempotency
   key is required on booking and payment actions (BR-BOOK-15, BR-PAY-06).
2. **Retries only on GET and explicitly idempotent mutations.** Automatic retry of
   a payment initiation is forbidden.
3. **Timeouts are mandatory.** No unbounded request. The UI shows a recoverable
   error, never a spinner forever.
4. **Server response is the truth.** The client never computes a total, a refund
   or an availability count.
5. **Errors are machine-readable** and drive the UI state directly (§11).
6. **SSR must not leak.** Internal URLs, stack traces and service names never
   reach the HTML or headers.
7. **Live states are polled, not guessed.** Booking and refund status polls have
   backoff and a terminal condition; SSE/WebSocket is a later optimisation.

### 6.4 Why a single origin

With separate origins, cookies require `SameSite=None`, CORS configuration and a
larger CSRF surface. Routing both through one public site keeps cookies
`SameSite=Lax`, makes the browser's world simple, and still allows the two
deployables to scale independently.

On Vercel this is implemented by routing `/api/*` to the API project rather than
by operating a reverse proxy. If a separate API subdomain is adopted instead,
cookies must be shared via `crossSubDomainCookies` and CORS becomes mandatory;
that is a recorded fallback, not the default (ADR-022).

---

## 7. API design conventions

| Concern | Convention |
|---|---|
| Resource naming | Plural nouns, stable identifiers, no verbs in paths |
| Actions that are not CRUD | Sub-resource with an explicit name (e.g. a cancellation resource), not a verb endpoint |
| Status codes | 200/201/204 success; 400 malformed; 401 unauthenticated; 403 unauthorised; 404 unknown; 409 state conflict; 422 semantic validation; 429 rate limited; 503 dependency unavailable |
| Conflict semantics | 409 for "seat taken", "hold expired", "already cancelled", idempotency key reuse with a different body |
| Correlation | `X-Correlation-Id` accepted or generated; echoed in response and logs |
| Idempotency | `Idempotency-Key` required on booking, payment and cancellation mutations |
| Rate limits | `RateLimit-Limit`, `RateLimit-Remaining`, `Retry-After` |
| Caching | `Cache-Control` on public reference data; `no-store` on booking, payment and ticket responses |
| Reference data | `ETag` on stations, routes and fares |
| Bulk import | Asynchronous job with status resource, never a long synchronous request |

---

## 8. Persistence architecture

### 8.1 Principles

| Principle | Statement |
|---|---|
| P1 | MongoDB runs as a **replica set**; transactions and majority write concern require it. |
| P2 | Inventory and financial writes use **majority write concern** and **majority read concern** for decisions. |
| P3 | Module-owned data is accessed only through that module's repositories. |
| P4 | The database validates structure; the domain validates meaning. Both are required. |
| P5 | Every record that can be retried carries an idempotency identity. |
| P6 | The outbox is written in the same transaction as the state change it announces. |

### 8.2 Consistency requirements by data class

| Data class | Consistency | Read source |
|---|---|---|
| Seat occupancy, holds | Strong, linearisable per seat | Primary |
| Bookings, payments, refunds | Strong | Primary |
| Tickets and scans | Strong for issuance; eventual acceptable for reporting | Primary |
| Stations, routes, schedules | Strong on publish, stable afterwards | Primary or secondary |
| Search result lists | Eventual, seconds old is acceptable | Secondary or cache |
| Dashboards and reports | Eventual | Read model |

The critical asymmetry: **search may be stale, selling may not.**

### 8.3 Seat occupancy without double allocation

The domain requires interval-based occupancy per trip seat
(`DOMAIN_MODEL.md` §7). The storage strategy must make the overlap check and the
claim a **single atomic decision**.

**Chosen approach (ADR-004):** one document per sellable trip seat, holding a
bounded set of occupancy intervals (confirmed and held), updated with a
conditional write that succeeds only if no existing interval overlaps the
requested one.

Why this works:

- The overlap predicate and the insert happen in **one document write**, which
  MongoDB guarantees is atomic. There is no read-then-write window.
- An interval list is bounded: a seat on a route with `n` stops can have at most
  `n − 1` disjoint confirmed intervals plus a small number of active holds.
- The document is small and hot, which is acceptable; contention is per seat, not
  per trip or per database.

Rejected alternatives are recorded in ADR-004:

- **Read availability, then insert an allocation row.** Two writers can both pass
  the check. This is the classic failure.
- **One document per atomic leg** with a unique constraint. Correct, but a
  4-segment journey needs 3–4 writes and a transaction, increasing contention and
  latency.
- **Global lock per trip.** Correct but serialises all sales for a train.

The conditional-write approach still needs retry: a failed condition means the
seat is gone, which is a normal business outcome, not an error to retry blindly.

### 8.4 Holds and expiry

MongoDB's TTL monitor is **not** precise enough for a 10-minute hold: it runs
periodically (roughly every minute) and does not guarantee prompt deletion. Using
it as the sole expiry mechanism would keep seats blocked after expiry and break
BR-SEAT-02 ("immediately available").

Therefore:

1. Holds carry an explicit `expiresAt`.
2. Availability treats a hold whose `expiresAt` has passed as inactive **at read
   time**, regardless of whether it has been swept.
3. A scheduled job sweeps expired holds every minute and records the expiry
   event. A late sweep does not delay release, because (2) already decided it.
4. A TTL index may still exist for housekeeping, but never as the correctness
   mechanism.

This makes expiry both prompt (read-time) and auditable (sweeper).

### 8.5 Transactions and compensation

| Operation | Atomicity |
|---|---|
| Hold placement | Single-document conditional write |
| Seat confirmation | Conditional write per seat, then booking confirmation transaction |
| Booking confirmation + tickets + outbox | One multi-document transaction |
| Payment capture + booking confirmation | Not atomic across systems — compensation required |
| Refund completion + refund state + outbox | One transaction; gateway call precedes it |

Write conflicts in transactions are expected under load; retries are bounded and
jittered. A transaction that cannot commit leaves the booking unconfirmed and the
seats reclaimable.

### 8.6 Indexing strategy (intent, not schema)

| Access pattern | Index intent |
|---|---|
| Lookup booking by PNR | Unique |
| Lookup seat occupancy by trip and seat | Unique compound |
| List bookings by account and date | Compound |
| Find holds due for expiry | Compound on expiry and state |
| Find payments by gateway reference | Unique |
| Find idempotency record by key and scope | Unique |
| Find outbox events due for dispatch | Compound on state and due time |
| Find refunds by state and age | Compound |
| Audit by actor and time | Compound, append-only |

Exact fields and order belong in the missing database design.

### 8.7 Document growth and archival

- Booking documents stay small; travellers are a bounded array (max 6 in MVP).
- Seat occupancy documents are bounded by route length.
- Audit and scan events grow without bound; they are append-only and archived by
  retention policy rather than updated.
- Reporting is served from projections, not from transactional collections.

---

## 9. Authentication and authorization

### 9.1 Passenger authentication

**Ownership.** Better Auth is wrapped by the Identity & Access module. No other
module calls it, and no other service touches the identity collections. This keeps
the library replaceable and keeps authorisation out of the library's scope.

| Aspect | Decision |
|---|---|
| Library | **Better Auth**, mounted in the Express API; the web tier never touches identity storage |
| Registration | Email or mobile number, verified by OTP or link (FR-ACC-01) |
| Login | Password and/or OTP; both bound to a verified identifier |
| Session | Opaque, signed `session_token` cookie; `HttpOnly`, `Secure`, `SameSite=Lax`, host-only on the app site |
| Session cache | Optional signed cookie cache for read performance; the database remains authoritative |
| Revocation | Immediate; a revoked session fails on the next request |
| Logout | Revokes the session and clears the cookie |
| Session listing | A passenger can see and revoke active sessions (recommended) |

### 9.2 Staff authentication

- Password plus **mandatory TOTP MFA** (FR-ACC-07), via Better Auth's two-factor
  support.
- Stricter session lifetime and re-authentication for sensitive operations.
- **Step-up authentication** for sensitive actions: refund approval, fare change,
  role assignment.
- Staff accounts are never created through public registration.

### 9.3 Authorisation model

- **RBAC** with explicit permissions, derived from `USER_ROLES.md`.
- Enforcement in three places:
  1. route guard (cheap rejection),
  2. use-case authorisation (authoritative),
  3. data-scope filter (row-level: own booking, assigned trip).
- **Deny by default.** A missing permission is a denial, not an allow.
- Resource ownership is checked in the use case, not inferred from the URL.
- Ticket examiners can read only the manifest for their assigned trip and only
  the passenger fields needed to verify.
- Support agents see masked personal data by default; unmasking is audited.

### 9.4 CSRF and browser protections

- `SameSite=Lax` cookies plus an origin check on state-changing requests.
- No tokens in `localStorage`, so XSS cannot exfiltrate long-lived credentials.
- Strict Content Security Policy, no inline script where avoidable.
- All mutations are non-GET, so `Lax` blocks cross-site form posts.

### 9.5 Service identities

- Jobs and internal processes authenticate to MongoDB with scoped credentials, not
  as a human. The API is the only service that holds user identity data.
- Gateway webhooks are authenticated by signature, not by user session.
- No shared "god" API key exists.

---

## 10. Error handling

### 10.1 Error taxonomy

| Category | HTTP | Example | Retryable by client? |
|---|---|---|---|
| Malformed request | 400 | Invalid JSON, missing required field | No |
| Unauthenticated | 401 | Missing or expired token | Re-authenticate |
| Forbidden | 403 | Passenger accessing another booking | No |
| Not found | 404 | Unknown PNR, unknown trip | No |
| State conflict | 409 | Seat unavailable, hold expired, already cancelled | No (re-select) |
| Business validation | 422 | Departure in the past, too many passengers | No |
| Rate limited | 429 | Too many search requests | Yes, after `Retry-After` |
| Dependency unavailable | 503 | Gateway timeout, database failover | Yes, with backoff |
| Internal | 500 | Unexpected failure | Maybe, once |

### 10.2 Error contract

Every error response carries, in a consistent envelope:

| Field | Meaning |
|---|---|
| `type` | Stable URI or code identifying the error class |
| `title` | Short human-readable summary |
| `status` | HTTP status |
| `detail` | Safe, specific explanation |
| `code` | Stable machine code (e.g. `SEAT_UNAVAILABLE`) |
| `correlationId` | Support reference |
| `errors[]` | Field-level validation details where applicable |

### 10.3 Rules

1. **No stack traces, SQL/Mongo errors, hostnames or internal identifiers** in
   responses.
2. **Domain errors are typed** and mapped once, at the HTTP boundary. Modules do
   not throw HTTP-specific errors.
3. **Every error is logged once**, at the boundary, with the correlation id — not
   at every layer.
4. **Expected business outcomes are not errors.** "Seat taken" is a 409 with a
   clear next step, not a 500.
5. **Idempotency conflicts are explicit.** Same key with a different body returns
   409 and never silently replays the old result.
6. **Third-party failures are wrapped** so the passenger sees a recoverable
   message, not a gateway stack.
7. **Partial success is represented honestly** (for example, two refunds complete
   and one failed).

---

## 11. Logging, metrics and tracing

### 11.1 Structured logs

- JSON lines, one event per line, emitted to stdout and collected by the platform.
- Required fields: timestamp, level, service, version, environment, request id,
  correlation id, route, method, status, duration, error code.
- Business identifiers are included only when safe: PNR may be logged; passenger
  name, date of birth, ID number, card data, tokens and cookies may **not**.
- Passenger identifiers are hashed or pseudonymised.
- Log levels are used consistently: `error` for actionable failures, `warn` for
  degraded behaviour, `info` for lifecycle events, `debug` disabled in production.

### 11.2 Audit log is separate

Audit is not a log level. It is a domain record:

| Field | Content |
|---|---|
| Actor | Account, role, service |
| Action | What was done |
| Resource | Booking, refund, trip, fare, user |
| Before / after | Redacted relevant state |
| Reason | Required for overrides |
| Time, IP, user agent | Context |
| Correlation | Links to request and trace |

Audit is append-only (BR-AUD-01). Corrections are new entries.

### 11.3 Metrics

| Category | Examples |
|---|---|
| Business | Search-to-booking conversion, bookings confirmed, payment success rate, refunds outstanding, holds expired |
| Correctness | **Double-allocation detections (target: zero)**, reconciliation mismatches, orphan payments |
| Performance | Search p95, hold p95, confirmation p95, verification p95 |
| Dependencies | Gateway latency and error rate, email/SMS failure rate |
| Saturation | Request queue depth, DB connection usage, job lag |

### 11.4 Tracing

- OpenTelemetry across web, API and jobs.
- Trace context propagated via headers and stored on outbox events.
- A booking incident must be reconstructable from one correlation id.

### 11.5 Alerts

| Alert | Threshold intent |
|---|---|
| Double allocation detected | Any occurrence, page immediately |
| Payment captured without confirmation | Any occurrence |
| Refund failed and older than threshold | Daily escalation |
| Booking success rate drop | Sudden deviation from baseline |
| Hold sweeper lag | Seats not released promptly |
| Outbox backlog | Growing beyond a time bound |

---

## 12. Validation

### 12.1 Defence in depth

| Layer | Validates | Example |
|---|---|---|
| Vercel edge | Size, method, basic rate | Request body over limit rejected |
| Transport schema | Shape, types, required fields, enums | `date` must be ISO; `passengers` length 1–6 |
| Authorisation | Permission and resource scope | Cannot cancel another account's booking |
| Domain | Business invariants | Segment must be on the trip; departure must be future |
| Persistence | Structural integrity, uniqueness | Duplicate PNR or allocation rejected |

### 12.2 Rules

- **One schema per request and response**, shared with the OpenAPI contract.
- **Reject unknown fields**, do not silently ignore them.
- **Money is integer minor units plus currency**; floating point is never used
  for money.
- **Time is an instant plus an IANA timezone**; display time is station-local with
  an explicit day offset (BR-OPS-01).
- **Identifiers are opaque strings**, never sequential integers exposed to users.
- **Enumerations are closed sets**; new values require a contract change.
- **Bounds are explicit**: max passengers, max seat count, max page size, max
  body size, max string length.
- **Server recomputes** every price, availability count and refund amount. Client
  values are treated as suggestions to be checked, never facts.
- **Validation errors are field-addressed** so the UI can highlight the exact
  input without guessing.

### 12.3 Cross-field semantics

Examples that must be validated as a set, not field by field:

- origin and destination are different and ordered on the trip;
- travel date is within the trip's service window;
- passenger count matches seat count and traveller entries;
- quoted fare belongs to the same trip, class and segment;
- refund amount never exceeds the captured amount minus prior refunds.

---

## 13. Payment integration boundary

### 13.1 The boundary

Payments is the **only** module that knows the gateway exists. The rest of the
system speaks in domain terms: "authorise", "capture", "refund", "status".

| Concern | Inside the boundary | Outside |
|---|---|---|
| Card data | Never enters the system | Gateway hosted page |
| Amount calculation | Booking/Pricing | — |
| Payment status truth | — | Gateway |
| Local payment record | Payments module | — |
| Refund decision | Cancellation & Refunds | — |
| Refund execution | — | Gateway via adapter |

### 13.2 Flow

1. Booking has a confirmed total and an active hold.
2. Payments creates a payment intent for that exact amount and currency.
3. The browser is handed to the gateway's hosted surface.
4. The gateway sends a signed webhook.
5. Payments verifies the signature, stores the event idempotently, and resolves
   status against the gateway's authoritative API.
6. On capture, Booking is asked to confirm within the hold window.
7. If confirmation cannot complete, compensation issues a full refund.

### 13.3 Webhook rules

| Rule | Reason |
|---|---|
| Verify signature before any processing | Prevent forged captures |
| Persist the event before acknowledging | Survive a crash after 200 |
| Process idempotently by event id | Gateways retry |
| Resolve contradictions by authoritative status lookup | Events arrive out of order |
| Acknowledge quickly; process asynchronously where possible | Gateways time out |
| Never trust the amount in the event without matching the local payment | Prevent tampering and mismatched captures |
| Alert on signature failures and unknown references | Detect attacks and configuration errors |

### 13.4 Reconciliation

A daily job compares gateway settlement records with local captures and refunds:

- captured locally, missing at gateway → investigate, do not confirm;
- captured at gateway, missing locally → create incident and reconcile;
- refunded locally, missing at gateway → retry;
- amounts differ → block reporting and escalate.

Reconciliation is a **correctness control**, not a reporting nicety.

### 13.5 PCI scope

Hosted payment surfaces and tokenisation keep the platform in the smallest
practical PCI scope (SAQ A/A-EP). Raw card data is never stored, logged or
transmitted through the API (BR-PAY-04).

---

## 14. External service integrations

### 14.1 Integration table

| Service | Purpose | Adapter | Failure behaviour |
|---|---|---|---|
| Payment gateway | Authorise, capture, refund, status | Payment gateway port | Fail closed on confirmation; queue refund retries; circuit breaker |
| Email provider | Tickets, receipts, notices | Notification channel port | Retry with backoff; mark undelivered; expose status |
| SMS provider | OTP, ticket link, disruption | Notification channel port | Retry; fall back to email where allowed |
| Identity verification (optional) | Validate ID documents | Identity port | If unavailable, follow the policy for deferred verification (Q-16) |
| Accounting/ERP (optional) | Revenue and refund posting | Ledger export port | Batch export with reconciliation, never on the request path |
| Maps/geocoding (optional) | Nearby stations | Geo port | Degrade to text search |
| Object storage (optional) | PDF/archive retention | Storage port | Generate on demand if unavailable |

### 14.2 Adapter rules

1. Every external dependency sits behind a **port** owned by the domain.
2. Adapters translate errors into domain errors; SDK exceptions never escape.
3. Every call has a **timeout**, a **retry policy** where safe, and a **circuit
   breaker** where failure is likely to cascade.
4. Credentials come from the secret manager, never from code or client bundles.
5. Sandbox credentials are mandatory in non-production environments.
6. Outbound calls are traced and metered.

### 14.3 Why adapters matter here

The payment provider is undecided (Q-27), and the notification channels may
change. The adapter boundary means that decision changes one module, not the
booking flow.

---

## 15. Asynchronous work

### 15.1 Transactional outbox

State changes and the events they imply are written in the same transaction:

- booking confirmed → `BookingConfirmed` → issue notification, update read model;
- ticket issued → `TicketIssued` → deliver;
- cancellation confirmed → `CancellationConfirmed` → refund workflow;
- refund failed → `RefundFailed` → retry queue and alert.

A scheduled job polls due events, dispatches them, and marks them complete.
Consumers are idempotent. Failures go to a dead-letter state with an
operator-visible alert. Dispatch latency may reach one minute; the outbox row,
not the trigger, is the durability mechanism (ADR-023).

### 15.2 Scheduled jobs

| Job | Frequency | Purpose |
|---|---|---|
| Hold expiry sweep | Every minute | Release seats promptly; audit expiry |
| Outbox dispatch | Every minute | Deliver domain events |
| Trip generation | Daily | Materialise trips for the booking horizon |
| Payment reconciliation | Daily | Match gateway and local records |
| Refund retry | Every minute while work exists | Recover failed refunds |
| Notification retry | Every minute while work exists | Recover failed deliveries |
| Reporting projection refresh | Near-real-time or scheduled | Keep dashboards current |
| Retention and archival | Daily | Apply data retention policy |
| Reconciliation of inventory counts | Daily | Detect counter drift (should be zero) |

### 15.3 Job safety

- Jobs acquire a lease so two runs do not process the same item.
- Jobs are idempotent; re-running is safe.
- Job lag is a monitored metric, and a missed run raises an alert.
- No job may hold a database transaction open across a network call.
- A disabled schedule is a production incident, not a silent degradation.
- Scheduled endpoints verify the platform cron credential; they are never public
  and unauthenticated.

---

## 16. Scalability

### 16.1 Scaling model

| Layer | Strategy |
|---|---|
| Web | Horizontal, stateless, CDN for assets |
| API | Horizontal, stateless, sticky sessions not required |
| Jobs | Scheduled, leased, idempotent; batch size bounded |
| MongoDB | Vertical first, then replica set reads; shard by trip if required |
| Gateway | Provider-side scaling; our retries bounded |
| Search | Cache short-lived results; never cache availability as truth |

### 16.2 The hot spot

Sales concentrate on a small number of popular trips. Contention is therefore
**per seat document**, not global. Mitigations:

- keep the allocation path short and single-document;
- avoid multi-seat transactions where a conditional write per seat suffices;
- retry conflicts with jitter and a strict cap;
- rate-limit per session and per IP to stop scripted hoarding;
- queue admissions during extreme peaks (future virtual waiting room).

### 16.3 Caching policy

| Data | Cache | TTL | Invalidation |
|---|---|---|---|
| Static assets | CDN | Long | Content hash |
| Stations/routes | API + CDN | Minutes | On publish |
| Search result lists | Short | 15–60 s | Time-based only |
| Availability | **Not cached as truth** | — | Always checked at hold |
| Booking/payment/ticket | **Never cached** | — | — |

### 16.4 Growth path

1. **MVP:** one API project, one jobs schedule, one replica set.
2. **Scale reads:** add secondary reads for reference and reporting.
3. **Scale writes:** shard by trip identifier if seat contention and data volume
   justify it.
4. **Extract modules:** Reporting first (read-only), then Notifications, then
   Payments, if operational pressure demands it.
5. **Do not extract Inventory.** It is the one module whose correctness depends on
   staying local.

---

## 17. Reliability

### 17.1 Failure modes and responses

| Failure | Detection | Response |
|---|---|---|
| MongoDB primary failover | Driver and health checks | Automatic reconnect; brief 503; retries |
| Gateway timeout | Adapter timeout | Do not confirm; mark pending; reconcile |
| Gateway webhook lost | Reconciliation job | Resolve by status lookup |
| Duplicate webhook | Event id | Idempotent no-op |
| Job run interrupted mid-task | Lease expiry | The next scheduled run resumes; work is idempotent |
| Outbox backlog | Lag metric | Increase batch size or schedule frequency; alert |
| Notification outage | Delivery failures | Queue and retry; tickets still available in account |
| Search cache stale | Time TTL | Revalidate at hold |
| Partial refund failure | Refund state | Remain owed; retry; escalate |

### 17.2 Degradation policy

| Capability | Degraded behaviour |
|---|---|
| Search | Serve cached results with a clear "may be outdated" indicator |
| Booking | If inventory or payments is unhealthy, stop new checkouts rather than accept unsafe ones |
| Verification | Fall back to manual PNR lookup; never fail open |
| Notifications | Tickets remain retrievable from the account |
| Reporting | Serve last projection; never block checkout |

### 17.3 Backup and recovery

- Continuous backup with point-in-time recovery on MongoDB.
- Restore drills are scheduled, not assumed.
- RPO/RTO are targets pending Q-54; the architecture supports minutes-level RPO
  with a managed replica set.
- Configuration and secrets are backed up separately from data.

### 17.4 Correctness controls

Beyond tests, production controls that assume bugs exist:

- nightly inventory reconciliation (allocations vs occupancy documents);
- daily payment reconciliation;
- refund sum checks against captures;
- a "double allocation" detector that alerts on any overlap;
- audit of every override.

---

## 18. Security

| Area | Control |
|---|---|
| Transport | TLS everywhere, HSTS |
| Authentication | Better Auth sessions, MFA for staff, DB-backed rate limiting |
| Authorisation | Deny by default, server-side, resource-scoped |
| Input | Schema validation, size limits, allow-lists |
| Output | No internal detail, no PII in errors |
| Secrets | Managed store, rotation, no secrets in client or repo |
| Payment | Hosted surfaces, tokenisation, minimal PCI scope |
| Tickets | Signed, expiring, tamper-evident codes |
| Rate limiting | Search, auth, booking, verification |
| Bot defence | Challenge on abusive patterns, not on all users |
| Dependencies | Automated vulnerability scanning |
| Audit | Append-only privileged action trail |
| Data | Encryption at rest, minimisation, retention |

---

## 19. Deployment and environments

### 19.1 Environments

| Environment | Purpose | Data | Gateway |
|---|---|---|---|
| Local | Development | Seeded, disposable | Sandbox |
| CI | Automated tests | Ephemeral | Mocked |
| Preview | Pull-request review | Synthetic; no production identity | Mocked |
| Staging | End-to-end and UAT | Synthetic | Sandbox |
| Production | Live | Real | Live |

### 19.2 Pipeline

1. Lint, type-check, unit tests.
2. Contract validation (OpenAPI compatible with clients).
3. Integration tests against a real MongoDB replica set.
4. Build both Vercel projects and scan dependencies for vulnerabilities.
5. Deploy to staging, run smoke and end-to-end journeys.
6. Promote the same image to production.
7. Post-deploy checks: health, booking canary, verification canary.

### 19.3 Runtime topology

- Web and API served from one public site, routed by Vercel.
- API and jobs are Vercel Functions: no resident process, no private ingress.
- MongoDB is reachable over TLS from the API and jobs, and from nowhere else.
- Secrets are Vercel environment secrets, scoped per environment and absent from previews.
- Horizontal scaling driven by CPU, latency and queue depth.

### 19.4 Configuration

- Environment-specific settings are configuration, not code branches.
- Operational parameters (hold TTL, cut-off, max passengers) are **database
  configuration with effective dates**, not environment variables, because
  operations must change them without a deployment (FR-ADM-06, NFR-MNT-05).
- Secrets remain environment-injected.

---

## 20. Key trade-offs accepted

| Trade-off | Accepted cost | Benefit |
|---|---|---|
| Modular monolith | One deploy blast radius | Atomic correctness, speed |
| Single MongoDB | Hot-document contention | Simple operations, transactions |
| Conditional seat writes | Some retries under contention | No distributed lock |
| Async side effects | Eventual notifications | Checkout not blocked by email/SMS |
| One Next.js app | Larger bundle | One deploy, shared design system |
| Hosted payment page | Less control of UX | Minimal PCI scope |
| Serverless API on Vercel | Cold starts, connection pressure, no private network | Zero infrastructure work, independent deploys |
| Scheduled jobs, not a resident worker | Up to 60 seconds of latency; a disabled schedule is a failure mode | No worker infrastructure; correctness stays read-time |
| Manual verification fallback | Examiner effort | No offline subsystem in MVP |

---

## 21. What this architecture deliberately does not include

- Microservices, service mesh, Kubernetes operators.
- Event sourcing of the whole domain (events are for integration, not history).
- CQRS everywhere (read models only for reporting).
- GraphQL or gRPC.
- A separate BFF service.
- Native mobile apps.
- Real-time push for booking status.
- Multi-region active-active.
- Sharding before it is justified.

Each is a legitimate future step; none is justified by the MVP.

---

## 22. Open items before implementation

| Item | Why it blocks | Owner |
|---|---|---|
| **Database design document** | No schema, collection or index design exists; this document defines only principles | Architecture + Data |
| Q-01 single vs multi-operator | Changes tenancy and data ownership | Business |
| Q-27 payment gateway | Adapter implementation and PCI scope | Finance + Architecture |
| Q-52 capacity targets | Sizing, sharding threshold, load tests | Business + Ops |
| Q-53 availability target | Redundancy and cost | Business |
| Q-54 RPO/RTO | Backup and DR design | Business + Ops |
| Q-55 hosting and residency | Deployment topology | Business + Legal |
| Q-71 Vercel plan and cost owner | Pro is required for per-minute jobs; billing ownership | Business + Ops |
| Q-72 custom domain and DNS | Cookie topology and auth origin | Business + Ops |
| Q-73 Atlas tier and region | Transactions, PITR, connection budget, residency | Architecture + Ops |
| Q-74 preview-deployment auth | Previews must not touch production identity | Engineering |
| Q-75 background-latency budget | Up to 60 s for notifications and retries | Product |
| Q-76 whether Vercel remains the only host | Escape hatch and portability planning | Architecture |
| Q-65 seat handover | Whether adjacent-interval resale is enabled | Operations |
| Q-67 payment-in-flight grace | Confirmation and compensation timing | Product + Finance |
| Q-41 refund slabs | Refund calculation policy | Finance + Legal |
