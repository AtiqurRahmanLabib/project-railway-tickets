# Railway Express — Definition of Ready

| Field | Value |
|---|---|
| Version | 0.1 (Proposed) |
| Applies to | Every user story before it enters a sprint |
| Owner | Product owner, with tech lead for technical criteria |
| Status | For review |

## 1. Purpose

Ready means the team can start without guessing. It does not mean every detail
is solved; it means the unknowns are named, owned and timeboxed. A story that
fails this checklist stays in refinement and is not counted as sprint capacity.

## 2. Universal checklist

A story is Ready only when every applicable item is true. "Not applicable"
must be stated, not assumed.

### 2.1 Trace and value

- [ ] The story has a unique `US-nnnn` ID and a parent feature `F-nn-nn`.
- [ ] It names at least one FR/NFR/BR and at least one use case J1–J7.
- [ ] The value is stated in the *so that* clause and is observable to a user or operator.
- [ ] The story is independent at sprint granularity: every prerequisite is Done or allocated to an earlier sprint.
- [ ] If P1, the descope consequence is written down.

### 2.2 Acceptance criteria

- [ ] Criteria are observable through an API response, a UI state or recorded test evidence.
- [ ] Happy path, permission failure, validation failure and a boundary case are covered.
- [ ] Numeric limits are named (passenger count, hold duration, cut-off) or explicitly deferred to a configuration key.
- [ ] The criterion does not depend on a phrase such as "correct", "fast" or "secure" without a measure.

### 2.3 Contract and data

- [ ] The OpenAPI operation, request schema and response schema are identified.
- [ ] Every error code the story can return exists in API_ERROR_FORMAT.md.
- [ ] The authorization policy (`resource:action[:scope]`) and ownership rule are declared.
- [ ] Collections, fields and indexes touched are identified; a migration is planned if the shape changes.
- [ ] Money, time, timezone and day-offset handling is stated where relevant.
- [ ] Idempotency and concurrency behaviour is stated for any money or seat mutation.

### 2.4 Experience

- [ ] Loading, empty, error and success states are designed.
- [ ] Copy for the primary failure explains what happened and what to do next.
- [ ] Keyboard, screen-reader and responsive expectations are stated.
- [ ] The screen works on the smallest supported width and on a staff phone.

### 2.5 Security and privacy

- [ ] The data classification is known: public, internal, personal or financial.
- [ ] The minimum necessary fields are returned; masking is specified.
- [ ] Abuse cases are considered: enumeration, replay, privilege escalation, rate limits.
- [ ] Audit requirements are stated for any privileged or financial action.

### 2.6 Test and operations

- [ ] Test levels are chosen: unit, integration on a replica set, contract, E2E, load or manual.
- [ ] Test data can be seeded deterministically.
- [ ] Failure injection is specified for transaction and payment stories.
- [ ] Metrics, logs and alerts affected by the story are named.
- [ ] A runbook change is identified, even if the answer is "none".

### 2.7 Estimate and capacity

- [ ] The story has points, a role and a task breakdown.
- [ ] It is ≤ 8 points, or the exception is recorded with a mid-sprint checkpoint.
- [ ] Any gate or spike is closed or has an owner and deadline before the sprint starts.

## 3. Ready by work type

| Work type | Additional evidence required |
|---|---|
| Backend | Migration or index plan; transaction boundary; idempotency key; failure modes |
| Frontend | Flow or wireframe; component reuse; error and empty states; a11y notes |
| Payments | Gateway sandbox behaviour; signature scheme; refund semantics; reconciliation impact |
| Inventory | Overlap predicate; compensation path; contention test scenario |
| QA | Scenario matrix; seeded data; environment; pass/fail evidence format |
| DevOps | Environment, secret and rollback plan; cost or quota impact |
| Documentation | Audience; source artefacts; reviewer; publication location |

## 4. Not Ready — explicit conditions

A story is **not Ready** if any of these is true:

1. Its acceptance criteria cannot be tested without a decision that has not been made.
2. It depends on a blocked story or an open gate with no deadline.
3. It requires a schema or contract change that has not been reviewed.
4. Its estimate is a guess with no reference story and no spike.
5. It hides testing or documentation inside the development task to fit capacity.
6. It is larger than 13 points and has not been split into tasks with checkpoints.
7. It relies on production data, production identity or real money for testing.

## 5. Spikes

A spike may enter a sprint without full acceptance criteria, but only with:
a question, a timebox of three days or less, a named decision owner, and a
written output. A spike produces a decision and an estimate, never production
code that is then declared Done.

## 6. Sign-off

| Criterion group | Approver |
|---|---|
| Trace, value, priority and descope | Product owner |
| Contract, data, security and testability | Tech lead |
| Experience and accessibility | Designer or frontend lead |
| Operational readiness | DevOps or on-call owner |

Readiness is reviewed in refinement, confirmed at sprint planning, and recorded
on the story. A verbal "it is fine" is not a record.
