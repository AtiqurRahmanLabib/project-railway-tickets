# Railway Express — Step-by-Step Application Design Prompts

| Field | Value |
|---|---|
| Purpose | A repeatable, approval-gated prompt sequence for designing the Railway Express application |
| Audience | Product, UX, engineering, and AI design agents |
| Status | Draft for review |
| Source of truth | `AGENTS.md` and the approved documents in `docs/` |
| Scope | Design artefacts only — no application code, frameworks, or dependencies |

---

## 1. How to use this file

1. Run **one prompt per design session**. Do not combine steps.
2. Paste the **Global Preamble** at the start of every session.
3. Run the steps in order. Each step uses the approved output of the previous step.
4. Save each artefact under `docs/design/` using the filename shown.
5. Treat every artefact as a **draft until explicitly approved**.
6. Do not write application code, create framework files, install dependencies, or
   modify approved requirements or architecture while running these prompts.
7. If a prompt reveals a conflict or a missing decision, stop and record it. Do
   not resolve it silently.

> These prompts follow the **Development Workflow** in `AGENTS.md`. Planning and
> design come before implementation, and implementation starts only after the
> plan is approved.

---

## 2. Global Preamble

Paste this before every prompt.

```text
You are the lead product designer and software architect for Railway Express,
a railway ticket booking and validation platform for passengers, ticket
examiners, support staff, operations staff, finance staff and administrators.

Before answering:
1. Read AGENTS.md at the repository root.
2. Read every document named in this prompt.
3. Treat docs/ as the source of truth. Do not invent requirements, roles,
   states, endpoints, collections, policies or business rules.
4. Use only the approved stack and architecture:
   - Next.js App Router, React, Tailwind CSS and shadcn/ui for the web app.
   - Express.js, TypeScript, Zod and the official MongoDB driver for the API.
   - MongoDB replica set with transactions and conditional updates.
   - Better Auth for authentication, with staff TOTP MFA.
   - REST over HTTPS at /api/v1, with OpenAPI 3.1 generated from Zod.
   - Vercel hosting with web, API and scheduled jobs as deployment units.
5. Do not write application code, create framework files, install dependencies,
   run migrations or change approved documents. This is a design task only.
6. Separate verified facts, assumptions and open questions. Cite the source
   document and section for every material decision.
7. If the request is ambiguous, conflicts with an approved document, or requires
   a decision that has not been made, stop and ask.
8. Produce the requested artefact, then stop and request approval.
9. Never silently change approved requirements or architecture.

Output rules:
- Use clear headings, tables and numbered decisions.
- Use Mermaid diagrams where a flow, state machine, sequence, or relationship
  is clearer as a diagram.
- Include a "Facts", "Assumptions" and "Open questions" section.
- State what is explicitly out of scope.
- End with an "Approval requested" checklist for the reviewer.
```

---

## 3. Sequence at a glance

| Step | Design focus | Artefact | Primary approver |
|---:|---|---|---|
| 0 | Context, scope and constraints | `00-context.md` | Product owner + Tech lead |
| 1 | Requirements baseline and traceability | `01-requirements-baseline.md` | Product owner |
| 2 | Roles, permissions and access model | `02-roles-permissions.md` | Product owner + Tech lead |
| 3 | Domain model and business invariants | `03-domain-model.md` | Tech lead |
| 4 | End-to-end journeys and service blueprint | `04-journeys.md` | Product owner + Designer |
| 5 | Information architecture and screen inventory | `05-information-architecture.md` | Designer + Frontend lead |
| 6 | Visual design system and components | `06-design-system.md` | Designer |
| 7 | Frontend architecture and page behaviour | `07-frontend-architecture.md` | Frontend lead |
| 8 | API contract and resource design | `08-api-contract.md` | Tech lead |
| 9 | Data model, indexes and transactions | `09-data-design.md` | Tech lead + Data |
| 10 | Backend modules and boundaries | `10-backend-architecture.md` | Tech lead |
| 11 | Security, privacy and abuse resistance | `11-security-design.md` | Security + Tech lead |
| 12 | Reliability, observability and operations | `12-operations-design.md` | DevOps + Tech lead |
| 13 | Test strategy and acceptance evidence | `13-test-strategy.md` | QA + Tech lead |
| 14 | Consolidated design review and sign-off | `14-design-review.md` | All approvers |

**Recommended gates**

