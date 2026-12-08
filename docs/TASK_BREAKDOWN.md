# Railway Express — Task and Subtask Breakdown

| Field | Value |
|---|---|
| Version | 0.1 (Proposed) |
| Status | For review — derived from the backlog, not independently committed |
| Tasks | 251 |
| Subtasks | 753 |
| Derived hours | 2096 ideal engineering hours |
| Parents | PRODUCT_BACKLOG.md stories and EPICS.md features |

> **What an hour means here.** Task hours are a sequencing device, not a
> second estimate. Each story is expanded to points × 4 ideal hours and split
> roughly 40 / 35 / 25 across modelling, behaviour and verification. They help
> order work inside a sprint; they are not billable or contractual hours.

## 1. How tasks are structured

| Work type | Task 1 | Task 2 | Task 3 |
|---|---|---|---|
| Backend | Domain model and persistence | Application service and HTTP contract | Verification and operability |
| Full-stack | Backend contract and persistence | UI and data wiring | Integration, accessibility and regression |
| Frontend | Components and states | Data and session wiring | Accessibility and end-to-end coverage |
| QA | Test design and data | Automation | Evidence and regression |
| DevOps | Provision and configure | Automate | Verify and document |
| Documentation | Draft | Review | Publish and train |

High-risk stories replace the template with bespoke tasks: atomic hold,
confirmation, webhook verification, cancellation, refund submission, security
review and the deployment topology. Development, testing and documentation
remain separate tasks even inside one story.

## 2. Rollup

| Epic | Stories | Tasks | Subtasks | Hours |
|---|---:|---:|---:|---:|
| E-01 Engineering foundation and guardrails | 5 | 15 | 45 | 92 |
| E-02 Identity, authentication and authorization | 7 | 21 | 63 | 128 |
| E-03 Network, timetable and trip inventory | 9 | 27 | 81 | 228 |
| E-04 Fare engine and pricing | 4 | 12 | 36 | 96 |
| E-05 Trip search, availability and seat map | 5 | 15 | 45 | 104 |
| E-06 Holds and inventory integrity | 5 | 16 | 48 | 104 |
| E-07 Booking and passenger management | 6 | 19 | 57 | 188 |
| E-08 Payments | 6 | 19 | 57 | 180 |
| E-09 Ticket issuance, delivery and verification | 6 | 18 | 54 | 156 |
| E-10 Cancellation and refunds | 5 | 16 | 48 | 168 |
| E-11 Notifications and asynchronous work | 4 | 12 | 36 | 84 |
| E-12 Administration, audit and reporting | 5 | 15 | 45 | 148 |
| E-13 Passenger and staff web experience | 3 | 9 | 27 | 72 |
| E-14 Quality, security and performance assurance | 5 | 16 | 48 | 200 |
| E-15 Environments, delivery and operations | 4 | 12 | 36 | 104 |
| E-16 Documentation, runbooks and handover | 3 | 9 | 27 | 44 |
| **Total** | **82** | **251** | **753** | **2096** |

## 3. Task catalogue

## E-01 — Engineering foundation and guardrails

### US-0101 — Monorepo, workspaces and package boundaries

P0 · 5 pts · Tech Lead · SP-0 · Not started · Feature F-01-01

*Traces:* NFR-MNT-01, NFR-MNT-02 · J1, J2, J3, J4, J5, J6, J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0101-01 Provision and configure | Tech Lead | 8 | — |
| T-0101-02 Automate | Tech Lead | 7 | T-0101-01 |
| T-0101-03 Verify and document | Tech Lead | 5 | T-0101-02 |

**T-0101-01 — Provision and configure**
- ST-0101-01-01 Provision the environment or resource
- ST-0101-01-02 Apply least-privilege configuration
- ST-0101-01-03 Document the topology and ownership

**T-0101-02 — Automate**
- ST-0101-02-01 Encode the change in the pipeline or as code
- ST-0101-02-02 Add validation and a dry run
- ST-0101-02-03 Define rollback or teardown

**T-0101-03 — Verify and document**
- ST-0101-03-01 Run the verification checklist
- ST-0101-03-02 Capture evidence and residual risk
- ST-0101-03-03 Update the runbook

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0101.*

### US-0102 — CI pipeline and contract quality gates

P0 · 5 pts · DevOps · SP-0 · Not started · Feature F-01-02

*Traces:* NFR-MNT-01, NFR-MNT-02, NFR-SEC-07 · J1, J2, J3, J4, J5, J6, J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0102-01 Provision and configure | DevOps | 8 | US-0101 |
| T-0102-02 Automate | DevOps | 7 | T-0102-01 |
| T-0102-03 Verify and document | DevOps | 5 | T-0102-02 |

**T-0102-01 — Provision and configure**
- ST-0102-01-01 Provision the environment or resource
- ST-0102-01-02 Apply least-privilege configuration
- ST-0102-01-03 Document the topology and ownership

**T-0102-02 — Automate**
- ST-0102-02-01 Encode the change in the pipeline or as code
- ST-0102-02-02 Add validation and a dry run
- ST-0102-02-03 Define rollback or teardown

**T-0102-03 — Verify and document**
- ST-0102-03-01 Run the verification checklist
- ST-0102-03-02 Capture evidence and residual risk
- ST-0102-03-03 Update the runbook

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0102.*

### US-0103 — Environment and configuration contract

P0 · 3 pts · Backend · SP-0 · Not started · Feature F-01-03

*Traces:* NFR-SEC-06, NFR-MNT-05, BR-ADM-05 · J1, J2, J3, J4, J5, J6, J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0103-01 Domain model and persistence | Backend | 5 | US-0101 |
| T-0103-02 Application service and HTTP contract | Backend | 4 | T-0103-01 |
| T-0103-03 Verification and operability | Backend | 3 | T-0103-02 |

**T-0103-01 — Domain model and persistence**
- ST-0103-01-01 Define validation and invariants for the story scope
- ST-0103-01-02 Implement repository/query with the approved indexes
- ST-0103-01-03 Unit and replica-set integration tests for the invariant

**T-0103-02 — Application service and HTTP contract**
- ST-0103-02-01 Implement use case and authorization policy
- ST-0103-02-02 Add request/response schemas to the contract package
- ST-0103-02-03 Map failures to the approved problem codes

**T-0103-03 — Verification and operability**
- ST-0103-03-01 Cover happy, failure and permission paths
- ST-0103-03-02 Add metrics, logs and audit hooks
- ST-0103-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0103.*

### US-0104 — Local replica set, migrations and indexes as code

P0 · 5 pts · Backend · SP-0 · Not started · Feature F-01-04

*Traces:* NFR-DAT-01, NFR-DAT-02, NFR-MNT-02 · J2, J5

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0104-01 Domain model and persistence | Backend | 8 | US-0101 |
| T-0104-02 Application service and HTTP contract | Backend | 7 | T-0104-01 |
| T-0104-03 Verification and operability | Backend | 5 | T-0104-02 |

**T-0104-01 — Domain model and persistence**
- ST-0104-01-01 Define validation and invariants for the story scope
- ST-0104-01-02 Implement repository/query with the approved indexes
- ST-0104-01-03 Unit and replica-set integration tests for the invariant

**T-0104-02 — Application service and HTTP contract**
- ST-0104-02-01 Implement use case and authorization policy
- ST-0104-02-02 Add request/response schemas to the contract package
- ST-0104-02-03 Map failures to the approved problem codes

**T-0104-03 — Verification and operability**
- ST-0104-03-01 Cover happy, failure and permission paths
- ST-0104-03-02 Add metrics, logs and audit hooks
- ST-0104-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0104.*

### US-0105 — Observability, health probes and problem envelope

P0 · 5 pts · Backend · SP-0 · Not started · Feature F-01-05

*Traces:* NFR-MNT-03, NFR-MNT-04, NFR-SEC-01 · J2, J4, J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0105-01 Domain model and persistence | Backend | 8 | US-0101, US-0103 |
| T-0105-02 Application service and HTTP contract | Backend | 7 | T-0105-01 |
| T-0105-03 Verification and operability | Backend | 5 | T-0105-02 |

**T-0105-01 — Domain model and persistence**
- ST-0105-01-01 Define validation and invariants for the story scope
- ST-0105-01-02 Implement repository/query with the approved indexes
- ST-0105-01-03 Unit and replica-set integration tests for the invariant

**T-0105-02 — Application service and HTTP contract**
- ST-0105-02-01 Implement use case and authorization policy
- ST-0105-02-02 Add request/response schemas to the contract package
- ST-0105-02-03 Map failures to the approved problem codes

**T-0105-03 — Verification and operability**
- ST-0105-03-01 Cover happy, failure and permission paths
- ST-0105-03-02 Add metrics, logs and audit hooks
- ST-0105-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0105.*

## E-02 — Identity, authentication and authorization

### US-0201 — Registration and contact verification

P0 · 5 pts · Backend · SP-1 · Not started · Feature F-02-01

*Traces:* FR-ACC-01, NFR-SEC-01, NFR-SEC-05 · J2

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0201-01 Domain model and persistence | Backend | 8 | US-0105 |
| T-0201-02 Application service and HTTP contract | Backend | 7 | T-0201-01 |
| T-0201-03 Verification and operability | Backend | 5 | T-0201-02 |

**T-0201-01 — Domain model and persistence**
- ST-0201-01-01 Define validation and invariants for the story scope
- ST-0201-01-02 Implement repository/query with the approved indexes
- ST-0201-01-03 Unit and replica-set integration tests for the invariant

**T-0201-02 — Application service and HTTP contract**
- ST-0201-02-01 Implement use case and authorization policy
- ST-0201-02-02 Add request/response schemas to the contract package
- ST-0201-02-03 Map failures to the approved problem codes

**T-0201-03 — Verification and operability**
- ST-0201-03-01 Cover happy, failure and permission paths
- ST-0201-03-02 Add metrics, logs and audit hooks
- ST-0201-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0201.*

### US-0202 — Sign-in, session lifecycle and sign-out

P0 · 5 pts · Backend · SP-1 · Not started · Feature F-02-02

*Traces:* FR-ACC-02, NFR-SEC-01, NFR-SEC-04 · J2, J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0202-01 Domain model and persistence | Backend | 8 | US-0201 |
| T-0202-02 Application service and HTTP contract | Backend | 7 | T-0202-01 |
| T-0202-03 Verification and operability | Backend | 5 | T-0202-02 |

**T-0202-01 — Domain model and persistence**
- ST-0202-01-01 Define validation and invariants for the story scope
- ST-0202-01-02 Implement repository/query with the approved indexes
- ST-0202-01-03 Unit and replica-set integration tests for the invariant

**T-0202-02 — Application service and HTTP contract**
- ST-0202-02-01 Implement use case and authorization policy
- ST-0202-02-02 Add request/response schemas to the contract package
- ST-0202-02-03 Map failures to the approved problem codes

**T-0202-03 — Verification and operability**
- ST-0202-03-01 Cover happy, failure and permission paths
- ST-0202-03-02 Add metrics, logs and audit hooks
- ST-0202-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0202.*

### US-0203 — Password reset, lockout and auth rate limits

P0 · 3 pts · Backend · SP-1 · Not started · Feature F-02-02

*Traces:* FR-ACC-02, FR-ACC-08, NFR-SEC-05 · J2

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0203-01 Domain model and persistence | Backend | 5 | US-0202 |
| T-0203-02 Application service and HTTP contract | Backend | 4 | T-0203-01 |
| T-0203-03 Verification and operability | Backend | 3 | T-0203-02 |

**T-0203-01 — Domain model and persistence**
- ST-0203-01-01 Define validation and invariants for the story scope
- ST-0203-01-02 Implement repository/query with the approved indexes
- ST-0203-01-03 Unit and replica-set integration tests for the invariant

**T-0203-02 — Application service and HTTP contract**
- ST-0203-02-01 Implement use case and authorization policy
- ST-0203-02-02 Add request/response schemas to the contract package
- ST-0203-02-03 Map failures to the approved problem codes

**T-0203-03 — Verification and operability**
- ST-0203-03-01 Cover happy, failure and permission paths
- ST-0203-03-02 Add metrics, logs and audit hooks
- ST-0203-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0203.*

### US-0204 — Passenger profile and deletion request

P0 · 3 pts · Backend · SP-1 · Not started · Feature F-02-03

*Traces:* FR-ACC-04, NFR-PRV-01, NFR-PRV-03 · J2, J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0204-01 Domain model and persistence | Backend | 5 | US-0202 |
| T-0204-02 Application service and HTTP contract | Backend | 4 | T-0204-01 |
| T-0204-03 Verification and operability | Backend | 3 | T-0204-02 |

**T-0204-01 — Domain model and persistence**
- ST-0204-01-01 Define validation and invariants for the story scope
- ST-0204-01-02 Implement repository/query with the approved indexes
- ST-0204-01-03 Unit and replica-set integration tests for the invariant

**T-0204-02 — Application service and HTTP contract**
- ST-0204-02-01 Implement use case and authorization policy
- ST-0204-02-02 Add request/response schemas to the contract package
- ST-0204-02-03 Map failures to the approved problem codes

