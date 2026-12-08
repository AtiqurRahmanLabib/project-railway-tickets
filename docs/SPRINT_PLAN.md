# Railway Express — Sprint Plan

| Field | Value |
|---|---|
| Version | 0.1 (Proposed) |
| Status | For review — a forecast, not a delivery commitment |
| Cadence | Two weeks per sprint, SP-0 to SP-11 |
| Planned capacity | 55 gross points; 8–18 reserved per sprint; 37–47 planned (average 43) |
| Scheduled scope | 514 points across 82 stories (3 unscheduled) |
| Trace baseline | REQUIREMENTS.md v0.1 (Draft), MVP_SCOPE.md J1–J7 |

## 1. Is a two-week sprint suitable?

**Yes, with three conditions.** The work decomposes into vertical slices that
fit two weeks once the network exists. A fortnight gives enough contiguous time
for transaction and concurrency review, which one-week sprints would fragment,
while still surfacing integration failure early enough to react.

The conditions are:

1. **Decisions close on a schedule.** Q-27, Q-41, Q-72 and Q-73 are inputs, not
   backlog items. The gate table in §5 assigns each a deadline. A missed gate
   reorders the plan; it does not silently start dependent work.
2. **Integration runs as a lane, not a sprint.** Gateway certification, Atlas
   provisioning, security review and accessibility audit have external waiting
   time. They are tracked across sprints and reviewed weekly, not compressed
   into the sprint where they are "due".
3. **The buffer is real.** Twenty-two percent of gross capacity is unallocated.
   It absorbs review findings, environment failures and estimation error. A
   sprint that consumes the buffer reports it; it does not silently borrow from
   testing or documentation.

**When to change cadence.** With fewer than three engineers, use three-week
sprints: ceremony and review overhead dominates at two weeks. With more than
five engineers, keep two weeks but split by surface (passenger, staff,
platform) and add a cross-team integration sync. Do not use one-week sprints
for the money and inventory epics.

## 2. Capacity model

| Role | FTE | Primary scope |
|---|---:|---|
| Tech lead / backend | 1.0 | Architecture, authorization, transactions, review |
| Backend engineer | 1.0 | Network, fares, payments, refunds, jobs |
| Full-stack engineer | 1.0 | Admin, support, ticket delivery, integration |
| Frontend engineer | 1.0 | Passenger and staff surfaces, accessibility |
| QA engineer | 0.5 | Test design, E2E, load, regression |
| Product owner | 0.5 | Decisions, acceptance, scope |
| Designer | 0.25 | Flows, components, accessibility review |
| DevOps / security | 0.25 | Environments, pipeline, reviews |

Four engineers × ten working days × six productive hours = 240 hours per
sprint. At the observed planning ratio of roughly four hours per point, that
is about 55 gross points. Reserving 8–18 points per sprint for review findings,
unplanned defects and ceremonies leaves **37–47 planned points, averaging 43**;
sprints carrying a 13-point story sit at the top of that range. AI assistance reduces
typing and boilerplate, not review, test design or decision latency; the ratio
already assumes it. See ESTIMATION.md §4.

## 3. Sprint sequence