- After steps 0–1: confirm product scope and requirements.
- After steps 2–3: confirm domain language and invariants.
- After steps 4–7: confirm the user experience and frontend design.
- After steps 8–10: confirm contracts, data and backend boundaries.
- After steps 11–13: confirm assurance and operational readiness.
- After step 14: approve the design package before implementation planning.

---

## 4. The prompts

### Step 0 — Establish context, scope and constraints

**Goal:** Create a shared, evidence-based understanding of the product before
designing anything.

**Prompt**

```text
Task: Build the design context sheet for Railway Express.

Read:
- AGENTS.md
- docs/PROJECT_OVERVIEW.md
- docs/MVP_SCOPE.md
- docs/REQUIREMENTS.md
- docs/OPEN_QUESTIONS.md
- docs/SYSTEM_ARCHITECTURE.md
- docs/TECH_STACK.md
- docs/ARCHITECTURE_DECISIONS.md

Produce a context sheet containing:

1. The product definition in one sentence.
2. The exact MVP sentence from MVP_SCOPE.md and what it excludes.
3. The seven primary journeys J1–J7, one line each.
4. The P0 capabilities, the P1 capabilities, and the explicitly deferred
   capabilities, grouped by module.
5. The hard constraints: hosting, stack, data consistency, payments, identity,
   accessibility, security, and operational limits.
6. The accepted architecture decisions and any provisional or amended ones.
7. The open questions that block design, with their impact and current
   assumption. Separate product, data, integration and operational questions.
8. Any mismatch between the documented target repository structure and the
   current repository structure. Record it; do not resolve it silently.
9. A glossary of the domain terms that designers and engineers must use
   consistently.
10. The documents that still need to be read before later steps.

Do not propose a solution, UI, schema or endpoint yet. Do not introduce scope.

Save the result as docs/design/00-context.md.
```

**Done when:** The sheet is traceable to source sections, unresolved issues are
listed rather than guessed, and the MVP boundary is unambiguous.

---

### Step 1 — Baseline requirements and traceability

**Goal:** Turn approved requirements into a design traceability baseline.

**Prompt**

```text
Task: Create the requirements baseline for the application design.

Read:
- docs/REQUIREMENTS.md
- docs/BUSINESS_RULES.md
- docs/MVP_SCOPE.md
- docs/DEFINITION_OF_READY.md
- docs/DEFINITION_OF_DONE.md
- docs/USER_ROLES.md
- docs/PROJECT_OVERVIEW.md

Produce:

1. A traceability table with one row per requirement:
   requirement ID, short title, module, priority (P0/P1/deferred), related
   business rule, related journey (J1–J7), and design artefact that will cover it.
2. A separate table of non-functional requirements and the design concern each
   one constrains.
3. A table of firm business rules and proposed business rules. Mark proposed
   rules as assumptions, not requirements.
4. A list of requirements that are ambiguous, contradictory or missing
   acceptance criteria.
5. A list of requirements that must be resolved before UI, API or data design.
6. An explicit out-of-scope list taken from MVP_SCOPE.md.

Do not add requirements. Do not reinterpret a requirement to make it easier to
design. Quote the source where the wording matters.

Save the result as docs/design/01-requirements-baseline.md.
```

**Done when:** Every MVP requirement maps to a design artefact, and unresolved
requirements are visible with an owner.

---

### Step 2 — Design roles, permissions and the access model

**Goal:** Define who can see and do what, before screens and endpoints are
designed.

**Prompt**

```text
Task: Design the role, permission and access model.

Read:
- docs/USER_ROLES.md
- docs/API_AUTHORIZATION.md
- docs/SYSTEM_ARCHITECTURE.md (sections 5 and 9)
- docs/BUSINESS_RULES.md
- docs/MVP_SCOPE.md
- docs/REQUIREMENTS.md (accounts, administration, audit)

Produce:

1. The MVP role catalogue: guest, passenger, ticket examiner, support agent,
   refund officer, operations manager and administrator. Mark future roles as
   out of scope.
2. A permission catalogue using resource:action:scope notation.
3. A role-to-permission matrix.
4. The data scope for each role: own bookings, assigned trip manifest, masked
   customer data, aggregated reports, audit records.
5. Route-group access rules for (public), (account), (staff) and (admin).
6. The actions that require step-up authentication or a second approver.
7. Separation-of-duties rules, especially for refunds and role assignment.
8. Deny-by-default behaviour and what happens when a permission is missing.
9. An access-flow sequence diagram for one passenger action and one staff action.
10. Unresolved policy questions that affect access.

Do not grant a permission that is not supported by USER_ROLES.md or an approved
business rule. Do not design screens or endpoints in detail yet.

Save the result as docs/design/02-roles-permissions.md.
```

