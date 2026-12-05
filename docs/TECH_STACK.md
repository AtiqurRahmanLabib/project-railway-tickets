# Railway Express — Technology Stack

| Field | Value |
|---|---|
| Version | 0.2 (Draft) |
| Status | For review |
| Scope | MVP and near-term evolution |
| Related | SYSTEM_ARCHITECTURE.md, ARCHITECTURE_DECISIONS.md, STACK_EVALUATION.md |

> **0.2 (2026-12-05).** Hosting is Vercel (hard requirement). Better Auth replaces
> hand-rolled token handling; shadcn/ui is the component approach; the worker
> becomes scheduled functions. See ADR-021 – ADR-023.

---

## 1. Selection principles

| Principle | Consequence |
|---|---|
| Boring, well-understood technology | Fewer unknowns under a small team and a fixed date |
| One language across the stack | TypeScript end to end; shared contracts |
| Strong consistency where money and seats are involved | MongoDB replica set and transactions, not eventual consistency |
| Minimal operational surface | One database, two application deployables, no service mesh |
| Replaceable edges | Every external service behind an adapter |
| Verify, do not trust | Runtime validation at every boundary |
| Fail visibly | Structured errors, logs, metrics, traces |

### 1.1 Version policy

- Runtime and framework versions are the **current LTS/stable at project
  bootstrap**, pinned exactly in the lockfile.
- Major upgrades are planned work, never incidental.
- A major upgrade freeze applies during the final month before launch.
- Dependency automation proposes updates; humans approve them.
- This document names technology families and constraints; it deliberately does
  not hard-code version numbers that will age badly.

---

## 2. Stack at a glance

| Layer | Technology | Role |
|---|---|---|
| Language | TypeScript | All application code |
| Web framework | Next.js (App Router) | Passenger, staff and admin UI; SSR |
| UI runtime | React | Component model |
| Styling | Tailwind CSS + shadcn/ui (copied source) | Consistent, accessible, owned UI |
| Client data | Native `fetch` + a query cache | REST consumption, polling, retries |
| Forms | React Hook Form + shared schemas | Validation aligned with the API |
| API framework | Express.js | REST endpoints, middleware pipeline |
| Runtime | Node.js LTS | API and jobs |
| Validation | Zod | Request, response and config schemas |
| Contracts | OpenAPI 3.1 generated from Zod | Single source for client and docs |
| Database | MongoDB (replica set) | System of record |
| Driver | Official MongoDB Node.js driver | Explicit control over atomic updates |
| Auth | Better Auth (MongoDB adapter) | Sessions, verification, MFA, rate limiting |
| Password hashing | Argon2id configured through Better Auth | Credential storage; no custom crypto |
| Staff MFA | Better Auth two-factor plugin (TOTP) | Second factor |
| Background work | Vercel Cron / Schedules | Hold sweep, outbox, retries, reconciliation |
| Logging | Pino | Structured JSON logs |
| Tracing/metrics | OpenTelemetry | Distributed traces and metrics |
| Testing | Vitest, Supertest, Playwright, k6 | Unit, integration, E2E, load |
| Packaging | Vercel build output | Reproducible deploys; Docker optional for escape hatch |
| CI | GitHub Actions (or equivalent) | Build, test, scan, deploy |
| Hosting | Vercel (web + API) + managed MongoDB | Hard requirement; see ADR-022 |

---

## 3. Frontend

### 3.1 Framework

| Choice | Why |
|---|---|
| **Next.js, App Router** | Server rendering for search and public pages, route groups for distinct audiences, strong TypeScript support |
| **React Server Components for reads** | Less client JavaScript on content-heavy search pages |
| **Client components only where needed** | Seat selection, checkout, live status polling |
| **Route groups** `(public)`, `(account)`, `(staff)`, `(admin)` | Separate layouts and auth gates in one deployable |

### 3.2 Supporting libraries

