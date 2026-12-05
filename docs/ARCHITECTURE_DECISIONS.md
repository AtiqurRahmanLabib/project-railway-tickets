# Railway Express — Architecture Decisions

| Field | Value |
|---|---|
| Version | 0.2 (Draft) |
| Status | For review |
| Format | Architecture Decision Records (ADR) |
| Related | SYSTEM_ARCHITECTURE.md, TECH_STACK.md, ARCHITECTURE_DIAGRAM.md, STACK_EVALUATION.md |

> **0.2 (2026-12-05).** Vercel is confirmed as a hard hosting requirement and the
> client/server split is confirmed as a *deployment* split. ADR-021 – ADR-023
> record the consequences. ADR-010 is superseded; ADR-002, ADR-003, ADR-006,
> ADR-008 and ADR-018 are amended. No domain decision changed.

---

## 1. About these records

An ADR captures **why** a structural choice was made, what it costs, and what was
rejected. It is not a tutorial and not a specification.

**Status values**

| Status | Meaning |
|---|---|
| `Accepted` | The decision stands for MVP |
| `Amended` | The decision stands, but a later ADR changes part of it |
| `Provisional` | Accepted for MVP but likely to change when a named question resolves |
| `Superseded` | Replaced by a later ADR |
| `Rejected` | Considered and not adopted |

**Context note.** These decisions are made against *Draft v0.1* requirements. A
decision marked provisional names the question that could overturn it.

### 1.1 Index

| ADR | Decision | Status |
|---|---|---|
| 001 | Modular monolith over microservices | Accepted |
| 002 | Separate Next.js web and Express API | Amended (022) |
| 003 | Single public origin through a reverse proxy | Amended (022) |
| 004 | Per-seat document with conditional update for allocation | Accepted |
| 005 | MongoDB replica set with majority write concern for inventory and money | Accepted |
| 006 | Holds with read-time expiry plus a sweeper, not TTL alone | Amended (023) |
| 007 | Multi-document transaction for confirmation, tickets and outbox | Accepted |
| 008 | Transactional outbox instead of a message broker | Provisional |
| 009 | Payment gateway anti-corruption layer with verified webhooks | Accepted |
| 010 | Short JWT plus rotating refresh in HttpOnly cookies | Superseded (021) |
| 011 | RBAC enforced in use cases with step-up for sensitive actions | Accepted |
| 012 | Stable error envelope with machine codes | Accepted |
| 013 | Shared Zod contracts generating OpenAPI | Accepted |
| 014 | Structured logs, traces and a separate audit stream | Accepted |
| 015 | One Next.js app with route groups | Provisional |
| 016 | Signed ticket payload, PDF generated on demand | Accepted |
| 017 | Reporting through read models | Accepted |
| 018 | Defer Redis until justified | Provisional |
| 019 | Official MongoDB driver instead of an ODM | Accepted |
| 020 | Path-versioned API with additive-only change | Accepted |
| 021 | Better Auth as the authentication authority | Accepted |
| 022 | Vercel hosting topology: two deployments, one site | Accepted |
| 023 | Background work as scheduled functions, not a resident worker | Accepted |

---

## ADR-001 — Modular monolith over microservices

**Status:** Accepted

**Context.** The defining invariant is that a seat is never sold twice for
overlapping segments. Booking, inventory and payment must agree. The team is
small, the MVP has a fixed horizon, and the domain is not yet stable enough to
freeze service contracts.

**Decision.** Build one Express deployable containing modules with explicit
boundaries, one shared domain package, and a separate jobs deployment. Modules own their
data and communicate through application APIs or events.

**Consequences.**

- Positive: seat allocation stays a local, atomic decision; one deploy pipeline;
  simple debugging; transactions are available.
- Negative: one blast radius; a runaway module can affect the whole API; module
  discipline must be enforced by tooling rather than the network.
- Neutral: extraction remains possible along module seams.

**Alternatives rejected.**

- Microservices per domain area: introduces distributed transactions or sagas at
  the exact point where correctness matters.
- A single unstructured monolith: loses the extraction path and encourages
  cross-module coupling.

**Related:** ADR-004, ADR-008, `SYSTEM_ARCHITECTURE.md` §2.