**Done when:** Every MVP screen and endpoint can be checked against a defined
permission and data scope.

---

### Step 3 — Define the domain model and invariants

**Goal:** Establish the business truth that the UI, API and database must all
respect.

**Prompt**

```text
Task: Produce the domain model and invariant catalogue.

Read:
- docs/DOMAIN_MODEL.md
- docs/BUSINESS_RULES.md
- docs/BOOKING_LIFECYCLE.md
- docs/TRANSACTION_STRATEGY.md
- docs/DOMAIN_GLOSSARY.md
- docs/ER_DIAGRAM.md
- docs/DATA_DICTIONARY.md
- docs/SYSTEM_ARCHITECTURE.md (sections 4 and 8)

Produce:

1. The bounded contexts and modules, using the module catalogue in
   SYSTEM_ARCHITECTURE.md.
2. The aggregates and entities for each module, with ownership.
3. The value objects, especially money, time, timezone, station, segment,
   passenger, PNR, ticket and fare.
4. The state machines for booking, payment, hold, ticket and refund. Use Mermaid
   state diagrams.
5. The invariants that must never be violated, including:
   - no double allocation of a seat for overlapping segments;
   - no over-refund and no lost payment;
   - exactly-once confirmation and idempotent webhook handling;
   - hold expiry is effective at read time;
   - tickets are single-use and verifiable.
6. The domain events emitted by each module and the side effects they trigger.
7. The allowed and forbidden module dependencies from SYSTEM_ARCHITECTURE.md.
8. A list of domain terms that must not be used interchangeably in the UI or API.
9. Open questions that change the model.

Do not design database collections or API payloads yet. Model behaviour, not
storage.

Save the result as docs/design/03-domain-model.md.
```

**Done when:** The booking, seat, payment, ticket and refund lifecycles are
unambiguous, and every critical invariant has an owner.

---

### Step 4 — Design end-to-end journeys and the service blueprint

**Goal:** Describe what each actor experiences across the web app, API, staff
tools and external providers.

**Prompt**

```text
Task: Design the end-to-end journeys and service blueprint.

Read:
- docs/MVP_SCOPE.md (journeys J1–J7 and acceptance terms)
- docs/REQUIREMENTS.md
- docs/USER_ROLES.md
- docs/BOOKING_LIFECYCLE.md
- docs/BUSINESS_RULES.md
- docs/API_ERROR_FORMAT.md
- docs/SYSTEM_ARCHITECTURE.md (sections 5, 6 and 10)

For each journey J1–J7, produce:

1. Actor and preconditions.
2. The step-by-step happy path across browser, Next.js server, API, database and
   external providers.
3. The important alternate and failure paths: validation failure, permission
   denial, seat taken, hold expired, payment failed, duplicate submission,
   cancelled ticket and dependency timeout.
4. What the user sees at each state: loading, empty, error, success and recovery.
5. The data the user must not see, and where masking is required.
6. Accessibility and small-screen considerations, especially for the examiner
   journey.
7. A Mermaid sequence diagram for J2 (reserve and pay) and J4 (verify).
8. A table mapping each journey to the screens and API resources it will need.

Do not design final screens or endpoints yet. Capture behaviour and evidence.

Save the result as docs/design/04-journeys.md.
```

**Done when:** Every MVP journey has a happy path, failure path, recovery path
and clear success evidence.

---

### Step 5 — Design information architecture and the screen inventory

**Goal:** Turn journeys into a navigable application structure.

**Prompt**

