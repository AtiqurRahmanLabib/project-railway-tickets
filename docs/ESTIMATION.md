# Railway Express — Estimation Approach

| Field | Value |
|---|---|
| Version | 0.1 (Proposed) |
| Status | For review — estimates, not commitments |
| Unit | Story points (Fibonacci) plus t-shirt size |
| Backlog size | 529 points across 82 stories |
| Scheduled | 514 points across 12 sprints |

## 1. Estimate versus commitment

An **estimate** is a forecast of relative size and uncertainty. A **commitment**
is a promise made by named people for a defined sprint. This document produces
estimates only. The team commits at sprint planning, story by story, after the
Definition of Ready is met. No date in this plan is a commitment, and no
percentage complete is a promise of delivery.

Three rules protect that distinction:

1. A point is never converted to a calendar date before three sprints of
   measured velocity exist.
2. A blocked story keeps its provisional points for sequencing but is excluded
   from a commitment until its gate closes.
3. A sprint that consumes its buffer reports the overrun; it does not borrow
   from testing, documentation or review.

## 2. Scale

| Points | T-shirt | Meaning in this project | Typical shape |
|---:|---|---|---|
| 1 | XS | Trivial, well-understood change | Copy or configuration with tests |
| 2 | S | Small, one layer | A single endpoint or UI state |
| 3 | S | Small with a decision | Config, lookup or small adapter |
| 5 | M | One coherent slice | Endpoint plus UI plus tests, or one domain rule |
| 8 | L | Multi-layer slice with a real invariant | Transaction, adapter or full journey step |
| 13 | XL | Cross-cutting, high-risk, must be split into tasks | Confirmation, webhook, cancellation, security review |
| 21+ | Epic | Too large for one story | Split before Ready |

The scale is anchored to reference stories, not to elapsed time:

| Anchor | Points | Why |
|---|---:|---|
| US-0301 station registry | 5 | CRUD plus public lookup, one invariant, moderate UI |
| US-0402 fare quote | 8 | Arithmetic, rounding, contract and property tests |
| US-0601 atomic hold | 13 | Conditional update, compensation, contention proof |
| US-0803 webhook | 13 | Signature, deduplication, authoritative lookup, replay tests |
| US-1402 security review | 13 | Threat model, attack tests, triage and sign-off |

## 3. Why points, not hours

Hours imply a precision this project does not have while Q-27, Q-41 and Q-73
remain open. Points measure relative size, uncertainty and review burden, which
is what changes when a gateway or policy is decided. Hours appear only inside
TASK_BREAKDOWN.md as a sequencing aid: story points × 4 ideal hours, split
across tasks. They are not a second, independent estimate.

## 4. Capacity and AI assumptions

| Input | Assumption | Confidence |
|---|---|---|
| Team | 4 engineers, QA 0.5, design 0.25, DevOps/security 0.25, PO 0.5 | Medium — Q-62 open |
| Sprint | 10 working days | High |
| Productive hours | 6 per engineer per day after ceremonies and review | Medium |
| Ratio | ~4 ideal hours per point | Medium, to be replaced by measured velocity |
| Gross capacity | ~55 points per sprint | Medium |
| Planned capacity | 37–47 points (average 43), leaving 8–18 reserved | Medium |
| AI assistance | Reduces boilerplate and first-draft code; does not reduce review, test design or decision latency | High |

AI assistance is already reflected in the 4-hour ratio. A team that assumes AI
removes review will over-commit; the plan deliberately keeps review, testing and
documentation as separate tasks with separate hours.

## 5. Confidence by epic