> **Amendment (2026-12-05).** "Not a monolith" was confirmed to mean **separate
> deployments**, not separate backend services. The modular monolith stands: one
> Express application, enforced module boundaries, one database. Web and API
> deploy independently (ADR-002, ADR-022); the background worker becomes
> scheduled functions (ADR-023). The atomic seat-allocation argument is unchanged
> and is the reason no domain service is extracted in MVP.

---

## ADR-002 — Separate Next.js web and Express API

**Status:** Amended by ADR-022

**Context.** Next.js can serve API routes, but the same business capabilities are
needed by scheduled jobs and by staff and admin surfaces. Business logic embedded
in route handlers couples it to the rendering framework.

**Decision.** Next.js is a presentation tier only. All business capabilities are
exposed by the Express API under `/api/v1`. Scheduled jobs reuse the same domain
package.

**Consequences.**

- Positive: one authoritative API; the UI can be replaced; jobs share rules;
  clearer security boundary for staff and admin endpoints.
- Negative: two deployables; an extra network hop for server-rendered pages.
- Mitigation: the hop is same-region HTTPS over the public origin (Vercel has no
  private network), with safe-read caching.

**Alternatives rejected.**

- Next.js API routes as the backend: duplicates capabilities and mixes concerns.
- A separate BFF: an extra layer without a current need.

> **Amendment (2026-12-05).** Both halves now deploy to Vercel as separate
> projects, and the hop is public HTTPS rather than a private network. The
> original "private API address" mitigation is withdrawn. See ADR-022.

**Related:** ADR-003, ADR-015, ADR-022.

---

## ADR-003 — Single public origin through a reverse proxy

**Status:** Amended by ADR-022

**Context.** Separate web and API hostnames force cross-origin cookies
(`SameSite=None`), CORS configuration and a wider CSRF surface.

**Decision.** Serve both from one public origin. The proxy routes `/` to Next.js
and `/api` to Express.

**Consequences.**

- Positive: cookies stay `SameSite=Lax`; no CORS; simpler client; one TLS
  certificate; rate limiting centralised.
- Negative: the proxy becomes a critical path component and must be highly
  available.
- Operational note: routing rules are part of the deployment contract.

**Alternatives rejected.**

- Separate origins with CORS and `SameSite=None`: more configuration and more
  attack surface.
- Cookie-less bearer tokens in browser storage: exposes long-lived credentials to
  XSS.

> **Amendment (2026-12-05).** The intent — one public origin, `SameSite=Lax`,
> no CORS — is retained. The implementation is no longer a self-managed reverse
> proxy: Vercel routes `/api/*` to the API project from the same site. If a
> separate API subdomain is ever adopted, cookies become `.example.com` with
> `crossSubDomainCookies` and an explicit CORS allow-list, and this ADR must be
> revisited. See ADR-022 and Better Auth's cookie constraints.

**Related:** ADR-010, ADR-021, ADR-022.

---

## ADR-004 — Per-seat document with conditional update for allocation

**Status:** Accepted

**Context.** Availability is an interval problem: a seat may be occupied from
stop 0 to 2 and free from 2 to 4. Two bookings for non-overlapping intervals are
valid. Two for overlapping intervals are a business catastrophe. Any
read-then-write sequence has a race window.

**Decision.** Store the occupancy intervals for a trip seat in a single document,
and claim it with one conditional update whose predicate asserts that no existing
interval overlaps the requested interval. A failed condition means the seat is
unavailable — a business outcome, not an error to retry blindly.

**Consequences.**

- Positive: overlap check and claim are one atomic document write; no distributed
  lock; contention is per seat, not per trip or global.
- Negative: hot seats concentrate writes on one document; document size grows
  with route length; query predicates are subtle and must be tested exhaustively.
- Bound: a route with `n` stops admits at most `n − 1` disjoint confirmed
  intervals plus active holds, so growth is bounded.

**Alternatives rejected.**

- Read availability then insert an allocation: the classic double-sale bug.
- One document per atomic leg with a unique constraint: correct, but a 4-segment
  journey needs 3–4 writes and a transaction, raising latency and conflict rate.
- Global per-trip lock: serialises all sales on a train.
- Optimistic versioning on a trip-level document: conflicts on every popular
  trip, not just on the contested seat.

**Verification.** Integration tests with concurrent clients must prove exactly
one winner for the last seat, and prove adjacent intervals succeed.