**T-0204-03 — Verification and operability**
- ST-0204-03-01 Cover happy, failure and permission paths
- ST-0204-03-02 Add metrics, logs and audit hooks
- ST-0204-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0204.*

### US-0205 — Saved travellers

P1 · 3 pts · Backend · SP-1 · Not started · Feature F-02-03

*Traces:* FR-ACC-05, NFR-PRV-01 · J2

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0205-01 Domain model and persistence | Backend | 5 | US-0204 |
| T-0205-02 Application service and HTTP contract | Backend | 4 | T-0205-01 |
| T-0205-03 Verification and operability | Backend | 3 | T-0205-02 |

**T-0205-01 — Domain model and persistence**
- ST-0205-01-01 Define validation and invariants for the story scope
- ST-0205-01-02 Implement repository/query with the approved indexes
- ST-0205-01-03 Unit and replica-set integration tests for the invariant

**T-0205-02 — Application service and HTTP contract**
- ST-0205-02-01 Implement use case and authorization policy
- ST-0205-02-02 Add request/response schemas to the contract package
- ST-0205-02-03 Map failures to the approved problem codes

**T-0205-03 — Verification and operability**
- ST-0205-03-01 Cover happy, failure and permission paths
- ST-0205-03-02 Add metrics, logs and audit hooks
- ST-0205-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0205.*

### US-0206 — Staff MFA and step-up authentication

P0 · 5 pts · Backend · SP-1 · Not started · Feature F-02-04

*Traces:* FR-ACC-07, NFR-SEC-01, NFR-SEC-04, BR-ADM-02 · J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0206-01 Domain model and persistence | Backend | 8 | US-0202 |
| T-0206-02 Application service and HTTP contract | Backend | 7 | T-0206-01 |
| T-0206-03 Verification and operability | Backend | 5 | T-0206-02 |

**T-0206-01 — Domain model and persistence**
- ST-0206-01-01 Define validation and invariants for the story scope
- ST-0206-01-02 Implement repository/query with the approved indexes
- ST-0206-01-03 Unit and replica-set integration tests for the invariant

**T-0206-02 — Application service and HTTP contract**
- ST-0206-02-01 Implement use case and authorization policy
- ST-0206-02-02 Add request/response schemas to the contract package
- ST-0206-02-03 Map failures to the approved problem codes

**T-0206-03 — Verification and operability**
- ST-0206-03-01 Cover happy, failure and permission paths
- ST-0206-03-02 Add metrics, logs and audit hooks
- ST-0206-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0206.*

### US-0207 — Deny-by-default authorization engine

P0 · 8 pts · Tech Lead · SP-1 · Not started · Feature F-02-05

*Traces:* FR-ACC-03, NFR-SEC-03, NFR-SEC-04, BR-ADM-02 · J2, J4, J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0207-01 Domain model and persistence | Tech Lead | 13 | US-0105 |
| T-0207-02 Application service and HTTP contract | Tech Lead | 11 | T-0207-01 |
| T-0207-03 Verification and operability | Tech Lead | 8 | T-0207-02 |

**T-0207-01 — Domain model and persistence**
- ST-0207-01-01 Define validation and invariants for the story scope
- ST-0207-01-02 Implement repository/query with the approved indexes
- ST-0207-01-03 Unit and replica-set integration tests for the invariant

**T-0207-02 — Application service and HTTP contract**
- ST-0207-02-01 Implement use case and authorization policy
- ST-0207-02-02 Add request/response schemas to the contract package
- ST-0207-02-03 Map failures to the approved problem codes

**T-0207-03 — Verification and operability**
- ST-0207-03-01 Cover happy, failure and permission paths
- ST-0207-03-02 Add metrics, logs and audit hooks
- ST-0207-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0207.*

## E-03 — Network, timetable and trip inventory

### US-0301 — Station registry and public lookup

P0 · 5 pts · Backend · SP-2 · Not started · Feature F-03-01

*Traces:* FR-RT-01, FR-SRCH-06, NFR-PERF-01 · J1, J6

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0301-01 Domain model and persistence | Backend | 8 | US-0207, US-0104 |
| T-0301-02 Application service and HTTP contract | Backend | 7 | T-0301-01 |
| T-0301-03 Verification and operability | Backend | 5 | T-0301-02 |

**T-0301-01 — Domain model and persistence**
- ST-0301-01-01 Define validation and invariants for the story scope
- ST-0301-01-02 Implement repository/query with the approved indexes
- ST-0301-01-03 Unit and replica-set integration tests for the invariant

**T-0301-02 — Application service and HTTP contract**
- ST-0301-02-01 Implement use case and authorization policy
- ST-0301-02-02 Add request/response schemas to the contract package
- ST-0301-02-03 Map failures to the approved problem codes

**T-0301-03 — Verification and operability**
- ST-0301-03-01 Cover happy, failure and permission paths
- ST-0301-03-02 Add metrics, logs and audit hooks
- ST-0301-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0301.*

### US-0302 — Trains, coach types and seat templates

P0 · 5 pts · Backend · SP-2 · Not started · Feature F-03-02

*Traces:* FR-ADM-02, FR-SCH-06, NFR-DAT-04, BR-SEAT-04, BR-SEAT-09 · J2, J6

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0302-01 Domain model and persistence | Backend | 8 | US-0301 |
| T-0302-02 Application service and HTTP contract | Backend | 7 | T-0302-01 |
| T-0302-03 Verification and operability | Backend | 5 | T-0302-02 |

**T-0302-01 — Domain model and persistence**
- ST-0302-01-01 Define validation and invariants for the story scope
- ST-0302-01-02 Implement repository/query with the approved indexes
- ST-0302-01-03 Unit and replica-set integration tests for the invariant

**T-0302-02 — Application service and HTTP contract**
- ST-0302-02-01 Implement use case and authorization policy
- ST-0302-02-02 Add request/response schemas to the contract package
- ST-0302-02-03 Map failures to the approved problem codes

**T-0302-03 — Verification and operability**
- ST-0302-03-01 Cover happy, failure and permission paths
- ST-0302-03-02 Add metrics, logs and audit hooks
- ST-0302-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0302.*

### US-0303 — Routes and immutable route versions

P0 · 8 pts · Backend · SP-2 · Not started · Feature F-03-03

*Traces:* FR-RT-02, FR-RT-04, FR-RT-05, FR-RT-06, BR-ROUTE-01, BR-ROUTE-05, BR-TIME-01 · J1, J6

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0303-01 Domain model and persistence | Backend | 13 | US-0301 |
| T-0303-02 Application service and HTTP contract | Backend | 11 | T-0303-01 |
| T-0303-03 Verification and operability | Backend | 8 | T-0303-02 |

**T-0303-01 — Domain model and persistence**
- ST-0303-01-01 Define validation and invariants for the story scope
- ST-0303-01-02 Implement repository/query with the approved indexes
- ST-0303-01-03 Unit and replica-set integration tests for the invariant

**T-0303-02 — Application service and HTTP contract**
- ST-0303-02-01 Implement use case and authorization policy
- ST-0303-02-02 Add request/response schemas to the contract package
- ST-0303-02-03 Map failures to the approved problem codes

**T-0303-03 — Verification and operability**
- ST-0303-03-01 Cover happy, failure and permission paths
- ST-0303-03-02 Add metrics, logs and audit hooks
- ST-0303-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0303.*

### US-0304 — Route integrity validation and publication gate

P0 · 5 pts · Backend · SP-2 · Not started · Feature F-03-03

*Traces:* FR-RT-03, NFR-DAT-04, BR-ROUTE-02, BR-ROUTE-03, BR-ROUTE-04 · J1, J6

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0304-01 Domain model and persistence | Backend | 8 | US-0303 |
| T-0304-02 Application service and HTTP contract | Backend | 7 | T-0304-01 |
| T-0304-03 Verification and operability | Backend | 5 | T-0304-02 |

**T-0304-01 — Domain model and persistence**
- ST-0304-01-01 Define validation and invariants for the story scope
- ST-0304-01-02 Implement repository/query with the approved indexes
- ST-0304-01-03 Unit and replica-set integration tests for the invariant

**T-0304-02 — Application service and HTTP contract**
- ST-0304-02-01 Implement use case and authorization policy
- ST-0304-02-02 Add request/response schemas to the contract package
- ST-0304-02-03 Map failures to the approved problem codes

**T-0304-03 — Verification and operability**
- ST-0304-03-01 Cover happy, failure and permission paths
- ST-0304-03-02 Add metrics, logs and audit hooks
- ST-0304-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0304.*

### US-0305 — Schedules, days of operation and validity

P0 · 5 pts · Backend · SP-2 · Not started · Feature F-03-04

*Traces:* FR-SCH-01, BR-TRIP-01, BR-TRIP-02 · J1, J6

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0305-01 Domain model and persistence | Backend | 8 | US-0304 |
| T-0305-02 Application service and HTTP contract | Backend | 7 | T-0305-01 |
| T-0305-03 Verification and operability | Backend | 5 | T-0305-02 |

**T-0305-01 — Domain model and persistence**
- ST-0305-01-01 Define validation and invariants for the story scope
- ST-0305-01-02 Implement repository/query with the approved indexes
- ST-0305-01-03 Unit and replica-set integration tests for the invariant

**T-0305-02 — Application service and HTTP contract**
- ST-0305-02-01 Implement use case and authorization policy
- ST-0305-02-02 Add request/response schemas to the contract package
- ST-0305-02-03 Map failures to the approved problem codes

**T-0305-03 — Verification and operability**
- ST-0305-03-01 Cover happy, failure and permission paths
- ST-0305-03-02 Add metrics, logs and audit hooks
- ST-0305-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0305.*

### US-0306 — Idempotent trip generation for the booking horizon

P0 · 8 pts · Backend · SP-3 · Not started · Feature F-03-04

*Traces:* FR-SCH-02, NFR-SCL-03, BR-TRIP-02, BR-TRIP-03, BR-TRIP-04, BR-TRIP-06 · J1, J6

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0306-01 Domain model and persistence | Backend | 13 | US-0305, US-0105 |
| T-0306-02 Application service and HTTP contract | Backend | 11 | T-0306-01 |
| T-0306-03 Verification and operability | Backend | 8 | T-0306-02 |

**T-0306-01 — Domain model and persistence**
- ST-0306-01-01 Define validation and invariants for the story scope
- ST-0306-01-02 Implement repository/query with the approved indexes
- ST-0306-01-03 Unit and replica-set integration tests for the invariant

**T-0306-02 — Application service and HTTP contract**
- ST-0306-02-01 Implement use case and authorization policy
- ST-0306-02-02 Add request/response schemas to the contract package
- ST-0306-02-03 Map failures to the approved problem codes

**T-0306-03 — Verification and operability**
- ST-0306-03-01 Cover happy, failure and permission paths
- ST-0306-03-02 Add metrics, logs and audit hooks
- ST-0306-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0306.*

### US-0307 — Trip coach composition and seat materialisation

P0 · 8 pts · Backend · SP-3 · Not started · Feature F-03-05

*Traces:* FR-SCH-06, FR-SEAT-01, NFR-DAT-04, BR-INV-07, BR-INV-09, BR-SEAT-05 · J2, J6

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0307-01 Domain model and persistence | Backend | 13 | US-0306, US-0302 |
| T-0307-02 Application service and HTTP contract | Backend | 11 | T-0307-01 |
| T-0307-03 Verification and operability | Backend | 8 | T-0307-02 |

**T-0307-01 — Domain model and persistence**
- ST-0307-01-01 Define validation and invariants for the story scope
- ST-0307-01-02 Implement repository/query with the approved indexes
- ST-0307-01-03 Unit and replica-set integration tests for the invariant

**T-0307-02 — Application service and HTTP contract**
- ST-0307-02-01 Implement use case and authorization policy
- ST-0307-02-02 Add request/response schemas to the contract package
- ST-0307-02-03 Map failures to the approved problem codes

**T-0307-03 — Verification and operability**
- ST-0307-03-01 Cover happy, failure and permission paths
- ST-0307-03-02 Add metrics, logs and audit hooks
- ST-0307-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0307.*

### US-0308 — Timetable and trip administration console

P0 · 8 pts · Frontend · SP-4 · Not started · Feature F-03-06

*Traces:* FR-ADM-01, FR-ADM-02, NFR-UX-02, NFR-UX-04, BR-ADM-02, BR-ADM-05 · J6

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0308-01 Components and states | Frontend | 13 | US-0301, US-0302, US-0303, US-0304, US-0305, US-0306, US-0307, US-1301, US-1302 |
| T-0308-02 Data and session wiring | Frontend | 11 | T-0308-01 |
| T-0308-03 Accessibility and end-to-end coverage | Frontend | 8 | T-0308-02 |

**T-0308-01 — Components and states**
- ST-0308-01-01 Build the components and layouts
- ST-0308-01-02 Cover loading, empty, error and success states
- ST-0308-01-03 Apply design tokens and responsive rules

**T-0308-02 — Data and session wiring**
- ST-0308-02-01 Wire the generated client and cache
- ST-0308-02-02 Handle session expiry and retry safely
- ST-0308-02-03 Add validation and typed problem rendering

