# Railway Express — Stack Evaluation

| Field | Value |
|---|---|
| Version | 1.0 |
| Status | Accepted with conditions |
| Date | 2026-12-05 |
| Scope | MongoDB, Better Auth, shadcn/ui, Vercel hosting, separate client/server deployment |
| Related | ARCHITECTURE_DECISIONS.md (ADR-021 – ADR-023), TECH_STACK.md, SYSTEM_ARCHITECTURE.md |

---

## 1. Purpose and framing

This document evaluates five choices that were made outside the original
architecture baseline:

1. MongoDB as the system of record.
2. Better Auth as the authentication implementation.
3. shadcn/ui as the component approach.
4. Vercel as the hosting platform.
5. Separate deployment of client and server rather than one deployable.

They are evaluated **as an interacting system**, not as five independent
preferences. Each is defensible alone; the failures appear at their intersections
— serverless plus MongoDB, Vercel plus background work, split deployment plus
cookie-based auth.

**Constraint from the product owner (2026-12-05):** Vercel is a hard requirement,
and "not a monolith" means separate deployments only.

### 1.1 Evaluation criteria

| Criterion | Weight | Question it answers |
|---|---|---|
| Correctness and data integrity | 30% | Can it still guarantee no double sale and no double refund? |
| Security | 25% | Sessions, cookies, authorisation, PCI scope, audit |
| Operability | 20% | Can a small team deploy, observe and debug it at 2 a.m.? |
| Cost and scalability | 15% | Predictable cost and behaviour at peak, not at demo volume |
| Velocity and lock-in | 10% | Speed now versus cost of leaving later |

---

## 2. Verdict

| Choice | Verdict | Binding condition |
|---|---|---|
| **MongoDB** | **Adopt** | Replica set with transactions, region-pinned, connection budget defined |
| **Better Auth** | **Adopt with conditions** | Single auth authority in the API; cookie domain designed before build |
| **shadcn/ui** | **Adopt** | Treated as source you own; tokens and accessibility testing are yours |
| **Vercel — Next.js web** | **Adopt** | Custom domain, not `*.vercel.app`, for anything involving auth |
| **Vercel — Express API** | **Adopt with conditions** | Express wrapped as a Vercel Function; Pro plan; strict connection limits |
| **Vercel — background work** | **Adopt, redesigned** | Scheduled functions at one-minute granularity; correctness stays read-time |
| **Separate client/server deployment** | **Adopt** | One public site (shared parent domain or same-origin rewrite) |
| **"Not a monolith" as microservices** | **Reject for MVP** | Distribution attacks the exact invariant that matters |

Recorded as ADR-021 (Better Auth), ADR-022 (Vercel topology) and ADR-023
(background jobs). ADR-010 is superseded; ADR-002, ADR-003, ADR-006, ADR-008 and
ADR-018 are amended.

---

## 3. MongoDB

### 3.1 Why it fits this domain

The inventory model is the reason. A trip seat's occupancy is a set of intervals
in one document, claimed by a single conditional update whose predicate asserts
non-overlap (ADR-004). That is an atomic single-document decision with no
distributed lock, and it maps naturally to a document store. Multi-document
transactions cover booking confirmation, ticket issuance and the outbox
(ADR-007).

### 3.2 What is actually at risk: Vercel, not MongoDB

| Risk | Mechanism | Required control |
|---|---|---|
| Connection exhaustion at peak | Every function instance opens its own pool | Module-scoped client reused across invocations, `maxPoolSize` ≈ 5, `minPoolSize` 0, short idle timeout, documented connection budget |
| Transactions unavailable | Some small/managed tiers restrict them | Verify multi-document transactions on the chosen Atlas tier **before** integration testing |
| Latency on the checkout path | Functions and cluster in different regions by default | Pin function region to the Atlas region |
| Weak network perimeter | Vercel has no fixed egress IPs outside Enterprise/Static IPs | Atlas allow-list is necessarily broad; compensate with TLS, least-privilege users, strong secrets, audit |
| No long-lived consumer | Change streams and reporting consumers need a persistent process | Reporting uses scheduled projections, not change streams, in MVP |
| Hot-document contention on popular trips | Many buyers, one seat document | Short write path, bounded jittered retries, per-session rate limits, shard later |

### 3.3 Conditions of acceptance

1. Atlas tier must support multi-document transactions and point-in-time recovery
   (Q-73).
2. Cluster region equals the Vercel function region.
3. One connection budget is written down and load-tested, not estimated.
4. A load test at expected peak concurrency proves the pool and tier hold.

