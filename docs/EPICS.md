# Railway Express — Epics and Features

| Field | Value |
|---|---|
| Version | 0.1 (Proposed) |
| Status | For review — planning baseline, not a commitment |
| Trace baseline | REQUIREMENTS.md v0.1 (Draft) and MVP_SCOPE.md journeys J1–J7 |
| Hierarchy | Epic → Feature → User Story → Task → Subtask |
| Companions | PRODUCT_BACKLOG.md, TASK_BREAKDOWN.md, SPRINT_PLAN.md, MILESTONES.md |

> **Status note.** The requirement set in this repository is still labelled
> Draft v0.1. This plan traces to that baseline and to the MVP journeys J1–J7.
> Nothing here becomes a commitment until the requirements, the four API
> contracts and this plan are approved together. Estimates are forecasts.

## 1. How to read this document

| Level | ID format | Example | Owner of the detail |
|---|---|---|---|
| Epic | `E-nn` | `E-06` | This document |
| Feature | `F-nn-nn` | `F-06-01` | This document |
| User story | `US-nnnn` | `US-0601` | PRODUCT_BACKLOG.md |
| Task | `T-nnnn-nn` | `T-0601-01` | TASK_BREAKDOWN.md |
| Subtask | `ST-nnnn-nn-nn` | `ST-0601-01-01` | TASK_BREAKDOWN.md |

**Priority.** P0 is required for the MVP sentence in MVP_SCOPE.md §1. P1 is
desirable and the first to descope. P2/P3 are post-MVP and appear only as
explicit deferrals in PRODUCT_BACKLOG.md.

**Status.** `Not started`, `Blocked (Q-nn)`, `Unscheduled (P1)`. Every item
is unstarted because implementation has not been authorised.

**Effort.** Story points (Fibonacci) and t-shirt size. One point is a relative
unit, not an hour. See ESTIMATION.md for the reference stories and confidence
rules.

## 2. Portfolio summary

| Epic | Outcome | Priority | Features | Stories | Points | Sprints | Milestone | Status |
|---|---|---|---:|---:|---:|---|---|---|
| E-01 | Engineering foundation and guardrails | P0 | 5 | 5 | 23 | SP-0 | M0 | Not started |
| E-02 | Identity, authentication and authorization | P0 | 5 | 7 | 32 | SP-1 | M1 | Not started |
| E-03 | Network, timetable and trip inventory | P0 | 6 | 9 | 57 | SP-2, SP-3, SP-4 | M1 | Not started |
| E-04 | Fare engine and pricing | P0 | 4 | 4 | 24 | SP-3, SP-6 | M1, M2, M3 | Not started |
| E-05 | Trip search, availability and seat map | P0 | 3 | 5 | 26 | SP-2, SP-4 | M1 | Not started |
| E-06 | Holds and inventory integrity | P0 | 4 | 5 | 31 | SP-5 | M2 | Not started |
| E-07 | Booking and passenger management | P0 | 4 | 6 | 47 | SP-5, SP-6, SP-7, SP-8 | M2, M3, M4 | Not started |
| E-08 | Payments | P0 | 5 | 6 | 45 | SP-6, SP-7, SP-8, SP-9 | M2, M3, M4, M5 | Partially blocked |
| E-09 | Ticket issuance, delivery and verification | P0 | 4 | 6 | 39 | SP-7, SP-8 | M3, M4 | Partially blocked |
| E-10 | Cancellation and refunds | P0 | 5 | 5 | 42 | SP-10, SP-9 | M5, M6 | Partially blocked |
| E-11 | Notifications and asynchronous work | P0 | 3 | 4 | 21 | SP-6, SP-8 | M2, M3, M4 | Not started |
| E-12 | Administration, audit and reporting | P0 | 5 | 5 | 37 | SP-10, SP-11, SP-8, SP-9 | M3, M4, M5, M6 | Not started |
| E-13 | Passenger and staff web experience | P0 | 3 | 3 | 18 | SP-0, SP-1 | M0, M1 | Not started |
| E-14 | Quality, security and performance assurance | P0 | 5 | 5 | 50 | SP-10, SP-11 | M5, M6 | Not started |
| E-15 | Environments, delivery and operations | P0 | 4 | 4 | 26 | SP-1, SP-2, SP-4 | M1 | Partially blocked |
| E-16 | Documentation, runbooks and handover | P0 | 3 | 3 | 11 | SP-0, SP-11 | M0, M6 | Not started |
| **Total** | | | **68** | **82** | **529** | **SP-0 – SP-11** | **M0–M6** | **0% delivered** |

**Allocation.** 514 points are allocated across twelve two-week
sprints. 15 points are deliberately unscheduled:
three P1 or blocked stories listed in PRODUCT_BACKLOG.md §7.

## 3. Epic catalogue