| Concern | Choice | Notes |
|---|---|---|
| Styling | Tailwind CSS | Utility-first, consistent spacing and states |
| Components | shadcn/ui (copied source) on Radix primitives + local design tokens | Owned code, accessible primitives, no kit lock-in |
| Forms | React Hook Form | Pairs with shared Zod schemas |
| Data fetching | Native fetch + query cache | Cache only safe data; never cache booking truth |
| Dates | A timezone-aware library | Station-local display, explicit day offsets |
| Icons | A single icon set | Consistency and bundle control |
| Internationalisation | Built-in dictionary approach initially | One language at launch (Q-03) |

### 3.3 Frontend constraints

- No price, availability or refund calculation in the browser.
- No secrets or gateway keys in client bundles.
- Accessibility is a build criterion, not a later audit: semantic HTML, focus
  order, contrast, keyboard operation.
- The staff verification route is optimised for small screens, one hand and poor
  connectivity.
- The admin console is desktop-first and table-heavy.

---

## 4. Backend

### 4.1 Framework and runtime

| Choice | Why |
|---|---|
| **Express.js** | Minimal, well understood, explicit middleware pipeline, easy to reason about |
| **Node.js LTS** | Same language as the frontend; strong async I/O for an I/O-bound workload |
| **TypeScript strict mode** | Compile-time safety across module boundaries |

**Deployment shape.** The API is exported as a single catch-all Vercel Function;
`app.listen()` is used only for local development. No feature may depend on
process memory persisting between requests (ADR-022).

### 4.2 Backend libraries

| Concern | Choice | Notes |
|---|---|---|
| Validation | Zod | Shared with contracts |
| API documentation | OpenAPI 3.1 generated from schemas | Contract-first without duplicate definitions |
| Logging | Pino | Low overhead, structured JSON |
| Tracing | OpenTelemetry SDK + OTLP exporter | Vendor-neutral |
| Metrics | OpenTelemetry metrics or Prometheus client | Business and technical metrics |
| Auth | Better Auth with the MongoDB adapter; TOTP for staff; DB-backed rate limiting | One authority, mounted in the API (ADR-021) |
| IDs | UUIDv7 or equivalent sortable identifier | Opaque, time-ordered |
| Scheduling | Vercel Cron / Schedules plus database leases | No resident worker; correctness stays read-time (ADR-023) |
| HTTP client | Native fetch with explicit timeouts and abort | Wrap in adapters |
| Mongo driver | Official driver | Precise atomic updates and transactions |

### 4.3 Why the official driver instead of an ODM

The inventory model depends on a **conditional single-document update** whose
predicate expresses interval non-overlap. An ODM adds schema casting and query
translation that can obscure exactly the semantics this system depends on.

Compensating for the lost convenience:

- Zod validates every document shape at the boundary.
- MongoDB JSON Schema validation enforces structural rules in the database.
- Repository interfaces keep query logic in one place per module.

This trade-off is recorded in ADR-004 and ADR-019.

### 4.4 Code organisation inside a module

Each module is internally layered:

| Layer | Contains | May depend on |
|---|---|---|
| HTTP adapter | Routes, request parsing, response mapping | Application |
| Application | Use cases, transaction boundaries, authorisation | Domain, ports |
| Domain | Entities, value objects, rules, domain errors | Nothing external |
| Ports | Repository and service interfaces | Domain |
| Infrastructure | Mongo repositories, gateway adapters, mail adapters | Ports, domain |

Dependencies point inward. The domain does not import Express, MongoDB or any SDK.

---

## 5. Data

| Choice | Why |
|---|---|
| **MongoDB replica set** | Transactions, majority write concern, failover |
| **Official Node driver** | Control over atomic conditional writes |
| **JSON Schema validation in MongoDB** | Structural defence in depth |
| **Transactions for multi-document state changes** | Booking confirmation, refund completion |
| **Conditional single-document updates for seat claims** | Concurrency correctness without a distributed lock |