**Verdict:** MongoDB is not the weak link. Judging it by a careless serverless
deployment would be.

---

## 4. Better Auth

### 4.1 What it replaces

The previous design (ADR-010) hand-rolled short-lived JWTs plus rotating opaque
refresh tokens with family reuse detection. That is a security-critical subsystem
whose bugs are subtle: rotation races across tabs, reuse detection, revocation,
cookie scoping.

Better Auth already provides sessions, email/phone verification, OTP, TOTP
two-factor, rate limiting and a MongoDB adapter that participates in transactions
when given the shared client. Adopting it removes a class of self-inflicted
vulnerabilities from the critical path.

### 4.2 What Better Auth does **not** do

Authentication answers *who* the caller is. It does not enforce:

- "a support agent may read this booking but not that one";
- "the agent who initiated a refund may not approve it";
- "an examiner sees only the manifest for their assigned trip";
- step-up authentication before a fare change or role assignment.

The permission matrix and separation-of-duties rules in `USER_ROLES.md` remain
application code, enforced in use cases (ADR-011 is unchanged). "We have Better
Auth" is not an authorisation strategy.

### 4.3 Where it runs — the authority problem

With two deployments, the API must answer "is this request authenticated?" on
every booking call. Three options exist:

| Option | Assessment |
|---|---|
| Web owns auth, API introspects each request | An extra network hop on the hot path; couples API availability to the web deployment |
| Auth issues a JWT, API verifies statelessly | Clean, but adds a second token system and key management |
| **API owns auth; web never touches identity storage** | **Chosen** — one authority, one database, no duplicated session logic |

**Decision:** mount Better Auth on the Express API. The API is the only service
that talks to MongoDB. The Next.js server forwards the browser's cookie when it
needs SSR data; it holds no auth secret and no database credentials.

If a stateless check is ever required, enable Better Auth's JWT plugin with
asymmetric keys. It is not the default, because a per-request session lookup is
cheap and revocation is immediate.

### 4.4 Cookies and the split deployment

Better Auth uses an opaque, signed `session_token` cookie. When the web and auth
API are on different sites, Safari ITP blocks it: the system "works in Chrome and
logs out in Safari". Better Auth documents the fixes as a shared parent domain or
a reverse proxy.

This is why the deployment topology in ADR-022 is not optional detail. Either:

- serve `/api/*` from the same origin as the app (rewrite through Vercel), or
- use `app.example.com` and `api.example.com` with `crossSubDomainCookies` and an
  explicit CORS allow-list.

The first is the default because it preserves `SameSite=Lax` and avoids CORS.

### 4.5 Conditions of acceptance

1. One auth authority: the API. No second session implementation.
2. Cookie domain and `trustedOrigins` decided before the first endpoint.
3. Better Auth rate limiting stored in the database, not in process memory
   (serverless instances do not share memory).
4. Staff MFA and step-up flows proven end to end, not assumed from library
   features.
5. Auth documents are never on the seat-allocation hot path.

**Verdict:** adopt. It is a genuine improvement over hand-rolling, provided the
team does not mistake it for an authorisation layer.

---

## 5. shadcn/ui

### 5.1 Correct mental model

shadcn/ui is **source code copied into the repository**, built on Radix
primitives and Tailwind. It is not a versioned dependency that receives security
patches automatically.

| Strength | Cost |
|---|---|
| Every line is owned and changeable | Every line is also maintained and upgraded by the team |
| Accessible primitives underneath | Accessibility still depends on correct composition |
| No visual lock-in | Consistency needs tokens and review discipline |
| Strong fit for forms, dialogs, tables, menus | No seat map, fare timeline or ticket component — those were always custom |

### 5.2 Fit for this product

The booking forms, admin tables, dialogs and staff verification screens are
conventional UI and benefit immediately. The domain-specific surfaces — seat map,
journey timeline, fare breakdown, ticket — are custom regardless of component
library, so shadcn neither helps nor hinders them.

### 5.3 Conditions of acceptance

1. Design tokens defined once; no ad-hoc colour or spacing values.
2. A documented upgrade cadence for Radix and Tailwind.
3. WCAG 2.1 AA testing on composed components; "Radix" is not evidence of
   accessibility.
4. Copied components are reviewed like application code, because they are.

**Verdict:** adopt. It is the lowest-risk choice in this evaluation.

---

## 6. Vercel

### 6.1 Documented platform constraints

These are the constraints that shape the design. Re-verify current numbers before
launch; platform limits change.