### E-01 — Engineering foundation and guardrails

**Goal.** A repository, pipeline and runtime baseline that makes every later increment reviewable, testable and deployable.

**Priority** P0 · **Lead role** Tech Lead · **Points** 23 · **Stories** 5

**Traces.** NFR: NFR-MNT-01, NFR-MNT-02, NFR-MNT-03, NFR-SEC-06, NFR-SEC-07 · Constraints: CON-01 · Use cases: J1, J2, J3, J4, J5, J6, J7

**Epic acceptance criteria.**
1. A clean clone builds, tests and lints with one documented command.
2. Contract generation and OpenAPI validation run on every pull request.
3. No secret, credential or environment-specific value is committed.

**Depends on.** None

| Feature | Outcome | Acceptance criteria | Stories | Points | Depends on |
|---|---|---|---|---:|---|
| F-01-01 Repository and build baseline | One monorepo, enforced package boundaries and a reproducible local build. | Workspace builds web, api, jobs and shared packages.; A deep import across a module boundary fails lint. | US-0101 | 5 | — |
| F-01-02 CI and contract gates | Automated checks that block a merge when contracts, types or tests break. | Typecheck, lint, unit and integration tests run on every PR.; OpenAPI validation, Spectral and breaking-change checks run on every PR. | US-0102 | 5 | F-01-01 |
| F-01-03 Configuration and environment contract | Validated configuration with no committed secrets and explicit environment behaviour. | Startup fails fast on missing or malformed configuration.; Preview environments cannot reach production identity or data. | US-0103 | 3 | F-01-01 |
| F-01-04 Local data platform and migrations | A replica-set-backed local database with idempotent migrations and index-as-code. | Integration tests run against a real replica set.; Index definitions match DATABASE_INDEXES.md. | US-0104 | 5 | F-01-01 |
| F-01-05 Observability, health and error foundation | Correlated logs, traces, health probes and one problem-response path. | Every response carries a correlation id.; Errors use the RFC 9457 envelope with a stable code. | US-0105 | 5 | F-01-03 |

### E-02 — Identity, authentication and authorization

**Goal.** Only the right person can act, only on the resources they are entitled to, with staff actions traceable and step-up protected.

**Priority** P0 · **Lead role** Backend · **Points** 32 · **Stories** 7

**Traces.** FR: FR-ACC-01, FR-ACC-02, FR-ACC-03, FR-ACC-04, FR-ACC-05, FR-ACC-07, FR-ACC-08 · NFR: NFR-SEC-01, NFR-SEC-03, NFR-SEC-04, NFR-SEC-05 · BR: BR-ADM-02 · Use cases: J2, J7

**Epic acceptance criteria.**
1. Every protected route resolves an explicit policy or fails application startup.
2. Ownership is read from persisted data, never from the request body.
3. Staff roles require MFA and sensitive actions require a recent step-up.

**Depends on.** E-01

| Feature | Outcome | Acceptance criteria | Stories | Points | Depends on |
|---|---|---|---|---:|---|
| F-02-01 Registration and verification | A passenger can create and prove ownership of an account. | Unverified accounts cannot place holds.; Verification links are single-use and expire. | US-0201 | 5 | F-01-05 |
| F-02-02 Session and credential lifecycle | Secure sign-in, session management, sign-out and password reset. | Session cookies are HttpOnly, Secure and SameSite=Lax.; Password reset does not reveal whether an account exists. | US-0202, US-0203 | 8 | F-02-01 |
| F-02-03 Profile and saved travellers | Passengers maintain their own domain profile and reusable traveller records. | Ownership is enforced on every read and write.; Full identity numbers are never returned. | US-0204, US-0205 | 6 | F-02-02 |
| F-02-04 Staff assurance and step-up | Staff accounts require MFA and sensitive actions require recent proof. | Staff roles cannot operate without an enrolled second factor.; Step-up is required for refund decisions and role grants. | US-0206 | 5 | F-02-02 |
| F-02-05 Authorization engine | Deny-by-default policy enforcement with ownership, scope and step-up. | A route without a declared policy prevents startup.; Ownership is resolved from the database object. | US-0207 | 8 | F-01-05 |

### E-03 — Network, timetable and trip inventory

**Goal.** Operators can publish a correct, versioned timetable and the system can materialise dated, sellable trips with seat inventory.

**Priority** P0 · **Lead role** Backend · **Points** 57 · **Stories** 9

**Traces.** FR: FR-RT-01, FR-RT-02, FR-RT-03, FR-RT-04, FR-RT-05, FR-RT-06, FR-SCH-01, FR-SCH-02, FR-SCH-04, FR-SCH-06, FR-SCH-07, FR-ADM-01, FR-ADM-02 · NFR: NFR-SCL-03 · BR: BR-TRIP-01, BR-TRIP-02, BR-TRIP-03, BR-TRIP-04, BR-ROUTE-01, BR-ROUTE-02, BR-ROUTE-03, BR-ROUTE-05, BR-TIME-01, BR-SEAT-04, BR-SEAT-05, BR-SEAT-09, BR-INV-07, BR-INV-09 · Constraints: ASM-10 · Use cases: J1, J2, J6