**T-0308-03 — Accessibility and end-to-end coverage**
- ST-0308-03-01 Keyboard and screen-reader checks
- ST-0308-03-02 Automated accessibility check
- ST-0308-03-03 Add the journey or component regression test

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0308.*

### US-0309 — Trip status lifecycle and delay updates

P1 · 5 pts · Backend · Unscheduled · Not started · Feature F-03-06

*Traces:* FR-SCH-04, BR-TIME-04, BR-TRIP-05 · J4, J6

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0309-01 Domain model and persistence | Backend | 8 | US-0307 |
| T-0309-02 Application service and HTTP contract | Backend | 7 | T-0309-01 |
| T-0309-03 Verification and operability | Backend | 5 | T-0309-02 |

**T-0309-01 — Domain model and persistence**
- ST-0309-01-01 Define validation and invariants for the story scope
- ST-0309-01-02 Implement repository/query with the approved indexes
- ST-0309-01-03 Unit and replica-set integration tests for the invariant

**T-0309-02 — Application service and HTTP contract**
- ST-0309-02-01 Implement use case and authorization policy
- ST-0309-02-02 Add request/response schemas to the contract package
- ST-0309-02-03 Map failures to the approved problem codes

**T-0309-03 — Verification and operability**
- ST-0309-03-01 Cover happy, failure and permission paths
- ST-0309-03-02 Add metrics, logs and audit hooks
- ST-0309-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0309.*

## E-04 — Fare engine and pricing

### US-0401 — Versioned fare rules by segment, class and category

P0 · 8 pts · Backend · SP-3 · Not started · Feature F-04-01

*Traces:* FR-FARE-01, FR-FARE-03, FR-FARE-05, FR-FARE-06, BR-FARE-01, BR-FARE-04, BR-ADM-04 · J1, J2, J6

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0401-01 Domain model and persistence | Backend | 13 | US-0303, US-0207 |
| T-0401-02 Application service and HTTP contract | Backend | 11 | T-0401-01 |
| T-0401-03 Verification and operability | Backend | 8 | T-0401-02 |

**T-0401-01 — Domain model and persistence**
- ST-0401-01-01 Define validation and invariants for the story scope
- ST-0401-01-02 Implement repository/query with the approved indexes
- ST-0401-01-03 Unit and replica-set integration tests for the invariant

**T-0401-02 — Application service and HTTP contract**
- ST-0401-02-01 Implement use case and authorization policy
- ST-0401-02-02 Add request/response schemas to the contract package
- ST-0401-02-03 Map failures to the approved problem codes

**T-0401-03 — Verification and operability**
- ST-0401-03-01 Cover happy, failure and permission paths
- ST-0401-03-02 Add metrics, logs and audit hooks
- ST-0401-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0401.*

### US-0402 — Fare quote with taxes, fees and one rounding rule

P0 · 8 pts · Backend · SP-3 · Not started · Feature F-04-02

*Traces:* FR-FARE-02, FR-FARE-09, NFR-PRV-05, BR-FARE-03, BR-FARE-08, BR-FARE-09 · J1, J2

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0402-01 Domain model and persistence | Backend | 13 | US-0401 |
| T-0402-02 Application service and HTTP contract | Backend | 11 | T-0402-01 |
| T-0402-03 Verification and operability | Backend | 8 | T-0402-02 |

**T-0402-01 — Domain model and persistence**
- ST-0402-01-01 Define validation and invariants for the story scope
- ST-0402-01-02 Implement repository/query with the approved indexes
- ST-0402-01-03 Unit and replica-set integration tests for the invariant

**T-0402-02 — Application service and HTTP contract**
- ST-0402-02-01 Implement use case and authorization policy
- ST-0402-02-02 Add request/response schemas to the contract package
- ST-0402-02-03 Map failures to the approved problem codes

**T-0402-03 — Verification and operability**
- ST-0402-03-01 Cover happy, failure and permission paths
- ST-0402-03-02 Add metrics, logs and audit hooks
- ST-0402-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0402.*

### US-0403 — Fare administration, preview and activation

P0 · 5 pts · Full-stack · SP-3 · Not started · Feature F-04-03

*Traces:* FR-ADM-03, NFR-MNT-05, BR-ADM-04, BR-ADM-05 · J6

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0403-01 Backend contract and persistence | Full-stack | 8 | US-0401, US-0402, US-1301 |
| T-0403-02 UI and data wiring | Full-stack | 7 | T-0403-01 |
| T-0403-03 Integration, accessibility and regression | Full-stack | 5 | T-0403-02 |

**T-0403-01 — Backend contract and persistence**
- ST-0403-01-01 Implement schema, persistence and use case
- ST-0403-01-02 Add the contract operation and error mapping
- ST-0403-01-03 Integration tests for the server behaviour

**T-0403-02 — UI and data wiring**
- ST-0403-02-01 Build the screens, states and validation
- ST-0403-02-02 Wire the generated client and session
- ST-0403-02-03 Preserve input on recoverable errors

**T-0403-03 — Integration, accessibility and regression**
- ST-0403-03-01 Add component and journey tests
- ST-0403-03-02 Run keyboard and screen-reader checks
- ST-0403-03-03 Add regression coverage for the story

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0403.*

### US-0404 — Quote persistence and hold binding

P1 · 3 pts · Backend · SP-6 · Not started · Feature F-04-04

*Traces:* FR-FARE-04, BR-FARE-02, BR-FARE-05 · J2

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0404-01 Domain model and persistence | Backend | 5 | US-0402, US-0601 |
| T-0404-02 Application service and HTTP contract | Backend | 4 | T-0404-01 |
| T-0404-03 Verification and operability | Backend | 3 | T-0404-02 |

**T-0404-01 — Domain model and persistence**
- ST-0404-01-01 Define validation and invariants for the story scope
- ST-0404-01-02 Implement repository/query with the approved indexes
- ST-0404-01-03 Unit and replica-set integration tests for the invariant

**T-0404-02 — Application service and HTTP contract**
- ST-0404-02-01 Implement use case and authorization policy
- ST-0404-02-02 Add request/response schemas to the contract package
- ST-0404-02-03 Map failures to the approved problem codes

**T-0404-03 — Verification and operability**
- ST-0404-03-01 Cover happy, failure and permission paths
- ST-0404-03-02 Add metrics, logs and audit hooks
- ST-0404-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0404.*

## E-05 — Trip search, availability and seat map

### US-0501 — Station autocomplete

P0 · 3 pts · Full-stack · SP-2 · Not started · Feature F-05-01

*Traces:* FR-SRCH-06, NFR-PERF-01, NFR-UX-03 · J1

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0501-01 Backend contract and persistence | Full-stack | 5 | US-0301, US-1302 |
| T-0501-02 UI and data wiring | Full-stack | 4 | T-0501-01 |
| T-0501-03 Integration, accessibility and regression | Full-stack | 3 | T-0501-02 |

**T-0501-01 — Backend contract and persistence**
- ST-0501-01-01 Implement schema, persistence and use case
- ST-0501-01-02 Add the contract operation and error mapping
- ST-0501-01-03 Integration tests for the server behaviour

**T-0501-02 — UI and data wiring**
- ST-0501-02-01 Build the screens, states and validation
- ST-0501-02-02 Wire the generated client and session
- ST-0501-02-03 Preserve input on recoverable errors

**T-0501-03 — Integration, accessibility and regression**
- ST-0501-03-01 Add component and journey tests
- ST-0501-03-02 Run keyboard and screen-reader checks
- ST-0501-03-03 Add regression coverage for the story

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0501.*

### US-0502 — Trip search API with filters and honest availability

P0 · 8 pts · Backend · SP-4 · Not started · Feature F-05-02

*Traces:* FR-SRCH-01, FR-SRCH-02, FR-SRCH-03, FR-SRCH-04, FR-SRCH-05, FR-SRCH-11, NFR-PERF-01, BR-TRIP-06, BR-ROUTE-02, BR-INV-05, BR-OPS-01 · J1

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0502-01 Domain model and persistence | Backend | 13 | US-0306, US-0307, US-0402 |
| T-0502-02 Application service and HTTP contract | Backend | 11 | T-0502-01 |
| T-0502-03 Verification and operability | Backend | 8 | T-0502-02 |

**T-0502-01 — Domain model and persistence**
- ST-0502-01-01 Define validation and invariants for the story scope
- ST-0502-01-02 Implement repository/query with the approved indexes
- ST-0502-01-03 Unit and replica-set integration tests for the invariant

**T-0502-02 — Application service and HTTP contract**
- ST-0502-02-01 Implement use case and authorization policy
- ST-0502-02-02 Add request/response schemas to the contract package
- ST-0502-02-03 Map failures to the approved problem codes

**T-0502-03 — Verification and operability**
- ST-0502-03-01 Cover happy, failure and permission paths
- ST-0502-03-02 Add metrics, logs and audit hooks
- ST-0502-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0502.*

### US-0503 — Search results and filters UI

P0 · 5 pts · Frontend · SP-4 · Not started · Feature F-05-02

*Traces:* FR-SRCH-03, FR-SRCH-04, FR-SRCH-07, NFR-UX-01, NFR-UX-04, NFR-UX-06, NFR-CMP-02, BR-OPS-01 · J1

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0503-01 Components and states | Frontend | 8 | US-0502, US-1301, US-1302 |
| T-0503-02 Data and session wiring | Frontend | 7 | T-0503-01 |
| T-0503-03 Accessibility and end-to-end coverage | Frontend | 5 | T-0503-02 |

**T-0503-01 — Components and states**
- ST-0503-01-01 Build the components and layouts
- ST-0503-01-02 Cover loading, empty, error and success states
- ST-0503-01-03 Apply design tokens and responsive rules

**T-0503-02 — Data and session wiring**
- ST-0503-02-01 Wire the generated client and cache
- ST-0503-02-02 Handle session expiry and retry safely
- ST-0503-02-03 Add validation and typed problem rendering

**T-0503-03 — Accessibility and end-to-end coverage**
- ST-0503-03-01 Keyboard and screen-reader checks
- ST-0503-03-02 Automated accessibility check
- ST-0503-03-03 Add the journey or component regression test

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0503.*

### US-0504 — Segment availability API

P0 · 5 pts · Backend · SP-4 · Not started · Feature F-05-03

*Traces:* FR-SRCH-11, FR-SEAT-02, NFR-PERF-02, NFR-DAT-04, BR-INV-02, BR-INV-05, BR-INV-07 · J1, J2

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0504-01 Domain model and persistence | Backend | 8 | US-0307 |
| T-0504-02 Application service and HTTP contract | Backend | 7 | T-0504-01 |
| T-0504-03 Verification and operability | Backend | 5 | T-0504-02 |

**T-0504-01 — Domain model and persistence**
- ST-0504-01-01 Define validation and invariants for the story scope
- ST-0504-01-02 Implement repository/query with the approved indexes
- ST-0504-01-03 Unit and replica-set integration tests for the invariant

**T-0504-02 — Application service and HTTP contract**
- ST-0504-02-01 Implement use case and authorization policy
- ST-0504-02-02 Add request/response schemas to the contract package
- ST-0504-02-03 Map failures to the approved problem codes

**T-0504-03 — Verification and operability**
- ST-0504-03-01 Cover happy, failure and permission paths
- ST-0504-03-02 Add metrics, logs and audit hooks
- ST-0504-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0504.*

### US-0505 — Seat map API

P1 · 5 pts · Backend · SP-4 · Not started · Feature F-05-03

*Traces:* FR-SEAT-07, NFR-PERF-02, BR-SEAT-06, BR-SEAT-07 · J2

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0505-01 Domain model and persistence | Backend | 8 | US-0504, US-0307 |
| T-0505-02 Application service and HTTP contract | Backend | 7 | T-0505-01 |
| T-0505-03 Verification and operability | Backend | 5 | T-0505-02 |

**T-0505-01 — Domain model and persistence**
- ST-0505-01-01 Define validation and invariants for the story scope
- ST-0505-01-02 Implement repository/query with the approved indexes
- ST-0505-01-03 Unit and replica-set integration tests for the invariant

**T-0505-02 — Application service and HTTP contract**
- ST-0505-02-01 Implement use case and authorization policy
- ST-0505-02-02 Add request/response schemas to the contract package
- ST-0505-02-03 Map failures to the approved problem codes

**T-0505-03 — Verification and operability**
- ST-0505-03-01 Cover happy, failure and permission paths
- ST-0505-03-02 Add metrics, logs and audit hooks
- ST-0505-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0505.*

## E-06 — Holds and inventory integrity

### US-0601 — Atomic all-or-nothing hold placement

P0 · 13 pts · Backend · SP-5 · Not started · Feature F-06-01

*Traces:* FR-SEAT-03, FR-SEAT-04, NFR-DAT-01, NFR-DAT-04, BR-HOLD-01, BR-HOLD-02, BR-HOLD-05, BR-HOLD-08, BR-INV-01, BR-INV-04, BR-SEAT-01 · J2

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0601-01 Conditional seat claim | Backend | 10 | US-0504, US-0207, US-0104 |
| T-0601-02 Multi-seat orchestration and compensation | Backend | 8 | T-0601-01 |
| T-0601-03 Hold document, pricing and idempotency | Backend | 7 | T-0601-02 |
| T-0601-04 Contention and failure-injection tests | Backend | 7 | T-0601-03 |