| Sprint | Theme | Goal | Stories | Points | Milestone | Conditional on |
|---|---|---|---:|---:|---|---|
| SP-0 | Foundations and decision closure | A green pipeline, a running local replica set, a typed client and signed-off gates for payment, refund and hosting. | 8 | 39 | M0 | — |
| SP-1 | Identity and access | A passenger can register, verify, sign in and manage a profile; every route has an enforced policy. | 9 | 45 | M1 | US-1501 |
| SP-2 | Network core | An operator can create a valid, versioned route and schedule; hostile route data is rejected at publication. | 7 | 39 | M1 | — |
| SP-3 | Trips and fares | Generation is idempotent, seats are materialised, and a journey has an itemised server quote. | 5 | 37 | M1 | — |
| SP-4 | Search and availability | Search returns correct trips and availability is derived per segment, not counted. | 7 | 41 | M1 | — |
| SP-5 | Holds and booking creation | Atomic holds survive contention and a hold becomes one validated pending booking. | 7 | 44 | M2 | — |
| SP-6 | Payment initiation and checkout | A booking reaches a hosted payment page with a server-calculated amount and one active attempt. | 6 | 45 | M2 | US-0801, US-0802 |
| SP-7 | Verified payment and ticket identity | Signed webhooks are idempotent; tickets are issued, signed and verifiable on a staff device. | 6 | 45 | M3, M4 | US-0803, US-0804 |
| SP-8 | Confirmation, delivery and audit | Exactly one confirmed booking produces delivered tickets and a complete audit trail. | 7 | 42 | M3, M4 | — |
| SP-9 | Cancellation quote and refund creation | A quote is reproducible, a refund is created once and a failed capture is compensated. | 6 | 45 | M5 | US-1003, US-1001, US-1004 |
| SP-10 | Cancellation execution and administration | Cancellation releases seats, submits the refund once, and support/admin can act with audit. | 5 | 47 | M5 | US-1002, US-1005 |
| SP-11 | Assurance and release readiness | E2E, load, accessibility, UAT and runbooks pass the MVP definition of done. | 6 | 45 | M6 | — |

No calendar dates are assigned. The sequence is relative and may be re-based
after M0 without changing the dependency order.

## 4. Sprint detail

### SP-0 — Foundations and decision closure

**Goal.** A green pipeline, a running local replica set, a typed client and signed-off gates for payment, refund and hosting.

**Allocation.** 39 points across 8 stories; milestone M0.

| Story | Title | Priority | Points | Status |
|---|---|---|---:|---|
| US-0101 | Monorepo, workspaces and package boundaries | P0 | 5 | Not started |
| US-0102 | CI pipeline and contract quality gates | P0 | 5 | Not started |
| US-0103 | Environment and configuration contract | P0 | 3 | Not started |
| US-0104 | Local replica set, migrations and indexes as code | P0 | 5 | Not started |
| US-0105 | Observability, health probes and problem envelope | P0 | 5 | Not started |
| US-1301 | Design system, shell and accessibility baseline | P0 | 8 | Not started |
| US-1302 | Generated API client and problem-handling wrapper | P0 | 5 | Not started |
| US-1601 | Living architecture, contract and decision documentation | P0 | 3 | Not started |

**Exit criteria.**
1. Pipeline blocks a broken contract or type error.
2. Local replica set and migrations work for every engineer.
3. Generated client compiles against the committed OpenAPI document.
4. M0 decision owners and deadlines are recorded.

**Demo.** The product owner sees the increment against the exit criteria, not a status report.

### SP-1 — Identity and access

**Goal.** A passenger can register, verify, sign in and manage a profile; every route has an enforced policy.

**Allocation.** 45 points across 9 stories; milestone M1.

| Story | Title | Priority | Points | Status |
|---|---|---|---:|---|
| US-0201 | Registration and contact verification | P0 | 5 | Not started |
| US-0202 | Sign-in, session lifecycle and sign-out | P0 | 5 | Not started |
| US-0203 | Password reset, lockout and auth rate limits | P0 | 3 | Not started |
| US-0204 | Passenger profile and deletion request | P0 | 3 | Not started |
| US-0205 | Saved travellers | P1 | 3 | Not started |
| US-0206 | Staff MFA and step-up authentication | P0 | 5 | Not started |
| US-0207 | Deny-by-default authorization engine | P0 | 8 | Not started |
| US-1303 | Client data layer, session guard and error boundaries | P0 | 5 | Not started |
| US-1501 | Environments, topology, DNS and secrets | P0 | 8 | Blocked (Q-72, Q-73) |