**Epic acceptance criteria.**
1. A published route version is immutable and a trip references exactly one dated schedule instance.
2. Trip generation is idempotent for a given schedule, date range and version.
3. A coach cannot be removed from a trip while it carries an allocation.

**Depends on.** E-01, E-02

| Feature | Outcome | Acceptance criteria | Stories | Points | Depends on |
|---|---|---|---|---:|---|
| F-03-01 Station registry | A governed, searchable set of stations with codes, timezones and accessibility data. | Station codes are unique and immutable once referenced.; Deactivation preserves history. | US-0301 | 5 | F-02-05 |
| F-03-02 Trains and coach types | Train identity and reusable coach/seat templates. | Seat labels are unique within a coach type.; A coach type maps to exactly one travel class. | US-0302 | 5 | F-03-01 |
| F-03-03 Route modelling and versioning | Ordered, validated, immutable route versions. | A published version cannot be edited.; Invalid stop order or non-monotonic offsets are rejected. | US-0303, US-0304 | 13 | F-03-01 |
| F-03-04 Schedules and trip generation | Recurring schedules generate dated trips exactly once. | Generation is idempotent for the same inputs.; Trip identity is train plus service date plus direction. | US-0305, US-0306 | 13 | F-03-03 |
| F-03-05 Trip composition and inventory materialisation | Each trip has coaches and per-seat documents ready for sale. | Capacity per class is derived from materialised seats.; Removing a coach with allocations is refused. | US-0307 | 8 | F-03-04, F-03-02 |
| F-03-06 Timetable administration and trip status | Operators manage the network and trip lifecycle through the back office. | Every published change records an actor and reason.; Trip status transitions are validated. | US-0308, US-0309 | 13 | F-03-05 |

### E-04 — Fare engine and pricing

**Goal.** Every journey has a server-authoritative, versioned, itemised price that can be reproduced and audited.

**Priority** P0 · **Lead role** Backend · **Points** 24 · **Stories** 4

**Traces.** FR: FR-FARE-01, FR-FARE-02, FR-FARE-03, FR-FARE-04, FR-FARE-05, FR-FARE-06, FR-FARE-09, FR-ADM-03 · NFR: NFR-PRV-05 · BR: BR-FARE-01, BR-FARE-02, BR-FARE-03, BR-FARE-04, BR-FARE-08, BR-FARE-09, BR-ADM-04, BR-ADM-05 · Constraints: CON-05 · Use cases: J1, J2, J6

**Epic acceptance criteria.**
1. The itemised components sum exactly to the payable total, with one documented rounding rule.
2. A quote is bound to trip, segment, class, category and fare version.
3. Client-supplied amounts are rejected by the contract.

**Depends on.** E-03

| Feature | Outcome | Acceptance criteria | Stories | Points | Depends on |
|---|---|---|---|---:|---|
| F-04-01 Fare model and versioning | Versioned fare rules by segment, class and category with effective dates. | An active version is immutable.; Effective dates never apply retroactively to confirmed bookings. | US-0401 | 8 | F-03-03 |
| F-04-02 Fare calculation | Server-authoritative itemised quotes with one rounding rule. | The breakdown sums exactly to the total.; The client cannot supply or alter an amount. | US-0402 | 8 | F-04-01 |
| F-04-03 Fare administration | Create, preview, activate and retire fare versions with audit. | Activation requires a reason and a permitted role.; A preview shows the exact customer breakdown. | US-0403 | 5 | F-04-02 |
| F-04-04 Quote binding | A quote cannot be reused across trip, segment, class or version. | A mismatched quote is refused.; A quote does not outlive its hold. | US-0404 | 3 | F-04-02 |

### E-05 — Trip search, availability and seat map

**Goal.** A passenger can find the right trip and understand honest, clearly-labelled availability before committing.

**Priority** P0 · **Lead role** Full-stack · **Points** 26 · **Stories** 5

**Traces.** FR: FR-SRCH-01, FR-SRCH-02, FR-SRCH-03, FR-SRCH-04, FR-SRCH-05, FR-SRCH-06, FR-SRCH-07, FR-SRCH-11, FR-SEAT-02, FR-SEAT-07 · NFR: NFR-PERF-01, NFR-PERF-05, NFR-UX-01, NFR-UX-06, NFR-CMP-02 · BR: BR-TRIP-06, BR-ROUTE-02, BR-INV-02, BR-INV-05, BR-SEAT-06, BR-SEAT-07, BR-OPS-01 · Constraints: CON-02, CON-10 · Use cases: J1, J2

