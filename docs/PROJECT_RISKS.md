# Railway Express — Risk and Dependency Register

| Field | Value |
|---|---|
| Version | 0.1 (Proposed) |
| Status | For review — live register |
| Method | Probability × impact, 1–5 each |
| Review | Weekly for critical/high; each sprint boundary for all |

## 1. Method

**Score** = probability × impact.

| Score | Band | Response |
|---|---|---|
| 15–25 | Critical | Named owner, weekly review, contingency funded |
| 10–14 | High | Named owner, mitigation in plan, reviewed each sprint |
| 5–9 | Medium | Monitored; mitigation when trigger fires |
| 1–4 | Low | Accepted or watched |

Existing risks RK-1 to RK-7 are preserved from PROJECT_OVERVIEW.md. New risks
continue the same sequence; none is renumbered.

## 2. Register

| ID | Risk | P | I | Score | Owner | Mitigation | Trigger and contingency | Link |
|---|---|---:|---:|---:|---|---|---|---|
| RK-1 | Seat double-allocation under concurrency | 3 | 5 | 15 | Tech Lead | Atomic conditional claim, contention suite, no overbooking | Any partial or double allocation: stop release, audit allocations | BR-SEAT-01, US-0601 |
| RK-2 | Payment succeeds but booking cannot be confirmed | 3 | 5 | 15 | Tech Lead | Compensation refund, alert, failure injection | Capture without confirmation: automatic refund and incident review | BR-PAY-09, US-0805 |
| RK-3 | Refund policy undefined or contested | 5 | 4 | 20 | Product + Finance | Ratify slabs and thresholds before SP-9; configuration-driven engine | DG-02 late: ship plumbing only, defer policy arithmetic | Q-41, US-1001 |
| RK-4 | Ticket fraud or screenshot reuse | 3 | 4 | 12 | Security | Signed expiring code, single-use marking, scan audit | Reuse spike: rate-limit verification, review code lifetime | BR-TKT-02, US-0903 |
| RK-5 | Timetable change after tickets are sold | 3 | 4 | 12 | Operations | Immutable trips, disruption process, impact list | Unplanned change: freeze sales, notify, refund or rebook | BR-ADM-01, Q-87 |
| RK-6 | Peak load around holidays | 3 | 4 | 12 | DevOps | Load test, pool sizing, graceful search degradation | p95 breach: cache search, protect checkout path | NFR-SCL-04, US-1403 |
| RK-7 | Scope creep into marketplace features | 4 | 4 | 16 | Product Owner | MVP cut line, descope ladder, change control | New request: backlog only unless it replaces equal scope | MVP_SCOPE.md §9 |
| RK-8 | Blocking questions delay the start | 5 | 4 | 20 | Product Owner | M0 gate with owners and deadlines; defaulted decisions recorded | Gate missed: resequence dependent epic only | Q-01–Q-04, Q-27, Q-41 |
| RK-9 | Gateway integration and certification take longer than planned | 4 | 4 | 16 | Tech Lead | Adapter port, sandbox spike in SP-4, contract tests | Certification slips: keep money path behind a flag, demo with sandbox | DEP-01, US-0801 |
| RK-10 | Requirements, API or database design not approved before build | 4 | 4 | 16 | Product Owner | Single approval gate at M0; this plan is the trace | Approval delayed: no production code, continue spikes only | M0, docs/API_* |
| RK-11 | Persistence gaps Q-87 to Q-89 | 4 | 3 | 12 | Architecture | Register gaps; block affected endpoints | Gap unresolved: ship without manifest/job status/export | US-0905, US-0306 |
| RK-12 | Small team and key-person dependency | 3 | 4 | 12 | Tech Lead | Pairing, review rotation, documented decisions | Key person unavailable: reduce WIP, protect critical path | CON-08 |
| RK-13 | Over-trust in AI-generated code | 4 | 4 | 16 | Tech Lead | Mandatory human review, tests first, no AI-only approval | Suspicious change: revert, re-review, add regression test | NFR-MNT-01 |
| RK-14 | Vercel limits: body size, duration, connections, cron | 3 | 4 | 12 | DevOps | Measure limits early; module-scoped client; small pool | Limit hit: move job or endpoint, keep Express portable | ADR-022, ADR-023 |
| RK-15 | Atlas tier or region decided late | 3 | 4 | 12 | Ops | DG-03 at SP-0; provision staging immediately | Late: local-only evidence, weaker M1 | Q-73, US-1501 |
| RK-16 | Security findings arrive late | 4 | 4 | 16 | Security | Threat model in SP-4, tests from SP-5, review in SP-9 | Critical finding: contingency sprint, release stop | US-1402 |
| RK-17 | Refund and reconciliation mismatch | 3 | 4 | 12 | Finance | Unique scope key, gateway reference, reconciliation report | Mismatch: freeze refund completion, reconcile manually | BR-REF-10, US-1005 |
| RK-18 | Accessibility retrofitted too late | 3 | 3 | 9 | Frontend | Baseline in SP-0, checks per story, audit in SP-10 | Failures: fix before M6, not post-launch | NFR-UX-02, US-1404 |
| RK-19 | Timezone and day-offset defects | 4 | 4 | 16 | Backend | Store instants plus offsets, test midnight and multi-day | Defect: add fixture to regression suite immediately | BR-TIME-01, US-0303 |
| RK-20 | Idempotency and replay defects | 4 | 5 | 20 | Tech Lead | Idempotency keys, dedupe store, replay tests | Duplicate effect: stop release, reconcile affected records | BR-PAY-03, US-0803 |
| RK-21 | Notification deliverability and cost | 3 | 2 | 6 | Ops | Adapter boundary, retries, cost caps, test mode | Provider failure: queue and retry; tickets remain in account | FR-NTF-07, US-1104 |
| RK-22 | Environment and test-data drift | 4 | 3 | 12 | QA | Seeded fixtures, environment parity, smoke tests | Drift: reset environment from code, block release | US-1405 |
| RK-23 | P1 scope consumes the buffer | 4 | 3 | 12 | Product Owner | P1 listed and first to cut; no P1 on critical path | Buffer low: descope P1 in the ladder order | PRODUCT_BACKLOG.md §7 |
| RK-24 | Data residency or legal constraint changes hosting | 3 | 5 | 15 | Legal + Ops | Resolve Q-55/Q-73 before production data | Constraint changes: re-platform API/jobs, keep portability | Q-55, Q-73 |
| RK-25 | Observability blind spots in async work | 3 | 3 | 9 | DevOps | Outbox lag, job failure and refund backlog metrics | Blind spot: add metric before enabling feature | US-1101, US-1504 |
| RK-26 | Documentation drifts from behaviour | 3 | 3 | 9 | Tech Lead | Docs change with the code; traceability check in CI | Drift found: block next release until corrected | US-1601 |
| RK-27 | Incorrect tax or price display | 3 | 4 | 12 | Product + Finance | Single rounding rule, property tests, jurisdiction decision | Wrong display: disable checkout, correct and notify | Q-26, US-0402 |
| RK-28 | Examiner assignment model unavailable | 3 | 3 | 9 | Operations | Design Q-87 before manifest; verification works without it | Unresolved: manifest stays unscheduled | Q-87, US-0905 |