**T-0601-01 — Conditional seat claim**
- ST-0601-01-01 Model the allocation interval and overlap predicate
- ST-0601-01-02 Implement updateOne with fromSeq/toSeq guard
- ST-0601-01-03 Prove adjacent/overlap boundary cases

**T-0601-02 — Multi-seat orchestration and compensation**
- ST-0601-02-01 Order claims deterministically to avoid deadlock
- ST-0601-02-02 Compensate prior claims on any conflict
- ST-0601-02-03 Return a typed SEAT_UNAVAILABLE without partial state

**T-0601-03 — Hold document, pricing and idempotency**
- ST-0601-03-01 Persist hold, items, total and blockingUntil
- ST-0601-03-02 Bind quote and expiry
- ST-0601-03-03 Replay by Idempotency-Key

**T-0601-04 — Contention and failure-injection tests**
- ST-0601-04-01 Two-buyer last-seat race
- ST-0601-04-02 Crash between claims and compensation
- ST-0601-04-03 Evidence report

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0601.*

### US-0602 — Hold retrieval and explicit release

P0 · 3 pts · Backend · SP-5 · Not started · Feature F-06-02

*Traces:* FR-SEAT-05, BR-HOLD-03, BR-HOLD-04, BR-HOLD-05 · J2

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0602-01 Domain model and persistence | Backend | 5 | US-0601 |
| T-0602-02 Application service and HTTP contract | Backend | 4 | T-0602-01 |
| T-0602-03 Verification and operability | Backend | 3 | T-0602-02 |

**T-0602-01 — Domain model and persistence**
- ST-0602-01-01 Define validation and invariants for the story scope
- ST-0602-01-02 Implement repository/query with the approved indexes
- ST-0602-01-03 Unit and replica-set integration tests for the invariant

**T-0602-02 — Application service and HTTP contract**
- ST-0602-02-01 Implement use case and authorization policy
- ST-0602-02-02 Add request/response schemas to the contract package
- ST-0602-02-03 Map failures to the approved problem codes

**T-0602-03 — Verification and operability**
- ST-0602-03-01 Cover happy, failure and permission paths
- ST-0602-03-02 Add metrics, logs and audit hooks
- ST-0602-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0602.*

### US-0603 — Read-time hold expiry and cleanup sweeper

P0 · 5 pts · Backend · SP-5 · Not started · Feature F-06-02

*Traces:* FR-SEAT-05, NFR-DAT-04, BR-HOLD-03, BR-HOLD-04, BR-HOLD-07 · J2

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0603-01 Domain model and persistence | Backend | 8 | US-0601 |
| T-0603-02 Application service and HTTP contract | Backend | 7 | T-0603-01 |
| T-0603-03 Verification and operability | Backend | 5 | T-0603-02 |

**T-0603-01 — Domain model and persistence**
- ST-0603-01-01 Define validation and invariants for the story scope
- ST-0603-01-02 Implement repository/query with the approved indexes
- ST-0603-01-03 Unit and replica-set integration tests for the invariant

**T-0603-02 — Application service and HTTP contract**
- ST-0603-02-01 Implement use case and authorization policy
- ST-0603-02-02 Add request/response schemas to the contract package
- ST-0603-02-03 Map failures to the approved problem codes

**T-0603-03 — Verification and operability**
- ST-0603-03-01 Cover happy, failure and permission paths
- ST-0603-03-02 Add metrics, logs and audit hooks
- ST-0603-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0603.*

### US-0604 — Automatic seat assignment

P0 · 5 pts · Backend · SP-5 · Not started · Feature F-06-03

*Traces:* FR-SEAT-06, FR-SEAT-09, NFR-DAT-01, BR-SEAT-07 · J2

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0604-01 Domain model and persistence | Backend | 8 | US-0601, US-0504 |
| T-0604-02 Application service and HTTP contract | Backend | 7 | T-0604-01 |
| T-0604-03 Verification and operability | Backend | 5 | T-0604-02 |

**T-0604-01 — Domain model and persistence**
- ST-0604-01-01 Define validation and invariants for the story scope
- ST-0604-01-02 Implement repository/query with the approved indexes
- ST-0604-01-03 Unit and replica-set integration tests for the invariant

**T-0604-02 — Application service and HTTP contract**
- ST-0604-02-01 Implement use case and authorization policy
- ST-0604-02-02 Add request/response schemas to the contract package
- ST-0604-02-03 Map failures to the approved problem codes

**T-0604-03 — Verification and operability**
- ST-0604-03-01 Cover happy, failure and permission paths
- ST-0604-03-02 Add metrics, logs and audit hooks
- ST-0604-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0604.*

### US-0605 — Concurrency and contention test suite

P0 · 5 pts · QA · SP-5 · Not started · Feature F-06-04

*Traces:* NFR-DAT-01, NFR-MNT-01, BR-SEAT-01 · J2

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0605-01 Test design and data | QA | 8 | US-0601 |
| T-0605-02 Automation | QA | 7 | T-0605-01 |
| T-0605-03 Evidence and regression | QA | 5 | T-0605-02 |

**T-0605-01 — Test design and data**
- ST-0605-01-01 Write the scenario matrix from acceptance criteria
- ST-0605-01-02 Create deterministic seeded data
- ST-0605-01-03 Define pass, fail and evidence rules

**T-0605-02 — Automation**
- ST-0605-02-01 Implement the automated tests
- ST-0605-02-02 Integrate into the pipeline at the right cadence
- ST-0605-02-03 Record artefacts and correlation ids

**T-0605-03 — Evidence and regression**
- ST-0605-03-01 Triage findings with severity and owner
- ST-0605-03-02 Publish the evidence report
- ST-0605-03-03 Add permanent regression coverage

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0605.*

## E-07 — Booking and passenger management

### US-0701 — Booking creation with passenger validation

P0 · 8 pts · Backend · SP-5 · Not started · Feature F-07-01

*Traces:* FR-BOOK-01, FR-BOOK-02, FR-BOOK-03, FR-BOOK-04, FR-BOOK-05, FR-BOOK-07, FR-BOOK-08, FR-BOOK-11, NFR-DAT-02, BR-BOOK-03, BR-BOOK-04, BR-BOOK-09, BR-BOOK-10, BR-BOOK-14, BR-BOOK-15, BR-BOOK-16 · J2

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0701-01 Domain model and persistence | Backend | 13 | US-0601, US-0602, US-0402, US-0204 |
| T-0701-02 Application service and HTTP contract | Backend | 11 | T-0701-01 |
| T-0701-03 Verification and operability | Backend | 8 | T-0701-02 |

**T-0701-01 — Domain model and persistence**
- ST-0701-01-01 Define validation and invariants for the story scope
- ST-0701-01-02 Implement repository/query with the approved indexes
- ST-0701-01-03 Unit and replica-set integration tests for the invariant

**T-0701-02 — Application service and HTTP contract**
- ST-0701-02-01 Implement use case and authorization policy
- ST-0701-02-02 Add request/response schemas to the contract package
- ST-0701-02-03 Map failures to the approved problem codes

**T-0701-03 — Verification and operability**
- ST-0701-03-01 Cover happy, failure and permission paths
- ST-0701-03-02 Add metrics, logs and audit hooks
- ST-0701-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0701.*

### US-0702 — Exactly-once confirmation, PNR and ticket enqueue

P0 · 13 pts · Backend · SP-8 · Not started · Feature F-07-02

*Traces:* FR-BOOK-06, FR-BOOK-09, FR-PAY-06, FR-TKT-01, NFR-DAT-02, NFR-PERF-03, BR-BOOK-06, BR-BOOK-11, BR-BOOK-13, BR-PAY-01, BR-TKT-05 · J2, J3

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0702-01 Confirmation transaction orchestration | Backend | 18 | US-0701, US-0803, US-0901 |
| T-0702-02 PNR generation and uniqueness | Backend | 10 | T-0702-01 |
| T-0702-03 Ticket enqueue and outbox | Backend | 12 | T-0702-02 |
| T-0702-04 Failure injection and compensation handoff | Backend | 12 | T-0702-03 |

**T-0702-01 — Confirmation transaction orchestration**
- ST-0702-01-01 Load and validate payment evidence
- ST-0702-01-02 Confirm items and consume hold in one transaction
- ST-0702-01-03 Roll back on any item failure

**T-0702-02 — PNR generation and uniqueness**
- ST-0702-02-01 Generate non-reusable PNR
- ST-0702-02-02 Enforce unique index and retry policy
- ST-0702-02-03 Never reassign after cancellation

**T-0702-03 — Ticket enqueue and outbox**
- ST-0702-03-01 Write TicketIssued events in-transaction
- ST-0702-03-02 Ensure replay emits no second set
- ST-0702-03-03 Wire consumer idempotency

**T-0702-04 — Failure injection and compensation handoff**
- ST-0702-04-01 Fail after capture and before commit
- ST-0702-04-02 Assert compensation trigger
- ST-0702-04-03 Alert and audit evidence

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0702.*

### US-0703 — Booking detail and PNR-plus-contact lookup

P0 · 5 pts · Backend · SP-5 · Not started · Feature F-07-03

*Traces:* FR-BOOK-10, NFR-SEC-04, BR-BOOK-06 · J2, J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0703-01 Domain model and persistence | Backend | 8 | US-0701 |
| T-0703-02 Application service and HTTP contract | Backend | 7 | T-0703-01 |
| T-0703-03 Verification and operability | Backend | 5 | T-0703-02 |

**T-0703-01 — Domain model and persistence**
- ST-0703-01-01 Define validation and invariants for the story scope
- ST-0703-01-02 Implement repository/query with the approved indexes
- ST-0703-01-03 Unit and replica-set integration tests for the invariant

**T-0703-02 — Application service and HTTP contract**
- ST-0703-02-01 Implement use case and authorization policy
- ST-0703-02-02 Add request/response schemas to the contract package
- ST-0703-02-03 Map failures to the approved problem codes

**T-0703-03 — Verification and operability**
- ST-0703-03-01 Cover happy, failure and permission paths
- ST-0703-03-02 Add metrics, logs and audit hooks
- ST-0703-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0703.*

### US-0704 — My bookings list and detail

P0 · 5 pts · Frontend · SP-6 · Not started · Feature F-07-03

*Traces:* FR-BOOK-10, NFR-UX-01, NFR-UX-04 · J2

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0704-01 Components and states | Frontend | 8 | US-0703, US-1302 |
| T-0704-02 Data and session wiring | Frontend | 7 | T-0704-01 |
| T-0704-03 Accessibility and end-to-end coverage | Frontend | 5 | T-0704-02 |

**T-0704-01 — Components and states**
- ST-0704-01-01 Build the components and layouts
- ST-0704-01-02 Cover loading, empty, error and success states
- ST-0704-01-03 Apply design tokens and responsive rules

**T-0704-02 — Data and session wiring**
- ST-0704-02-01 Wire the generated client and cache
- ST-0704-02-02 Handle session expiry and retry safely
- ST-0704-02-03 Add validation and typed problem rendering

**T-0704-03 — Accessibility and end-to-end coverage**
- ST-0704-03-01 Keyboard and screen-reader checks
- ST-0704-03-02 Automated accessibility check
- ST-0704-03-03 Add the journey or component regression test

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0704.*

### US-0705 — Checkout funnel: passengers, review and payment handoff

P0 · 13 pts · Frontend · SP-6 · Not started · Feature F-07-04

*Traces:* FR-BOOK-01, FR-BOOK-02, FR-BOOK-03, FR-BOOK-04, FR-BOOK-05, NFR-UX-01, NFR-UX-04, NFR-UX-05, BR-FARE-03, BR-BOOK-16 · J2

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0705-01 Components and states | Frontend | 21 | US-0701, US-0601, US-0802, US-1301, US-1302 |
| T-0705-02 Data and session wiring | Frontend | 18 | T-0705-01 |
| T-0705-03 Accessibility and end-to-end coverage | Frontend | 13 | T-0705-02 |

**T-0705-01 — Components and states**
- ST-0705-01-01 Build the components and layouts
- ST-0705-01-02 Cover loading, empty, error and success states
- ST-0705-01-03 Apply design tokens and responsive rules

**T-0705-02 — Data and session wiring**
- ST-0705-02-01 Wire the generated client and cache
- ST-0705-02-02 Handle session expiry and retry safely
- ST-0705-02-03 Add validation and typed problem rendering

**T-0705-03 — Accessibility and end-to-end coverage**
- ST-0705-03-01 Keyboard and screen-reader checks
- ST-0705-03-02 Automated accessibility check
- ST-0705-03-03 Add the journey or component regression test

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0705.*

### US-0706 — Abandoned checkout resume

P1 · 3 pts · Frontend · SP-7 · Not started · Feature F-07-03

*Traces:* FR-BOOK-15, NFR-UX-05, BR-HOLD-05 · J2

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0706-01 Components and states | Frontend | 5 | US-0705 |
| T-0706-02 Data and session wiring | Frontend | 4 | T-0706-01 |
| T-0706-03 Accessibility and end-to-end coverage | Frontend | 3 | T-0706-02 |