**Epic acceptance criteria.**
1. Only trips serving origin before destination on the same trip are returned.
2. Search availability is labelled advisory; the availability endpoint is authoritative.
3. Unknown query parameters return 400 rather than being silently ignored.

**Depends on.** E-03, E-04

| Feature | Outcome | Acceptance criteria | Stories | Points | Depends on |
|---|---|---|---|---:|---|
| F-05-01 Station discovery | Fast, accessible station lookup by code, name and city. | Lookup is keyboard operable and debounced.; No personal data is involved. | US-0501 | 3 | F-03-01 |
| F-05-02 Trip search and results | Correct trip results with filters, honest availability and clear times. | Only trips serving origin before destination are returned.; Times show station-local time and day offset. | US-0502, US-0503 | 13 | F-03-05, F-04-02 |
| F-05-03 Availability and seat map | Authoritative segment availability and an optional seat map. | Availability is derived from holds and allocations, not a counter.; Advisory and authoritative responses are distinguishable. | US-0504, US-0505 | 10 | F-05-02 |

### E-06 — Holds and inventory integrity

**Goal.** Seats are claimed atomically, released reliably and never double-allocated, including under concurrent attempts.

**Priority** P0 · **Lead role** Backend · **Points** 31 · **Stories** 5

**Traces.** FR: FR-SEAT-01, FR-SEAT-03, FR-SEAT-04, FR-SEAT-05, FR-SEAT-06, FR-SEAT-09 · NFR: NFR-DAT-01, NFR-DAT-04, NFR-PERF-02 · BR: BR-HOLD-01, BR-HOLD-02, BR-HOLD-03, BR-HOLD-04, BR-HOLD-05, BR-HOLD-07, BR-HOLD-08, BR-INV-01, BR-INV-03, BR-INV-04, BR-SEAT-01, BR-SEAT-02, BR-SEAT-07 · Constraints: CON-10 · Use cases: J2

**Epic acceptance criteria.**
1. A claim is a single conditional update per seat; a partial multi-seat hold is never left active.
2. Expiry is enforced at read time and by a sweeper; TTL is never the release mechanism.
3. Two concurrent buyers for the last seat produce exactly one success.

**Depends on.** E-05

| Feature | Outcome | Acceptance criteria | Stories | Points | Depends on |
|---|---|---|---|---:|---|
| F-06-01 Atomic hold placement | All-or-nothing claims on a requested seat set. | Overlapping intervals conflict; adjacent intervals do not.; A partial hold is never left active. | US-0601 | 13 | F-05-03 |
| F-06-02 Hold lifecycle and expiry | Retrieval, release, read-time expiry and a cleanup sweeper. | Expiry is enforced from server time at read.; Expiry and release are idempotent. | US-0602, US-0603 | 8 | F-06-01 |
| F-06-03 Seat assignment | Automatic assignment that respects binding restrictions and states when it cannot seat together. | Assignment never claims an unavailable seat.; Accessibility restrictions are respected. | US-0604 | 5 | F-06-01 |
| F-06-04 Inventory contention assurance | Automated evidence that the seat invariant holds under concurrency. | The last-seat race produces exactly one success.; The suite runs in CI and is reproducible. | US-0605 | 5 | F-06-01 |

### E-07 — Booking and passenger management

**Goal.** A hold becomes exactly one confirmed booking with a unique PNR, complete passenger data and a retrievable record.

**Priority** P0 · **Lead role** Full-stack · **Points** 47 · **Stories** 6

**Traces.** FR: FR-BOOK-01, FR-BOOK-02, FR-BOOK-03, FR-BOOK-04, FR-BOOK-05, FR-BOOK-06, FR-BOOK-07, FR-BOOK-08, FR-BOOK-09, FR-BOOK-10, FR-BOOK-11, FR-BOOK-15 · NFR: NFR-UX-01, NFR-UX-05, NFR-DAT-02 · BR: BR-BOOK-03, BR-BOOK-04, BR-BOOK-06, BR-BOOK-08, BR-BOOK-09, BR-BOOK-10, BR-BOOK-13, BR-BOOK-14, BR-BOOK-15, BR-BOOK-16 · Constraints: ASM-06 · Use cases: J2

**Epic acceptance criteria.**
1. Passenger data is validated server-side and never lost on a recoverable UI error.
2. Confirmation occurs only after verified capture and produces exactly one PNR.
3. A retried submission returns the original result and creates nothing new.

**Depends on.** E-06, E-08