**Related:** ADR-005, ADR-006, `DOMAIN_MODEL.md` §7.

---

## ADR-005 — MongoDB replica set with majority write concern

**Status:** Accepted

**Context.** Confirmation and refund operations span multiple documents and must
survive failover. Reading uncommitted or rolled-back data could confirm a booking
that never existed.

**Decision.** Run MongoDB as a replica set. Use majority write concern for
inventory, payment, refund and booking writes, and majority read concern for
decisions that depend on them. Secondary reads are allowed only for reference and
reporting data.

**Consequences.**

- Positive: durable commits, transactions available, automatic failover.
- Negative: higher write latency than single-node; failover causes brief errors
  that must be retried at the boundary.
- Rule: never serve availability or payment status from a secondary.

**Alternatives rejected.**

- Single-node MongoDB: no transactions, no failover, unacceptable for money.
- Eventual consistency for inventory: guarantees a double sale under partition.

**Related:** ADR-004, ADR-007.

---

## ADR-006 — Holds with read-time expiry plus a sweeper

**Status:** Amended by ADR-023

**Context.** Holds are short-lived (proposed 10 minutes) and must release seats
promptly (BR-SEAT-02). MongoDB's TTL monitor runs periodically and does not
guarantee prompt deletion.

**Decision.** Give each hold an explicit expiry instant. Treat an expired hold as
inactive at read time, independently of cleanup. Run a scheduled job that sweeps expired
holds, marks them, and emits an event. A TTL index may exist for housekeeping but
is never the correctness mechanism.

**Consequences.**

- Positive: seats become sellable at the correct instant even if the sweeper lags;
  expiry is auditable; idempotent.
- Negative: two code paths must agree on what "expired" means; the sweeper is
  still needed for records and events.
- Requirement: all expiry comparisons use the server clock.

**Alternatives rejected.**

- TTL index only: up to a minute of unsold inventory and no audit trail.
- Client-side expiry: trivially bypassed by clock manipulation.

**Related:** ADR-004, `BOOKING_LIFECYCLE.md` §3.

> **Amendment (2026-12-05).** "Scheduled job" does not mean a resident process.
> The sweep runs as a scheduled function at one-minute granularity (ADR-023).
> Read-time expiry remains the correctness mechanism; the sweep exists for audit
> and notification. A 60-second sweep lag must therefore be a monitored, accepted
> condition, not a correctness assumption.

---

## ADR-007 — Multi-document transaction for confirmation, tickets and outbox

**Status:** Accepted

**Context.** A confirmed booking must simultaneously have a captured payment, a
complete set of allocations, a PNR, tickets and an event announcing it. A crash
between these writes produces an invalid visible state (IS-03, IS-04).

**Decision.** After the seat claim succeeds, commit the following in one MongoDB
transaction: booking confirmation, ticket issuance records and the outbox event.
The seat document transition from held to confirmed is part of the same logical
operation.

**Consequences.**

- Positive: no partially confirmed booking is observable; events cannot be
  orphaned.
- Negative: transactions hold locks and can conflict under load; retries must be
  bounded. The design keeps the transaction short and avoids network calls inside
  it.
- Rule: no external call (gateway, email) inside a transaction.

**Alternatives rejected.**

- Sequential writes with best-effort repair: leaves windows for invalid states.
- Distributed transaction with the gateway: the gateway does not participate in
  our database transaction; compensation is the only realistic option.

**Related:** ADR-004, ADR-008, ADR-009.

---

## ADR-008 — Transactional outbox instead of a message broker

**Status:** Provisional (revisit if event volume grows)

**Context.** Notifications, projections and refund retries are side effects that
must not block checkout, yet must not be lost. Adding Kafka or RabbitMQ increases
operational surface for a small team.

**Decision.** Write outbox records in the same transaction as the state change.
A scheduled job polls due records, dispatches them, and marks them complete.
Delivery is at-least-once and consumers are idempotent.

**Consequences.**

- Positive: no lost events; no broker to operate; events are inspectable in the
  database; ordering per aggregate is straightforward.
- Negative: polling latency; the outbox collection grows and needs archiving;
  throughput is bounded by the database.
- Trigger to revisit: sustained event volume or latency requirements beyond what
  polling can meet.

**Alternatives rejected.**

- Fire-and-forget after commit: loses events on crash.
- Broker-first: operational cost without current need.