**T-0706-01 — Components and states**
- ST-0706-01-01 Build the components and layouts
- ST-0706-01-02 Cover loading, empty, error and success states
- ST-0706-01-03 Apply design tokens and responsive rules

**T-0706-02 — Data and session wiring**
- ST-0706-02-01 Wire the generated client and cache
- ST-0706-02-02 Handle session expiry and retry safely
- ST-0706-02-03 Add validation and typed problem rendering

**T-0706-03 — Accessibility and end-to-end coverage**
- ST-0706-03-01 Keyboard and screen-reader checks
- ST-0706-03-02 Automated accessibility check
- ST-0706-03-03 Add the journey or component regression test

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0706.*

## E-08 — Payments

### US-0801 — Payment gateway adapter and sandbox certification

P0 · 8 pts · Backend · SP-6 · Blocked (Q-27) · Feature F-08-01

*Traces:* FR-PAY-01, FR-PAY-03, FR-PAY-08, NFR-SEC-02, BR-PAY-02, BR-PAY-04 · J2

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0801-01 Domain model and persistence | Backend | 13 | US-0105 |
| T-0801-02 Application service and HTTP contract | Backend | 11 | T-0801-01 |
| T-0801-03 Verification and operability | Backend | 8 | T-0801-02 |

**T-0801-01 — Domain model and persistence**
- ST-0801-01-01 Define validation and invariants for the story scope
- ST-0801-01-02 Implement repository/query with the approved indexes
- ST-0801-01-03 Unit and replica-set integration tests for the invariant

**T-0801-02 — Application service and HTTP contract**
- ST-0801-02-01 Implement use case and authorization policy
- ST-0801-02-02 Add request/response schemas to the contract package
- ST-0801-02-03 Map failures to the approved problem codes

**T-0801-03 — Verification and operability**
- ST-0801-03-01 Cover happy, failure and permission paths
- ST-0801-03-02 Add metrics, logs and audit hooks
- ST-0801-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0801.*

### US-0802 — Payment initiation and hosted handoff

P0 · 8 pts · Backend · SP-6 · Blocked (Q-27) · Feature F-08-02

*Traces:* FR-PAY-01, FR-PAY-02, FR-PAY-03, NFR-SEC-02, BR-PAY-05, BR-PAY-06, BR-PAY-10 · J2

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0802-01 Domain model and persistence | Backend | 13 | US-0801, US-0701 |
| T-0802-02 Application service and HTTP contract | Backend | 11 | T-0802-01 |
| T-0802-03 Verification and operability | Backend | 8 | T-0802-02 |

**T-0802-01 — Domain model and persistence**
- ST-0802-01-01 Define validation and invariants for the story scope
- ST-0802-01-02 Implement repository/query with the approved indexes
- ST-0802-01-03 Unit and replica-set integration tests for the invariant

**T-0802-02 — Application service and HTTP contract**
- ST-0802-02-01 Implement use case and authorization policy
- ST-0802-02-02 Add request/response schemas to the contract package
- ST-0802-02-03 Map failures to the approved problem codes

**T-0802-03 — Verification and operability**
- ST-0802-03-01 Cover happy, failure and permission paths
- ST-0802-03-02 Add metrics, logs and audit hooks
- ST-0802-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0802.*

### US-0803 — Signed webhook, authoritative verification and deduplication

P0 · 13 pts · Backend · SP-7 · Blocked (Q-27) · Feature F-08-03

*Traces:* FR-PAY-04, FR-PAY-05, NFR-DAT-02, BR-PAY-02, BR-PAY-03, BR-PAY-11 · J2

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0803-01 Signature verification and raw body handling | Backend | 14 | US-0801, US-0802 |
| T-0803-02 Event deduplication store | Backend | 10 | T-0803-01 |
| T-0803-03 Authoritative status and state machine | Backend | 14 | T-0803-02 |
| T-0803-04 Adversarial replay and forgery tests | Backend | 14 | T-0803-03 |

**T-0803-01 — Signature verification and raw body handling**
- ST-0803-01-01 Verify before parsing into domain objects
- ST-0803-01-02 Reject unsigned and stale events
- ST-0803-01-03 Never log secrets or full payloads

**T-0803-02 — Event deduplication store**
- ST-0803-02-01 Unique gateway event id
- ST-0803-02-02 At-most-once effect with replay-safe response
- ST-0803-02-03 Retention aligned to Q-86

**T-0803-03 — Authoritative status and state machine**
- ST-0803-03-01 Look up ambiguous status
- ST-0803-03-02 Apply only valid payment transitions
- ST-0803-03-03 Never infer success from silence

**T-0803-04 — Adversarial replay and forgery tests**
- ST-0803-04-01 Duplicate, reordered, forged and delayed events
- ST-0803-04-02 Concurrent duplicate delivery
- ST-0803-04-03 Evidence report

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0803.*

### US-0804 — Payment failure, timeout and expiry handling

P0 · 5 pts · Backend · SP-7 · Blocked (Q-27) · Feature F-08-03

*Traces:* FR-PAY-05, FR-PAY-07, BR-PAY-10, BR-HOLD-07 · J2

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0804-01 Domain model and persistence | Backend | 8 | US-0803, US-0603 |
| T-0804-02 Application service and HTTP contract | Backend | 7 | T-0804-01 |
| T-0804-03 Verification and operability | Backend | 5 | T-0804-02 |

**T-0804-01 — Domain model and persistence**
- ST-0804-01-01 Define validation and invariants for the story scope
- ST-0804-01-02 Implement repository/query with the approved indexes
- ST-0804-01-03 Unit and replica-set integration tests for the invariant

**T-0804-02 — Application service and HTTP contract**
- ST-0804-02-01 Implement use case and authorization policy
- ST-0804-02-02 Add request/response schemas to the contract package
- ST-0804-02-03 Map failures to the approved problem codes

**T-0804-03 — Verification and operability**
- ST-0804-03-01 Cover happy, failure and permission paths
- ST-0804-03-02 Add metrics, logs and audit hooks
- ST-0804-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0804.*

### US-0805 — Post-capture compensation refund

P0 · 8 pts · Backend · SP-9 · Not started · Feature F-08-04

*Traces:* FR-PAY-06, FR-REF-01, NFR-DAT-03, BR-PAY-09 · J2, J5

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0805-01 Domain model and persistence | Backend | 13 | US-0803, US-1003 |
| T-0805-02 Application service and HTTP contract | Backend | 11 | T-0805-01 |
| T-0805-03 Verification and operability | Backend | 8 | T-0805-02 |

**T-0805-01 — Domain model and persistence**
- ST-0805-01-01 Define validation and invariants for the story scope
- ST-0805-01-02 Implement repository/query with the approved indexes
- ST-0805-01-03 Unit and replica-set integration tests for the invariant

**T-0805-02 — Application service and HTTP contract**
- ST-0805-02-01 Implement use case and authorization policy
- ST-0805-02-02 Add request/response schemas to the contract package
- ST-0805-02-03 Map failures to the approved problem codes

**T-0805-03 — Verification and operability**
- ST-0805-03-01 Cover happy, failure and permission paths
- ST-0805-03-02 Add metrics, logs and audit hooks
- ST-0805-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0805.*

### US-0806 — Payment receipt and invoice

P1 · 3 pts · Backend · SP-8 · Not started · Feature F-08-05

*Traces:* FR-PAY-09, NFR-PRV-05 · J3

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0806-01 Domain model and persistence | Backend | 5 | US-0803, US-0902 |
| T-0806-02 Application service and HTTP contract | Backend | 4 | T-0806-01 |
| T-0806-03 Verification and operability | Backend | 3 | T-0806-02 |

**T-0806-01 — Domain model and persistence**
- ST-0806-01-01 Define validation and invariants for the story scope
- ST-0806-01-02 Implement repository/query with the approved indexes
- ST-0806-01-03 Unit and replica-set integration tests for the invariant

**T-0806-02 — Application service and HTTP contract**
- ST-0806-02-01 Implement use case and authorization policy
- ST-0806-02-02 Add request/response schemas to the contract package
- ST-0806-02-03 Map failures to the approved problem codes

**T-0806-03 — Verification and operability**
- ST-0806-03-01 Cover happy, failure and permission paths
- ST-0806-03-02 Add metrics, logs and audit hooks
- ST-0806-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0806.*

## E-09 — Ticket issuance, delivery and verification

### US-0901 — Ticket issuance and signed verification code

P0 · 8 pts · Backend · SP-7 · Not started · Feature F-09-01

*Traces:* FR-TKT-01, FR-TKT-03, NFR-SEC-08, BR-TKT-05, BR-TKT-06 · J3

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0901-01 Domain model and persistence | Backend | 13 | US-0701 |
| T-0901-02 Application service and HTTP contract | Backend | 11 | T-0901-01 |
| T-0901-03 Verification and operability | Backend | 8 | T-0901-02 |

**T-0901-01 — Domain model and persistence**
- ST-0901-01-01 Define validation and invariants for the story scope
- ST-0901-01-02 Implement repository/query with the approved indexes
- ST-0901-01-03 Unit and replica-set integration tests for the invariant

**T-0901-02 — Application service and HTTP contract**
- ST-0901-02-01 Implement use case and authorization policy
- ST-0901-02-02 Add request/response schemas to the contract package
- ST-0901-02-03 Map failures to the approved problem codes

**T-0901-03 — Verification and operability**
- ST-0901-03-01 Cover happy, failure and permission paths
- ST-0901-03-02 Add metrics, logs and audit hooks
- ST-0901-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0901.*

### US-0902 — Ticket delivery by account, PDF, email and SMS link

P0 · 5 pts · Full-stack · SP-8 · Not started · Feature F-09-02

*Traces:* FR-TKT-02, NFR-UX-04, BR-TKT-03 · J3

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0902-01 Backend contract and persistence | Full-stack | 8 | US-0901, US-1101, US-1102 |
| T-0902-02 UI and data wiring | Full-stack | 7 | T-0902-01 |
| T-0902-03 Integration, accessibility and regression | Full-stack | 5 | T-0902-02 |

**T-0902-01 — Backend contract and persistence**
- ST-0902-01-01 Implement schema, persistence and use case
- ST-0902-01-02 Add the contract operation and error mapping
- ST-0902-01-03 Integration tests for the server behaviour

**T-0902-02 — UI and data wiring**
- ST-0902-02-01 Build the screens, states and validation
- ST-0902-02-02 Wire the generated client and session
- ST-0902-02-03 Preserve input on recoverable errors

**T-0902-03 — Integration, accessibility and regression**
- ST-0902-03-01 Add component and journey tests
- ST-0902-03-02 Run keyboard and screen-reader checks
- ST-0902-03-03 Add regression coverage for the story

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0902.*

### US-0903 — Verification API, single use and scan audit

P0 · 8 pts · Backend · SP-7 · Not started · Feature F-09-03

*Traces:* FR-TKT-04, FR-TKT-05, FR-TKT-06, FR-TKT-10, NFR-DAT-05, NFR-PERF-04, BR-TKT-02, BR-TKT-04, BR-TKT-07, BR-TKT-09 · J4

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0903-01 Domain model and persistence | Backend | 13 | US-0901, US-0207 |
| T-0903-02 Application service and HTTP contract | Backend | 11 | T-0903-01 |
| T-0903-03 Verification and operability | Backend | 8 | T-0903-02 |

**T-0903-01 — Domain model and persistence**
- ST-0903-01-01 Define validation and invariants for the story scope
- ST-0903-01-02 Implement repository/query with the approved indexes
- ST-0903-01-03 Unit and replica-set integration tests for the invariant

**T-0903-02 — Application service and HTTP contract**
- ST-0903-02-01 Implement use case and authorization policy
- ST-0903-02-02 Add request/response schemas to the contract package
- ST-0903-02-03 Map failures to the approved problem codes

**T-0903-03 — Verification and operability**
- ST-0903-03-01 Cover happy, failure and permission paths
- ST-0903-03-02 Add metrics, logs and audit hooks
- ST-0903-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0903.*

### US-0904 — Examiner verification screen for staff devices

P0 · 8 pts · Frontend · SP-7 · Not started · Feature F-09-04

*Traces:* FR-TKT-04, FR-TKT-08, NFR-UX-02, NFR-UX-03, NFR-UX-04, NFR-PERF-04, BR-TKT-03 · J4

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0904-01 Components and states | Frontend | 13 | US-0903, US-1301, US-1302 |
| T-0904-02 Data and session wiring | Frontend | 11 | T-0904-01 |
| T-0904-03 Accessibility and end-to-end coverage | Frontend | 8 | T-0904-02 |

**T-0904-01 — Components and states**
- ST-0904-01-01 Build the components and layouts
- ST-0904-01-02 Cover loading, empty, error and success states
- ST-0904-01-03 Apply design tokens and responsive rules

**T-0904-02 — Data and session wiring**
- ST-0904-02-01 Wire the generated client and cache
- ST-0904-02-02 Handle session expiry and retry safely
- ST-0904-02-03 Add validation and typed problem rendering

**T-0904-03 — Accessibility and end-to-end coverage**
- ST-0904-03-01 Keyboard and screen-reader checks
- ST-0904-03-02 Automated accessibility check
- ST-0904-03-03 Add the journey or component regression test

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0904.*