| Feature | Outcome | Acceptance criteria | Stories | Points | Depends on |
|---|---|---|---|---:|---|
| F-07-01 Booking creation | A hold plus validated passenger data becomes one pending booking. | Passenger limits, ages and duplicates are validated.; The total is copied from the hold, never from the client. | US-0701 | 8 | F-06-01, F-04-02 |
| F-07-02 Confirmation and PNR | Verified payment atomically confirms items, consumes the hold and issues one PNR. | Confirmation is exactly-once.; A PNR is unique and never reassigned. | US-0702 | 13 | F-08-02, F-09-01 |
| F-07-03 Booking retrieval | Owner access, PNR-plus-contact lookup and resumable checkout. | Wrong contact and unknown PNR return the same 404.; No internal identifiers are exposed. | US-0703, US-0704, US-0706 | 13 | F-07-01 |
| F-07-04 Checkout experience | A linear, accessible funnel that preserves data and explains failures. | Entered data survives a recoverable error.; The hold expiry is visible throughout checkout. | US-0705 | 13 | F-07-01, F-08-02, F-13-01 |

### E-08 — Payments

**Goal.** Money is captured once, verified from the gateway, reconciled to a booking and compensated when confirmation cannot complete.

**Priority** P0 · **Lead role** Backend · **Points** 45 · **Stories** 6

**Traces.** FR: FR-PAY-01, FR-PAY-02, FR-PAY-03, FR-PAY-04, FR-PAY-05, FR-PAY-06, FR-PAY-07, FR-PAY-08, FR-PAY-09 · NFR: NFR-SEC-02, NFR-DAT-02, NFR-DAT-03, NFR-PERF-03 · BR: BR-PAY-01, BR-PAY-02, BR-PAY-03, BR-PAY-04, BR-PAY-05, BR-PAY-06, BR-PAY-07, BR-PAY-09, BR-PAY-10, BR-PAY-11 · Constraints: CON-03, CON-04, ASM-08 · Use cases: J2, J3

**Epic acceptance criteria.**
1. No raw card data is stored, logged or proxied.
2. A duplicate or replayed webhook has no second effect.
3. Capture without confirmation produces an automatic full refund and an alert.

**Depends on.** E-01, E-02, E-07

| Feature | Outcome | Acceptance criteria | Stories | Points | Depends on |
|---|---|---|---|---:|---|
| F-08-01 Gateway integration boundary | A domain-owned port with one adapter and sandbox certification. | Vendor errors map to domain errors.; No card data crosses the API. | US-0801 | 8 | F-01-05 |
| F-08-02 Payment initiation | Create one active payment for the authoritative booking total. | The amount is server-derived.; Retries cannot create a second active payment. | US-0802 | 8 | F-08-01, F-07-01 |
| F-08-03 Payment verification and failure handling | Signed, idempotent, verified outcomes including timeout and pending. | Duplicate events have no second effect.; Silence is never treated as success. | US-0803, US-0804 | 18 | F-08-02 |
| F-08-04 Compensation | A captured payment that cannot be confirmed is refunded automatically. | Compensation is idempotent and alerted.; The passenger is told the outcome. | US-0805 | 8 | F-08-03, F-10-03 |
| F-08-05 Receipts | An immutable receipt per captured payment. | Receipts are downloadable by the owner.; Tax fields follow the configured jurisdiction. | US-0806 | 3 | F-08-03 |

### E-09 — Ticket issuance, delivery and verification

**Goal.** Every confirmed passenger receives one unforgeable ticket that an examiner can validate once, quickly and unambiguously.

**Priority** P0 · **Lead role** Full-stack · **Points** 39 · **Stories** 6

**Traces.** FR: FR-TKT-01, FR-TKT-02, FR-TKT-03, FR-TKT-04, FR-TKT-05, FR-TKT-06, FR-TKT-08, FR-TKT-09, FR-TKT-10 · NFR: NFR-SEC-08, NFR-DAT-05, NFR-PERF-04, NFR-UX-02 · BR: BR-TKT-01, BR-TKT-02, BR-TKT-03, BR-TKT-04, BR-TKT-05, BR-TKT-06, BR-TKT-07, BR-TKT-09 · Constraints: CON-07, ASM-09 · Use cases: J3, J4

**Epic acceptance criteria.**
1. A ticket is valid only for its booked trip, date, segment, coach and seat.
2. A second scan for the same trip is flagged, with the first validation shown.
3. Unknown or ambiguous data never produces a positive verification.

**Depends on.** E-07, E-11