## 3. Critical and high risks

### RK-3 — Refund policy undefined (20)

The system can compute a refund only from ratified slabs, thresholds and fare
types. Engineering must not invent them (BR-CAN-03). If DG-02 is late, the team
builds the policy-independent plumbing — refund record, uniqueness, gateway
submission, status tracking — and leaves the arithmetic behind a configuration
boundary. The milestone does not close without a signed policy.

### RK-8 — Blocking questions delay the start (20)

M0 is a real gate. The A-level questions and the three policy decisions must be
answered or explicitly defaulted, with the default recorded. A default is not a
silent assumption; it is a decision that can be revisited. The plan protects
itself by sequencing foundation and network work that does not depend on the
money-path decisions.

### RK-20 — Idempotency and replay defects (20)

Duplicate charges and duplicate refunds are the failure mode most likely to
survive unit testing and appear in production. The mitigation is adversarial:
replay, reorder, forge and delay events in automated tests, and treat any
duplicate effect as severity-1. The outbox and webhook designs exist for this
reason; they are not optional refinements.

### RK-7 — Scope creep (16)

The fastest way to miss the MVP is to add a capability that is not required for
one passenger to buy one seat, receive a verifiable ticket and get a correct
refund. Every new request goes to the backlog with an explicit trade against
the descope ladder.