```text
Task: Produce the information architecture and screen inventory for the web app.

Read:
- docs/design/04-journeys.md
- docs/SYSTEM_ARCHITECTURE.md (section 5)
- docs/MVP_SCOPE.md
- docs/USER_ROLES.md
- docs/REQUIREMENTS.md (search, booking, tickets, administration)

Produce:

1. A sitemap using the four route groups: (public), (account), (staff), (admin).
2. A route table with URL, page name, audience, rendering strategy (server or
   client), and required permission.
3. A screen inventory with, for each screen:
   - purpose and primary action;
   - entry points and exits;
   - loading, empty, error and success states;
   - desktop and mobile behaviour;
   - required components;
   - data dependencies;
   - accessibility notes.
4. The cross-screen navigation and layout rules for each route group.
5. The screens that are explicitly out of MVP scope.
6. A list of unresolved UX decisions that must be approved before visual design.

Do not design visual styling yet. Do not create route files or components.

Save the result as docs/design/05-information-architecture.md.
```

**Done when:** Every journey can be completed using the listed screens, and no
screen lacks an owner, permission, or state definition.

---

### Step 6 — Design the visual system and component library

**Goal:** Define an accessible, consistent visual language before page design.

**Prompt**

```text
Task: Design the visual system and component library for Railway Express.

Read:
- docs/design/05-information-architecture.md
- docs/design/04-journeys.md
- docs/TECH_STACK.md (section 3)
- docs/SYSTEM_ARCHITECTURE.md (section 5)

Use Tailwind CSS and shadcn/ui on Radix primitives. Produce:

1. Design principles: clarity, trust, speed, accessibility, low-connectivity use.
2. Design tokens: colour roles, typography scale, spacing, radius, elevation,
   motion, and focus indicators.
3. Semantic status colours and text patterns for success, warning, error,
   pending, expired, cancelled and refunded. Do not rely on colour alone.
4. Component inventory: buttons, links, inputs, selects, date pickers, tables,
   cards, badges, dialogs, alerts, steppers, seat map, ticket, empty state and
   error state.
5. For each component: purpose, variants, states, keyboard behaviour, ARIA
   requirements, and responsive constraints.
6. Form patterns using React Hook Form and shared Zod schemas: labels, help text,
   field errors, summary errors and submit states.
7. Data display patterns: booking summary, fare breakdown, seat map legend,
   refund status timeline, and staff verification result.
8. A WCAG 2.1 AA checklist covering contrast, focus, keyboard, screen reader,
   target size, motion and error identification.
9. The staff verification screen's one-handed, poor-connectivity constraints.

Do not build a component library or write CSS. Produce a design specification.

Save the result as docs/design/06-design-system.md.
```

**Done when:** A frontend engineer can build any MVP screen from the tokens and
component rules without inventing visual behaviour.

---

### Step 7 — Design the frontend architecture and page behaviour

**Goal:** Map the approved UX to Next.js App Router boundaries and data flows.

**Prompt**

```text
Task: Design the Next.js frontend architecture.

Read:
- docs/design/05-information-architecture.md
- docs/design/06-design-system.md
- docs/SYSTEM_ARCHITECTURE.md (sections 5 and 6)
- docs/TECH_STACK.md (section 3)
- docs/API_SPECIFICATION.md (section 19)
- docs/OPENAPI_GENERATION.md

Produce:

1. The App Router structure for (public), (account), (staff) and (admin),
   including layouts, loading boundaries, error boundaries and not-found pages.
2. Which pages are React Server Components and which require client components.
   Justify every client boundary.
3. The data-fetching strategy for SSR, client mutations and polling, including
   timeout, retry and backoff rules.
4. The generated API client boundary and how errors map to UI states.
5. Form architecture with React Hook Form and shared Zod contracts.
6. Session and permission handling at the route-group and page level. Make clear
   that the API remains authoritative.
7. State ownership: URL state, server state, form state and local UI state.
8. Rules preventing business logic, price calculation, availability decisions or
   refund calculation in the browser.
9. Caching rules for public reference data, search results, booking state and
   ticket data.
10. The verification route's offline-tolerant behaviour and manual PNR fallback.
11. A component tree for the booking checkout and the examiner verification flow.

Do not create Next.js files or install packages. Produce an architecture
specification and a migration/implementation outline only.

Save the result as docs/design/07-frontend-architecture.md.
```

**Done when:** Every screen has a rendering strategy, data contract and error
strategy, with no business policy in the client.

---

### Step 8 — Design the API contract and resource model

**Goal:** Define the REST boundary shared by the web app, staff tools and jobs.

**Prompt**