| Feature | Outcome | Acceptance criteria | Stories | Points | Depends on |
|---|---|---|---|---:|---|
| F-09-01 Ticket issuance and reissue | One stable entitlement per confirmed item with a signed credential. | Reissue creates a new credential for the same entitlement.; The code is unforgeable and carries no unnecessary PII. | US-0901, US-0906 | 13 | F-07-02 |
| F-09-02 Ticket delivery | Ticket available by account, PDF link, email and SMS. | Delivery failure is tracked and retryable.; A resent ticket is the same entitlement. | US-0902 | 5 | F-09-01, F-11-01 |
| F-09-03 Verification and scan audit | One unambiguous outcome per attempt, with reuse flagged. | Ambiguity fails closed.; Every attempt is logged with actor, device and time. | US-0903, US-0905 | 13 | F-09-01 |
| F-09-04 Examiner experience | A phone-sized, low-connectivity-tolerant verification screen. | Manual PNR fallback produces the same outcome.; Result is readable at a glance. | US-0904 | 8 | F-09-03, F-13-01 |

### E-10 — Cancellation and refunds

**Goal.** A passenger can cancel within policy, see the exact consequence before confirming, and be refunded exactly once.

**Priority** P0 · **Lead role** Backend · **Points** 42 · **Stories** 5

**Traces.** FR: FR-CAN-01, FR-CAN-02, FR-CAN-03, FR-CAN-04, FR-CAN-05, FR-CAN-06, FR-CAN-07, FR-CAN-08, FR-REF-01, FR-REF-02, FR-REF-03, FR-REF-04, FR-REF-05, FR-REF-07 · NFR: NFR-DAT-02, NFR-DAT-03 · BR: BR-CAN-01, BR-CAN-02, BR-CAN-04, BR-CAN-05, BR-CAN-08, BR-CAN-10, BR-CAN-11, BR-REF-01, BR-REF-02, BR-REF-04, BR-REF-05, BR-REF-06, BR-REF-07, BR-REF-08, BR-REF-10 · Constraints: CON-03 · Use cases: J5, J7

**Epic acceptance criteria.**
1. The quote shown before confirmation equals the charge applied at confirmation.
2. Seats are released at the cancellation state change, not by a batch job.
3. One cancellation produces at most one refund for its scope.

**Depends on.** E-08, E-09

| Feature | Outcome | Acceptance criteria | Stories | Points | Depends on |
|---|---|---|---|---:|---|
| F-10-01 Cancellation quote | Show the exact charge and refund before confirmation. | The quote uses the boarding-station departure time.; After cut-off the request is refused with a reason. | US-1001 | 8 | F-07-02, F-04-01 |
| F-10-02 Cancellation execution | Cancel, build the refund and release seats exactly once. | A repeated cancellation creates no second refund.; Seats are released at the state change. | US-1002 | 13 | F-10-01, F-10-03 |
| F-10-03 Refund processing | Create and submit one refund per scope, never exceeding the captured amount. | Refund submission is idempotent.; A failed refund remains owed and retryable. | US-1003 | 8 | F-08-01 |
| F-10-04 Refund tracking | Passenger-visible status and expected completion. | Status history is accurate and ordered.; The promise shown matches policy. | US-1004 | 5 | F-10-03 |
| F-10-05 Refund operations | Finance can view, retry and reconcile refunds. | Failed and ageing refunds are visible.; Every manual action is audited. | US-1005 | 8 | F-10-03, F-12-04 |

### E-11 — Notifications and asynchronous work

**Goal.** Passengers receive timely, retryable messages without making the request path depend on a third party.

**Priority** P0 · **Lead role** Backend · **Points** 21 · **Stories** 4

**Traces.** FR: FR-NTF-01, FR-NTF-02, FR-NTF-03, FR-NTF-07 · NFR: NFR-MNT-03, NFR-AVL-02 · BR: BR-BOOK-16, BR-ADM-01 · Constraints: CON-11 · Use cases: J2, J3, J5, J7

**Epic acceptance criteria.**
1. Events are written in the same transaction as the state change that caused them.
2. Dispatch is at-least-once and deduplicated by event identity.
3. A failed delivery is visible, retried and never blocks confirmation.

**Depends on.** E-01

| Feature | Outcome | Acceptance criteria | Stories | Points | Depends on |
|---|---|---|---|---:|---|
| F-11-01 Transactional outbox | State changes emit durable events without a broker. | Events commit with the state change.; Dispatch is at-least-once with deduplication. | US-1101 | 8 | F-01-04 |
| F-11-02 Email and SMS channels | Template-driven delivery through swappable adapters. | Templates are versioned and testable.; Cost and rate limits are enforced. | US-1102, US-1103 | 10 | F-11-01 |
| F-11-03 Delivery assurance | Delivery status, retries and alerting. | Failed deliveries are retried with backoff.; Repeated failure raises an operational alert. | US-1104 | 3 | F-11-02 |

### E-12 — Administration, audit and reporting

**Goal.** Staff can resolve problems, configure the system and prove what happened, without seeing more personal data than necessary.

**Priority** P0 · **Lead role** Full-stack · **Points** 37 · **Stories** 5