**Related:** ADR-001, ADR-007.

> **Amendment (2026-12-05).** The dispatcher is a scheduled function, not a
> resident poller (ADR-023). Accepted dispatch latency is up to 60 seconds on
> Vercel Pro. The outbox row and the lease, not the trigger mechanism, provide
> durability; the trigger is behind a port so it can move to a queue product
> without changing dispatch logic.

---

## ADR-009 — Payment gateway anti-corruption layer

**Status:** Accepted

**Context.** The provider is undecided (Q-27). Payment semantics are subtle:
webhooks retry and arrive out of order; the browser redirect is not evidence;
refunds fail independently.

**Decision.** Payments is the only module aware of a provider. A domain-owned port
defines intent creation, status lookup and refunds. The adapter verifies
signatures and translates errors. Webhooks are persisted before acknowledgement
and resolved against the provider's authoritative status.

**Consequences.**

- Positive: provider change touches one module; PCI scope stays minimal; the rest
  of the system speaks domain language.
- Negative: an extra mapping layer; provider-specific quirks must be modelled
  explicitly.
- Rule: never trust the amount or status in an event without cross-checking the
  local payment.

**Alternatives rejected.**

- Calling the gateway SDK from the booking use case: leaks vendor semantics into
  the domain and makes provider change expensive.
- Trusting the browser redirect: permits confirmation without payment.

**Related:** ADR-007, `SYSTEM_ARCHITECTURE.md` §13.

---

## ADR-010 — Short JWT plus rotating refresh in HttpOnly cookies

**Status:** Superseded by ADR-021

**Context.** The application is server-rendered, must resist XSS token theft, and
must support revocation for staff accounts.

**Decision.** Issue a short-lived access JWT (about 15 minutes) in an `HttpOnly`,
`Secure`, `SameSite=Lax` cookie. Issue an opaque refresh token, rotated on use,
stored hashed and bound to a session family. Detect reuse and revoke the family.
Staff sessions have stricter lifetimes and require MFA.

**Consequences.**

- Positive: tokens are inaccessible to JavaScript; revocation works; short access
  lifetime limits damage.
- Negative: refresh rotation adds server state; clock skew must be tolerated;
  concurrent refreshes from multiple tabs need careful handling.
- Rule: no tokens in `localStorage` or `sessionStorage`.

**Alternatives rejected.**

- Long-lived JWT only: cannot revoke promptly.
- Server-side sessions only: simpler revocation but a state lookup on every
  request; acceptable, but JWT plus refresh gives a better scaling profile.

> **Superseded (2026-12-05).** The threat model is unchanged, but the mechanism is
> no longer hand-rolled. Better Auth provides opaque session tokens, revocation,
> TOTP MFA, verification and DB-backed rate limiting, with fewer opportunities
> for a critical bug. The "no tokens in browser storage" rule survives in
> ADR-021.

**Related:** ADR-003, ADR-011, ADR-021.

---

## ADR-011 — RBAC enforced in use cases with step-up for sensitive actions

**Status:** Accepted

**Context.** Roles are defined in `USER_ROLES.md`, but route-level checks alone are
insufficient: a support agent may read *a* booking, not *any* booking; a refund
must not be approved by its initiator.

**Decision.** Model permissions explicitly and enforce them in three layers:
route guard, use-case authorisation, and data-scope filtering. Sensitive actions
(refund approval, fare change, role assignment) require step-up authentication and
produce an audit record.

**Consequences.**

- Positive: defence in depth; resource ownership is explicit; separation of duties
  is enforceable.
- Negative: more code paths to test; permission definitions must stay in sync with
  the role document.
- Rule: deny by default; a missing permission is a denial.

**Alternatives rejected.**

- Route-level role checks only: cannot express ownership or separation of duties.
- Permission checks in the UI: bypassable.

**Related:** ADR-014, `USER_ROLES.md` §4–5.

---

## ADR-012 — Stable error envelope with machine codes

**Status:** Accepted

**Context.** Clients need to react programmatically to "seat taken" versus
"payment failed" versus "validation error". Ad-hoc error shapes force string
matching and produce inconsistent UX.

**Decision.** Every error uses one envelope with an HTTP status, a stable machine
code, a safe human message, a correlation id and optional field errors. Domain
errors are typed and mapped once at the HTTP boundary.