**Exit criteria.**
1. Registration, verification, sign-in, sign-out and reset work end to end.
2. A route without a policy fails startup in a test.
3. MFA and step-up are enforced for staff actions.
4. Profile ownership returns 404 to a non-owner.

**Conditional work.** US-1501 may start only after its gate closes. If the gate is late, this sprint is resequenced with work from the next sprint or the assurance backlog; the blocked story is not started.

**Demo.** The product owner sees the increment against the exit criteria, not a status report.

### SP-2 — Network core

**Goal.** An operator can create a valid, versioned route and schedule; hostile route data is rejected at publication.

**Allocation.** 39 points across 7 stories; milestone M1.

| Story | Title | Priority | Points | Status |
|---|---|---|---:|---|
| US-0301 | Station registry and public lookup | P0 | 5 | Not started |
| US-0302 | Trains, coach types and seat templates | P0 | 5 | Not started |
| US-0303 | Routes and immutable route versions | P0 | 8 | Not started |
| US-0304 | Route integrity validation and publication gate | P0 | 5 | Not started |
| US-0305 | Schedules, days of operation and validity | P0 | 5 | Not started |
| US-0501 | Station autocomplete | P0 | 3 | Not started |
| US-1502 | Build, deploy, migration and rollback pipeline | P0 | 8 | Not started |

**Exit criteria.**
1. Stations, trains, routes and schedules are manageable.
2. Invalid route data cannot be published.
3. Staging deploys web, api and jobs independently.
4. No secret exists outside the environment store.

**Demo.** The product owner sees the increment against the exit criteria, not a status report.

### SP-3 — Trips and fares

**Goal.** Generation is idempotent, seats are materialised, and a journey has an itemised server quote.

**Allocation.** 37 points across 5 stories; milestone M1.

| Story | Title | Priority | Points | Status |
|---|---|---|---:|---|
| US-0306 | Idempotent trip generation for the booking horizon | P0 | 8 | Not started |
| US-0307 | Trip coach composition and seat materialisation | P0 | 8 | Not started |
| US-0401 | Versioned fare rules by segment, class and category | P0 | 8 | Not started |
| US-0402 | Fare quote with taxes, fees and one rounding rule | P0 | 8 | Not started |
| US-0403 | Fare administration, preview and activation | P0 | 5 | Not started |

**Exit criteria.**
1. Trip generation is idempotent on re-run.
2. Every trip has materialised seats and derived capacity.
3. A quote is itemised and sums exactly.
4. Fare activation is audited and prospective.

**Demo.** The product owner sees the increment against the exit criteria, not a status report.

### SP-4 — Search and availability

**Goal.** Search returns correct trips and availability is derived per segment, not counted.

**Allocation.** 41 points across 7 stories; milestone M1.

| Story | Title | Priority | Points | Status |
|---|---|---|---:|---|
| US-0308 | Timetable and trip administration console | P0 | 8 | Not started |
| US-0502 | Trip search API with filters and honest availability | P0 | 8 | Not started |
| US-0503 | Search results and filters UI | P0 | 5 | Not started |
| US-0504 | Segment availability API | P0 | 5 | Not started |
| US-0505 | Seat map API | P1 | 5 | Not started |
| US-1503 | Backup, point-in-time recovery and restore drill | P0 | 5 | Not started |
| US-1504 | Monitoring, alerting and SLO dashboards | P0 | 5 | Not started |

**Exit criteria.**
1. Search returns only valid origin-before-destination trips.
2. Availability is derived, with advisory and authoritative labels.
3. The admin timetable console covers J6.
4. Dashboards and alerts are live for the booking path.

**Demo.** The product owner sees the increment against the exit criteria, not a status report.

### SP-5 — Holds and booking creation

**Goal.** Atomic holds survive contention and a hold becomes one validated pending booking.

**Allocation.** 44 points across 7 stories; milestone M2.