### 5.1 Data tooling

| Concern | Choice |
|---|---|
| Migrations | Versioned, forward-only scripts applied by a controlled job |
| Index creation | Declared as code, applied idempotently |
| Seeding | Environment-specific seed scripts for reference data |
| Backup | Managed continuous backup with point-in-time recovery |
| Local development | Containerised single-node replica set |

> The schema itself belongs in the still-missing `DATABASE_DESIGN.md`.

---

## 6. Integration

| Concern | Choice | Boundary |
|---|---|---|
| Payment | Provider adapter | Hosted payment page; signed webhooks |
| Email | Provider adapter | Template plus delivery status |
| SMS | Provider adapter | OTP and short links |
| Identity verification | Optional adapter | Deferred if unavailable |
| Accounting | Batch export adapter | Never on the request path |
| Object storage | Optional adapter | PDF retention if required later |

Every adapter implements a domain-owned port and translates vendor errors into
domain errors.

---

## 7. Observability

| Concern | Technology | Output |
|---|---|---|
| Logs | Pino → platform log store | JSON lines with correlation |
| Traces | OpenTelemetry | End-to-end spans across web, API, jobs |
| Metrics | OpenTelemetry/Prometheus | Business, correctness, performance |
| Errors | Structured error codes + alerts | Actionable incidents |
| Audit | Domain-owned append-only records | Compliance evidence |

**Deliberate separation.** Application logs are for operators; audit records are
for compliance. They are not the same stream and have different retention.

---

## 8. Testing

| Level | Tool | What it proves |
|---|---|---|
| Unit | Vitest | Domain rules, pricing, refund arithmetic, segment overlap |
| Integration | Vitest + real MongoDB replica set | Transactions, conditional updates, indexes |
| API contract | Supertest + OpenAPI validation | Status codes, schemas, error shapes |
| End-to-end | Playwright | Booking, payment sandbox, verification, cancellation |
| Load | k6 | Search and hold throughput, contention behaviour |
| Security | Dependency scanning + targeted tests | AuthZ bypass, injection, rate limits |
| Accessibility | Automated plus manual review | WCAG 2.1 AA |

### 8.1 Non-negotiable test cases

- Two concurrent buyers for the last seat: exactly one succeeds.
- Overlapping segment allocation is refused; adjacent is allowed.
- Duplicate payment webhook produces no duplicate effect.
- Payment captured after hold expiry leads to refund, not a silent charge.
- Refund twice for one cancellation is impossible.
- Verification of a cancelled ticket fails.
- Timezone and day offset across midnight.

These are regression tests for the failure modes in `BOOKING_LIFECYCLE.md`.

---

## 9. Repository structure

A single monorepo with two deployable applications and shared packages.

```
railway-express-tickets/
├── apps/
│   ├── web/          Next.js application
│   ├── api/          Express composition root (Vercel Function entry)
│   └── jobs/         Scheduled job handlers (Vercel Cron targets)
├── packages/
│   ├── core/         Domain and application modules
│   ├── contracts/    Zod schemas, OpenAPI, generated types
│   └── config/       Shared TypeScript, lint and test config
├── docs/
└── infra/            Deployment definitions and indexes-as-code
```

### 9.1 Why `packages/core`

The API and jobs must share identical domain rules. Duplicating them in two
applications would allow a job to refund differently from the API.

`apps/api` and `apps/jobs` are **composition roots**: they wire modules to HTTP
or to a schedule. They contain no business rules.

### 9.2 Boundary enforcement

- ESLint rules forbid cross-module deep imports.
- `packages/contracts` must remain browser-safe: no Node built-ins.
- The web app may import contracts, never `core`.

---

## 10. Infrastructure and operations