**Traces.** FR: FR-ADM-04, FR-ADM-05, FR-ADM-06, FR-ADM-07, FR-ADM-08, FR-ADM-09, FR-AUD-01, FR-AUD-02, FR-RPT-01, FR-RPT-02, FR-RPT-03 · NFR: NFR-SEC-04, NFR-MNT-05, NFR-PRV-01 · BR: BR-ADM-02, BR-ADM-05, BR-AUD-01, BR-ADM-06 · Use cases: J6, J7

**Epic acceptance criteria.**
1. Every privileged action records actor, action, reason, timestamp and correlation id.
2. Sensitive fields are masked by default and unmasking is itself audited.
3. Configuration changes take effect without a deployment and never apply retroactively.

**Depends on.** E-02, E-09, E-10

| Feature | Outcome | Acceptance criteria | Stories | Points | Depends on |
|---|---|---|---|---:|---|
| F-12-01 Support console | Resolve a passenger issue in one contact with masked data. | Search is by PNR, email or phone.; Unmasking is permissioned and audited. | US-1201 | 8 | F-07-03, F-09-02 |
| F-12-02 Identity administration | Manage users, roles, scopes and revocations. | Separation-of-duties rules are enforced.; Role changes are audited with a reason. | US-1202 | 8 | F-02-04, F-12-04 |
| F-12-03 Configuration management | Versioned operational settings that apply prospectively. | Invalid values are rejected.; Changes take effect without deployment. | US-1203 | 5 | F-01-03, F-12-04 |
| F-12-04 Audit trail | Append-only, searchable, tamper-evident evidence. | Every privileged action is recorded.; An integrity check detects modification. | US-1204 | 8 | F-02-05 |
| F-12-05 Operational reporting | Daily sales, occupancy and refund ageing for operators. | Reports reconcile to source records.; Exports are permissioned and audited. | US-1205 | 8 | F-07-02, F-10-03 |

### E-13 — Passenger and staff web experience

**Goal.** A coherent, accessible, responsive interface that keeps entered data, explains failures and tolerates additive API change.

**Priority** P0 · **Lead role** Frontend · **Points** 18 · **Stories** 3

**Traces.** NFR: NFR-UX-01, NFR-UX-02, NFR-UX-03, NFR-UX-04, NFR-UX-05, NFR-CMP-01, NFR-CMP-02, NFR-CMP-03 · Constraints: CON-02, CON-07 · Use cases: J1, J2, J3, J4, J5, J6, J7

**Epic acceptance criteria.**
1. Passenger and staff screens meet WCAG 2.1 AA in automated and manual checks.
2. All API calls go through one typed wrapper that parses problem responses.
3. Unknown enum values from the API degrade gracefully rather than crashing the UI.

**Depends on.** E-01

| Feature | Outcome | Acceptance criteria | Stories | Points | Depends on |
|---|---|---|---|---:|---|
| F-13-01 Design system and application shell | Accessible, responsive components and layouts for passenger and staff surfaces. | Shell passes automated accessibility checks.; Layouts work from small phone to desktop. | US-1301 | 8 | F-01-01 |
| F-13-02 Generated API client | One typed client wrapper for credentials, CSRF, correlation and problem parsing. | Feature code never calls fetch directly.; The client regenerates cleanly in CI. | US-1302 | 5 | F-01-02 |
| F-13-03 Client data and session layer | Caching, session refresh, guards and graceful error boundaries. | Only idempotent requests are retried.; Unknown enum values do not break rendering. | US-1303 | 5 | F-13-02, F-02-02 |

### E-14 — Quality, security and performance assurance

**Goal.** Evidence that the money path, the seat invariant and the verification decision hold under failure, attack and load.

**Priority** P0 · **Lead role** QA · **Points** 50 · **Stories** 5

**Traces.** NFR: NFR-MNT-01, NFR-DAT-01, NFR-DAT-05, NFR-SEC-01, NFR-SEC-04, NFR-SEC-08, NFR-PERF-01, NFR-PERF-02, NFR-PERF-04, NFR-UX-02, NFR-AVL-01 · BR: BR-SEAT-01, BR-PAY-03, BR-TKT-04, BR-REF-02 · Constraints: CON-10, CON-13 · Use cases: J1, J2, J3, J4, J5, J7

**Epic acceptance criteria.**
1. The non-negotiable failure cases in TECH_STACK §8.1 are automated regression tests.
2. Security review covers access control, payment handling and ticket forgery.
3. Accessibility and load results are recorded against named targets, not asserted.

**Depends on.** E-05, E-06, E-08, E-10