### US-0905 — Trip manifest scoped to the examiner

P0 · 5 pts · Backend · Unscheduled · Blocked (Q-87) · Feature F-09-03

*Traces:* FR-TKT-04, NFR-SEC-03 · J4

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0905-01 Domain model and persistence | Backend | 8 | US-0903, US-1202 |
| T-0905-02 Application service and HTTP contract | Backend | 7 | T-0905-01 |
| T-0905-03 Verification and operability | Backend | 5 | T-0905-02 |

**T-0905-01 — Domain model and persistence**
- ST-0905-01-01 Define validation and invariants for the story scope
- ST-0905-01-02 Implement repository/query with the approved indexes
- ST-0905-01-03 Unit and replica-set integration tests for the invariant

**T-0905-02 — Application service and HTTP contract**
- ST-0905-02-01 Implement use case and authorization policy
- ST-0905-02-02 Add request/response schemas to the contract package
- ST-0905-02-03 Map failures to the approved problem codes

**T-0905-03 — Verification and operability**
- ST-0905-03-01 Cover happy, failure and permission paths
- ST-0905-03-02 Add metrics, logs and audit hooks
- ST-0905-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0905.*

### US-0906 — Ticket reissue with a single entitlement

P1 · 5 pts · Full-stack · Unscheduled · Not started · Feature F-09-01

*Traces:* FR-TKT-09, BR-TKT-06 · J4, J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-0906-01 Backend contract and persistence | Full-stack | 8 | US-0901, US-0902 |
| T-0906-02 UI and data wiring | Full-stack | 7 | T-0906-01 |
| T-0906-03 Integration, accessibility and regression | Full-stack | 5 | T-0906-02 |

**T-0906-01 — Backend contract and persistence**
- ST-0906-01-01 Implement schema, persistence and use case
- ST-0906-01-02 Add the contract operation and error mapping
- ST-0906-01-03 Integration tests for the server behaviour

**T-0906-02 — UI and data wiring**
- ST-0906-02-01 Build the screens, states and validation
- ST-0906-02-02 Wire the generated client and session
- ST-0906-02-03 Preserve input on recoverable errors

**T-0906-03 — Integration, accessibility and regression**
- ST-0906-03-01 Add component and journey tests
- ST-0906-03-02 Run keyboard and screen-reader checks
- ST-0906-03-03 Add regression coverage for the story

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-0906.*

## E-10 — Cancellation and refunds

### US-1001 — Cancellation quote from policy and time to departure

P0 · 8 pts · Backend · SP-9 · Blocked (Q-41, Q-88) · Feature F-10-01

*Traces:* FR-CAN-02, FR-CAN-03, BR-CAN-02, BR-CAN-08, BR-REF-04 · J5

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1001-01 Domain model and persistence | Backend | 13 | US-0702, US-0401, US-1203 |
| T-1001-02 Application service and HTTP contract | Backend | 11 | T-1001-01 |
| T-1001-03 Verification and operability | Backend | 8 | T-1001-02 |

**T-1001-01 — Domain model and persistence**
- ST-1001-01-01 Define validation and invariants for the story scope
- ST-1001-01-02 Implement repository/query with the approved indexes
- ST-1001-01-03 Unit and replica-set integration tests for the invariant

**T-1001-02 — Application service and HTTP contract**
- ST-1001-02-01 Implement use case and authorization policy
- ST-1001-02-02 Add request/response schemas to the contract package
- ST-1001-02-03 Map failures to the approved problem codes

**T-1001-03 — Verification and operability**
- ST-1001-03-01 Cover happy, failure and permission paths
- ST-1001-03-02 Add metrics, logs and audit hooks
- ST-1001-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1001.*

### US-1002 — Cancellation execution, refund creation and seat release

P0 · 13 pts · Backend · SP-10 · Blocked (Q-41) · Feature F-10-02

*Traces:* FR-CAN-01, FR-CAN-04, FR-CAN-06, FR-CAN-07, FR-CAN-08, NFR-DAT-02, BR-CAN-04, BR-CAN-05, BR-CAN-10, BR-CAN-11, BR-REF-02 · J5

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1002-01 Cancellation transaction | Backend | 20 | US-1001, US-1003, US-0702 |
| T-1002-02 Idempotent cancellation outcome | Backend | 12 | T-1002-01 |
| T-1002-03 Notification and confirmation reference | Backend | 8 | T-1002-02 |
| T-1002-04 Failure injection | Backend | 12 | T-1002-03 |

**T-1002-01 — Cancellation transaction**
- ST-1002-01-01 Validate owner, state and cut-off
- ST-1002-01-02 Cancel booking and create cancellation/refund together
- ST-1002-01-03 Release allocations at commit

**T-1002-02 — Idempotent cancellation outcome**
- ST-1002-02-01 Replay returns prior cancellation
- ST-1002-02-02 No second refund per scope
- ST-1002-02-03 Correct conflict codes

**T-1002-03 — Notification and confirmation reference**
- ST-1002-03-01 Emit cancellation and refund events
- ST-1002-03-02 Return a stable reference
- ST-1002-03-03 Passenger next action

**T-1002-04 — Failure injection**
- ST-1002-04-01 Fail between cancel and refund
- ST-1002-04-02 Fail after commit before response
- ST-1002-04-03 Prove exactly-once outcome

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1002.*

### US-1003 — Refund record, idempotent submission and gateway reference

P0 · 8 pts · Backend · SP-9 · Blocked (Q-41) · Feature F-10-03

*Traces:* FR-REF-01, FR-REF-02, FR-REF-04, FR-REF-05, NFR-DAT-03, BR-REF-06, BR-REF-08, BR-REF-10, BR-PAY-08 · J5

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1003-01 Refund record and uniqueness | Backend | 12 | US-0801, US-1001 |
| T-1003-02 Gateway submission and retry | Backend | 12 | T-1003-01 |
| T-1003-03 Completion and reconciliation | Backend | 8 | T-1003-02 |

**T-1003-01 — Refund record and uniqueness**
- ST-1003-01-01 Scope key and amount allocation
- ST-1003-01-02 Unique (paymentId, scopeKey)
- ST-1003-01-03 Sum-equals-total check

**T-1003-02 — Gateway submission and retry**
- ST-1003-02-01 Idempotency by refundRef
- ST-1003-02-02 Map provider outcomes
- ST-1003-02-03 Failed remains owed

**T-1003-03 — Completion and reconciliation**
- ST-1003-03-01 Require gateway reference
- ST-1003-03-02 Immutable completed state
- ST-1003-03-03 Reconciliation hook

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1003.*

### US-1004 — Refund status tracking and passenger timeline

P0 · 5 pts · Full-stack · SP-9 · Blocked (Q-41) · Feature F-10-04

*Traces:* FR-REF-03, NFR-UX-04, BR-REF-03 · J5

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1004-01 Backend contract and persistence | Full-stack | 8 | US-1003, US-1102 |
| T-1004-02 UI and data wiring | Full-stack | 7 | T-1004-01 |
| T-1004-03 Integration, accessibility and regression | Full-stack | 5 | T-1004-02 |

**T-1004-01 — Backend contract and persistence**
- ST-1004-01-01 Implement schema, persistence and use case
- ST-1004-01-02 Add the contract operation and error mapping
- ST-1004-01-03 Integration tests for the server behaviour

**T-1004-02 — UI and data wiring**
- ST-1004-02-01 Build the screens, states and validation
- ST-1004-02-02 Wire the generated client and session
- ST-1004-02-03 Preserve input on recoverable errors

**T-1004-03 — Integration, accessibility and regression**
- ST-1004-03-01 Add component and journey tests
- ST-1004-03-02 Run keyboard and screen-reader checks
- ST-1004-03-03 Add regression coverage for the story

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1004.*

### US-1005 — Refund operations, retry and reconciliation

P1 · 8 pts · Full-stack · SP-10 · Blocked (Q-41) · Feature F-10-05

*Traces:* FR-REF-07, FR-PAY-11, NFR-MNT-04, BR-REF-07 · J5, J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1005-01 Backend contract and persistence | Full-stack | 13 | US-1003, US-1204 |
| T-1005-02 UI and data wiring | Full-stack | 11 | T-1005-01 |
| T-1005-03 Integration, accessibility and regression | Full-stack | 8 | T-1005-02 |

**T-1005-01 — Backend contract and persistence**
- ST-1005-01-01 Implement schema, persistence and use case
- ST-1005-01-02 Add the contract operation and error mapping
- ST-1005-01-03 Integration tests for the server behaviour

**T-1005-02 — UI and data wiring**
- ST-1005-02-01 Build the screens, states and validation
- ST-1005-02-02 Wire the generated client and session
- ST-1005-02-03 Preserve input on recoverable errors

**T-1005-03 — Integration, accessibility and regression**
- ST-1005-03-01 Add component and journey tests
- ST-1005-03-02 Run keyboard and screen-reader checks
- ST-1005-03-03 Add regression coverage for the story

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1005.*

## E-11 — Notifications and asynchronous work

### US-1101 — Transactional outbox and dispatcher

P0 · 8 pts · Backend · SP-6 · Not started · Feature F-11-01

*Traces:* FR-NTF-01, FR-NTF-02, NFR-MNT-03, NFR-AVL-02 · J2, J3, J5

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1101-01 Domain model and persistence | Backend | 13 | US-0104, US-0105 |
| T-1101-02 Application service and HTTP contract | Backend | 11 | T-1101-01 |
| T-1101-03 Verification and operability | Backend | 8 | T-1101-02 |

**T-1101-01 — Domain model and persistence**
- ST-1101-01-01 Define validation and invariants for the story scope
- ST-1101-01-02 Implement repository/query with the approved indexes
- ST-1101-01-03 Unit and replica-set integration tests for the invariant

**T-1101-02 — Application service and HTTP contract**
- ST-1101-02-01 Implement use case and authorization policy
- ST-1101-02-02 Add request/response schemas to the contract package
- ST-1101-02-03 Map failures to the approved problem codes

**T-1101-03 — Verification and operability**
- ST-1101-03-01 Cover happy, failure and permission paths
- ST-1101-03-02 Add metrics, logs and audit hooks
- ST-1101-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1101.*

### US-1102 — Email adapter and transactional templates

P0 · 5 pts · Backend · SP-8 · Not started · Feature F-11-02

*Traces:* FR-NTF-01, FR-NTF-02, FR-NTF-03, NFR-UX-04, BR-BOOK-16 · J2, J3, J5

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1102-01 Domain model and persistence | Backend | 8 | US-1101 |
| T-1102-02 Application service and HTTP contract | Backend | 7 | T-1102-01 |
| T-1102-03 Verification and operability | Backend | 5 | T-1102-02 |

**T-1102-01 — Domain model and persistence**
- ST-1102-01-01 Define validation and invariants for the story scope
- ST-1102-01-02 Implement repository/query with the approved indexes
- ST-1102-01-03 Unit and replica-set integration tests for the invariant

**T-1102-02 — Application service and HTTP contract**
- ST-1102-02-01 Implement use case and authorization policy
- ST-1102-02-02 Add request/response schemas to the contract package
- ST-1102-02-03 Map failures to the approved problem codes

**T-1102-03 — Verification and operability**
- ST-1102-03-01 Cover happy, failure and permission paths
- ST-1102-03-02 Add metrics, logs and audit hooks
- ST-1102-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1102.*

### US-1103 — SMS adapter and short ticket link

P0 · 5 pts · Backend · SP-8 · Not started · Feature F-11-02

*Traces:* FR-NTF-01, FR-NTF-02, NFR-SEC-05 · J3

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1103-01 Domain model and persistence | Backend | 8 | US-1101 |
| T-1103-02 Application service and HTTP contract | Backend | 7 | T-1103-01 |
| T-1103-03 Verification and operability | Backend | 5 | T-1103-02 |

**T-1103-01 — Domain model and persistence**
- ST-1103-01-01 Define validation and invariants for the story scope
- ST-1103-01-02 Implement repository/query with the approved indexes
- ST-1103-01-03 Unit and replica-set integration tests for the invariant

**T-1103-02 — Application service and HTTP contract**
- ST-1103-02-01 Implement use case and authorization policy
- ST-1103-02-02 Add request/response schemas to the contract package
- ST-1103-02-03 Map failures to the approved problem codes

**T-1103-03 — Verification and operability**
- ST-1103-03-01 Cover happy, failure and permission paths
- ST-1103-03-02 Add metrics, logs and audit hooks
- ST-1103-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1103.*

### US-1104 — Delivery tracking, retry and alerting

P1 · 3 pts · Backend · SP-8 · Not started · Feature F-11-03

*Traces:* FR-NTF-07, NFR-MNT-04 · J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1104-01 Domain model and persistence | Backend | 5 | US-1102, US-1103 |
| T-1104-02 Application service and HTTP contract | Backend | 4 | T-1104-01 |
| T-1104-03 Verification and operability | Backend | 3 | T-1104-02 |

**T-1104-01 — Domain model and persistence**
- ST-1104-01-01 Define validation and invariants for the story scope
- ST-1104-01-02 Implement repository/query with the approved indexes
- ST-1104-01-03 Unit and replica-set integration tests for the invariant