| Constraint | Documented behaviour | Design response |
|---|---|---|
| Function duration | 300 s default, up to 800 s on Pro | No long synchronous workflows; bulk import and refunds are jobs |
| Request body | 4.5 MB | JSON only; no file upload through the API |
| Process model | Request-scoped; no resident process | No in-memory cron, no long-lived queue consumer |
| Cron / Schedules | Hobby once per day; Pro once per minute, per-minute precision | **Pro plan is required**; one-minute jobs |
| Egress IPs | Not fixed outside Enterprise/Static IPs | Broad Atlas allow-list plus strong credentials |
| Network | No private VPC link to Atlas by default | TLS over the public internet; region pinning |
| File descriptors | Shared across concurrent executions, including DB sockets | Small pools; connection budget |
| Cold starts | Possible on any invocation | Lean webhook path; Fluid compute where available |

### 6.2 The web client — strong fit

Next.js on Vercel gives CDN delivery, image optimisation, preview deployments and
near-zero infrastructure work. That is real velocity for a small team. Use a
custom domain (`app.example.com`); `*.vercel.app` is not an acceptable production
origin for cookie-based auth.

### 6.3 The Express API — viable only if wrapped correctly

Express is a long-running server abstraction. On Vercel it becomes a single
function invocation. That is workable, but:

- Export the app; never call `listen()` in production.
- One catch-all entrypoint routes all `/api/v1/*` requests into Express.
- Middleware that assumes a persistent process (in-memory rate limits, local
  caches, background timers) does not work.
- Keep the cold-start path small: no eager SDK initialisation, no large config
  reads per invocation.
- Set `maxDuration` deliberately per route, especially webhooks.

This is a square peg, but it fits if the team accepts the shape. The alternative —
Next.js route handlers instead of Express — would violate the fixed stack.

### 6.4 Background work — cannot be a resident worker

A continuously running worker is impossible on Vercel. The system needs hold
sweeps, outbox dispatch, refund retries, notification retries, reconciliation,
trip generation and retention.

The redesign (ADR-023):

- **Correctness never depends on the sweep.** Holds expire at read time (ADR-006);
  the one-minute sweep exists for audit and notification.
- Every job is an idempotent scheduled function that acquires a database lease.
- Webhooks verify the signature, persist the event idempotently and acknowledge
  quickly; side effects run through the outbox.
- Accepted latency: up to 60 seconds for notifications and retries. This is a
  product decision, not an accident (Q-75).

### 6.5 Cost

Vercel Functions bill on active CPU and provisioned memory time. Database waits
consume provisioned memory while using little CPU, and every proxied API request
adds edge cost. At booking peaks with retries, this is less predictable than a
fixed-cost container. Model the peak, not the demo.

**Verdict:** Vercel is right for the web tier, acceptable for the API under the
conditions above, and acceptable for jobs only after redesign.

---

## 7. Separate deployment versus modular monolith

These are different axes, and conflating them is the most common mistake in this
review.

| Axis | Decision |
|---|---|
| **Deployment** | Separate: Next.js web and Express API deploy independently |
| **Code structure** | Modular monolith: one Express application with enforced module boundaries |
| **Data** | One MongoDB replica set, one owner per collection |
| **Services** | No independently deployed domain services in MVP |

The earlier architecture already described three deployables (web, API, worker).
Separate deployment therefore **confirms** ADR-002 rather than contradicting
ADR-001. What changes is the runtime shape of the third deployable: from a
resident worker to scheduled functions.

### 7.1 Why microservices are still rejected for MVP

- The no-double-sale invariant requires inventory and booking to agree atomically.
- Payment confirmation and seat allocation already span two systems; a third makes
  every confirmation a saga.
- Refund correctness needs one authority over "how much has been refunded".
- A small team gains little from independent scaling of a system whose bottleneck
  is one database.

Extraction order, if it ever becomes necessary: Reporting, then Notifications,
then Payments. Never Inventory.

### 7.2 Hidden costs of the split that must be designed now

| Cost | Consequence | Control |
|---|---|---|
| Cross-site cookies | Safari blocks auth | Same-origin rewrite or shared parent domain |
| SSR calls the API over the public internet | Extra latency, no private network | Same region; cache safe reads; forward cookies |
| CORS and preflight | More failure modes | Explicit allow-list; no wildcard with credentials |
| Preview deployments | Every preview has a different origin | Preview auth policy (Q-74) |
| Two pipelines | Version skew | Shared contracts, contract diff in CI, additive-only API (ADR-020) |
| Two services per booking | Harder debugging | Correlation ID propagated end to end |

None is fatal. All must be designed before the first endpoint.

---

## 8. Failure scenarios to test first