| Feature | Outcome | Acceptance criteria | Stories | Points | Depends on |
|---|---|---|---|---:|---|
| F-14-01 End-to-end journey tests | Automated proof that J1-J5 work together on staging. | Each journey has a deterministic script and seeded data.; Runs on a schedule and before release. | US-1401 | 13 | F-07-04, F-08-03, F-09-04, F-10-04 |
| F-14-02 Security assurance | Threat model, authorization tests and targeted penetration review. | Findings are triaged with owners and dates replaced by severity targets.; No critical or high finding remains open at release. | US-1402 | 13 | F-02-05, F-08-03, F-09-03, F-12-01 |
| F-14-03 Performance and contention | Measured search, hold and verification behaviour under realistic load. | p95 targets are measured, not assumed.; No double allocation occurs under load. | US-1403 | 8 | F-05-02, F-06-01, F-15-01 |
| F-14-04 Accessibility assurance | WCAG 2.1 AA evidence for passenger and staff journeys. | Automated and manual checks cover every journey.; Findings are fixed or formally recorded. | US-1404 | 8 | F-13-01, F-07-04, F-09-04, F-12-01 |
| F-14-05 UAT and regression | Business acceptance against the MVP journeys. | Every P0 requirement is demonstrated.; Open defects are triaged by severity. | US-1405 | 8 | F-14-01, F-14-02, F-14-03, F-14-04 |

### E-15 — Environments, delivery and operations

**Goal.** Repeatable deployments, protected data, visible failures and a rehearsed recovery path.

**Priority** P0 · **Lead role** DevOps · **Points** 26 · **Stories** 4

**Traces.** NFR: NFR-MNT-02, NFR-MNT-03, NFR-MNT-04, NFR-MNT-06, NFR-AVL-03, NFR-AVL-04, NFR-AVL-05, NFR-SEC-06 · Constraints: CON-09 · Use cases: J1, J2, J3, J4, J5, J6, J7

**Epic acceptance criteria.**
1. Staging mirrors production topology closely enough to validate cookies, webhooks and cron.
2. A release can be rolled back without data loss.
3. A restore drill has been performed and its evidence retained.

**Depends on.** E-01

| Feature | Outcome | Acceptance criteria | Stories | Points | Depends on |
|---|---|---|---|---:|---|
| F-15-01 Environments and topology | Staging and production on Vercel with Atlas, correct cookies and isolated previews. | One site serves web and API without cross-site cookie failure.; Previews use synthetic data and no production secrets. | US-1501 | 8 | F-01-03 |
| F-15-02 Delivery pipeline | Build once, deploy independently, migrate safely and roll back. | A production deploy needs no manual step.; Rollback is rehearsed. | US-1502 | 8 | F-01-02, F-15-01 |
| F-15-03 Backup and recovery | PITR, retention and a tested restore. | Restore drill evidence is retained.; RPO/RTO are stated and measured. | US-1503 | 5 | F-15-01 |
| F-15-04 Monitoring and alerting | Dashboards and alerts for the booking, payment, refund and verification paths. | Each alert links to a runbook.; SLOs are defined for the booking path. | US-1504 | 5 | F-01-05, F-15-01 |

### E-16 — Documentation, runbooks and handover

**Goal.** The system can be operated, supported and changed by someone who did not build it.

**Priority** P0 · **Lead role** Tech Lead · **Points** 11 · **Stories** 3

**Traces.** NFR: NFR-MNT-04, NFR-MNT-05 · BR: BR-ADM-02 · Constraints: CON-08 · Use cases: J1, J2, J3, J4, J5, J6, J7

**Epic acceptance criteria.**
1. Every operational failure mode in the risk register has a runbook entry.
2. Decisions and contracts are updated in the same sprint as the change.
3. Support and examiner training is delivered and acknowledged.

**Depends on.** E-14, E-15

| Feature | Outcome | Acceptance criteria | Stories | Points | Depends on |
|---|---|---|---|---:|---|
| F-16-01 Living documentation | Architecture, contracts and decisions stay true after each sprint. | Contract and ADR changes ship with the code change.; Traceability from requirement to test is maintained. | US-1601 | 3 | — |
| F-16-02 Operational playbook | Runbooks for the failure modes that actually occur. | Every severity-1/2 risk has a runbook.; Escalation contacts and evidence steps are explicit. | US-1602 | 5 | F-15-04, F-12-01 |
| F-16-03 Training and handover | Operators, examiners and support can use the system without the build team. | Role-based training is delivered.; Known gaps and descopes are written down and accepted. | US-1603 | 3 | F-14-05 |

## 4. Coverage rules

- Every feature has at least one story; the build fails if a feature is empty.
- Every story names at least one requirement and at least one use case.
- Every task belongs to exactly one story; every subtask to exactly one task.
- A story is not Ready until its acceptance criteria are observable in the API,
  the UI or recorded test evidence — see DEFINITION_OF_READY.md.

## 5. Change control

Epic and feature IDs are stable. Changing an outcome adds a feature rather
than rewriting history. Scope moves are recorded as a status change with the
approving role, mirroring BR-ADM-05 for configuration.
