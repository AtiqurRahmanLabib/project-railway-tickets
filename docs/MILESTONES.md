# Railway Express — Project Milestones

| Field | Value |
|---|---|
| Version | 0.1 (Proposed) |
| Milestones | M0 – M6, aligned to MVP_SCOPE.md §7 |
| Status | For review |
| Rule | A milestone closes on evidence, not on elapsed time |

## 1. Milestone model

M0–M6 preserve the identifiers and intent of MVP_SCOPE.md §7. This document
adds the measurable evidence and the entry gate for each. M1–M5 may overlap;
M0 cannot be skipped for payment and refund policy.

| Milestone | Name | Sprint window | Entry gate | Status |
|---|---|---|---|---|
| M0 | Discovery closed | SP-0 | Plan approval | Not started |
| M1 | Network and timetable | SP-1 – SP-4 | Preceding milestone evidence accepted | Not started |
| M2 | Inventory and booking | SP-5 – SP-6 | Preceding milestone evidence accepted | Not started |
| M3 | Payments and ticketing | SP-6 – SP-8 | Preceding milestone evidence accepted | Not started |
| M4 | Verification | SP-7 – SP-8 | Preceding milestone evidence accepted | Not started |
| M5 | Cancellation and refunds | SP-9 – SP-10 | Preceding milestone evidence accepted | Not started |
| M6 | Back office and hardening | SP-10 – SP-11 | Preceding milestone evidence accepted | Not started |

## 2. Measurable exit criteria

### M0 — Discovery closed

**Exit criteria.**
1. Q-01, Q-02, Q-03, Q-04, Q-09, Q-18, Q-25, Q-27, Q-36 are answered or explicitly defaulted by the product owner.
2. Refund, cancellation, hold-grace and retention policies are ratified by finance and legal.
3. Database, API and this execution plan are approved.
4. Gate DG-01 (gateway), DG-02 (refund policy/storage), DG-03 (hosting) have named owners and a decision date no later than SP-5.

**Evidence required.**
1. Recorded decisions in OPEN_QUESTIONS.md with owner and date.
2. Signed approval of REQUIREMENTS.md, API_SPECIFICATION.md, DATABASE_DESIGN.md and this plan.
3. Gate register with named owners.

### M1 — Network and timetable

**Exit criteria.**
1. Stations, trains, routes, schedules and trips are manageable through the admin console.
2. Trip generation is idempotent and seat inventory is materialised.
3. Search returns correct trips with day offsets, fares and advisory availability.
4. Route and fare integrity tests pass.

**Evidence required.**
1. Route validation test report.
2. Trip-generation idempotency test showing zero duplicates.
3. Search fixture results with day offsets and fare totals.
4. Fare property test: components sum to total.

### M2 — Inventory and booking

**Exit criteria.**
1. Atomic hold placement passes the contention suite: one winner for the last seat.
2. Hold expiry is enforced at read time and the sweeper is proven non-critical.
3. A hold becomes one validated pending booking with a server-derived total.
4. Payment initiation reaches the sandbox gateway with one active attempt.

**Evidence required.**
1. Contention suite report across repeated runs.
2. Hold-expiry test showing inventory free at read time.
3. Booking creation report showing no partial or duplicate booking.
4. Sandbox payment handoff trace.

### M3 — Payments and ticketing

**Exit criteria.**
1. A signed, duplicate and replayed webhook each produce exactly one effect.
2. Verification of capture confirms exactly one booking and issues one PNR.
3. Tickets are signed, delivered and retrievable from the account.
4. Post-capture confirmation failure produces an automatic full refund and an alert.

**Evidence required.**
1. Webhook replay and forgery report.
2. Confirmation exactly-once test with failure injection.
3. PNR uniqueness report.
4. Ticket delivery report with retry evidence.
5. Compensation refund trace.

### M4 — Verification

**Exit criteria.**
1. An examiner validates a ticket in at most three actions and under one second p95 target.
2. A second scan is flagged with the first scan time and location.
3. Cancelled, refunded and expired tickets are rejected; unknown data fails closed.
4. Every attempt is recorded with actor, device and outcome.

**Evidence required.**
1. Verification p95 measurement on a staff device profile.
2. Negative-outcome matrix: used, cancelled, refunded, expired, unknown.
3. Scan audit sample with actor, device and time.

### M5 — Cancellation and refunds

**Exit criteria.**
1. The quote shown equals the charge applied at confirmation.
2. Cancellation releases seats at the state change and creates at most one refund per scope.
3. Refund submission is idempotent and a failed submission remains owed.
4. Passenger and finance can both see accurate refund status.

**Evidence required.**
1. Quote-versus-charge reconciliation with zero delta.
2. Duplicate-cancellation and duplicate-refund tests.
3. Refund status history sample.
4. Seat-release evidence at state change.

### M6 — Back office and hardening

**Exit criteria.**
1. Every privileged action is audited and the audit chain verifies.
2. Support can resolve the top contact reasons with masked data.
3. E2E, security, load and accessibility evidence is recorded against the MVP targets.
4. UAT signs off every P0 requirement; P1 is implemented or formally descoped.
5. Runbooks and training are delivered.

**Evidence required.**
1. E2E run for J1–J5 and J7.
2. Security review with no open critical/high finding.
3. Accessibility audit against WCAG 2.1 AA.
4. Load report against search, hold and verification targets.
5. UAT sign-off and descope register.
6. Runbook and training acknowledgement.

## 3. Measurement definitions

| Measure | Definition | Target status |
|---|---|---|
| Double allocation | Two confirmed allocations on one trip seat with overlapping intervals | Zero tolerated; severity-1 |
| Partial hold | Any active hold missing a requested seat after placement returns success | Zero |
| Duplicate confirmation | More than one confirmed booking or PNR from one payment | Zero |
| Duplicate refund | More than one completed refund for one (paymentId, scopeKey) | Zero |
| Search p95 | Time to first complete result set at the agreed load profile | ≤ 1.5 s proposed (Q-52) |
| Hold p95 | Time to claim and persist a hold | ≤ 1 s proposed |
| Verification p95 | Time to an outcome on a staff device profile | ≤ 1 s proposed |
| Accessibility | Automated plus manual conformance | WCAG 2.1 AA proposed (Q-57) |
| Audit coverage | Privileged actions with a matching audit record | 100% |

Targets marked proposed are placeholders from REQUIREMENTS.md §4 and become
acceptance criteria only when Q-52, Q-53 and Q-57 are ratified.

## 4. Milestone to epic map

| Milestone | Epics substantially complete |
|---|---|
| M0 | E-01, E-13 (client foundation), E-16 (initial) |
| M1 | E-02, E-03, E-04, E-05, E-13 (search surfaces) |
| M2 | E-06, E-07 (creation), E-11 (outbox), E-15 (staging) |
| M3 | E-08, E-09 (issuance/delivery), E-07 (confirmation), E-12 (audit) |
| M4 | E-09 (verification), E-13 (staff surface) |
| M5 | E-10, E-12 (support and refund ops) |
| M6 | E-14, E-15, E-16 and the remaining E-12 reporting |

## 5. Go/no-go rules

- A milestone is not closed by a percentage complete; it is closed when the
  evidence above is reviewed and accepted by the product owner and tech lead.
- A severity-1 defect reopens the milestone that claimed to close it.
- A missed M0 gate stops only the dependent epic, not the whole plan; the
  sprint is resequenced and the delay is recorded against the milestone.
- M6 approval requires a named decision on every P1 story: implemented or
  formally descoped.