```text
Task: Design the API contract for the MVP.

Read:
- docs/API_SPECIFICATION.md
- docs/API_ERROR_FORMAT.md
- docs/API_AUTHORIZATION.md
- docs/OPENAPI_GENERATION.md
- docs/SYSTEM_ARCHITECTURE.md (sections 6 and 7)
- docs/design/03-domain-model.md
- docs/design/05-information-architecture.md

Produce:

1. The resource map under /api/v1, using the approved resource names.
2. For each MVP operation: method, path, purpose, audience, permission,
   idempotency requirement, request schema, response schema, success status and
   error codes.
3. The shared Zod contract structure: primitives, envelopes, pagination,
   discriminated unions and response shapes.
4. The error envelope and the machine-readable codes each operation can return.
5. Pagination, filtering, sorting and caching rules.
6. Idempotency-Key and concurrency-precondition behaviour for booking, payment,
   cancellation and refund operations.
7. Authentication boundary: Better Auth-owned endpoints versus Zod-owned
   endpoints. Do not redefine Better Auth's internal contract.
8. Payment webhook verification and the health/readiness endpoints.
9. Example requests and responses for:
   search, availability, hold, booking confirmation, payment webhook,
   cancellation quote, refund decision and ticket verification.
10. The OpenAPI 3.1 generation pipeline and the generated TypeScript client.

Do not write route handlers, validators or OpenAPI files. Produce the contract
design and a schema catalogue.

Save the result as docs/design/08-api-contract.md.
```

**Done when:** The frontend and backend can be built independently against the
same documented contract, and every mutation has defined failure semantics.

---

### Step 9 — Design the data model, indexes and transaction boundaries

**Goal:** Make the domain invariants physically enforceable in MongoDB.

**Prompt**

```text
Task: Design the persistence model for the MVP.

Read:
- docs/DATABASE_DESIGN.md
- docs/DATABASE_INDEXES.md
- docs/TRANSACTION_STRATEGY.md
- docs/DATA_DICTIONARY.md
- docs/ER_DIAGRAM.md
- docs/SYSTEM_ARCHITECTURE.md (section 8)
- docs/design/03-domain-model.md
- docs/design/08-api-contract.md

Produce:

1. The collection catalogue, grouped by module ownership.
2. For each collection: purpose, key fields, field types, required/optional
   status, ownership, retention and privacy classification.
3. The TripSeat document shape and the exact conditional-update predicate that
   prevents overlapping allocation.
4. Hold lifecycle storage, read-time expiry, sweeper behaviour and safe release.
5. Booking, payment, ticket, refund and audit document shapes, including
   snapshots required for historical accuracy.
6. Transaction boundaries for confirmation, cancellation, refund completion and
   outbox writes.
7. The index catalogue, with the access pattern each index serves and whether it
   is unique, compound or TTL. State clearly where TTL is not a correctness
   mechanism.
8. MongoDB JSON Schema validators for the critical collections.
9. Idempotency records, outbox records and job leases.
10. A Mermaid ER diagram showing collection relationships.
11. Migration, seeding and rollback strategy.
12. The data risks: hot documents, unbounded arrays, document growth, connection
    limits and retention.

Do not create collections, indexes, migrations or seed scripts. Produce a design
and an implementation checklist.

Save the result as docs/design/09-data-design.md.
```

**Done when:** Every critical invariant has a database-level or transaction-level
enforcement point, and no correctness rule depends on TTL alone.

---

### Step 10 — Design backend modules and boundaries

**Goal:** Define the modular monolith structure and the composition roots.

**Prompt**

```text
Task: Design the Express backend architecture.

Read:
- docs/SYSTEM_ARCHITECTURE.md (sections 2, 3, 4, 14 and 15)
- docs/TECH_STACK.md (section 4)
- docs/ARCHITECTURE_DECISIONS.md
- docs/design/03-domain-model.md
- docs/design/08-api-contract.md
- docs/design/09-data-design.md

Produce:

1. The module catalogue and each module's responsibility, owned data and public
   application API.
2. The internal layers for each module: HTTP adapter, application, domain, ports
   and infrastructure.
3. The dependency graph and the forbidden dependencies, with enforcement rules.
4. The composition root: how Express, Better Auth, MongoDB, repositories,
   adapters and middleware are wired.
5. The adapter boundaries for payment, email, SMS, identity, accounting and
   object storage.
6. The transaction and compensation flows that cross modules, especially
   confirmation, cancellation and refund.
7. The transactional outbox design: write path, dispatch path, retry, dead-letter
   and idempotency.
8. The scheduled jobs and their Vercel Cron triggers, leases and safety rules.
9. The error-mapping boundary: domain errors to HTTP problem responses.
10. The request context: correlation ID, logging, tracing and audit context.
11. A Mermaid component diagram and a module dependency diagram.
12. The implementation order for the backend, respecting the critical path.

Do not create files, packages or dependency manifests. Produce the architecture
and an implementation plan for later approval.

Save the result as docs/design/10-backend-architecture.md.
```

