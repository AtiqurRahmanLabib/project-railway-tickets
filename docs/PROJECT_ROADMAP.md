# Railway Express — Project Roadmap

| Field | Value |
|---|---|
| Version | 0.1 (Proposed) |
| Horizon | 12 two-week sprints plus a contingency window |
| Basis | MVP_SCOPE.md §1, §7, §10; PRODUCT_BACKLOG.md |
| Status | For review — relative sequence, no calendar dates |

## 1. Roadmap logic

The roadmap is organised around the MVP sentence: one passenger buys one seat,
receives a ticket an examiner can verify, and gets a correct refund, while an
operator publishes what makes that possible. Every phase either makes that
sentence true or proves that it is true.

Two rules shape the order. First, the seat invariant and the money path are
built before breadth, because retrofitting correctness is the most expensive
change in this domain. Second, assurance is continuous from SP-4, not a phase
at the end.

## 2. Phases

| Phase | Sprints | Outcome | Exit evidence |
|---|---|---|---|
| 0. Decisions and foundations | SP-0 | Build, contracts, environment and decisions are real | Green pipeline, local replica set, signed gates |
| 1. Sellable network | SP-1 – SP-3 | Identity, timetable, trips and fares exist | A valid route, generated trip and itemised quote |
| 2. Discovery and reservation | SP-4 – SP-5 | Search, availability, atomic holds and pending bookings | One winner under contention; no partial holds |
| 3. Money loop | SP-6 – SP-8 | Payment, confirmation, ticket and audit | One captured payment, one booking, one PNR, delivered tickets |
| 4. Fulfilment | SP-7 – SP-8 | Verification and after-sales readiness | Examiner validates, flags reuse, rejects cancelled tickets |
| 5. After-sales | SP-9 – SP-10 | Cancellation and refund close the loop | Quote equals charge; one refund per scope; seats released |
| 6. Hardening and launch readiness | SP-10 – SP-11 (+SP-12) | Evidence replaces confidence | E2E, security, load, accessibility, UAT, runbooks |
| 7. Post-MVP | Release 2 onward | Complete the experience, then scale | MVP_SCOPE.md §10 |

Phases 3 and 4 overlap deliberately: verification is designed while the money
loop is completed, because ticket identity depends on confirmation.

## 3. Relative timeline

| Window | Sprints | Milestone | Primary risk being retired |
|---|---|---|---|
| Window 0 | SP-0 | M0 | Undecided inputs and an unproven environment |
| Windows 1–4 | SP-1 – SP-4 | M1 | Timetable correctness and search honesty |
| Windows 5–6 | SP-5 – SP-6 | M2 | Double allocation and partial holds |
| Windows 7–8 | SP-7 – SP-8 | M3, M4 | Payment replay, ticket forgery, confirmation atomicity |
| Windows 9–10 | SP-9 – SP-10 | M5 | Refund duplication and wrong arithmetic |
| Windows 11–12 | SP-11 (+SP-12) | M6 | Security, accessibility, load and operational readiness |
| Post-MVP | Release 2+ | — | Commercial breadth, not core correctness |

"Window n" means the nth two-week period after approval. It is not a date and
must not be converted into one before M0 closes.

## 4. Release train

| Release | Content | Gate |
|---|---|---|
| Internal alpha | J1–J2 against sandbox, single operator, seeded network | M2 |
| Internal beta | J1–J4 with real examiner devices on a pilot trip | M3 and M4 |
| MVP release candidate | J1–J5 plus admin, audit and reports | M5 |
| MVP | All P0 demonstrated, P1 implemented or descoped | M6 |
| Release 2 | Connecting and return trips, seat attributes, partial cancellation, offline verification, promotions | Post-MVP approval |
| Release 3 | Waitlist and quotas, dynamic pricing, group booking, counter sales, transfer, native apps | Scale decision |

## 5. Critical path

`US-0101 → US-0104 → US-0301 → US-0303 → US-0306 → US-0307 → US-0504 →
US-0601 → US-0701 → US-0801 → US-0802 → US-0803 → US-0702 → US-0901 →
US-0903 → US-1001 → US-1003 → US-1004 → US-1401 → US-1405`

Any slip on this path moves M2–M6. The most fragile links are US-0801 (gateway
decision), US-0803 (signature and replay), US-0702 (transaction) and US-1003
(refund uniqueness). See DEPENDENCY_MAP.md.

## 6. Decision points

| Point | When | Decision | Consequence |
|---|---|---|---|
| D1 | End SP-0 | Approve requirements, contracts, database and plan | Build proceeds; otherwise stop |
| D2 | End SP-4 | Close DG-01 and DG-06 | Money loop can start; otherwise resequence |
| D3 | End SP-7 | Close DG-02 | After-sales can start; otherwise defer refund policy work |
| D4 | End SP-10 | Security and accessibility findings accepted or fixed | Release candidate or remediation |
| D5 | End SP-11 | MVP go/no-go | Release, contingency sprint, or descope |

## 7. Descope ladder

If the forecast slips, cut in this order, consistent with MVP_SCOPE.md §9:

1. P1 stories not yet started: US-0309, US-0906, then US-0205, US-0505, US-0706, US-0806, US-1104, US-1205, US-0404, US-1005.
2. Admin convenience inside US-0308 and US-1201, never the audit trail.
3. Report breadth inside US-1205, keeping daily sales.

**Never cut:** atomic allocation, payment verification, ticket verification,
refund correctness, audit of privileged actions, or the security and
accessibility gates.

## 8. Post-MVP direction

Release 2 completes the booking experience; Release 3 scales and commercialises;
Release 4 adds intelligence and reach. These are directional, not estimated.
They are listed here so MVP decisions do not foreclose them: segment
inventory, versioned fares and immutable trips already support them.