**T-1104-02 — Application service and HTTP contract**
- ST-1104-02-01 Implement use case and authorization policy
- ST-1104-02-02 Add request/response schemas to the contract package
- ST-1104-02-03 Map failures to the approved problem codes

**T-1104-03 — Verification and operability**
- ST-1104-03-01 Cover happy, failure and permission paths
- ST-1104-03-02 Add metrics, logs and audit hooks
- ST-1104-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1104.*

## E-12 — Administration, audit and reporting

### US-1201 — Support console: search, masked detail and resend

P0 · 8 pts · Full-stack · SP-9 · Not started · Feature F-12-01

*Traces:* FR-ADM-05, NFR-SEC-04, NFR-PRV-01, BR-ADM-02 · J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1201-01 Backend contract and persistence | Full-stack | 13 | US-0703, US-0902, US-1204, US-1301 |
| T-1201-02 UI and data wiring | Full-stack | 11 | T-1201-01 |
| T-1201-03 Integration, accessibility and regression | Full-stack | 8 | T-1201-02 |

**T-1201-01 — Backend contract and persistence**
- ST-1201-01-01 Implement schema, persistence and use case
- ST-1201-01-02 Add the contract operation and error mapping
- ST-1201-01-03 Integration tests for the server behaviour

**T-1201-02 — UI and data wiring**
- ST-1201-02-01 Build the screens, states and validation
- ST-1201-02-02 Wire the generated client and session
- ST-1201-02-03 Preserve input on recoverable errors

**T-1201-03 — Integration, accessibility and regression**
- ST-1201-03-01 Add component and journey tests
- ST-1201-03-02 Run keyboard and screen-reader checks
- ST-1201-03-03 Add regression coverage for the story

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1201.*

### US-1202 — User, role and scope administration

P0 · 8 pts · Full-stack · SP-9 · Not started · Feature F-12-02

*Traces:* FR-ADM-04, NFR-SEC-03, NFR-SEC-04, BR-ADM-02 · J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1202-01 Backend contract and persistence | Full-stack | 13 | US-0206, US-0207, US-1204 |
| T-1202-02 UI and data wiring | Full-stack | 11 | T-1202-01 |
| T-1202-03 Integration, accessibility and regression | Full-stack | 8 | T-1202-02 |

**T-1202-01 — Backend contract and persistence**
- ST-1202-01-01 Implement schema, persistence and use case
- ST-1202-01-02 Add the contract operation and error mapping
- ST-1202-01-03 Integration tests for the server behaviour

**T-1202-02 — UI and data wiring**
- ST-1202-02-01 Build the screens, states and validation
- ST-1202-02-02 Wire the generated client and session
- ST-1202-02-03 Preserve input on recoverable errors

**T-1202-03 — Integration, accessibility and regression**
- ST-1202-03-01 Add component and journey tests
- ST-1202-03-02 Run keyboard and screen-reader checks
- ST-1202-03-03 Add regression coverage for the story

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1202.*

### US-1203 — Versioned operational configuration

P0 · 5 pts · Backend · SP-10 · Not started · Feature F-12-03

*Traces:* FR-ADM-06, NFR-MNT-05, BR-ADM-05 · J6, J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1203-01 Domain model and persistence | Backend | 8 | US-0103, US-1204 |
| T-1203-02 Application service and HTTP contract | Backend | 7 | T-1203-01 |
| T-1203-03 Verification and operability | Backend | 5 | T-1203-02 |

**T-1203-01 — Domain model and persistence**
- ST-1203-01-01 Define validation and invariants for the story scope
- ST-1203-01-02 Implement repository/query with the approved indexes
- ST-1203-01-03 Unit and replica-set integration tests for the invariant

**T-1203-02 — Application service and HTTP contract**
- ST-1203-02-01 Implement use case and authorization policy
- ST-1203-02-02 Add request/response schemas to the contract package
- ST-1203-02-03 Map failures to the approved problem codes

**T-1203-03 — Verification and operability**
- ST-1203-03-01 Cover happy, failure and permission paths
- ST-1203-03-02 Add metrics, logs and audit hooks
- ST-1203-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1203.*

### US-1204 — Audit capture, integrity and search

P0 · 8 pts · Backend · SP-8 · Not started · Feature F-12-04

*Traces:* FR-AUD-01, FR-AUD-02, FR-ADM-09, NFR-PRV-01, BR-ADM-02, BR-AUD-01, BR-ADM-06 · J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1204-01 Domain model and persistence | Backend | 13 | US-0104, US-0207 |
| T-1204-02 Application service and HTTP contract | Backend | 11 | T-1204-01 |
| T-1204-03 Verification and operability | Backend | 8 | T-1204-02 |

**T-1204-01 — Domain model and persistence**
- ST-1204-01-01 Define validation and invariants for the story scope
- ST-1204-01-02 Implement repository/query with the approved indexes
- ST-1204-01-03 Unit and replica-set integration tests for the invariant

**T-1204-02 — Application service and HTTP contract**
- ST-1204-02-01 Implement use case and authorization policy
- ST-1204-02-02 Add request/response schemas to the contract package
- ST-1204-02-03 Map failures to the approved problem codes

**T-1204-03 — Verification and operability**
- ST-1204-03-01 Cover happy, failure and permission paths
- ST-1204-03-02 Add metrics, logs and audit hooks
- ST-1204-03-03 Update OpenAPI and the affected docs

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1204.*

### US-1205 — Daily sales, occupancy and refund reports

P1 · 8 pts · Full-stack · SP-11 · Not started · Feature F-12-05

*Traces:* FR-RPT-01, FR-RPT-02, FR-RPT-03, FR-ADM-07, FR-ADM-08, NFR-PERF-01, BR-INV-10 · J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1205-01 Backend contract and persistence | Full-stack | 13 | US-0702, US-1003, US-1204 |
| T-1205-02 UI and data wiring | Full-stack | 11 | T-1205-01 |
| T-1205-03 Integration, accessibility and regression | Full-stack | 8 | T-1205-02 |

**T-1205-01 — Backend contract and persistence**
- ST-1205-01-01 Implement schema, persistence and use case
- ST-1205-01-02 Add the contract operation and error mapping
- ST-1205-01-03 Integration tests for the server behaviour

**T-1205-02 — UI and data wiring**
- ST-1205-02-01 Build the screens, states and validation
- ST-1205-02-02 Wire the generated client and session
- ST-1205-02-03 Preserve input on recoverable errors

**T-1205-03 — Integration, accessibility and regression**
- ST-1205-03-01 Add component and journey tests
- ST-1205-03-02 Run keyboard and screen-reader checks
- ST-1205-03-03 Add regression coverage for the story

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1205.*

## E-13 — Passenger and staff web experience

### US-1301 — Design system, shell and accessibility baseline

P0 · 8 pts · Frontend · SP-0 · Not started · Feature F-13-01

*Traces:* NFR-UX-02, NFR-UX-03, NFR-CMP-01, NFR-CMP-02 · J1, J2, J3, J4, J5, J6, J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1301-01 Components and states | Frontend | 13 | US-0101 |
| T-1301-02 Data and session wiring | Frontend | 11 | T-1301-01 |
| T-1301-03 Accessibility and end-to-end coverage | Frontend | 8 | T-1301-02 |

**T-1301-01 — Components and states**
- ST-1301-01-01 Build the components and layouts
- ST-1301-01-02 Cover loading, empty, error and success states
- ST-1301-01-03 Apply design tokens and responsive rules

**T-1301-02 — Data and session wiring**
- ST-1301-02-01 Wire the generated client and cache
- ST-1301-02-02 Handle session expiry and retry safely
- ST-1301-02-03 Add validation and typed problem rendering

**T-1301-03 — Accessibility and end-to-end coverage**
- ST-1301-03-01 Keyboard and screen-reader checks
- ST-1301-03-02 Automated accessibility check
- ST-1301-03-03 Add the journey or component regression test

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1301.*

### US-1302 — Generated API client and problem-handling wrapper

P0 · 5 pts · Frontend · SP-0 · Not started · Feature F-13-02

*Traces:* NFR-UX-04 · J1, J2, J3, J4, J5, J6, J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1302-01 Components and states | Frontend | 8 | US-0102, US-0105 |
| T-1302-02 Data and session wiring | Frontend | 7 | T-1302-01 |
| T-1302-03 Accessibility and end-to-end coverage | Frontend | 5 | T-1302-02 |

**T-1302-01 — Components and states**
- ST-1302-01-01 Build the components and layouts
- ST-1302-01-02 Cover loading, empty, error and success states
- ST-1302-01-03 Apply design tokens and responsive rules

**T-1302-02 — Data and session wiring**
- ST-1302-02-01 Wire the generated client and cache
- ST-1302-02-02 Handle session expiry and retry safely
- ST-1302-02-03 Add validation and typed problem rendering

**T-1302-03 — Accessibility and end-to-end coverage**
- ST-1302-03-01 Keyboard and screen-reader checks
- ST-1302-03-02 Automated accessibility check
- ST-1302-03-03 Add the journey or component regression test

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1302.*

### US-1303 — Client data layer, session guard and error boundaries

P0 · 5 pts · Frontend · SP-1 · Not started · Feature F-13-03

*Traces:* NFR-UX-04, NFR-UX-05, NFR-SEC-03 · J1, J2, J5

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1303-01 Components and states | Frontend | 8 | US-1302, US-0202 |
| T-1303-02 Data and session wiring | Frontend | 7 | T-1303-01 |
| T-1303-03 Accessibility and end-to-end coverage | Frontend | 5 | T-1303-02 |

**T-1303-01 — Components and states**
- ST-1303-01-01 Build the components and layouts
- ST-1303-01-02 Cover loading, empty, error and success states
- ST-1303-01-03 Apply design tokens and responsive rules

**T-1303-02 — Data and session wiring**
- ST-1303-02-01 Wire the generated client and cache
- ST-1303-02-02 Handle session expiry and retry safely
- ST-1303-02-03 Add validation and typed problem rendering

**T-1303-03 — Accessibility and end-to-end coverage**
- ST-1303-03-01 Keyboard and screen-reader checks
- ST-1303-03-02 Automated accessibility check
- ST-1303-03-03 Add the journey or component regression test

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1303.*

## E-14 — Quality, security and performance assurance

### US-1401 — End-to-end suite for J1 to J5

P0 · 13 pts · QA · SP-11 · Not started · Feature F-14-01

*Traces:* NFR-MNT-01, BR-SEAT-01, BR-PAY-03, BR-TKT-02, BR-REF-02 · J1, J2, J3, J4, J5

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1401-01 Test design and data | QA | 21 | US-0705, US-0803, US-0904, US-1004 |
| T-1401-02 Automation | QA | 18 | T-1401-01 |
| T-1401-03 Evidence and regression | QA | 13 | T-1401-02 |

**T-1401-01 — Test design and data**
- ST-1401-01-01 Write the scenario matrix from acceptance criteria
- ST-1401-01-02 Create deterministic seeded data
- ST-1401-01-03 Define pass, fail and evidence rules

**T-1401-02 — Automation**
- ST-1401-02-01 Implement the automated tests
- ST-1401-02-02 Integrate into the pipeline at the right cadence
- ST-1401-02-03 Record artefacts and correlation ids

**T-1401-03 — Evidence and regression**
- ST-1401-03-01 Triage findings with severity and owner
- ST-1401-03-02 Publish the evidence report
- ST-1401-03-03 Add permanent regression coverage

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1401.*

### US-1402 — Threat model, authorization tests and security review

P0 · 13 pts · Tech Lead · SP-10 · Not started · Feature F-14-02

*Traces:* NFR-SEC-01, NFR-SEC-03, NFR-SEC-04, NFR-SEC-05, NFR-SEC-08, BR-PAY-04, BR-TKT-07 · J2, J4, J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1402-01 Threat model and trust boundaries | Tech Lead | 12 | US-0207, US-0803, US-0903, US-1201 |
| T-1402-02 Authorization and session attack tests | Tech Lead | 14 | T-1402-01 |
| T-1402-03 Payment and ticket forgery tests | Tech Lead | 14 | T-1402-02 |
| T-1402-04 Review, triage and sign-off | Tech Lead | 12 | T-1402-03 |

**T-1402-01 — Threat model and trust boundaries**
- ST-1402-01-01 Passenger, staff, gateway, database and job boundaries
- ST-1402-01-02 Abuse cases per journey
- ST-1402-01-03 Risk ranking

**T-1402-02 — Authorization and session attack tests**
- ST-1402-02-01 IDOR and horizontal escalation
- ST-1402-02-02 CSRF and step-up bypass
- ST-1402-02-03 Role and scope escalation

**T-1402-03 — Payment and ticket forgery tests**
- ST-1402-03-01 Replay and tamper webhooks
- ST-1402-03-02 Forge, edit and replay ticket codes
- ST-1402-03-03 Confirm no card data path

**T-1402-04 — Review, triage and sign-off**
- ST-1402-04-01 Dependency and secret scan
- ST-1402-04-02 Triage with owner and severity
- ST-1402-04-03 Release recommendation

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1402.*