**Consequences.**

- Positive: predictable client behaviour; support can use the correlation id;
  no internal leakage.
- Negative: discipline required to avoid inventing one-off codes.
- Rule: expected business outcomes (seat taken, hold expired) are 409 with
  actionable detail, never 500.

**Alternatives rejected.**

- Framework default error pages: inconsistent and leak detail.
- Free-form messages: unparseable by the client.

**Related:** `SYSTEM_ARCHITECTURE.md` §10.

---

## ADR-013 — Shared Zod contracts generating OpenAPI

**Status:** Accepted

**Context.** Frontend, API and tests must agree on request and response shapes.
Maintaining types, validators and documentation separately guarantees drift.

**Decision.** Define schemas once in a browser-safe contracts package. Use them for
runtime validation, generate OpenAPI from them, and generate the typed client from
OpenAPI. CI fails if the contract and the served API diverge.

**Consequences.**

- Positive: one source of truth; generated documentation; compile-time client
  safety; no hand-written duplicate types.
- Negative: generation step in the pipeline; schema changes are visible API
  changes and need review.
- Rule: contracts contain no Node-only dependencies.

**Alternatives rejected.**

- Hand-written TypeScript interfaces plus separate validators: drift.
- Code-first decorators: couples contracts to the framework.

**Related:** ADR-020.

---

## ADR-014 — Structured logs, traces and a separate audit stream

**Status:** Accepted

**Context.** Operators need to debug failures; compliance needs evidence of who
did what. These are different requirements with different retention and access.

**Decision.** Emit structured JSON logs with correlation ids, instrument requests
with OpenTelemetry, and record privileged actions in an append-only audit domain
store. Never place personal data or secrets in logs.

**Consequences.**

- Positive: one correlation id reconstructs an incident; audit is trustworthy and
  queryable; retention can differ.
- Negative: two systems to maintain; audit writes add latency to privileged
  actions.
- Rule: audit is written in the same transaction as the privileged change where
  possible.

**Alternatives rejected.**

- Using logs as audit: mutable, incomplete and often missing the actor.
- Logging everything including PII: a privacy and security liability.

**Related:** ADR-011.

---

## ADR-015 — One Next.js app with route groups

**Status:** Provisional (split if staff/admin divergence grows)

**Context.** Passengers, examiners and administrators need different layouts and
auth gates, but share a design system and deployment pipeline.

**Decision.** One Next.js application with route groups and separate layouts. The
API is the security boundary, so grouping is a UX decision, not a security one.

**Consequences.**

- Positive: one deploy, one design system, shared components.
- Negative: larger bundle; a change to admin can redeploy the passenger app.
- Trigger to split: independent release cadence, divergent performance needs, or
  a security requirement to isolate admin.

**Alternatives rejected.**

- Three separate apps at launch: triples pipeline and design-system overhead.

**Related:** ADR-002.

---

## ADR-016 — Signed ticket payload, PDF generated on demand

**Status:** Accepted

**Context.** Tickets must be verifiable, tamper-evident and deliverable by email
or download. Storing PDFs introduces a blob store and a retention problem.

**Decision.** The ticket record holds the entitlement reference and a signed,
expiring code. The PDF is generated on demand from authoritative data. The signed
payload is verifiable offline in principle; MVP verification uses the API with a
manual PNR fallback.

**Consequences.**

- Positive: no blob storage; tickets always reflect current state; smaller attack
  surface; simple reissue.
- Negative: generation cost per download; the signing key becomes critical
  infrastructure and must be rotatable.
- Rule: a signed code never substitutes for a state check on the server.

**Alternatives rejected.**

- Storing generated PDFs: stale tickets, storage cost, retention complexity.
- Unsigned QR containing the PNR: trivially forgeable.

**Related:** ADR-009, FR-TKT-03.

---

## ADR-017 — Reporting through read models

**Status:** Accepted

**Context.** Dashboards and exports must not compete with checkout for database
capacity, and analytical queries across module data would violate ownership.

**Decision.** Build reporting projections from domain events or change streams.
Administration reads only from projections. Exports run asynchronously.

**Consequences.**

- Positive: checkout isolation; module boundaries preserved; reports can be
  reshaped without touching transactional data.
- Negative: reports are eventually consistent; projections can lag or need
  rebuilding.