| Story | Title | Priority | Points | Status |
|---|---|---|---:|---|
| US-0601 | Atomic all-or-nothing hold placement | P0 | 13 | Not started |
| US-0602 | Hold retrieval and explicit release | P0 | 3 | Not started |
| US-0603 | Read-time hold expiry and cleanup sweeper | P0 | 5 | Not started |
| US-0604 | Automatic seat assignment | P0 | 5 | Not started |
| US-0605 | Concurrency and contention test suite | P0 | 5 | Not started |
| US-0701 | Booking creation with passenger validation | P0 | 8 | Not started |
| US-0703 | Booking detail and PNR-plus-contact lookup | P0 | 5 | Not started |

**Exit criteria.**
1. The last-seat contention suite produces exactly one winner.
2. Expired holds do not block inventory at read time.
3. A hold becomes one pending booking with a server total.
4. A repeated idempotency key creates nothing new.

**Demo.** The product owner sees the increment against the exit criteria, not a status report.

### SP-6 — Payment initiation and checkout

**Goal.** A booking reaches a hosted payment page with a server-calculated amount and one active attempt.

**Allocation.** 45 points across 6 stories; milestone M2.

| Story | Title | Priority | Points | Status |
|---|---|---|---:|---|
| US-0801 | Payment gateway adapter and sandbox certification | P0 | 8 | Blocked (Q-27) |
| US-0802 | Payment initiation and hosted handoff | P0 | 8 | Blocked (Q-27) |
| US-0404 | Quote persistence and hold binding | P1 | 3 | Not started |
| US-1101 | Transactional outbox and dispatcher | P0 | 8 | Not started |
| US-0704 | My bookings list and detail | P0 | 5 | Not started |
| US-0705 | Checkout funnel: passengers, review and payment handoff | P0 | 13 | Not started |

**Exit criteria.**
1. Checkout reaches the sandbox gateway with one active attempt.
2. The client cannot influence the amount.
3. Entered data survives a recoverable error.
4. Outbox events commit with the state change.

**Conditional work.** US-0801, US-0802 may start only after its gate closes. If the gate is late, this sprint is resequenced with work from the next sprint or the assurance backlog; the blocked story is not started.

**Demo.** The product owner sees the increment against the exit criteria, not a status report.

### SP-7 — Verified payment and ticket identity

**Goal.** Signed webhooks are idempotent; tickets are issued, signed and verifiable on a staff device.

**Allocation.** 45 points across 6 stories; milestone M3, M4.

| Story | Title | Priority | Points | Status |
|---|---|---|---:|---|
| US-0803 | Signed webhook, authoritative verification and deduplication | P0 | 13 | Blocked (Q-27) |
| US-0804 | Payment failure, timeout and expiry handling | P0 | 5 | Blocked (Q-27) |
| US-0901 | Ticket issuance and signed verification code | P0 | 8 | Not started |
| US-0903 | Verification API, single use and scan audit | P0 | 8 | Not started |
| US-0904 | Examiner verification screen for staff devices | P0 | 8 | Not started |
| US-0706 | Abandoned checkout resume | P1 | 3 | Not started |

**Exit criteria.**
1. A forged webhook is rejected before any state change.
2. Duplicate and replayed events have one effect.
3. Tickets are signed, issued and verifiable on a phone-sized screen.
4. A second scan is flagged with the first scan evidence.

**Conditional work.** US-0803, US-0804 may start only after its gate closes. If the gate is late, this sprint is resequenced with work from the next sprint or the assurance backlog; the blocked story is not started.

**Demo.** The product owner sees the increment against the exit criteria, not a status report.

### SP-8 — Confirmation, delivery and audit

**Goal.** Exactly one confirmed booking produces delivered tickets and a complete audit trail.

**Allocation.** 42 points across 7 stories; milestone M3, M4.