**Done when:** Every module owns its data, dependencies point inward, and the
critical cross-module flows have explicit transaction and compensation rules.

---

### Step 11 — Design security, privacy and abuse resistance

**Goal:** Make trust boundaries and abuse cases explicit before implementation.

**Prompt**

```text
Task: Produce the security and privacy design.

Read:
- docs/SYSTEM_ARCHITECTURE.md (sections 9, 18 and 13)
- docs/USER_ROLES.md
- docs/API_AUTHORIZATION.md
- docs/BUSINESS_RULES.md
- docs/ARCHITECTURE_DECISIONS.md (ADR-009, 011, 012, 021)
- docs/design/02-roles-permissions.md
- docs/design/04-journeys.md
- docs/design/08-api-contract.md
- docs/design/09-data-design.md

Produce:

1. A threat model covering passenger accounts, staff accounts, seat inventory,
   payments, refunds, tickets, admin actions and webhooks.
2. Authentication flows for passengers and staff, including verification, login,
   session lifetime, revocation, MFA and step-up authentication.
3. Session and cookie rules: HttpOnly, Secure, SameSite, origin checks, CSRF and
   logout.
4. Authorization enforcement at route, use-case and data-scope levels.
5. Input validation, output encoding, injection prevention and file/body limits.
6. Rate limits and bot/abuse controls for search, auth, booking, payment and
   verification.
7. Payment security: hosted surfaces, tokenisation, webhook signatures, replay
   protection and PCI scope.
8. Ticket security: signed payloads, single-use verification, scan replay and
   fraud detection.
9. PII classification, masking, minimisation, retention and audit requirements.
10. Secret management and environment separation.
11. A control matrix mapping each risk to prevention, detection and response.
12. Security tests and review evidence required before release.

Do not implement security controls. Produce the design, the risks and the
verification checklist.

Save the result as docs/design/11-security-design.md.
```

**Done when:** Every trust boundary, privileged action and money movement has a
named control and a testable verification method.

---

### Step 12 — Design reliability, observability and operations

**Goal:** Define how the system behaves when dependencies fail and how operators
will detect and recover.

**Prompt**

```text
Task: Design the operational model.

Read:
- docs/SYSTEM_ARCHITECTURE.md (sections 11, 15, 16, 17 and 19)
- docs/TECH_STACK.md (sections 7, 8 and 10)
- docs/PROJECT_RISKS.md
- docs/design/10-backend-architecture.md
- docs/design/11-security-design.md

Produce:

1. The failure-mode catalogue: database failover, gateway timeout, lost webhook,
   duplicate webhook, job interruption, outbox backlog, notification outage,
   stale cache and partial refund failure.
2. The degradation policy for each capability: search, booking, verification,
   notifications and reporting.
3. Structured log fields, correlation ID propagation and PII redaction rules.
4. Metrics for business, correctness, performance, dependencies and saturation,
   including the target-zero double-allocation metric.
5. Traces across web, API, jobs and outbox events.
6. Alerts with thresholds, severity and first response.
7. The reconciliation jobs: inventory, payments, refunds and outbox.
8. Scheduled jobs, leases, idempotency and missed-run detection.
9. Environments: local, CI, preview, staging and production, including data and
   gateway rules.
10. Deployment topology for the web, API and scheduled functions on Vercel.
11. Backup, restore and disaster-recovery expectations, marking unresolved RPO
    and RTO targets.
12. Runbooks required before launch.
13. A Mermaid deployment diagram.

Do not configure infrastructure or write runbooks in final form. Produce the
operational design and the implementation checklist.

Save the result as docs/design/12-operations-design.md.
```

**Done when:** Each critical failure has a detection signal, a safe behaviour
and a recovery owner.

---

### Step 13 — Design the test strategy and acceptance evidence

**Goal:** Define how correctness will be proven, especially under concurrency and
failure.

**Prompt**