- Rule: a report never drives an operational decision that requires exact
  real-time truth.

**Alternatives rejected.**

- Direct cross-collection aggregation on the primary: contention and coupling.
- A separate analytics database in MVP: operational overhead.

**Related:** ADR-008.

---

## ADR-018 — Defer Redis until justified

**Status:** Provisional

**Context.** Rate limiting, caching and distributed locks are commonly delegated
to Redis. Each adds an operational dependency.

**Decision.** Start without Redis. Use the database for leases and the outbox.
For rate limiting, use the database rather than process memory: Better Auth's
DB-backed limiter for authentication, database counters for booking-specific
abuse budgets, and the platform's edge firewall for coarse volumetric limits.
Introduce Redis when a measured need appears: hot caching, cross-service
coordination, or limits the database cannot serve cheaply.

**Consequences.**

- Positive: fewer components; simpler local development; lower cost.
- Negative: per-instance rate limits are weaker; some coordination is coarser.
- Trigger: multiple API instances with a shared abuse budget, or measurable cache
  pressure.

> **Amendment (2026-12-05).** The original text allowed "in-process limits per
> instance". That is meaningless on Vercel: instances are short-lived and do not
> share memory. Rate-limit state must be shared or the limit is fiction. This does
> not justify Redis by itself; the database is the shared store until it is
> measurably the wrong one.

**Alternatives rejected.**

- Redis from day one: an extra failure domain before it earns its place.

**Related:** ADR-008, `SYSTEM_ARCHITECTURE.md` §16.

---

## ADR-019 — Official MongoDB driver instead of an ODM

**Status:** Accepted

**Context.** The inventory correctness argument depends on a precise conditional
update. An ODM's casting, middleware and query translation can obscure or alter
the semantics; debugging a double sale through an abstraction layer is expensive.

**Decision.** Use the official driver inside repositories. Validate document
shapes with Zod and enforce structural rules with MongoDB JSON Schema validation.

**Consequences.**

- Positive: full control over atomic predicates and projections; predictable
  performance; no hidden queries.
- Negative: more boilerplate; mapping to domain objects is manual; developers must
  understand the driver.
- Mitigation: one repository per aggregate; integration tests against a real
  replica set.

**Alternatives rejected.**

- Mongoose: convenient, but hides update semantics and encourages document-shaped
  domain models.
- An ORM designed for relational data: mismatched abstraction.

**Related:** ADR-004, `TECH_STACK.md` §4.3.

---

## ADR-020 — Path-versioned API with additive-only change

**Status:** Accepted

**Context.** The web client and API deploy independently. A breaking change in a
shared contract can break a live booking flow.

**Decision.** Version the API in the path (`/api/v1`). Within a version, changes
are additive only: new optional fields, new endpoints, new enum values only where
clients tolerate them. Breaking changes require a new version and a migration
window.

**Consequences.**

- Positive: safe independent deploys; clear compatibility expectations.
- Negative: multiple versions may coexist temporarily; discipline is required to
  avoid silent breaking edits.
- Rule: CI compares the generated contract against the previous release and fails
  on breaking changes without an approved version bump.

**Alternatives rejected.**

- Unversioned API with coordination: fragile under independent deploys.
- Header-based versioning: harder to cache and observe.

**Related:** ADR-013.

---

## ADR-021 — Better Auth as the authentication authority

**Status:** Accepted (supersedes ADR-010)

**Context.** ADR-010 hand-rolled access JWTs plus rotating opaque refresh tokens
with family reuse detection. That is a security-critical subsystem with subtle
failure modes: multi-tab refresh races, revocation, cookie scoping, rate
limiting and MFA each need correct implementation and tests. Better Auth provides
sessions, email/phone verification, OTP, TOTP two-factor, rate limiting and a
MongoDB adapter that participates in transactions when given the shared client.

A second question is *where* auth runs. With separately deployed web and API, the
API must authenticate every request. Letting the web own identity forces either
per-request introspection on the hot path or a second token system.

**Decision.**

1. Better Auth is the **single authentication authority**, mounted on the Express
   API. The API is the only service that holds the auth secret and reads or writes
   identity collections; jobs use a separate, scoped database credential with no
   access to them.
2. The web tier never stores identity data. It forwards the browser cookie when
   it needs SSR data; it holds no database credentials and no auth secret.