| Story | Title | Priority | Points | Status |
|---|---|---|---:|---|
| US-1102 | Email adapter and transactional templates | P0 | 5 | Not started |
| US-1103 | SMS adapter and short ticket link | P0 | 5 | Not started |
| US-1104 | Delivery tracking, retry and alerting | P1 | 3 | Not started |
| US-0902 | Ticket delivery by account, PDF, email and SMS link | P0 | 5 | Not started |
| US-0702 | Exactly-once confirmation, PNR and ticket enqueue | P0 | 13 | Not started |
| US-0806 | Payment receipt and invoice | P1 | 3 | Not started |
| US-1204 | Audit capture, integrity and search | P0 | 8 | Not started |

**Exit criteria.**
1. One captured payment confirms exactly one booking and one PNR.
2. Tickets are delivered by account and message, with retry.
3. Every privileged action is in the audit chain.
4. A capture without confirmation triggers a full refund.

**Demo.** The product owner sees the increment against the exit criteria, not a status report.

### SP-9 — Cancellation quote and refund creation

**Goal.** A quote is reproducible, a refund is created once and a failed capture is compensated.

**Allocation.** 45 points across 6 stories; milestone M5.

| Story | Title | Priority | Points | Status |
|---|---|---|---:|---|
| US-1003 | Refund record, idempotent submission and gateway reference | P0 | 8 | Blocked (Q-41) |
| US-1001 | Cancellation quote from policy and time to departure | P0 | 8 | Blocked (Q-41, Q-88) |
| US-1004 | Refund status tracking and passenger timeline | P0 | 5 | Blocked (Q-41) |
| US-0805 | Post-capture compensation refund | P0 | 8 | Not started |
| US-1201 | Support console: search, masked detail and resend | P0 | 8 | Not started |
| US-1202 | User, role and scope administration | P0 | 8 | Not started |

**Exit criteria.**
1. The cancellation quote is reproducible from policy and time.
2. A refund is created once per scope and submitted idempotently.
3. A failed submission stays owed and visible.
4. Support can resolve a booking with masked data.

**Conditional work.** US-1003, US-1001, US-1004 may start only after its gate closes. If the gate is late, this sprint is resequenced with work from the next sprint or the assurance backlog; the blocked story is not started.

**Demo.** The product owner sees the increment against the exit criteria, not a status report.

### SP-10 — Cancellation execution and administration

**Goal.** Cancellation releases seats, submits the refund once, and support/admin can act with audit.

**Allocation.** 47 points across 5 stories; milestone M5.

| Story | Title | Priority | Points | Status |
|---|---|---|---:|---|
| US-1002 | Cancellation execution, refund creation and seat release | P0 | 13 | Blocked (Q-41) |
| US-1005 | Refund operations, retry and reconciliation | P1 | 8 | Blocked (Q-41) |
| US-1203 | Versioned operational configuration | P0 | 5 | Not started |
| US-1402 | Threat model, authorization tests and security review | P0 | 13 | Not started |
| US-1404 | Accessibility audit and remediation | P0 | 8 | Not started |

**Exit criteria.**
1. Cancellation releases seats at the state change.
2. A repeated cancellation creates no second refund.
3. Refund retry and reconciliation work.
4. Security and accessibility findings are triaged with owners.

**Conditional work.** US-1002, US-1005 may start only after its gate closes. If the gate is late, this sprint is resequenced with work from the next sprint or the assurance backlog; the blocked story is not started.

**Demo.** The product owner sees the increment against the exit criteria, not a status report.

### SP-11 — Assurance and release readiness

**Goal.** E2E, load, accessibility, UAT and runbooks pass the MVP definition of done.

**Allocation.** 45 points across 6 stories; milestone M6.