### RK-9 — Gateway integration (16)

Gateway certification has external waiting time and unknown refund semantics.
The adapter boundary limits blast radius, but it does not remove the schedule
risk. DG-01 must close by the end of SP-4 or the money loop moves.

### RK-13 — Over-trust in AI-generated code (16)

AI assistance increases throughput of first drafts, not confidence. Review is
mandatory, tests are written against invariants, and no AI-generated change is
approved by the person who prompted it without a second reviewer.

### RK-16 — Late security findings (16)

A security review at the end discovers design problems too late. The threat
model starts in SP-4, authorization tests grow with each module, and the review
in SP-9 is a confirmation, not a first look.

### RK-19 — Timezone and day-offset defects (16)

Overnight trains, station-local time and service-date-versus-boarding-date are
a persistent source of wrong tickets. Store instants plus explicit offsets, test
midnight and multi-day journeys, and never derive a date from a bare clock time.

## 4. Assumption register

| Assumption | Depends on | Validation owner | If wrong |
|---|---|---|---|
| Single operator | Q-01 | Product Owner | Multi-tenancy redesign; high impact |
| Real commercial deployment | Q-02 | Product Owner | Compliance scope changes entirely |
| One currency and language | Q-03 | Product Owner | Localisation and money model rework |
| Segment-based inventory | Q-09 | Architecture | Inventory model redesign |
| No waitlist or overbooking | Q-11 | Product Owner | Booking state machine redesign |
| Account required, guest later | Q-15 | Product Owner | Identity and lookup flow changes |
| Automatic seat assignment | Q-12 | Product Owner | Seat map becomes mandatory |
| Refund to original instrument | Q-43 | Finance | Refund and ledger redesign |
| Manual verification fallback | Q-36 | Operations | Offline subsystem required |
| 30-minute booking cut-off | Q-21 | Operations | Policy and UI text change |

## 5. Dependency risk summary

| Dependency | Risk if late | Watch point |
|---|---|---|
| DEP-01 gateway | Money path cannot start | End SP-4 |
| DEP-02 refund policy | After-sales cannot be accepted | End SP-7 |
| DEP-03 Atlas | No realistic staging | End SP-0 |
| DEP-04 domain/DNS | Cookie and webhook behaviour unproven | End SP-0 |
| DEP-08 email/SMS | Ticket delivery incomplete | SP-6 |
| DEP-13 security reviewer | Late findings | SP-9 |
| DEP-14 real timetable data | Search demo uses synthetic data | SP-2 |

## 6. Review and change control

- The register is reviewed weekly; critical and high risks are discussed with
  the product owner, not only the engineering team.
- A risk is closed only when its trigger can no longer occur or its impact is
  accepted in writing.
- A new risk is added with an owner and a link to a story, question or
  dependency. It is never added without one.
- An issue that has occurred moves to the issue log with a date and an owner;
  it does not stay in the risk register as if it were still uncertain.

## 7. Issue log

| Issue | Opened | Owner | Status |
|---|---|---|---|
| *(none — implementation has not started)* | — | — | — |