3. The session is an opaque, signed `session_token` cookie, `HttpOnly`, `Secure`,
   `SameSite=Lax`. Cookie caching may be enabled for read performance; it does not
   change the authority.
4. Authorisation is **not** delegated. RBAC, resource scoping, separation of
   duties and step-up checks remain application code in the use cases (ADR-011).
5. If a stateless check is ever required, enable the JWT plugin with asymmetric
   keys. It is not the default; a session lookup with immediate revocation is
   preferred.
6. Auth rate limiting uses database storage, not process memory.

**Consequences.**

- Positive: removes a class of self-inflicted security bugs; one authority; MFA
  and verification are supported rather than invented; revocation is immediate.
- Negative: a library owns the auth schema and session semantics; a session read
  is on the request path unless cookie caching is enabled; upgrades require
  migration review; Express must mount a framework-agnostic handler.
- Constraint: Better Auth documents cookies that break under Safari ITP when the
  app and auth API are on different *sites*. This forces the topology in ADR-022.
- Rule: auth collections are never part of the seat-allocation hot path.

**Alternatives rejected.**

- Keep ADR-010: more code, more security surface, no compensating benefit.
- External identity provider (Auth0, Cognito, Keycloak): viable, but adds a
  vendor, cost and a second data authority for a single-operator MVP.
- Auth.js/NextAuth in the web tier: couples identity to Next.js and leaves the
  Express API needing its own verification path.

**Related:** ADR-003, ADR-011, ADR-022, `STACK_EVALUATION.md` §4.

---

## ADR-022 — Vercel hosting topology: two deployments, one site

**Status:** Accepted (amends ADR-002 and ADR-003)

**Context.** Vercel is a hard requirement (2026-12-05), and the client/server
split is a deployment split. Vercel Functions are request-scoped: no resident
process, no private network to MongoDB, no fixed egress IPs outside Enterprise or
Static IPs, a 4.5 MB request-body limit, and duration limits (300 s default, up to
800 s on Pro). Cookie-based auth additionally requires a first-party or same-site
origin.

**Decision.**

1. **Two Vercel projects** from one monorepo: `web` (Next.js) and `api` (Express
   exported as a single catch-all Vercel Function). They deploy independently.
2. **One public site.** `app.example.com` serves the app; `/api/*` is routed to
   the API project so the browser sees a first-party origin. The cookie stays
   host-only and `SameSite=Lax`; no CORS is required on the happy path. SSR calls
   the API project's direct HTTPS origin, not the public rewrite, to avoid a
   routing loop; it forwards the user's cookie explicitly.
3. **Fallback topology.** If a separate `api.example.com` is ever used, cookies
   become `.example.com` via `crossSubDomainCookies`, `trustedOrigins` is an
   explicit allow-list, and CORS is configured with credentials. This is a
   recorded fallback, not the default, because it adds failure modes.
4. **Region pinning.** API functions run in the same region as the Atlas cluster.
5. **MongoDB access.** Atlas is reachable over TLS from Vercel; the allow-list is
   necessarily broad because egress IPs are not fixed. Compensate with a
   least-privilege database user, strong secrets, rotation and audit.
6. **Connection discipline.** A module-scoped client is reused across
   invocations, `maxPoolSize` is small (about 5), `minPoolSize` is 0, idle
   timeouts are short, and a connection budget is documented and load-tested.
7. **Plan.** **Vercel Pro is required** for the project hosting the API and
   scheduled jobs; Hobby cron runs once per day and cannot operate this system.
8. **Express shape.** Export the app; never `listen()` in production. No
   in-memory rate limits, local caches or background timers. Cold-start work is
   minimised, and `maxDuration` is set per sensitive route.
9. **Previews.** Preview deployments do not receive production secrets and do not
   authenticate against the production auth authority.
10. **Routing verification.** The rewrite that makes `/api` first-party must
    preserve `Cookie` and `Set-Cookie` end to end. This is proven by an
    integration test against the deployed topology before authentication work
    starts, not assumed from documentation.

**Consequences.**

- Positive: minimal infrastructure work; independent deploys; CDN for the web
  tier; one origin keeps auth simple.
- Negative: cold starts on the money path; no private network to the database;
  broad database allow-list; per-invocation billing; serverless connection
  pressure; Express is used against its natural process model.