| Story | Title | Priority | Points | Status |
|---|---|---|---:|---|
| US-1401 | End-to-end suite for J1 to J5 | P0 | 13 | Not started |
| US-1403 | Load, contention and capacity validation | P0 | 8 | Not started |
| US-1405 | Staging UAT, regression and MVP acceptance | P0 | 8 | Not started |
| US-1205 | Daily sales, occupancy and refund reports | P1 | 8 | Not started |
| US-1602 | Operational runbook and support playbook | P0 | 5 | Not started |
| US-1603 | Training, demo and handover | P0 | 3 | Not started |

**Exit criteria.**
1. J1–J5 pass end to end on staging.
2. Load and contention results are recorded against targets.
3. UAT signs off every P0 requirement.
4. Runbooks and training are delivered.

**Demo.** The product owner sees the increment against the exit criteria, not a status report.

## 5. Decision gates

| Gate | Decision | Blocks | Must close by | Owner | If late |
|---|---|---|---|---|---|
| DG-01 | Payment gateway, methods, sandbox and signature scheme (Q-27) | US-0801–0805, US-0702 | End of SP-4 | Product + Finance | SP-6 runs admin/assurance work; money milestone moves |
| DG-02 | Refund slabs, approval thresholds and policy storage (Q-41, Q-88) | US-1001–1005 | End of SP-7 | Finance + Legal | SP-9 starts with policy-independent refund plumbing only |
| DG-03 | Domain, DNS, Vercel plan and Atlas region/tier (Q-72, Q-73) | US-1501, US-1502 | End of SP-0 | Product + Ops | Staging stays local; M1 evidence is weaker |
| DG-04 | Examiner trip assignment model (Q-87) | US-0905 | End of SP-8 | Operations | Manifest stays unscheduled; verification ships without it |
| DG-05 | Durable job records for 202 responses (Q-89) | US-0306 status, imports/exports | End of SP-2 | Architecture | Trip generation runs synchronously; status endpoint deferred |
| DG-06 | Passenger limit, hold duration, cut-off and tax display (Q-17, Q-22, Q-21, Q-26) | US-0601, US-0701, US-0402 | End of SP-4 | Product | Configurable defaults ship; values remain provisional |

A gate is closed by a recorded decision in OPEN_QUESTIONS.md, not by a verbal
agreement in a stand-up.

## 6. Cadence and ceremonies

| Event | When | Output |
|---|---|---|
| Sprint planning | Day 1 | Sprint goal, selected Ready stories, capacity check, gate check |
| Refinement | Twice per sprint | Next sprint stories reach Definition of Ready |
| Daily sync | Daily, 15 minutes | Blockers and dependency changes only |
| Mid-sprint checkpoint | Day 6 | 13-point stories and any gate slip reviewed |
| Sprint review | Last day | Demonstrated increment against exit criteria |
| Retrospective | Last day | One process change with an owner |

Work in progress is limited to one story per engineer and two in review. A
story is not "done" because code is merged; the Definition of Done decides.

## 7. Contingency sprint

SP-12 is a **two-week contingency window with no new feature scope**. It is
used only if SP-11 exit criteria are not met, a security finding requires
remediation, or UAT produces severity-2 defects. If the gates pass, SP-12
collapses to a short go/no-go and the forecast ends at SP-11. It is not counted
in the 514 scheduled points.

## 8. What is deliberately not scheduled

| Story | Reason | Handling |
|---|---|---|
| US-0309 Trip status lifecycle and delay updates | Not started | P1; first to cut if capacity is consumed by defects. |
| US-0905 Trip manifest scoped to the examiner | Blocked (Q-87) | Waits for Q-87; verification ships without a manifest. |
| US-0906 Ticket reissue with a single entitlement | Not started | P1; first to cut if capacity is consumed by defects. |

## 9. Estimate versus commitment

This plan forecasts 24 weeks of two-week sprints averaging 43 planned points,
with a two-week contingency. It is **not** a commitment to a date. The
commitment is made per sprint, at planning, for the stories that satisfy the
Definition of Ready. Confidence is low until DG-01 and DG-02 close; see
ESTIMATION.md §6.