```text
Task: Design the test strategy and acceptance evidence.

Read:
- docs/TECH_STACK.md (section 8)
- docs/DEFINITION_OF_DONE.md
- docs/DEFINITION_OF_READY.md
- docs/BUSINESS_RULES.md
- docs/BOOKING_LIFECYCLE.md
- docs/TRANSACTION_STRATEGY.md
- docs/design/03-domain-model.md
- docs/design/08-api-contract.md
- docs/design/09-data-design.md
- docs/design/11-security-design.md

Produce:

1. The test pyramid for this system: unit, integration, contract, permissions,
   failure/replay, concurrency, E2E, load, accessibility and manual verification.
2. The test environment and data strategy, including a real MongoDB replica set
   for persistence tests and deterministic seed data.
3. The critical regression suite, at minimum:
   - two concurrent buyers for the last seat: exactly one succeeds;
   - overlapping segment allocation is refused; adjacent is allowed;
   - duplicate payment webhook produces no duplicate effect;
   - payment captured after hold expiry leads to refund, not a silent charge;
   - refund twice for one cancellation is impossible;
   - verification of a cancelled ticket fails;
   - timezone and day offset across midnight;
   - permission denial for owner, non-owner, staff scope and unauthenticated
     access.
4. Contract tests against the OpenAPI schema.
5. Failure-injection tests for transactions, gateway timeouts and job interruption.
6. Load tests for search, hold and confirmation, with pass criteria.
7. Accessibility checks for the changed screens and the examiner route.
8. CI gates and the evidence required for each Definition of Done item.
9. A traceability matrix from acceptance criteria to test cases.
10. The test data and privacy constraints.

Do not write tests. Produce the strategy, the scenario matrix and the evidence
format.

Save the result as docs/design/13-test-strategy.md.
```

**Done when:** Every critical invariant and acceptance criterion has a named
test level and observable evidence.

---

### Step 14 — Consolidate the design review and request approval

**Goal:** Produce the final design package, reconcile conflicts and prepare the
approval decision.

**Prompt**

```text
Task: Consolidate the design package and run the design review.

Read:
- All artefacts in docs/design/ from steps 0–13.
- AGENTS.md
- docs/ARCHITECTURE_DECISIONS.md
- docs/DEFINITION_OF_READY.md
- docs/DEFINITION_OF_DONE.md
- docs/OPEN_QUESTIONS.md

Produce:

1. A design package index with the status of each artefact:
   draft, in review, approved or blocked.
2. A one-page executive summary of the proposed application design.
3. A traceability check: MVP requirement to journey to screen to API to data to
   test.
4. A conflict register. For every conflict between artefacts or approved
   documents, state the conflict, the impact and the decision required.
5. An assumptions register with owner and expiry.
6. An open-questions register with the blocking impact.
7. A risk register covering correctness, security, privacy, performance,
   operations and delivery.
8. The ADRs that must be created or amended before implementation, with the
   existing ADR numbers where applicable.
9. The implementation sequencing recommendation, respecting the critical path
   and module dependencies.
10. A "not approved for implementation" list: areas that are still undecided.
11. A final approval checklist for the product owner, tech lead, designer,
    security and operations.
12. A clear statement of what approval authorizes and what it does not.

Do not begin implementation. Do not mark the design approved. Present it for
review.

Save the result as docs/design/14-design-review.md.
```

**Done when:** All design artefacts are reconciled, every unresolved decision has
an owner, and the approvers can make an explicit go/no-go decision.

---

## 5. Rules for every design session

- **One step at a time.** Do not run ahead to implementation.
- **No invented requirements.** If a needed rule is missing, record it as an open
  question.
- **No silent architecture changes.** If a design cannot satisfy an approved
  decision, stop and propose an ADR amendment.
- **No application code.** Design artefacts, diagrams, tables and checklists
  only.
- **No production data.** Use synthetic or seeded examples.
- **Evidence over confidence.** Every claim links to a source document or a named
  decision.
- **Approval is explicit.** A design is not approved because it looks complete.

## 6. Final approval gate

Implementation work may begin only when:

- the design package is approved by the required owners;
- all blocking open questions are resolved or explicitly deferred;
- every critical invariant has an enforcement and test strategy;
- the API, data and module boundaries are approved together;
- the repository structure decision is confirmed;
- the first implementation task has its own approved plan under `AGENTS.md`.