| Scenario | Why this stack is exposed | Required control |
|---|---|---|
| Login works in Chrome, fails in Safari | Cross-site cookies blocked by ITP | Same-origin rewrite or shared parent domain |
| Auth works in production, fails in preview | Preview origins are untrusted | Explicit preview policy |
| Mongo connection exhaustion at peak | Serverless fan-out multiplies pools | Small pool, cached client, tier sizing, load test |
| Seats not released after hold expiry | Cron cannot run sub-minute | Read-time expiry as the correctness mechanism |
| Refund retried twice | Distributed retry without shared idempotency | One refund authority, idempotency key per cancellation |
| Webhook times out on a cold start | Serverless cold start on the money path | Fast acknowledge, persist then process, explicit `maxDuration` |
| Scheduled job silently stops | No process supervision | Job-lag alert; reconciliation proves zero drift |
| Report query slows checkout | Analytics on the primary | Read models and scheduled projections |

---

## 9. Approved topology

```mermaid
flowchart TB
    browser["Browser"]

    subgraph vercel["Vercel (one site)"]
        web["Next.js web<br/>app.example.com"]
        api["Express API<br/>Vercel Function<br/>/api/v1"]
        jobs["Scheduled jobs<br/>1-minute cron"]
    end

    subgraph atlas["MongoDB Atlas"]
        primary[("Primary")]
        secondary[("Secondaries")]
    end

    gateway["Payment gateway"]
    providers["Email / SMS"]

    browser -->|"HTTPS"| web
    browser -->|"same-origin /api"| api
    web -->|"SSR fetch + cookie"| api
    jobs --> primary
    api --> primary
    api --> secondary
    api --> gateway
    gateway -.->|"signed webhook"| api
    jobs --> providers
    vercel -.->|"same region"| atlas
```

**Rules.**

- One public site for the browser. `/api/*` is first-party.
- The web tier never holds database credentials or the auth secret.
- The API is the only writer of business data.
- Jobs are idempotent, leased and observable.
- MongoDB is never exposed to the browser.

---

## 10. Acceptance gates

The stack is not approved for build until all of these are true:

- [ ] Vercel Pro confirmed for the project that hosts the API and cron (Q-71).
- [ ] Custom domain and DNS ownership confirmed (Q-72).
- [ ] Atlas tier supports transactions and PITR; region chosen and co-located (Q-73).
- [ ] Connection budget documented and proven under load.
- [ ] Cookie topology verified in Chrome, Firefox and Safari, including refresh.
- [ ] Preview-deployment auth policy defined (Q-74).
- [ ] Background-latency budget accepted by the product owner (Q-75).
- [ ] Webhook cold-start path measured against the gateway's timeout.
- [ ] Job-lag and outbox-lag alerts configured before launch.
- [ ] Authorisation tests prove resource scoping and separation of duties, not just login.

---

## 11. Residual risks

| Risk | Severity | Mitigation | Owner |
|---|---|---|---|
| Platform pricing at peak | Medium | Model peak; alert on spend; cache reference data | Ops |
| Serverless cold start on payment path | Medium | Lean handler, warm path, async processing | Architecture |
| Broad Atlas allow-list | Medium | TLS, least-privilege users, secret rotation, audit | Security |
| Vendor concentration on Vercel | Medium | Framework-agnostic code; Express app portable to a container | Architecture |
| Upgrading copied shadcn components | Low | Documented cadence and ownership | Frontend |
| Better Auth schema changes | Low | Pin versions; migration review; adapter boundary | Backend |

**Escape hatch.** If Vercel stops fitting, the Express app and scheduled jobs are
ordinary Node processes and can move to a container platform without rewriting
domain code. That portability is the main protection against lock-in, and it is
why the domain stays framework-agnostic.

---

## 12. What this evaluation does **not** change

- The domain model, invariants INV-01 – INV-15 and concurrency rules CR-01 – CR-14.
- Business rules, the five state machines, or the compensation model.
- The database design gap: `docs/DATABASE_DESIGN.md` still does not exist and is
  still a prerequisite for implementation.
- The requirement that seat allocation remain one atomic conditional write.

The stack changed. The truths did not.

---

## 13. Decisions and open questions

| Outcome | Record |
|---|---|
| Better Auth replaces hand-rolled tokens | ADR-021 (supersedes ADR-010) |
| Vercel topology and constraints | ADR-022 (amends ADR-002, ADR-003) |
| Background work as scheduled functions | ADR-023 (amends ADR-006, ADR-008) |
| Redis still deferred; rate limiting revised | ADR-018 amended |
| Platform questions | Q-71 – Q-76 |