| Concern | Choice | Notes |
|---|---|---|
| Packaging | Vercel build per project | Docker retained as a portability escape hatch |
| Orchestration | Vercel (two projects) | ADR-022; no container platform in MVP |
| Edge | Vercel edge network + firewall | TLS, routing, coarse rate limits |
| Database hosting | MongoDB Atlas with PITR | Replica set; region co-located with functions |
| Secrets | Vercel environment secrets | Scoped per environment; never in previews |
| CI/CD | GitHub Actions or equivalent | Build once, deploy independently |
| Environments | Local, CI, preview, staging, production | Preview auth isolated (Q-74) |
| Feature control | Configuration in the database | Operational changes without deploy |

---

## 11. Rejected alternatives

| Alternative | Why rejected |
|---|---|
| **Microservices** | Distributed correctness for seat allocation; operational overhead for a small team |
| **Next.js API routes as the backend** | Couples business logic to the rendering framework; harder to share with jobs; weaker boundary for staff/admin |
| **GraphQL** | The workload is resource-oriented; REST plus OpenAPI is simpler and cacheable |
| **Mongoose ODM** | Hides the conditional update semantics the inventory depends on |
| **PostgreSQL** | Would be a fine choice, but the approved direction is MongoDB; transactions and conditional updates cover the need |
| **Redis as a mandatory component** | Adds an operational dependency before it is justified; outbox, leases and DB-backed limits suffice initially |
| **Kafka/RabbitMQ** | Overkill for MVP event volume; the outbox provides durability |
| **Redux** | Server state dominates; a query cache plus local state is sufficient |
| **Socket.io real-time** | Polling with backoff meets the UX need; real-time adds stateful connections |
| **Separate BFF service** | The Next.js server can call the API directly; a BFF adds a hop without a current need |
| **Kubernetes** | Operational cost exceeds MVP benefit; Vercel satisfies MVP scale |
| **Event sourcing the whole domain** | Complexity without a requirement; audit is handled explicitly |
| **Hand-rolled JWT plus refresh rotation** | Security-critical code with subtle failure modes; Better Auth covers it (ADR-021) |
| **Resident worker on Vercel** | Not offered by the platform; correctness is read-time and jobs are scheduled (ADR-023) |
| **Separate backend domain services** | Distributed correctness at the seat-allocation invariant; separate deployment is enough (ADR-001) |

---

## 12. Dependency policy

1. Prefer the platform and standard library over a package.
2. Every new dependency needs a stated purpose and an owner.
3. Prefer libraries with active maintenance and a clear security record.
4. Pin exact versions; commit the lockfile.
5. No dependency may be added to `packages/contracts` that is not browser-safe.
6. Security advisories are triaged within a defined window; critical issues block
   release.
7. Licence compatibility is checked before adoption.

---

## 13. Stack risks

| Risk | Impact | Mitigation |
|---|---|---|
| MongoDB hot-document contention on popular trips | Hold latency spikes | Short single-document path, bounded retries, rate limits, shard later |
| Next.js and Express version drift | Contract mismatch | Shared contracts, CI compatibility check |
| Node event loop saturation under load | Latency | Load tests, job isolation, no CPU-heavy work on the request path |
| Gateway provider change | Rework | Adapter boundary |
| Managed platform limits | Scaling ceiling | Express and job code remain portable to containers |
| Team unfamiliarity with MongoDB transactions | Correctness bugs | Integration tests against a real replica set, not mocks |
| Vercel cold start on the payment webhook path | Gateway timeout, duplicate retries | Lean handler, fast acknowledge, idempotent persistence, explicit `maxDuration` |
| Serverless connection fan-out | Atlas connection exhaustion | Module-scoped client, small pool, documented budget, load test |
| Broad Atlas allow-list (no fixed egress IPs) | Weakened perimeter | TLS, least-privilege user, secret rotation, audit |
| Scheduled job silently disabled | Stale notifications, delayed refunds | Job-lag alerts, missed-run alert, daily reconciliation |
| Platform limit or pricing change | Cost or capability shock | Portable Express/job code; documented escape hatch |