### US-1403 — Load, contention and capacity validation

P0 · 8 pts · QA · SP-11 · Not started · Feature F-14-03

*Traces:* NFR-PERF-01, NFR-PERF-02, NFR-SCL-01, NFR-SCL-04, NFR-DAT-01, BR-SEAT-01 · J1, J2

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1403-01 Test design and data | QA | 13 | US-0502, US-0601, US-1501 |
| T-1403-02 Automation | QA | 11 | T-1403-01 |
| T-1403-03 Evidence and regression | QA | 8 | T-1403-02 |

**T-1403-01 — Test design and data**
- ST-1403-01-01 Write the scenario matrix from acceptance criteria
- ST-1403-01-02 Create deterministic seeded data
- ST-1403-01-03 Define pass, fail and evidence rules

**T-1403-02 — Automation**
- ST-1403-02-01 Implement the automated tests
- ST-1403-02-02 Integrate into the pipeline at the right cadence
- ST-1403-02-03 Record artefacts and correlation ids

**T-1403-03 — Evidence and regression**
- ST-1403-03-01 Triage findings with severity and owner
- ST-1403-03-02 Publish the evidence report
- ST-1403-03-03 Add permanent regression coverage

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1403.*

### US-1404 — Accessibility audit and remediation

P0 · 8 pts · Frontend · SP-10 · Not started · Feature F-14-04

*Traces:* NFR-UX-02, NFR-UX-03, NFR-CMP-02 · J1, J2, J3, J4, J5, J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1404-01 Test design and data | Frontend | 13 | US-1301, US-0503, US-0705, US-0904, US-1201 |
| T-1404-02 Automation | Frontend | 11 | T-1404-01 |
| T-1404-03 Evidence and regression | Frontend | 8 | T-1404-02 |

**T-1404-01 — Test design and data**
- ST-1404-01-01 Write the scenario matrix from acceptance criteria
- ST-1404-01-02 Create deterministic seeded data
- ST-1404-01-03 Define pass, fail and evidence rules

**T-1404-02 — Automation**
- ST-1404-02-01 Implement the automated tests
- ST-1404-02-02 Integrate into the pipeline at the right cadence
- ST-1404-02-03 Record artefacts and correlation ids

**T-1404-03 — Evidence and regression**
- ST-1404-03-01 Triage findings with severity and owner
- ST-1404-03-02 Publish the evidence report
- ST-1404-03-03 Add permanent regression coverage

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1404.*

### US-1405 — Staging UAT, regression and MVP acceptance

P0 · 8 pts · QA · SP-11 · Not started · Feature F-14-05

*Traces:* NFR-MNT-01 · J1, J2, J3, J4, J5, J6, J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1405-01 Test design and data | QA | 13 | US-1401, US-1402, US-1403, US-1404, US-1501 |
| T-1405-02 Automation | QA | 11 | T-1405-01 |
| T-1405-03 Evidence and regression | QA | 8 | T-1405-02 |

**T-1405-01 — Test design and data**
- ST-1405-01-01 Write the scenario matrix from acceptance criteria
- ST-1405-01-02 Create deterministic seeded data
- ST-1405-01-03 Define pass, fail and evidence rules

**T-1405-02 — Automation**
- ST-1405-02-01 Implement the automated tests
- ST-1405-02-02 Integrate into the pipeline at the right cadence
- ST-1405-02-03 Record artefacts and correlation ids

**T-1405-03 — Evidence and regression**
- ST-1405-03-01 Triage findings with severity and owner
- ST-1405-03-02 Publish the evidence report
- ST-1405-03-03 Add permanent regression coverage

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1405.*

## E-15 — Environments, delivery and operations

### US-1501 — Environments, topology, DNS and secrets

P0 · 8 pts · DevOps · SP-1 · Blocked (Q-72, Q-73) · Feature F-15-01

*Traces:* NFR-MNT-02, NFR-SEC-06, NFR-AVL-03 · J1, J2, J3, J4, J5, J6, J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1501-01 Vercel and Atlas topology | DevOps | 16 | US-0103 |
| T-1501-02 Secrets and environment isolation | DevOps | 8 | T-1501-01 |
| T-1501-03 Topology verification | DevOps | 8 | T-1501-02 |

**T-1501-01 — Vercel and Atlas topology**
- ST-1501-01-01 Two projects, one site, /api routing
- ST-1501-01-02 Replica set region and tier
- ST-1501-01-03 Cookie and DNS plan

**T-1501-02 — Secrets and environment isolation**
- ST-1501-02-01 Scoped secrets per environment
- ST-1501-02-02 Preview isolation
- ST-1501-02-03 Rotation procedure

**T-1501-03 — Topology verification**
- ST-1501-03-01 Cookie, webhook and cron checks
- ST-1501-03-02 Failure-mode walkthrough
- ST-1501-03-03 Evidence and runbook

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1501.*

### US-1502 — Build, deploy, migration and rollback pipeline

P0 · 8 pts · DevOps · SP-2 · Not started · Feature F-15-02

*Traces:* NFR-MNT-02 · J1, J2, J3, J4, J5, J6, J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1502-01 Build-once pipeline | DevOps | 12 | US-0102, US-1501 |
| T-1502-02 Migration gate and smoke tests | DevOps | 12 | T-1502-01 |
| T-1502-03 Rollback rehearsal | DevOps | 8 | T-1502-02 |

**T-1502-01 — Build-once pipeline**
- ST-1502-01-01 Artifact and promotion
- ST-1502-01-02 Independent web/api/jobs deploy
- ST-1502-01-03 Environment approvals

**T-1502-02 — Migration gate and smoke tests**
- ST-1502-02-01 Dry run and gated apply
- ST-1502-02-02 Post-deploy smoke suite
- ST-1502-02-03 Failure blocks promotion

**T-1502-03 — Rollback rehearsal**
- ST-1502-03-01 Application rollback
- ST-1502-03-02 Forward-only data strategy
- ST-1502-03-03 Evidence

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1502.*

### US-1503 — Backup, point-in-time recovery and restore drill

P0 · 5 pts · DevOps · SP-4 · Not started · Feature F-15-03

*Traces:* NFR-MNT-06, NFR-AVL-04 · J2, J5

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1503-01 Provision and configure | DevOps | 8 | US-1501 |
| T-1503-02 Automate | DevOps | 7 | T-1503-01 |
| T-1503-03 Verify and document | DevOps | 5 | T-1503-02 |

**T-1503-01 — Provision and configure**
- ST-1503-01-01 Provision the environment or resource
- ST-1503-01-02 Apply least-privilege configuration
- ST-1503-01-03 Document the topology and ownership

**T-1503-02 — Automate**
- ST-1503-02-01 Encode the change in the pipeline or as code
- ST-1503-02-02 Add validation and a dry run
- ST-1503-02-03 Define rollback or teardown

**T-1503-03 — Verify and document**
- ST-1503-03-01 Run the verification checklist
- ST-1503-03-02 Capture evidence and residual risk
- ST-1503-03-03 Update the runbook

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1503.*

### US-1504 — Monitoring, alerting and SLO dashboards

P0 · 5 pts · DevOps · SP-4 · Not started · Feature F-15-04

*Traces:* NFR-MNT-03, NFR-MNT-04, NFR-AVL-01 · J2, J4, J5, J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1504-01 Provision and configure | DevOps | 8 | US-0105, US-1501 |
| T-1504-02 Automate | DevOps | 7 | T-1504-01 |
| T-1504-03 Verify and document | DevOps | 5 | T-1504-02 |

**T-1504-01 — Provision and configure**
- ST-1504-01-01 Provision the environment or resource
- ST-1504-01-02 Apply least-privilege configuration
- ST-1504-01-03 Document the topology and ownership

**T-1504-02 — Automate**
- ST-1504-02-01 Encode the change in the pipeline or as code
- ST-1504-02-02 Add validation and a dry run
- ST-1504-02-03 Define rollback or teardown

**T-1504-03 — Verify and document**
- ST-1504-03-01 Run the verification checklist
- ST-1504-03-02 Capture evidence and residual risk
- ST-1504-03-03 Update the runbook

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1504.*

## E-16 — Documentation, runbooks and handover

### US-1601 — Living architecture, contract and decision documentation

P0 · 3 pts · Tech Lead · SP-0 · Not started · Feature F-16-01

*Traces:* NFR-MNT-05 · J1, J2, J3, J4, J5, J6, J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1601-01 Draft | Tech Lead | 5 | — |
| T-1601-02 Review | Tech Lead | 4 | T-1601-01 |
| T-1601-03 Publish and train | Tech Lead | 3 | T-1601-02 |

**T-1601-01 — Draft**
- ST-1601-01-01 Collect the current behaviour and decisions
- ST-1601-01-02 Write the document against the real artefacts
- ST-1601-01-03 List assumptions and gaps

**T-1601-02 — Review**
- ST-1601-02-01 Technical review with the owning role
- ST-1601-02-02 Resolve contradictions with existing docs
- ST-1601-02-03 Record accepted gaps

**T-1601-03 — Publish and train**
- ST-1601-03-01 Publish in the repository
- ST-1601-03-02 Walk the audience through it
- ST-1601-03-03 Record acknowledgement or sign-off

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1601.*

### US-1602 — Operational runbook and support playbook

P0 · 5 pts · Tech Lead · SP-11 · Not started · Feature F-16-02

*Traces:* NFR-MNT-04, BR-ADM-02 · J5, J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1602-01 Draft | Tech Lead | 8 | US-1504, US-1201 |
| T-1602-02 Review | Tech Lead | 7 | T-1602-01 |
| T-1602-03 Publish and train | Tech Lead | 5 | T-1602-02 |

**T-1602-01 — Draft**
- ST-1602-01-01 Collect the current behaviour and decisions
- ST-1602-01-02 Write the document against the real artefacts
- ST-1602-01-03 List assumptions and gaps

**T-1602-02 — Review**
- ST-1602-02-01 Technical review with the owning role
- ST-1602-02-02 Resolve contradictions with existing docs
- ST-1602-02-03 Record accepted gaps

**T-1602-03 — Publish and train**
- ST-1602-03-01 Publish in the repository
- ST-1602-03-02 Walk the audience through it
- ST-1602-03-03 Record acknowledgement or sign-off

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1602.*

### US-1603 — Training, demo and handover

P0 · 3 pts · Tech Lead · SP-11 · Not started · Feature F-16-03

*Traces:* NFR-MNT-05 · J1, J2, J3, J4, J5, J6, J7

| Task | Role | Hours | Depends on |
|---|---|---:|---|
| T-1603-01 Draft | Tech Lead | 5 | US-1405 |
| T-1603-02 Review | Tech Lead | 4 | T-1603-01 |
| T-1603-03 Publish and train | Tech Lead | 3 | T-1603-02 |

**T-1603-01 — Draft**
- ST-1603-01-01 Collect the current behaviour and decisions
- ST-1603-01-02 Write the document against the real artefacts
- ST-1603-01-03 List assumptions and gaps

**T-1603-02 — Review**
- ST-1603-02-01 Technical review with the owning role
- ST-1603-02-02 Resolve contradictions with existing docs
- ST-1603-02-03 Record accepted gaps

**T-1603-03 — Publish and train**
- ST-1603-03-01 Publish in the repository
- ST-1603-03-02 Walk the audience through it
- ST-1603-03-03 Record acknowledgement or sign-off

*Story acceptance criteria apply to every task above; the story is not Done until all are evidenced. See PRODUCT_BACKLOG.md US-1603.*

## 4. Ordering rules

1. Inside a story, tasks run in ID order; a later task does not start before its predecessor is reviewed.
2. Across stories, the dependency column is authoritative. A task never starts before every listed story dependency is Done.
3. Test and documentation tasks are never compressed into the development task to recover time.
4. A task that discovers a contract or schema change stops and raises a change request; it does not silently expand scope.
5. Spikes are timeboxed and produce a written decision, not production code.

## 5. Tasks that need investigation before they can be worked

| Area | Stories | Why investigation is needed | Timebox |
|---|---|---|---|
| Payment gateway adapter and webhook contract | US-0801, US-0802, US-0803 | Provider, methods, sandbox, signature scheme and refund API are undecided (Q-27). | 3 days |
| Cancellation policy and refund arithmetic | US-1001, US-1003 | Refund slabs, thresholds and policy storage are undecided (Q-41, Q-88). | 2 days |
| Examiner assignment and manifest scope | US-0905 | No persisted assignment model exists (Q-87). | 2 days |
| Durable job records for 202 responses | US-0306, and all import/export endpoints | `job_leases` is not a durable result (Q-89). | 2 days |
| Hold grace when payment is in flight | US-0603, US-0804 | Grace versus extension versus refund is undecided (Q-67). | 1 day |
| Tax display and invoicing | US-0402, US-0806 | Jurisdiction, tax regime and invoice fields are undecided (Q-03, Q-05). | 2 days |
| Atlas tier, region and connection budget | US-1501, US-1403 | Cost, residency and pool behaviour under Vercel concurrency (Q-73). | 1 day |

A story touching one of these areas is **not estimable beyond a provisional
range** until its spike closes. The point value is retained for sequencing but
is flagged as low confidence in ESTIMATION.md.