| Epic | Points | Confidence | Reason |
|---|---:|---|---|
| E-01 Engineering foundation and guardrails | 23 | High | Well-understood engineering work. |
| E-02 Identity, authentication and authorization | 32 | High | Better Auth reduces custom credential work; MFA and policy tests remain. |
| E-03 Network, timetable and trip inventory | 57 | Medium | Route and trip modelling is understood; bulk data and job status are not. |
| E-04 Fare engine and pricing | 24 | Medium | Arithmetic is clear; tax and rounding policy is not. |
| E-05 Trip search, availability and seat map | 26 | Medium | Search is standard; availability performance is unmeasured. |
| E-06 Holds and inventory integrity | 31 | Medium | The invariant is designed; contention behaviour needs measurement. |
| E-07 Booking and passenger management | 47 | Low | Confirmation spans three modules and payment timing. |
| E-08 Payments | 45 | Low | Gateway choice, certification and refund API are open. |
| E-09 Ticket issuance, delivery and verification | 39 | Medium | Signing and verification are clear; staff device conditions vary. |
| E-10 Cancellation and refunds | 42 | Low | Refund slabs and policy storage are open. |
| E-11 Notifications and asynchronous work | 21 | High | Outbox and adapters are well understood. |
| E-12 Administration, audit and reporting | 37 | Medium | Audit is clear; reporting scope depends on Q-49. |
| E-13 Passenger and staff web experience | 18 | Medium | Component work is clear; accessibility remediation is not. |
| E-14 Quality, security and performance assurance | 50 | Low | Load and security findings are inherently discovery work. |
| E-15 Environments, delivery and operations | 26 | Medium | Topology is known; Atlas and DNS decisions are open. |
| E-16 Documentation, runbooks and handover | 11 | High | Documentation effort is predictable. |

## 6. Not reliably estimable yet

These items carry a provisional number for sequencing, but the number is not a
forecast until the named investigation closes.

| Item | Provisional | Why it cannot be trusted | What makes it estimable |
|---|---:|---|---|
| US-0801 gateway adapter | 8 | Provider, methods, sandbox and signature scheme unknown (Q-27) | Signed contract and sandbox access |
| US-0802/0803 initiation and webhook | 21 | Depends on gateway semantics and refund API | Adapter spike and a certified test transaction |
| US-1001 cancellation quote | 8 | Refund slabs and policy storage unknown (Q-41, Q-88) | Ratified policy and schema |
| US-1003 refund submission | 8 | Gateway refund behaviour and reconciliation unknown | Sandbox refund test and settlement report |
| US-0905 manifest | 5 | Assignment model does not exist (Q-87) | Approved assignment design |
| US-0306 generation status | 8 | No durable job record (Q-89) | Approved job model |
| US-1501 topology | 8 | Domain, DNS, Vercel plan and Atlas region open (Q-72, Q-73) | Provisioned staging environment |
| US-1403 load validation | 8 | Scale targets unknown (Q-52) | Agreed load profile and environment |
| US-0806 receipt/invoice | 3 | Jurisdiction and tax fields open (Q-03, Q-05) | Tax rules and invoice template |
| US-0402 tax display | 8 | Inclusive/exclusive and rounding policy open (Q-26) | Ratified display and rounding rule |

Not estimated at all, because they are out of MVP: offline verification,
connector itineraries, multi-currency, waitlist, dynamic pricing, native apps,
gate hardware, OTA APIs and data warehousing.

## 7. Process

- Refine stories twice per sprint; estimate only when acceptance criteria and
  dependencies are visible.
- Estimate by comparison with the anchors above, not by decomposition into
  hours.
- For 13-point stories, run a short three-point check (best, likely, worst)
  and record the spread; the point value remains the forecast.
- Re-estimate when a gate closes, a contract changes, or measured velocity
  differs from the assumption by more than 20% for two sprints.
- Never re-estimate silently to make a sprint fit; record the change and why.

## 8. Rollup

| Measure | Value |
|---|---:|
| Stories | 82 |
| Points | 529 |
| Scheduled points | 514 |
| Unscheduled points | 15 |
| Tasks | 251 |
| Subtasks | 753 |
| Derived ideal hours | 2096 |
| Sprints | 12 two-week sprints |
| Forecast elapsed | 24 weeks plus a 2-week contingency |

The 24-week forecast is arithmetic from planned capacity, not a schedule. It
assumes no gate slips and no severity-1 rework. The cone of uncertainty is
roughly −20% / +50% before DG-01 and DG-02 close.

## 9. Tracking

Track completed points, carry-over, buffer consumption and defect escape rate.
After three sprints, replace the assumed 4-hour ratio with measured velocity.
Until then, report ranges, not single dates. A burn-up that reaches the line is
evidence for a scope conversation, not permission to skip the Definition of Done.