- Mitigation: lean webhook handler, region pinning, small pools, contract tests,
  and a documented escape hatch to containers.
- Portability: the Express app and job handlers are ordinary Node code and can
  move off Vercel without rewriting the domain.

**Alternatives rejected.**

- Long-running container for the API on another provider: violates the hard
  requirement, though retained as the escape hatch.
- Next.js route handlers instead of Express: violates the fixed stack.
- One Vercel project bundling web and API: erases the deployment boundary the
  product owner asked for and couples release cadence.
- Separate API subdomain as the default: more CORS, more cookie configuration,
  more Safari risk.

**Related:** ADR-002, ADR-003, ADR-021, ADR-023, `STACK_EVALUATION.md` §6–7.

---

## ADR-023 — Background work as scheduled functions, not a resident worker

**Status:** Accepted (amends ADR-006 and ADR-008)

**Context.** Vercel cannot host a continuously running worker. The system still
needs hold sweeps, outbox dispatch, notification retries, refund retries,
reconciliation, trip generation and retention. Some of these look like they need
sub-minute responsiveness; hold release does not, because it is already decided at
read time.

**Decision.**

1. **Correctness stays read-time.** An expired hold is inactive whether or not it
   has been swept (ADR-006). No seat depends on a job running.
2. **Jobs are scheduled functions** triggered by Vercel Cron/Schedules at
   one-minute granularity (Pro). Each acquires a database lease, is idempotent,
   and records its outcome.
3. **Latency budget.** Notifications, outbox dispatch and refund retries may lag
   by up to 60 seconds. This is accepted product behaviour (Q-75), not a defect.
4. **Webhooks stay fast.** Verify the signature, persist the event idempotently,
   acknowledge, and let the outbox path do the rest. No long downstream call
   before acknowledgement.
5. **Daily jobs** handle trip generation, reconciliation and retention.
6. **No transaction across a network call.** The existing rule survives the
   hosting change.
7. **Trigger isolation.** The scheduler sits behind a port so it can move to a
   queue or workflow product without changing job code.
8. **Endpoint authentication.** A scheduled endpoint verifies the platform's cron
   credential and rejects untrusted callers. An unauthenticated public job
   endpoint is forbidden.

**Consequences.**

- Positive: no worker infrastructure; jobs scale to zero; the design remains
  correct if a run is late or missed.
- Negative: up to 60 seconds of latency; each run is a separate cold start; job
  lag must be alerted; a silently disabled schedule is a real failure mode;
  Vercel Pro is mandatory.
- Detection: job-lag and outbox-lag metrics; daily reconciliation must prove zero
  drift; a missed-run alert is required before launch.

**Alternatives rejected.**

- Resident worker on Vercel: not offered by the platform.
- Worker on a second host: cleanest operationally, but violates the confirmed
  hard requirement; retained only as the escape hatch.
- In-request background work (`waitUntil`): not durable and not a job system.
- Sub-minute polling from the client to trigger jobs: turns user traffic into a
  scheduler and creates an abuse vector.

**Related:** ADR-006, ADR-008, ADR-022, `STACK_EVALUATION.md` §6.4.

---

## 2. Decisions still owed

These are architectural decisions that cannot be made until a business question is
answered. They are tracked here so they are not silently assumed.

| Pending decision | Blocked by | Default if forced |
|---|---|---|
| Tenancy model (single vs multi-operator) | Q-01 | Single operator |
| Payment provider and supported methods | Q-27 | One hosted gateway, card plus one local method |
| Capacity and sharding threshold | Q-52 | Vertical scaling, revisit at measured limits |
| Hosting provider and data residency | Q-55, Q-73 | Vercel fixed by ADR-022; Atlas region and residency still open |
| Offline verification architecture | Q-36 | API verification with manual PNR fallback |
| Seat handover policy in inventory | Q-65 | Adjacent intervals permitted by model, disabled by policy |
| Grace window for payment in flight | Q-67 | Short grace, then automatic refund |
| Retention and archival periods | Q-50 | Financial seven years, PII minimised |

---

## 3. Decision review

These records are reviewed:

- when a named open question is resolved;
- when a load test invalidates an assumption;
- when a module is extracted;
- at the end of MVP, before scaling work begins.

A decision is never changed by editing history. A new ADR supersedes the old one
and states why.
