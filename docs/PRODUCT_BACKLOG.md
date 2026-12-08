# Railway Express — Product Backlog

| Field | Value |
|---|---|
| Version | 0.1 (Proposed) |
| Status | For review — no story is Ready or committed |
| Trace baseline | REQUIREMENTS.md v0.1 (Draft), MVP_SCOPE.md J1–J7, BUSINESS_RULES.md |
| Stories | 82 |
| Points | 529 total, 514 scheduled |
| Sprints | SP-0 – SP-11 (two weeks each) |

> **Requirements caveat.** The source requirement set is Draft v0.1, not
> formally approved. Every story below traces to it, but approval of this
> backlog does not approve the requirement baseline. Both must be signed off.

## 1. Reading the backlog

Each story is written as *As a … I want … so that …* and carries observable
acceptance criteria. INVEST is applied as follows:

| Letter | Rule in this backlog |
|---|---|
| Independent | A story may depend only on stories that finish in an earlier sprint, except where a same-sprint prerequisite is explicitly ordered first in TASK_BREAKDOWN.md. |
| Negotiable | Scope may be reduced within the stated acceptance criteria, never by silently dropping a requirement trace. |
| Valuable | Every story names the journey J1–J7 it advances. |
| Estimable | Every story has points and a role. Stories with an unresolved gate are marked Blocked and carry low confidence. |
| Small | Target ≤ 8 points. Six 13-point stories are retained because splitting a transactional invariant across stories would create a false independence; they are split into tasks instead and reviewed mid-sprint. |
| Testable | Each criterion is observable through an API response, a UI state or recorded test evidence. |

**Status.** `Not started`, `Blocked (Q-nn)`. Blocked stories may be allocated to
a sprint only after the named gate closes; the sprint plan marks them conditional.

## 2. Delivery allocation

| Sprint | Stories | Points | Epic focus |
|---|---|---:|---|
| SP-0 | 8 | 39 | E-01, E-13, E-16 |
| SP-1 | 9 | 45 | E-02, E-13, E-15 |
| SP-2 | 7 | 39 | E-03, E-05, E-15 |
| SP-3 | 5 | 37 | E-03, E-04 |
| SP-4 | 7 | 41 | E-03, E-05, E-15 |
| SP-5 | 7 | 44 | E-06, E-07 |
| SP-6 | 6 | 45 | E-04, E-07, E-08, E-11 |
| SP-7 | 6 | 45 | E-07, E-08, E-09 |
| SP-8 | 7 | 42 | E-07, E-08, E-09, E-11, E-12 |
| SP-9 | 6 | 45 | E-08, E-10, E-12 |
| SP-10 | 5 | 47 | E-10, E-12, E-14 |
| SP-11 | 6 | 45 | E-12, E-14, E-16 |
| Unscheduled | 3 | 15 | Blocked or P1 descope candidates |

## 3. Story cards

### E-01 — Engineering foundation and guardrails

#### US-0101 — Monorepo, workspaces and package boundaries

**Priority** P0 · **Points** 5 · **Role** Tech Lead · **Sprint** SP-0 · **Status** Not started · **Feature** F-01-01

**Story.** As the delivery team, I want a single monorepo with enforced package boundaries, so that contracts and domain code are shared without coupling deployments.

**Traces.** NFR-MNT-01, NFR-MNT-02 · Use case J1, J2, J3, J4, J5, J6, J7 · CON-01

**Acceptance criteria.**
1. apps/web, apps/api, apps/jobs and packages/core, contracts, config build from a clean clone.
2. A cross-module deep import fails lint.
3. packages/contracts imports no Node built-in and stays browser-safe.
4. Bootstrap steps are documented and complete in under 15 minutes.

**Depends on.** None

#### US-0102 — CI pipeline and contract quality gates

**Priority** P0 · **Points** 5 · **Role** DevOps · **Sprint** SP-0 · **Status** Not started · **Feature** F-01-02

**Story.** As the delivery team, I want automated gates on every pull request, so that broken types, contracts or tests cannot be merged.

**Traces.** NFR-MNT-01, NFR-MNT-02, NFR-SEC-07 · Use case J1, J2, J3, J4, J5, J6, J7

**Acceptance criteria.**
1. Typecheck, lint, unit tests and integration tests run on every PR.
2. OpenAPI generation, 3.1 validation, Spectral lint and oasdiff run on every PR.
3. Client regeneration leaves no git diff.
4. Branch protection requires the pipeline to pass.

**Depends on.** US-0101

#### US-0103 — Environment and configuration contract

**Priority** P0 · **Points** 3 · **Role** Backend · **Sprint** SP-0 · **Status** Not started · **Feature** F-01-03

**Story.** As an operator, I want validated configuration with explicit environment behaviour, so that a misconfigured deployment fails at startup rather than at the first booking.

**Traces.** NFR-SEC-06, NFR-MNT-05 · BR-ADM-05 · Use case J1, J2, J3, J4, J5, J6, J7

**Acceptance criteria.**
1. Missing or malformed variables stop startup with a readable error.
2. No secret is committed and every secret is scoped per environment.
3. Preview environments are flagged and cannot use production identity or data (Q-74).
4. Operational parameters are seeded in config_parameters, not hard-coded.

**Depends on.** US-0101

#### US-0104 — Local replica set, migrations and indexes as code

**Priority** P0 · **Points** 5 · **Role** Backend · **Sprint** SP-0 · **Status** Not started · **Feature** F-01-04

**Story.** As a developer, I want a real replica set locally with idempotent migrations and reviewable indexes, so that transaction and index behaviour is tested before staging.

**Traces.** NFR-DAT-01, NFR-DAT-02, NFR-MNT-02 · Use case J2, J5

**Acceptance criteria.**
1. Docker Compose starts a single-node replica set.
2. Migrations are idempotent and ordered.
3. Index definitions match DATABASE_INDEXES.md and are reviewed in the same PR.
4. Integration tests run against the replica set in CI.

**Depends on.** US-0101

#### US-0105 — Observability, health probes and problem envelope

**Priority** P0 · **Points** 5 · **Role** Backend · **Sprint** SP-0 · **Status** Not started · **Feature** F-01-05

**Story.** As an operator, I want correlated logs, traces, health probes and one error format, so that a failure can be diagnosed from its correlation id.

**Traces.** NFR-MNT-03, NFR-MNT-04, NFR-SEC-01 · Use case J2, J4, J7

**Acceptance criteria.**
1. Every request and response carries a correlation id.
2. /healthz and /readyz distinguish liveness from dependency readiness.
3. Errors use application/problem+json with code, correlationId, retryable and errors[].
4. Logs are structured JSON and contain no personal data or secrets.

**Depends on.** US-0101, US-0103

### E-02 — Identity, authentication and authorization

#### US-0201 — Registration and contact verification

**Priority** P0 · **Points** 5 · **Role** Backend · **Sprint** SP-1 · **Status** Not started · **Feature** F-02-01

**Story.** As a new passenger, I want to register and verify my email or mobile, so that my bookings are tied to an account I control.

**Traces.** FR-ACC-01 · NFR-SEC-01, NFR-SEC-05 · Use case J2

**Acceptance criteria.**
1. Registration uses Better Auth and creates no duplicate credential store.
2. An unverified account cannot place a hold or pay.
3. Verification links are single-use and expire.
4. Weak passwords and duplicate contacts return typed 422 or 409 problems.

**Depends on.** US-0105

#### US-0202 — Sign-in, session lifecycle and sign-out

**Priority** P0 · **Points** 5 · **Role** Backend · **Sprint** SP-1 · **Status** Not started · **Feature** F-02-02

**Story.** As a registered passenger, I want to sign in, inspect my sessions and sign out, so that my account cannot be accessed after I leave a device.

**Traces.** FR-ACC-02 · NFR-SEC-01, NFR-SEC-04 · Use case J2, J7

**Acceptance criteria.**
1. Session cookies are HttpOnly, Secure and SameSite=Lax.
2. Sign-out revokes the server session, not only the cookie.
3. State-changing requests require CSRF protection.
4. Expired or missing sessions return 401 in the problem format.

**Depends on.** US-0201

#### US-0203 — Password reset, lockout and auth rate limits

**Priority** P0 · **Points** 3 · **Role** Backend · **Sprint** SP-1 · **Status** Not started · **Feature** F-02-02

**Story.** As a passenger who forgot a password, I want a secure reset that does not reveal account existence, so that I can recover access without creating an enumeration channel.

**Traces.** FR-ACC-02, FR-ACC-08 · NFR-SEC-05 · Use case J2

**Acceptance criteria.**
1. Reset tokens are single-use and expire.
2. Known and unknown addresses receive the same generic response.
3. Repeated failures trigger lockout and 429 with Retry-After.
4. Reset completion invalidates existing sessions.

**Depends on.** US-0202

#### US-0204 — Passenger profile and deletion request

**Priority** P0 · **Points** 3 · **Role** Backend · **Sprint** SP-1 · **Status** Not started · **Feature** F-02-03

**Story.** As a passenger, I want to view and correct my profile and request deletion, so that my data is accurate and I control its lifecycle.

**Traces.** FR-ACC-04 · NFR-PRV-01, NFR-PRV-03 · Use case J2, J7

**Acceptance criteria.**
1. GET and PATCH /me enforce ownership and validation.
2. No credential or Better Auth secret is stored in the domain profile.
3. Deletion creates an anonymisation request rather than removing financial records (Q-50).
4. accountId is never exposed in a response.

**Depends on.** US-0202

#### US-0205 — Saved travellers

**Priority** P1 · **Points** 3 · **Role** Backend · **Sprint** SP-1 · **Status** Not started · **Feature** F-02-03

**Story.** As a returning passenger, I want to reuse co-passenger details, so that repeat booking is faster and less error-prone.

**Traces.** FR-ACC-05 · NFR-PRV-01 · Use case J2

**Acceptance criteria.**
1. CRUD is limited to the owning account.
2. Another account receives 404, not 403.
3. idNumber is write-only; only a keyed hash and idLast4 are returned.
4. A saved traveller cannot be deleted while referenced by an active booking.

**Depends on.** US-0204
**INVEST note.** P1: first candidate for descope under schedule pressure.

#### US-0206 — Staff MFA and step-up authentication

**Priority** P0 · **Points** 5 · **Role** Backend · **Sprint** SP-1 · **Status** Not started · **Feature** F-02-04

**Story.** As an administrator, I want staff accounts protected by MFA and recent step-up, so that privileged actions cannot be performed from a stolen session alone.

**Traces.** FR-ACC-07 · NFR-SEC-01, NFR-SEC-04 · BR-ADM-02 · Use case J7

**Acceptance criteria.**
1. Staff roles cannot operate without an enrolled TOTP factor.
2. Refund decisions and role grants require step-up within five minutes.
3. Recovery codes are single-use and hashed.
4. Every step-up attempt is audited with actor and outcome.

**Depends on.** US-0202

#### US-0207 — Deny-by-default authorization engine

**Priority** P0 · **Points** 8 · **Role** Tech Lead · **Sprint** SP-1 · **Status** Not started · **Feature** F-02-05

**Story.** As the platform, I want one policy engine for role, ownership, scope and step-up, so that every route is protected consistently and omissions fail at startup.

**Traces.** FR-ACC-03 · NFR-SEC-03, NFR-SEC-04 · BR-ADM-02 · Use case J2, J4, J7

**Acceptance criteria.**
1. A route without a declared policy prevents application startup.
2. Ownership is resolved from persisted accountId, never from request input.
3. Passenger-owned resources return 404 to non-owners to avoid enumeration.
4. SOD-01 and SOD-04 are enforced for refunds and ticket verification.
5. Policy unit tests cover allow, deny, scope and step-up paths.

**Depends on.** US-0105

### E-03 — Network, timetable and trip inventory

#### US-0301 — Station registry and public lookup

**Priority** P0 · **Points** 5 · **Role** Backend · **Sprint** SP-2 · **Status** Not started · **Feature** F-03-01

**Story.** As an operations manager, I want a governed registry of stations, so that every trip references a real, timezone-aware stop.

**Traces.** FR-RT-01, FR-SRCH-06 · NFR-PERF-01 · Use case J1, J6

**Acceptance criteria.**
1. Station code is unique, normalised and immutable once referenced.
2. Timezone and accessibility attributes are required per policy.
3. Admin create, update and deactivate are audited with a reason.
4. Public list and lookup support code, name and city with cursor pagination.

**Depends on.** US-0207, US-0104

#### US-0302 — Trains, coach types and seat templates

**Priority** P0 · **Points** 5 · **Role** Backend · **Sprint** SP-2 · **Status** Not started · **Feature** F-03-02

**Story.** As an operations manager, I want reusable train and coach definitions with seat layouts, so that trip inventory can be materialised without re-entry.

**Traces.** FR-ADM-02, FR-SCH-06 · NFR-DAT-04 · BR-SEAT-04, BR-SEAT-09 · Use case J2, J6

**Acceptance criteria.**
1. Seat labels are unique within a coach type.
2. A coach type maps to exactly one travel class.
3. A template referenced by a trip cannot be destructively edited.
4. Invalid layouts are rejected with field-level errors.

**Depends on.** US-0301

#### US-0303 — Routes and immutable route versions

**Priority** P0 · **Points** 8 · **Role** Backend · **Sprint** SP-2 · **Status** Not started · **Feature** F-03-03

**Story.** As an operations manager, I want versioned ordered routes, so that a timetable change never rewrites what was sold.

**Traces.** FR-RT-02, FR-RT-04, FR-RT-05, FR-RT-06 · BR-ROUTE-01, BR-ROUTE-05, BR-TIME-01 · Use case J1, J6

**Acceptance criteria.**
1. A route version moves draft to published to retired.
2. A published version is immutable.
3. Stops carry cumulative distance, scheduled offset and day offset.
4. Direction and variant are explicit.

**Depends on.** US-0301

#### US-0304 — Route integrity validation and publication gate

**Priority** P0 · **Points** 5 · **Role** Backend · **Sprint** SP-2 · **Status** Not started · **Feature** F-03-03

**Story.** As an operations manager, I want publication blocked on inconsistent route data, so that a corrupt route never becomes sellable.

**Traces.** FR-RT-03 · NFR-DAT-04 · BR-ROUTE-02, BR-ROUTE-03, BR-ROUTE-04 · Use case J1, J6

**Acceptance criteria.**
1. Duplicate stations, non-monotonic offsets and missing termini are rejected.
2. A sellable segment requires start strictly before end.
3. Restricted stops cannot be sold as origin or destination.
4. Publication reports every validation failure, not only the first.

**Depends on.** US-0303

#### US-0305 — Schedules, days of operation and validity

**Priority** P0 · **Points** 5 · **Role** Backend · **Sprint** SP-2 · **Status** Not started · **Feature** F-03-04

**Story.** As an operations manager, I want recurring schedules with an explicit validity window, so that trips are generated only when the service actually runs.

**Traces.** FR-SCH-01 · BR-TRIP-01, BR-TRIP-02 · Use case J1, J6

**Acceptance criteria.**
1. A schedule binds one train, one route version and one direction.
2. Days of operation and validity dates are validated.
3. An overlapping schedule for the same train is refused (FR-SCH-07).
4. Schedule changes are audited and never rewrite sold trips.

**Depends on.** US-0304

#### US-0306 — Idempotent trip generation for the booking horizon

**Priority** P0 · **Points** 8 · **Role** Backend · **Sprint** SP-3 · **Status** Not started · **Feature** F-03-04

**Story.** As an operations manager, I want dated trips generated for a configurable horizon, so that passengers can book future services without manual data entry.

**Traces.** FR-SCH-02 · NFR-SCL-03 · BR-TRIP-02, BR-TRIP-03, BR-TRIP-04, BR-TRIP-06 · Use case J1, J6 · ASM-10

**Acceptance criteria.**
1. Re-running generation for the same inputs creates no duplicates.
2. Trip identity is train plus service date plus direction.
3. The booking horizon is read from configuration.
4. A dry-run lists what would be created before committing.
5. Job status uses a durable record once Q-89 is resolved.

**Depends on.** US-0305, US-0105

#### US-0307 — Trip coach composition and seat materialisation

**Priority** P0 · **Points** 8 · **Role** Backend · **Sprint** SP-3 · **Status** Not started · **Feature** F-03-05

**Story.** As an operations manager, I want coaches assigned to a trip and seat documents created, so that inventory exists per seat and segment before sales open.

**Traces.** FR-SCH-06, FR-SEAT-01 · NFR-DAT-04 · BR-INV-07, BR-INV-09, BR-SEAT-05 · Use case J2, J6

**Acceptance criteria.**
1. Every sold seat has exactly one trip_seats document.
2. Class capacity is derived from materialised seats.
3. Removing a coach with an allocation is refused.
4. Materialisation is idempotent and reports created, skipped and failed counts.

**Depends on.** US-0306, US-0302

#### US-0308 — Timetable and trip administration console

**Priority** P0 · **Points** 8 · **Role** Frontend · **Sprint** SP-4 · **Status** Not started · **Feature** F-03-06

**Story.** As an operations manager, I want to manage stations, trains, routes, schedules and trips in one console, so that the published timetable can be maintained without engineering help.

**Traces.** FR-ADM-01, FR-ADM-02 · NFR-UX-02, NFR-UX-04 · BR-ADM-02, BR-ADM-05 · Use case J6

**Acceptance criteria.**
1. Lists and forms cover the full timetable lifecycle.
2. Validation failures are shown inline and preserve input.
3. Publication and destructive actions require a reason.
4. Screens are keyboard operable and pass automated accessibility checks.

**Depends on.** US-0301, US-0302, US-0303, US-0304, US-0305, US-0306, US-0307, US-1301, US-1302

#### US-0309 — Trip status lifecycle and delay updates

**Priority** P1 · **Points** 5 · **Role** Backend · **Sprint** Unscheduled · **Status** Not started · **Feature** F-03-06

**Story.** As an operations manager, I want to move a trip through scheduled, boarding, departed, delayed, cancelled and completed, so that staff and passengers see an accurate operational state.

**Traces.** FR-SCH-04 · BR-TIME-04, BR-TRIP-05 · Use case J4, J6

**Acceptance criteria.**
1. Only valid transitions are accepted.
2. Status is evaluable per stop, not only per trip.
3. Cancellation requires an impact list before commit (BR-ADM-08).
4. Every transition is audited.

**Depends on.** US-0307
**INVEST note.** P1: first candidate for descope under schedule pressure.

### E-04 — Fare engine and pricing

#### US-0401 — Versioned fare rules by segment, class and category

**Priority** P0 · **Points** 8 · **Role** Backend · **Sprint** SP-3 · **Status** Not started · **Feature** F-04-01

**Story.** As a pricing manager, I want fare rules that are versioned and effective-dated, so that a price change is reproducible and never retroactive.

**Traces.** FR-FARE-01, FR-FARE-03, FR-FARE-05, FR-FARE-06 · BR-FARE-01, BR-FARE-04, BR-ADM-04 · Use case J1, J2, J6

**Acceptance criteria.**
1. Rules resolve by served segment, class, passenger category and effective version.
2. An active version is immutable.
3. Concession and refundability flags are explicit.
4. Overlapping effective windows are refused.

**Depends on.** US-0303, US-0207

#### US-0402 — Fare quote with taxes, fees and one rounding rule

**Priority** P0 · **Points** 8 · **Role** Backend · **Sprint** SP-3 · **Status** Not started · **Feature** F-04-02

**Story.** As a passenger, I want an itemised, server-calculated price, so that I know exactly what I pay and the amount cannot be manipulated.

**Traces.** FR-FARE-02, FR-FARE-09 · NFR-PRV-05 · BR-FARE-03, BR-FARE-08, BR-FARE-09 · Use case J1, J2 · CON-05

**Acceptance criteria.**
1. Base, taxes, fees, discounts and total are returned as Money.
2. Components sum exactly to the total with no rounding residue.
3. Rounding is applied once at the final total.
4. A client-supplied amount is rejected by the strict schema.

**Depends on.** US-0401

#### US-0403 — Fare administration, preview and activation

**Priority** P0 · **Points** 5 · **Role** Full-stack · **Sprint** SP-3 · **Status** Not started · **Feature** F-04-03

**Story.** As a pricing manager, I want to preview and activate fare versions, so that I can change prices without a deployment or a spreadsheet.

**Traces.** FR-ADM-03 · NFR-MNT-05 · BR-ADM-04, BR-ADM-05 · Use case J6

**Acceptance criteria.**
1. Draft versions can be previewed against a real trip and segment.
2. Activation requires a reason and an authorised role.
3. Two active versions cannot overlap for the same scope.
4. Every change is audited.

**Depends on.** US-0401, US-0402, US-1301

#### US-0404 — Quote persistence and hold binding

**Priority** P1 · **Points** 3 · **Role** Backend · **Sprint** SP-6 · **Status** Not started · **Feature** F-04-04

**Story.** As a passenger, I want the quoted fare locked for the life of my hold, so that the price does not change between selection and payment.

**Traces.** FR-FARE-04 · BR-FARE-02, BR-FARE-05 · Use case J2

**Acceptance criteria.**
1. A quote records trip, segment, class, category and fare version.
2. Reuse across any of those dimensions is refused.
3. A quote never outlives its hold.
4. An expired quote produces a re-quote instruction, not a silent price change.

**Depends on.** US-0402, US-0601
**INVEST note.** P1: first candidate for descope under schedule pressure.

### E-05 — Trip search, availability and seat map

#### US-0501 — Station autocomplete

**Priority** P0 · **Points** 3 · **Role** Full-stack · **Sprint** SP-2 · **Status** Not started · **Feature** F-05-01

**Story.** As a passenger, I want station suggestions by code, name or city, so that I do not need to know exact station names.

**Traces.** FR-SRCH-06 · NFR-PERF-01, NFR-UX-03 · Use case J1

**Acceptance criteria.**
1. Lookup starts at two characters and returns code, name and city.
2. Keyboard navigation and screen-reader labels work.
3. p95 response is within the search target.
4. No personal data is involved or logged.

**Depends on.** US-0301, US-1302

#### US-0502 — Trip search API with filters and honest availability

**Priority** P0 · **Points** 8 · **Role** Backend · **Sprint** SP-4 · **Status** Not started · **Feature** F-05-02

**Story.** As a passenger, I want to search trips by origin, destination and date, with filters, so that I can compare real options for my journey.

**Traces.** FR-SRCH-01, FR-SRCH-02, FR-SRCH-03, FR-SRCH-04, FR-SRCH-05, FR-SRCH-11 · NFR-PERF-01 · BR-TRIP-06, BR-ROUTE-02, BR-INV-05, BR-OPS-01 · Use case J1

**Acceptance criteria.**
1. Only trips serving origin strictly before destination are returned.
2. Filters cover departure window, arrival window, class and maximum fare.
3. Sorting supports departure, duration, fare and availability.
4. Availability is marked advisory; the hold remains authoritative.
5. Unknown query parameters return 400.

**Depends on.** US-0306, US-0307, US-0402

#### US-0503 — Search results and filters UI

**Priority** P0 · **Points** 5 · **Role** Frontend · **Sprint** SP-4 · **Status** Not started · **Feature** F-05-02

**Story.** As a passenger, I want clear results with filters, times and fares, so that I can choose a trip confidently on a phone.

**Traces.** FR-SRCH-03, FR-SRCH-04, FR-SRCH-07 · NFR-UX-01, NFR-UX-04, NFR-UX-06, NFR-CMP-02 · BR-OPS-01 · Use case J1

**Acceptance criteria.**
1. Every result shows train, times with day offset, duration, classes, fares and availability.
2. Filters and sorting are usable by keyboard and screen reader.
3. Empty, loading and error states give a next action.
4. When no direct service exists, nearby or alternative stations are suggested (FR-SRCH-07).
5. Availability is labelled advisory.

**Depends on.** US-0502, US-1301, US-1302

#### US-0504 — Segment availability API

**Priority** P0 · **Points** 5 · **Role** Backend · **Sprint** SP-4 · **Status** Not started · **Feature** F-05-03

**Story.** As a passenger, I want authoritative availability for a specific segment and class, so that I know whether my seats are actually available.

**Traces.** FR-SRCH-11, FR-SEAT-02 · NFR-PERF-02, NFR-DAT-04 · BR-INV-02, BR-INV-05, BR-INV-07 · Use case J1, J2 · CON-10

**Acceptance criteria.**
1. Availability is derived from active holds and confirmed allocations.
2. No stored count is used as truth.
3. The response states asOf and authoritative=true.
4. Adjacent intervals count as available; overlapping intervals do not.
5. Unknown trip or invalid segment returns a typed 404 or 422.

**Depends on.** US-0307

#### US-0505 — Seat map API

**Priority** P1 · **Points** 5 · **Role** Backend · **Sprint** SP-4 · **Status** Not started · **Feature** F-05-03

**Story.** As a passenger, I want to see the coach layout and selectable seats, so that I can choose a seat when the class supports it.

**Traces.** FR-SEAT-07 · NFR-PERF-02 · BR-SEAT-06, BR-SEAT-07 · Use case J2

**Acceptance criteria.**
1. The map shows coach, seat label, class and availability for the selected segment.
2. Blocked or restricted seats are not offered to ineligible passengers.
3. No passenger identity appears in the map.
4. Q-78 decides whether attributes are stored and honoured.

**Depends on.** US-0504, US-0307
**INVEST note.** P1: first candidate for descope under schedule pressure.

### E-06 — Holds and inventory integrity

#### US-0601 — Atomic all-or-nothing hold placement

**Priority** P0 · **Points** 13 · **Role** Backend · **Sprint** SP-5 · **Status** Not started · **Feature** F-06-01

**Story.** As a passenger, I want my selected seats claimed together, or not at all, so that a party is never left half-reserved.

**Traces.** FR-SEAT-03, FR-SEAT-04 · NFR-DAT-01, NFR-DAT-04 · BR-HOLD-01, BR-HOLD-02, BR-HOLD-05, BR-HOLD-08, BR-INV-01, BR-INV-04, BR-SEAT-01 · Use case J2 · CON-10

**Acceptance criteria.**
1. Each seat is claimed with one conditional update that rejects a positive overlap.
2. Adjacent intervals [0,2) and [2,4) succeed; overlapping intervals conflict.
3. A partial multi-seat failure compensates every prior claim before returning.
4. A successful hold records trip, segment, class, seat set, total and expiresAt.
5. A repeated idempotency key returns the original hold and claims nothing new.

**Depends on.** US-0504, US-0207, US-0104
**INVEST note.** Large by design: one transactional invariant, split into tasks rather than stories; mid-sprint checkpoint required.

#### US-0602 — Hold retrieval and explicit release

**Priority** P0 · **Points** 3 · **Role** Backend · **Sprint** SP-5 · **Status** Not started · **Feature** F-06-02

**Story.** As a passenger, I want to retrieve or release my hold, so that I can resume checkout or give the seats back immediately.

**Traces.** FR-SEAT-05 · BR-HOLD-03, BR-HOLD-04, BR-HOLD-05 · Use case J2

**Acceptance criteria.**
1. Only the owning account or checkout session can read the hold.
2. Release frees inventory at the state change.
3. Repeated release is idempotent.
4. An expired hold is reported as expired, not active.

**Depends on.** US-0601

#### US-0603 — Read-time hold expiry and cleanup sweeper

**Priority** P0 · **Points** 5 · **Role** Backend · **Sprint** SP-5 · **Status** Not started · **Feature** F-06-02

**Story.** As the platform, I want expiry enforced when inventory is read and cleaned up asynchronously, so that an expired hold can never block a sale, even if the sweeper is late.

**Traces.** FR-SEAT-05 · NFR-DAT-04 · BR-HOLD-03, BR-HOLD-04, BR-HOLD-07 · Use case J2

**Acceptance criteria.**
1. A hold is non-blocking once blockingUntil is at or before server time.
2. The sweeper emits HoldExpired and cleans records without being the correctness mechanism.
3. Sweeper runs are idempotent and observable.
4. Grace after payment-in-flight expiry is configuration-driven and audited (Q-67).
5. No TTL index is used to release inventory.

**Depends on.** US-0601

#### US-0604 — Automatic seat assignment

**Priority** P0 · **Points** 5 · **Role** Backend · **Sprint** SP-5 · **Status** Not started · **Feature** F-06-03

**Story.** As a passenger, I want seats assigned when I do not choose, so that I can complete checkout quickly.

**Traces.** FR-SEAT-06, FR-SEAT-09 · NFR-DAT-01 · BR-SEAT-07 · Use case J2 · ASM-06

**Acceptance criteria.**
1. Assignment only considers seats free for the requested interval.
2. Binding accessibility restrictions are respected.
3. The algorithm prefers seats together and states clearly when it cannot.
4. A failed assignment returns a retryable outcome, never a partial hold.

**Depends on.** US-0601, US-0504

#### US-0605 — Concurrency and contention test suite

**Priority** P0 · **Points** 5 · **Role** QA · **Sprint** SP-5 · **Status** Not started · **Feature** F-06-04

**Story.** As the delivery team, I want automated proof that the seat invariant holds under contention, so that the highest-severity defect class is caught before release.

**Traces.** NFR-DAT-01, NFR-MNT-01 · BR-SEAT-01 · Use case J2 · CON-10

**Acceptance criteria.**
1. Two concurrent buyers for the last seat produce exactly one success.
2. N concurrent claims on one seat produce at most one allocation.
3. Overlapping segments are refused and adjacent segments succeed.
4. The suite is seeded, repeatable and runs in CI.
5. Failures include the conflicting allocations for diagnosis.

**Depends on.** US-0601

### E-07 — Booking and passenger management

#### US-0701 — Booking creation with passenger validation

**Priority** P0 · **Points** 8 · **Role** Backend · **Sprint** SP-5 · **Status** Not started · **Feature** F-07-01

**Story.** As a passenger, I want to turn an active hold into a pending booking with validated passengers, so that my details are correct before I pay.

**Traces.** FR-BOOK-01, FR-BOOK-02, FR-BOOK-03, FR-BOOK-04, FR-BOOK-05, FR-BOOK-07, FR-BOOK-08, FR-BOOK-11 · NFR-DAT-02 · BR-BOOK-03, BR-BOOK-04, BR-BOOK-09, BR-BOOK-10, BR-BOOK-14, BR-BOOK-15, BR-BOOK-16 · Use case J2

**Acceptance criteria.**
1. The booking is created only from an active, unexpired hold.
2. Passenger count, age bounds, ID format and duplicates are validated server-side.
3. A reachable contact is required.
4. The total is copied from the hold and cannot be supplied by the client.
5. A repeated Idempotency-Key returns the original booking.

**Depends on.** US-0601, US-0602, US-0402, US-0204

#### US-0702 — Exactly-once confirmation, PNR and ticket enqueue

**Priority** P0 · **Points** 13 · **Role** Backend · **Sprint** SP-8 · **Status** Not started · **Feature** F-07-02

**Story.** As a passenger, I want my booking confirmed exactly once after verified payment, so that I receive one PNR and one set of tickets, never two.

**Traces.** FR-BOOK-06, FR-BOOK-09, FR-PAY-06, FR-TKT-01 · NFR-DAT-02, NFR-PERF-03 · BR-BOOK-06, BR-BOOK-11, BR-BOOK-13, BR-PAY-01, BR-TKT-05 · Use case J2, J3

**Acceptance criteria.**
1. Confirmation runs only after an authoritative capture.
2. The transaction confirms items, consumes the hold, records payment and enqueues tickets.
3. Exactly one PNR is generated and never reassigned.
4. Replay or retry produces no second confirmation.
5. Failure leaves the booking unconfirmed and triggers the compensation path.

**Depends on.** US-0701, US-0803, US-0901
**INVEST note.** Large by design: one transactional invariant, split into tasks rather than stories; mid-sprint checkpoint required.

#### US-0703 — Booking detail and PNR-plus-contact lookup

**Priority** P0 · **Points** 5 · **Role** Backend · **Sprint** SP-5 · **Status** Not started · **Feature** F-07-03

**Story.** As a passenger, I want to retrieve a booking by id or by PNR and contact, so that I can see my booking even from another device.

**Traces.** FR-BOOK-10 · NFR-SEC-04 · BR-BOOK-06 · Use case J2, J7

**Acceptance criteria.**
1. Owner access returns the full permitted projection.
2. PNR lookup requires matching contact details.
3. Wrong contact and unknown PNR both return 404 BOOKING_LOOKUP_FAILED.
4. Lookup is rate limited and returns a limited projection.
5. No internal id, accountId or hash is exposed.

**Depends on.** US-0701

#### US-0704 — My bookings list and detail

**Priority** P0 · **Points** 5 · **Role** Frontend · **Sprint** SP-6 · **Status** Not started · **Feature** F-07-03

**Story.** As a signed-in passenger, I want a list of my bookings with status and next action, so that I can find, resume or cancel a trip.

**Traces.** FR-BOOK-10 · NFR-UX-01, NFR-UX-04 · Use case J2

**Acceptance criteria.**
1. The list is cursor-paginated and filterable by status.
2. Each row shows trip, date, status and a valid next action.
3. Empty and error states are explicit.
4. Only owned bookings are returned.

**Depends on.** US-0703, US-1302

#### US-0705 — Checkout funnel: passengers, review and payment handoff

**Priority** P0 · **Points** 13 · **Role** Frontend · **Sprint** SP-6 · **Status** Not started · **Feature** F-07-04

**Story.** As a passenger, I want a linear checkout that keeps my data and shows the real total, so that I can complete payment without re-entering anything.

**Traces.** FR-BOOK-01, FR-BOOK-02, FR-BOOK-03, FR-BOOK-04, FR-BOOK-05 · NFR-UX-01, NFR-UX-04, NFR-UX-05 · BR-FARE-03, BR-BOOK-16 · Use case J2

**Acceptance criteria.**
1. The funnel covers passenger entry, review, itemised total and payment handoff.
2. Hold expiry is visible and the user is warned before it lapses.
3. Validation errors are inline and never clear entered data.
4. The flow is keyboard operable and passes automated accessibility checks.
5. A retry after a network error is safe and idempotent.

**Depends on.** US-0701, US-0601, US-0802, US-1301, US-1302
**INVEST note.** Large by design: one transactional invariant, split into tasks rather than stories; mid-sprint checkpoint required.

#### US-0706 — Abandoned checkout resume

**Priority** P1 · **Points** 3 · **Role** Frontend · **Sprint** SP-7 · **Status** Not started · **Feature** F-07-03

**Story.** As a passenger who left checkout, I want to resume while my hold is still active, so that I do not have to start over.

**Traces.** FR-BOOK-15 · NFR-UX-05 · BR-HOLD-05 · Use case J2

**Acceptance criteria.**
1. Resume restores the hold and entered passenger data while valid.
2. An expired hold sends the user to a fresh search.
3. Resume never creates a second hold or booking.
4. The resume link is scoped to the owner or checkout session.

**Depends on.** US-0705
**INVEST note.** P1: first candidate for descope under schedule pressure.

### E-08 — Payments

#### US-0801 — Payment gateway adapter and sandbox certification

**Priority** P0 · **Points** 8 · **Role** Backend · **Sprint** SP-6 · **Status** Blocked (Q-27) · **Feature** F-08-01

**Story.** As the platform, I want one domain-owned payment port with a certified sandbox adapter, so that the gateway can change without rewriting booking logic.

**Traces.** FR-PAY-01, FR-PAY-03, FR-PAY-08 · NFR-SEC-02 · BR-PAY-02, BR-PAY-04 · Use case J2 · CON-03, CON-04, ASM-08

**Acceptance criteria.**
1. The adapter implements create, status, refund and signature verification.
2. Vendor errors map to domain errors without leaking provider payloads.
3. No raw card data crosses or is stored by the API.
4. Sandbox certification covers success, failure, pending, duplicate and refund.
5. Gateway choice and contract terms are confirmed (Q-27).

**Depends on.** US-0105
**INVEST note.** Not Ready: the named decision must close before the sprint starts; estimate confidence is low.

#### US-0802 — Payment initiation and hosted handoff

**Priority** P0 · **Points** 8 · **Role** Backend · **Sprint** SP-6 · **Status** Blocked (Q-27) · **Feature** F-08-02

**Story.** As a passenger, I want to be handed to the gateway with the server-calculated amount, so that I can pay without the platform handling card data.

**Traces.** FR-PAY-01, FR-PAY-02, FR-PAY-03 · NFR-SEC-02 · BR-PAY-05, BR-PAY-06, BR-PAY-10 · Use case J2

**Acceptance criteria.**
1. The payable amount is read from the booking, never from input.
2. One active payment attempt exists per booking and idempotency key.
3. The handoff URL expires with the hold.
4. A second attempt while one is in progress returns 409 PAYMENT_IN_PROGRESS.

**Depends on.** US-0801, US-0701
**INVEST note.** Not Ready: the named decision must close before the sprint starts; estimate confidence is low.

#### US-0803 — Signed webhook, authoritative verification and deduplication

**Priority** P0 · **Points** 13 · **Role** Backend · **Sprint** SP-7 · **Status** Blocked (Q-27) · **Feature** F-08-03

**Story.** As the platform, I want to process each gateway outcome at most once from verified evidence, so that a duplicate or forged notification cannot confirm or charge twice.

**Traces.** FR-PAY-04, FR-PAY-05 · NFR-DAT-02 · BR-PAY-02, BR-PAY-03, BR-PAY-11 · Use case J2

**Acceptance criteria.**
1. The signature is verified before any state change.
2. Events are deduplicated by gateway event id.
3. Ambiguous or missing status triggers an authoritative lookup.
4. A duplicate event returns success without a second effect.
5. The handler acknowledges quickly and continues durable work asynchronously.
6. Silence is never interpreted as success.

**Depends on.** US-0801, US-0802
**INVEST note.** Large by design: one transactional invariant, split into tasks rather than stories; mid-sprint checkpoint required. Not Ready: the named decision must close before the sprint starts; estimate confidence is low.

#### US-0804 — Payment failure, timeout and expiry handling

**Priority** P0 · **Points** 5 · **Role** Backend · **Sprint** SP-7 · **Status** Blocked (Q-27) · **Feature** F-08-03

**Story.** As a passenger whose payment failed or timed out, I want a clear outcome and released seats, so that I am not left charged without a seat or blocked from retrying.

**Traces.** FR-PAY-05, FR-PAY-07 · BR-PAY-10, BR-HOLD-07 · Use case J2

**Acceptance criteria.**
1. A failed payment never confirms the booking.
2. Seats are released according to hold and grace policy (Q-67).
3. The passenger sees a next action, not a raw gateway code.
4. Metrics distinguish declined, timed out and abandoned.

**Depends on.** US-0803, US-0603
**INVEST note.** Not Ready: the named decision must close before the sprint starts; estimate confidence is low.

#### US-0805 — Post-capture compensation refund

**Priority** P0 · **Points** 8 · **Role** Backend · **Sprint** SP-9 · **Status** Not started · **Feature** F-08-04

**Story.** As a passenger charged for a seat that could not be confirmed, I want an automatic full refund and a clear message, so that I am never left with a charge and no entitlement.

**Traces.** FR-PAY-06, FR-REF-01 · NFR-DAT-03 · BR-PAY-09 · Use case J2, J5

**Acceptance criteria.**
1. A confirmation failure after capture creates a full refund for the captured amount.
2. Compensation is idempotent per payment.
3. The refund is submitted through the same gateway adapter.
4. Operations receives an alert with booking and payment references.
5. The passenger is notified of the failure and refund.

**Depends on.** US-0803, US-1003

#### US-0806 — Payment receipt and invoice

**Priority** P1 · **Points** 3 · **Role** Backend · **Sprint** SP-8 · **Status** Not started · **Feature** F-08-05

**Story.** As a passenger, I want a receipt for every successful payment, so that I have evidence for expense and tax purposes.

**Traces.** FR-PAY-09 · NFR-PRV-05 · Use case J3 · CON-05

**Acceptance criteria.**
1. One immutable receipt exists per captured payment.
2. The owner can download it; staff access is permissioned.
3. Tax fields follow the confirmed jurisdiction (Q-03).
4. A receipt is never reissued with a different amount.

**Depends on.** US-0803, US-0902
**INVEST note.** P1: first candidate for descope under schedule pressure.

### E-09 — Ticket issuance, delivery and verification

#### US-0901 — Ticket issuance and signed verification code

**Priority** P0 · **Points** 8 · **Role** Backend · **Sprint** SP-7 · **Status** Not started · **Feature** F-09-01

**Story.** As a confirmed passenger, I want one unforgeable ticket per passenger, so that my entitlement can be proven at boarding.

**Traces.** FR-TKT-01, FR-TKT-03 · NFR-SEC-08 · BR-TKT-05, BR-TKT-06 · Use case J3

**Acceptance criteria.**
1. Exactly one ticket is issued per confirmed booking item.
2. Ticket identity is stable across reissues; reissue changes only the credential.
3. The verification code is signed, versioned and expiring.
4. The payload carries no price, full identity number or secret.
5. Issuance is idempotent per booking item.

**Depends on.** US-0701

#### US-0902 — Ticket delivery by account, PDF, email and SMS link

**Priority** P0 · **Points** 5 · **Role** Full-stack · **Sprint** SP-8 · **Status** Not started · **Feature** F-09-02

**Story.** As a passenger, I want my ticket in my account and by message, so that I can show it at boarding even if I change device.

**Traces.** FR-TKT-02 · NFR-UX-04 · BR-TKT-03 · Use case J3 · CON-11

**Acceptance criteria.**
1. Tickets appear in the account immediately after confirmation.
2. PDF download is owner-only and stable for the same ticket.
3. Email and SMS use the outbox and are retryable.
4. Delivery failure is visible and does not block confirmation.
5. A resent ticket is the same entitlement, not a second one.

**Depends on.** US-0901, US-1101, US-1102

#### US-0903 — Verification API, single use and scan audit

**Priority** P0 · **Points** 8 · **Role** Backend · **Sprint** SP-7 · **Status** Not started · **Feature** F-09-03

**Story.** As a ticket examiner, I want one unambiguous verification outcome per attempt, so that I can trust the result and prove what happened.

**Traces.** FR-TKT-04, FR-TKT-05, FR-TKT-06, FR-TKT-10 · NFR-DAT-05, NFR-PERF-04 · BR-TKT-02, BR-TKT-04, BR-TKT-07, BR-TKT-09 · Use case J4

**Acceptance criteria.**
1. Lookup works by signed code or by PNR.
2. Outcomes distinguish valid, used, cancelled, refunded, revoked, expired and unknown.
3. The first valid scan marks the ticket used; a second scan is flagged with the first scan details.
4. Every attempt records actor, device, time and outcome.
5. An invalid ticket returns 200 with a negative outcome, never a false positive.

**Depends on.** US-0901, US-0207

#### US-0904 — Examiner verification screen for staff devices

**Priority** P0 · **Points** 8 · **Role** Frontend · **Sprint** SP-7 · **Status** Not started · **Feature** F-09-04

**Story.** As a ticket examiner, I want a fast phone-sized verification screen with manual fallback, so that I can validate passengers at a busy door with poor connectivity.

**Traces.** FR-TKT-04, FR-TKT-08 · NFR-UX-02, NFR-UX-03, NFR-UX-04, NFR-PERF-04 · BR-TKT-03 · Use case J4 · CON-07

**Acceptance criteria.**
1. Scan and PNR entry produce the same outcome.
2. Result states are readable at a glance and use text, not colour alone.
3. The flow completes in at most three actions after capture.
4. Network failure explains the fallback rather than failing silently.
5. Only the minimum passenger data needed for verification is shown.

**Depends on.** US-0903, US-1301, US-1302

#### US-0905 — Trip manifest scoped to the examiner

**Priority** P0 · **Points** 5 · **Role** Backend · **Sprint** Unscheduled · **Status** Blocked (Q-87) · **Feature** F-09-03

**Story.** As a ticket examiner, I want the manifest for the trip I am assigned to, so that I can check expected passengers and investigate exceptions.

**Traces.** FR-TKT-04 · NFR-SEC-03 · Use case J4

**Acceptance criteria.**
1. Only an examiner assigned to the trip can read its manifest.
2. An unassigned trip returns 403 INSUFFICIENT_ROLE, not 404.
3. The manifest excludes payment data and unnecessary PII.
4. Assignment is resolved from persisted data (Q-87).

**Depends on.** US-0903, US-1202
**INVEST note.** Not Ready: the named decision must close before the sprint starts; estimate confidence is low.

#### US-0906 — Ticket reissue with a single entitlement

**Priority** P1 · **Points** 5 · **Role** Full-stack · **Sprint** Unscheduled · **Status** Not started · **Feature** F-09-01

**Story.** As support staff, I want to reissue a ticket credential without creating a second entitlement, so that a lost or corrupted ticket can be replaced safely.

**Traces.** FR-TKT-09 · BR-TKT-06 · Use case J4, J7

**Acceptance criteria.**
1. Reissue rotates the credential and invalidates the previous one.
2. The ticket id, seat and trip remain unchanged.
3. Reissue requires a reason and is audited.
4. A used or cancelled ticket cannot be reissued without supervisor action.

**Depends on.** US-0901, US-0902
**INVEST note.** P1: first candidate for descope under schedule pressure.

### E-10 — Cancellation and refunds

#### US-1001 — Cancellation quote from policy and time to departure

**Priority** P0 · **Points** 8 · **Role** Backend · **Sprint** SP-9 · **Status** Blocked (Q-41, Q-88) · **Feature** F-10-01

**Story.** As a passenger, I want to see the charge and expected refund before I confirm, so that I can decide with the real numbers.

**Traces.** FR-CAN-02, FR-CAN-03 · BR-CAN-02, BR-CAN-08, BR-REF-04 · Use case J5 · CON-05

**Acceptance criteria.**
1. The quote uses the scheduled departure at the boarding station and its timezone.
2. The applicable policy version is identified and immutable.
3. Charge and refund are itemised and sum to the paid amount.
4. After cut-off the request is refused with a reason.
5. The quote is advisory until cancellation is confirmed (BR-CAN-08).

**Depends on.** US-0702, US-0401, US-1203
**INVEST note.** Not Ready: the named decision must close before the sprint starts; estimate confidence is low.

#### US-1002 — Cancellation execution, refund creation and seat release

**Priority** P0 · **Points** 13 · **Role** Backend · **Sprint** SP-10 · **Status** Blocked (Q-41) · **Feature** F-10-02

**Story.** As a passenger, I want to cancel and have the seats released and refund started exactly once, so that I am not double-refunded and the seat can be resold.

**Traces.** FR-CAN-01, FR-CAN-04, FR-CAN-06, FR-CAN-07, FR-CAN-08 · NFR-DAT-02 · BR-CAN-04, BR-CAN-05, BR-CAN-10, BR-CAN-11, BR-REF-02 · Use case J5

**Acceptance criteria.**
1. Cancellation applies to the whole booking in MVP.
2. The booking, cancellation and refund are committed in one transaction.
3. Seats are released at the state change.
4. A repeated request returns the prior outcome and creates no second refund.
5. A cancellation confirmation reference is returned and notified.

**Depends on.** US-1001, US-1003, US-0702
**INVEST note.** Large by design: one transactional invariant, split into tasks rather than stories; mid-sprint checkpoint required. Not Ready: the named decision must close before the sprint starts; estimate confidence is low.

#### US-1003 — Refund record, idempotent submission and gateway reference

**Priority** P0 · **Points** 8 · **Role** Backend · **Sprint** SP-9 · **Status** Blocked (Q-41) · **Feature** F-10-03

**Story.** As finance, I want one traceable refund per cancelled scope, so that refunds reconcile to payments and cannot exceed what was captured.

**Traces.** FR-REF-01, FR-REF-02, FR-REF-04, FR-REF-05 · NFR-DAT-03 · BR-REF-06, BR-REF-08, BR-REF-10, BR-PAY-08 · Use case J5

**Acceptance criteria.**
1. Uniqueness is enforced on paymentId plus scopeKey.
2. The amount never exceeds captured minus completed refunds.
3. Submission uses refundRef as the gateway idempotency key.
4. A refund cannot be completed without a gateway reference.
5. A failed submission remains owed and retryable.

**Depends on.** US-0801, US-1001
**INVEST note.** Not Ready: the named decision must close before the sprint starts; estimate confidence is low.

#### US-1004 — Refund status tracking and passenger timeline

**Priority** P0 · **Points** 5 · **Role** Full-stack · **Sprint** SP-9 · **Status** Blocked (Q-41) · **Feature** F-10-04

**Story.** As a passenger, I want to see my refund status and expected completion, so that I know when the money will arrive.

**Traces.** FR-REF-03 · NFR-UX-04 · BR-REF-03 · Use case J5

**Acceptance criteria.**
1. Status history is ordered and uses the approved lifecycle.
2. The expected completion window matches published policy.
3. The owner sees the refund; staff access is permissioned.
4. Notification is sent on submission and completion.
5. Internal gateway payloads are never exposed.

**Depends on.** US-1003, US-1102
**INVEST note.** Not Ready: the named decision must close before the sprint starts; estimate confidence is low.

#### US-1005 — Refund operations, retry and reconciliation

**Priority** P1 · **Points** 8 · **Role** Full-stack · **Sprint** SP-10 · **Status** Blocked (Q-41) · **Feature** F-10-05

**Story.** As a refund officer, I want to see failed and ageing refunds and retry them, so that owed money is not lost when a gateway call fails.

**Traces.** FR-REF-07, FR-PAY-11 · NFR-MNT-04 · BR-REF-07 · Use case J5, J7

**Acceptance criteria.**
1. The ledger shows requested, submitted, completed, failed and ageing refunds.
2. Retry is idempotent and audited with a reason.
3. Reconciliation highlights gateway completions the platform has not recorded.
4. Export is permissioned and audited.
5. A refund above the configured threshold routes to approval (Q-29).

**Depends on.** US-1003, US-1204
**INVEST note.** Not Ready: the named decision must close before the sprint starts; estimate confidence is low. P1: first candidate for descope under schedule pressure.

### E-11 — Notifications and asynchronous work

#### US-1101 — Transactional outbox and dispatcher

**Priority** P0 · **Points** 8 · **Role** Backend · **Sprint** SP-6 · **Status** Not started · **Feature** F-11-01

**Story.** As the platform, I want durable events committed with the state change, so that a confirmed booking always produces a ticket notification, even after a crash.

**Traces.** FR-NTF-01, FR-NTF-02 · NFR-MNT-03, NFR-AVL-02 · Use case J2, J3, J5

**Acceptance criteria.**
1. Events are written in the same transaction as the state change.
2. Dispatch is at-least-once and consumers deduplicate by event id.
3. Retries use bounded backoff and a dead-letter state.
4. Lag and failure counts are observable.
5. The dispatcher runs as a scheduled function, not a resident worker.

**Depends on.** US-0104, US-0105

#### US-1102 — Email adapter and transactional templates

**Priority** P0 · **Points** 5 · **Role** Backend · **Sprint** SP-8 · **Status** Not started · **Feature** F-11-02

**Story.** As a passenger, I want clear transactional email for confirmation, cancellation and refund, so that I have the details outside the browser.

**Traces.** FR-NTF-01, FR-NTF-02, FR-NTF-03 · NFR-UX-04 · BR-BOOK-16 · Use case J2, J3, J5 · CON-11

**Acceptance criteria.**
1. Templates exist for confirmation, payment failure, cancellation and refund.
2. The adapter is swappable and maps provider failures to domain outcomes.
3. Test mode prevents accidental production sends.
4. No full identity number or payment credential is included.

**Depends on.** US-1101

#### US-1103 — SMS adapter and short ticket link

**Priority** P0 · **Points** 5 · **Role** Backend · **Sprint** SP-8 · **Status** Not started · **Feature** F-11-02

**Story.** As a passenger without email access, I want a short SMS link to my ticket, so that I can board with my phone.

**Traces.** FR-NTF-01, FR-NTF-02 · NFR-SEC-05 · Use case J3 · CON-11

**Acceptance criteria.**
1. Links are short-lived and scoped to the ticket owner.
2. Send rate and cost are capped per number and per period.
3. Failure is retried and visible.
4. Opt-out is honoured where legally required (Q-59).

**Depends on.** US-1101

#### US-1104 — Delivery tracking, retry and alerting

**Priority** P1 · **Points** 3 · **Role** Backend · **Sprint** SP-8 · **Status** Not started · **Feature** F-11-03

**Story.** As support, I want to see whether a ticket message was delivered, so that I can resend or use another channel.

**Traces.** FR-NTF-07 · NFR-MNT-04 · Use case J7

**Acceptance criteria.**
1. Per-channel delivery status is recorded.
2. Repeated failure raises an alert.
3. Support can resend from the booking view.
4. Logs exclude message bodies and personal data.

**Depends on.** US-1102, US-1103
**INVEST note.** P1: first candidate for descope under schedule pressure.

### E-12 — Administration, audit and reporting

#### US-1201 — Support console: search, masked detail and resend

**Priority** P0 · **Points** 8 · **Role** Full-stack · **Sprint** SP-9 · **Status** Not started · **Feature** F-12-01

**Story.** As a support agent, I want to find a booking and resolve common issues in one view, so that the passenger does not have to call twice.

**Traces.** FR-ADM-05 · NFR-SEC-04, NFR-PRV-01 · BR-ADM-02 · Use case J7

**Acceptance criteria.**
1. Search works by PNR, email or phone with rate limiting.
2. Personal data is masked by default; unmasking is permissioned and audited.
3. Payment and ticket status are visible without card data.
4. Resend triggers the same entitlement.
5. Internal case notes are attributable and audited.

**Depends on.** US-0703, US-0902, US-1204, US-1301

#### US-1202 — User, role and scope administration

**Priority** P0 · **Points** 8 · **Role** Full-stack · **Sprint** SP-9 · **Status** Not started · **Feature** F-12-02

**Story.** As an administrator, I want to grant and revoke scoped roles with reasons, so that staff have exactly the access their job needs.

**Traces.** FR-ADM-04 · NFR-SEC-03, NFR-SEC-04 · BR-ADM-02 · Use case J7

**Acceptance criteria.**
1. Roles can be granted and revoked at global or operator scope.
2. SOD-01 and SOD-03 are checked before a grant.
3. No one can grant themselves a role.
4. Every change requires a reason and is audited.
5. Revocation takes effect on the next authorization decision.

**Depends on.** US-0206, US-0207, US-1204

#### US-1203 — Versioned operational configuration

**Priority** P0 · **Points** 5 · **Role** Backend · **Sprint** SP-10 · **Status** Not started · **Feature** F-12-03

**Story.** As an administrator, I want to change hold duration, limits, cut-off and horizon without a release, so that operations can respond to demand safely.

**Traces.** FR-ADM-06 · NFR-MNT-05 · BR-ADM-05 · Use case J6, J7

**Acceptance criteria.**
1. Each change creates a new version with effective dates.
2. Values are range-validated and rejected with field errors.
3. Changes apply prospectively and never to confirmed bookings.
4. Cache invalidation makes the new value effective promptly.
5. Every change is audited with before and after values.

**Depends on.** US-0103, US-1204

#### US-1204 — Audit capture, integrity and search

**Priority** P0 · **Points** 8 · **Role** Backend · **Sprint** SP-8 · **Status** Not started · **Feature** F-12-04

**Story.** As an auditor, I want an append-only, searchable, tamper-evident record, so that privileged and financial actions can be proven.

**Traces.** FR-AUD-01, FR-AUD-02, FR-ADM-09 · NFR-PRV-01 · BR-ADM-02, BR-AUD-01, BR-ADM-06 · Use case J7

**Acceptance criteria.**
1. Every privileged action records actor, action, resource, reason, time and correlation id.
2. Records are append-only; no update or delete path exists.
3. A hash chain detects modification.
4. Search filters by actor, action, resource and date.
5. An integrity check endpoint reports the chain state.

**Depends on.** US-0104, US-0207

#### US-1205 — Daily sales, occupancy and refund reports

**Priority** P1 · **Points** 8 · **Role** Full-stack · **Sprint** SP-11 · **Status** Not started · **Feature** F-12-05

**Story.** As an operations manager, I want daily sales, occupancy and refund ageing, so that I can run the service on evidence rather than guesswork.

**Traces.** FR-RPT-01, FR-RPT-02, FR-RPT-03, FR-ADM-07, FR-ADM-08 · NFR-PERF-01 · BR-INV-10 · Use case J7

**Acceptance criteria.**
1. Daily sales break down by trip, class and channel.
2. Occupancy derives from allocations, not cached counters.
3. Refund ageing highlights overdue items.
4. CSV export is permissioned and audited.
5. Freshness of read models is stated on screen.

**Depends on.** US-0702, US-1003, US-1204
**INVEST note.** P1: first candidate for descope under schedule pressure.

### E-13 — Passenger and staff web experience

#### US-1301 — Design system, shell and accessibility baseline

**Priority** P0 · **Points** 8 · **Role** Frontend · **Sprint** SP-0 · **Status** Not started · **Feature** F-13-01

**Story.** As the delivery team, I want a shared accessible component and layout baseline, so that passenger and staff surfaces are consistent and reviewable.

**Traces.** NFR-UX-02, NFR-UX-03, NFR-CMP-01, NFR-CMP-02 · Use case J1, J2, J3, J4, J5, J6, J7

**Acceptance criteria.**
1. Tokens, typography, forms, tables and feedback components are shared.
2. Skip links, focus order and contrast pass automated checks.
3. Layouts work from small phone to desktop.
4. Loading, empty and error patterns are defined once.
5. Unknown enum values render a safe fallback.

**Depends on.** US-0101

#### US-1302 — Generated API client and problem-handling wrapper

**Priority** P0 · **Points** 5 · **Role** Frontend · **Sprint** SP-0 · **Status** Not started · **Feature** F-13-02

**Story.** As a frontend developer, I want one typed client for every API call, so that auth, CSRF, correlation and errors are handled consistently.

**Traces.** NFR-UX-04 · Use case J1, J2, J3, J4, J5, J6, J7

**Acceptance criteria.**
1. Types are generated from the committed OpenAPI document.
2. The wrapper sends credentials, CSRF and correlation id.
3. Problem responses become typed errors with field pointers.
4. Feature code does not call fetch directly.
5. Regeneration is deterministic and checked in CI.

**Depends on.** US-0102, US-0105

#### US-1303 — Client data layer, session guard and error boundaries

**Priority** P0 · **Points** 5 · **Role** Frontend · **Sprint** SP-1 · **Status** Not started · **Feature** F-13-03

**Story.** As a passenger, I want screens that recover from errors without losing my work, so that a transient failure does not restart my booking.

**Traces.** NFR-UX-04, NFR-UX-05, NFR-SEC-03 · Use case J1, J2, J5

**Acceptance criteria.**
1. Query caching avoids duplicate reads without hiding stale state.
2. Only idempotent requests are retried automatically.
3. Session expiry redirects to sign-in and preserves the return path.
4. Error boundaries show a recovery action, not a blank screen.
5. No personal data is persisted in browser storage beyond the session.

**Depends on.** US-1302, US-0202

### E-14 — Quality, security and performance assurance

#### US-1401 — End-to-end suite for J1 to J5

**Priority** P0 · **Points** 13 · **Role** QA · **Sprint** SP-11 · **Status** Not started · **Feature** F-14-01

**Story.** As the delivery team, I want automated end-to-end proof of search, booking, ticket, verification and refund, so that a release is judged on working journeys, not unit tests alone.

**Traces.** NFR-MNT-01 · BR-SEAT-01, BR-PAY-03, BR-TKT-02, BR-REF-02 · Use case J1, J2, J3, J4, J5

**Acceptance criteria.**
1. Each journey runs against staging with sandbox payment.
2. Test data is seeded deterministically and cleaned up.
3. The suite covers the last-seat race, duplicate webhook and duplicate cancellation.
4. Failures capture screenshots, traces and correlation ids.
5. The suite runs before release and on a nightly schedule.

**Depends on.** US-0705, US-0803, US-0904, US-1004
**INVEST note.** Large by design: one transactional invariant, split into tasks rather than stories; mid-sprint checkpoint required.

#### US-1402 — Threat model, authorization tests and security review

**Priority** P0 · **Points** 13 · **Role** Tech Lead · **Sprint** SP-10 · **Status** Not started · **Feature** F-14-02

**Story.** As the operator, I want assurance that access control, payments and ticket forgery are defended, so that the platform can hold real money and personal data.

**Traces.** NFR-SEC-01, NFR-SEC-03, NFR-SEC-04, NFR-SEC-05, NFR-SEC-08 · BR-PAY-04, BR-TKT-07 · Use case J2, J4, J7 · CON-04

**Acceptance criteria.**
1. A threat model covers passenger, staff, gateway and database trust boundaries.
2. Automated tests attempt IDOR, CSRF, role escalation and step-up bypass.
3. A forged, edited or replayed ticket code is rejected.
4. Dependency and secret scanning are clean or triaged.
5. Findings have severity, owner and a fix or accepted-risk record.

**Depends on.** US-0207, US-0803, US-0903, US-1201
**INVEST note.** Large by design: one transactional invariant, split into tasks rather than stories; mid-sprint checkpoint required.

#### US-1403 — Load, contention and capacity validation

**Priority** P0 · **Points** 8 · **Role** QA · **Sprint** SP-11 · **Status** Not started · **Feature** F-14-03

**Story.** As the operator, I want measured behaviour at peak and under contention, so that the booking path does not fail at the worst moment.

**Traces.** NFR-PERF-01, NFR-PERF-02, NFR-SCL-01, NFR-SCL-04, NFR-DAT-01 · BR-SEAT-01 · Use case J1, J2 · CON-10, CON-14

**Acceptance criteria.**
1. Search and hold p95 are measured against the stated targets.
2. A last-seat burst produces no double allocation.
3. Pool size and connection behaviour are observed under Vercel-like concurrency.
4. A capacity report states the measured ceiling and its assumptions.
5. Q-52 scale assumptions are recorded as unconfirmed where still open.

**Depends on.** US-0502, US-0601, US-1501

#### US-1404 — Accessibility audit and remediation

**Priority** P0 · **Points** 8 · **Role** Frontend · **Sprint** SP-10 · **Status** Not started · **Feature** F-14-04

**Story.** As a passenger or staff member with a disability, I want to complete every journey with assistive technology, so that access is not limited by the interface.

**Traces.** NFR-UX-02, NFR-UX-03, NFR-CMP-02 · Use case J1, J2, J3, J4, J5, J7 · CON-13

**Acceptance criteria.**
1. Automated checks cover every passenger and staff screen.
2. Manual keyboard and screen-reader passes cover each journey.
3. Findings are fixed or formally accepted with a rationale.
4. An accessibility statement is prepared for publication.
5. Verification remains usable one-handed and in bright conditions.

**Depends on.** US-1301, US-0503, US-0705, US-0904, US-1201

#### US-1405 — Staging UAT, regression and MVP acceptance

**Priority** P0 · **Points** 8 · **Role** QA · **Sprint** SP-11 · **Status** Not started · **Feature** F-14-05

**Story.** As the product owner, I want a structured acceptance of the MVP journeys, so that release is a decision based on evidence.

**Traces.** NFR-MNT-01 · Use case J1, J2, J3, J4, J5, J6, J7

**Acceptance criteria.**
1. Every P0 requirement is demonstrated against staging.
2. P1 items are implemented or formally descoped and recorded.
3. No severity-1 or severity-2 defect remains open.
4. Regression suite is green.
5. Sign-off is recorded with named approvers.

**Depends on.** US-1401, US-1402, US-1403, US-1404, US-1501

### E-15 — Environments, delivery and operations

#### US-1501 — Environments, topology, DNS and secrets

**Priority** P0 · **Points** 8 · **Role** DevOps · **Sprint** SP-1 · **Status** Blocked (Q-72, Q-73) · **Feature** F-15-01

**Story.** As the delivery team, I want staging and production topology that matches the real constraints, so that cookies, webhooks and cron behave as they will in production.

**Traces.** NFR-MNT-02, NFR-SEC-06, NFR-AVL-03 · Use case J1, J2, J3, J4, J5, J6, J7 · CON-09

**Acceptance criteria.**
1. Two Vercel projects serve one site with /api routed to Express.
2. Atlas is a replica set in the agreed region.
3. Cookies work across the chosen domain without cross-site failure.
4. Preview deployments cannot access production identity or data.
5. Secrets are scoped per environment and rotated on a defined schedule.

**Depends on.** US-0103
**INVEST note.** Not Ready: the named decision must close before the sprint starts; estimate confidence is low.

#### US-1502 — Build, deploy, migration and rollback pipeline

**Priority** P0 · **Points** 8 · **Role** DevOps · **Sprint** SP-2 · **Status** Not started · **Feature** F-15-02

**Story.** As the delivery team, I want repeatable deployments with gated migrations and a rehearsed rollback, so that releases are boring and reversible.

**Traces.** NFR-MNT-02 · Use case J1, J2, J3, J4, J5, J6, J7

**Acceptance criteria.**
1. The artifact is built once and promoted.
2. Migrations run as a gated step with a dry run.
3. Smoke tests run after deploy and fail the release.
4. Rollback is rehearsed and documented.
5. Cron schedules are configured as code (ADR-023).

**Depends on.** US-0102, US-1501

#### US-1503 — Backup, point-in-time recovery and restore drill

**Priority** P0 · **Points** 5 · **Role** DevOps · **Sprint** SP-4 · **Status** Not started · **Feature** F-15-03

**Story.** As the operator, I want a tested recovery path for booking and payment data, so that a data incident does not become an existential one.

**Traces.** NFR-MNT-06, NFR-AVL-04 · Use case J2, J5

**Acceptance criteria.**
1. PITR is enabled and retention matches the approved policy.
2. RPO and RTO are stated and measured in a drill.
3. A restore drill is executed and evidenced.
4. Backup access is restricted and audited.
5. Q-54 targets are confirmed or explicitly provisional.

**Depends on.** US-1501

#### US-1504 — Monitoring, alerting and SLO dashboards

**Priority** P0 · **Points** 5 · **Role** DevOps · **Sprint** SP-4 · **Status** Not started · **Feature** F-15-04

**Story.** As the operator, I want to see failures before passengers report them, so that incidents are detected and routed quickly.

**Traces.** NFR-MNT-03, NFR-MNT-04, NFR-AVL-01 · Use case J2, J4, J5, J7

**Acceptance criteria.**
1. Dashboards cover booking funnel, payment failures, hold expiry, refund backlog and verification errors.
2. Alerts page the on-call owner with a runbook link.
3. SLOs are defined for the booking path.
4. Alert noise is reviewed after each sprint.

**Depends on.** US-0105, US-1501

### E-16 — Documentation, runbooks and handover

#### US-1601 — Living architecture, contract and decision documentation

**Priority** P0 · **Points** 3 · **Role** Tech Lead · **Sprint** SP-0 · **Status** Not started · **Feature** F-16-01

**Story.** As a future maintainer, I want documentation that matches the system, so that decisions and contracts do not drift from reality.

**Traces.** NFR-MNT-05 · Use case J1, J2, J3, J4, J5, J6, J7 · CON-08

**Acceptance criteria.**
1. Contract and ADR changes ship with the code change.
2. OpenAPI is regenerated and committed.
3. Diagrams are updated when a boundary changes.
4. Traceability from requirement to test is maintained.

**Depends on.** None

#### US-1602 — Operational runbook and support playbook

**Priority** P0 · **Points** 5 · **Role** Tech Lead · **Sprint** SP-11 · **Status** Not started · **Feature** F-16-02

**Story.** As an on-call operator, I want a procedure for each known failure, so that recovery does not depend on tribal knowledge.

**Traces.** NFR-MNT-04 · BR-ADM-02 · Use case J5, J7

**Acceptance criteria.**
1. Runbooks cover stuck bookings, failed payments, refund exceptions, double-allocation suspicion and verification outage.
2. Each runbook states detection, containment, evidence and escalation.
3. Support playbooks cover the top contact reasons.
4. Runbooks are exercised in at least one drill.

**Depends on.** US-1504, US-1201

#### US-1603 — Training, demo and handover

**Priority** P0 · **Points** 3 · **Role** Tech Lead · **Sprint** SP-11 · **Status** Not started · **Feature** F-16-03

**Story.** As the operator team, I want role-based training and a clean handover, so that the system can be run without the build team.

**Traces.** NFR-MNT-05 · Use case J1, J2, J3, J4, J5, J6, J7 · CON-08

**Acceptance criteria.**
1. Training is delivered for operations, support, refunds and examiners.
2. A demo script covers J1 to J7.
3. Known gaps and descopes are recorded and accepted.
4. Handover checklist is signed off.

**Depends on.** US-1405

## 4. Requirement-to-story traceability

Only requirements named by at least one story are listed. Business rules are
traced inside each story card above. Use cases J1–J7 are traced on every card.

| Requirement | Stories | Count |
|---|---|---:|
| FR-ACC-01 | US-0201 | 1 |
| FR-ACC-02 | US-0202, US-0203 | 2 |
| FR-ACC-03 | US-0207 | 1 |
| FR-ACC-04 | US-0204 | 1 |
| FR-ACC-05 | US-0205 | 1 |
| FR-ACC-07 | US-0206 | 1 |
| FR-ACC-08 | US-0203 | 1 |
| FR-ADM-01 | US-0308 | 1 |
| FR-ADM-02 | US-0302, US-0308 | 2 |
| FR-ADM-03 | US-0403 | 1 |
| FR-ADM-04 | US-1202 | 1 |
| FR-ADM-05 | US-1201 | 1 |
| FR-ADM-06 | US-1203 | 1 |
| FR-ADM-07 | US-1205 | 1 |
| FR-ADM-08 | US-1205 | 1 |
| FR-ADM-09 | US-1204 | 1 |
| FR-AUD-01 | US-1204 | 1 |
| FR-AUD-02 | US-1204 | 1 |
| FR-BOOK-01 | US-0701, US-0705 | 2 |
| FR-BOOK-02 | US-0701, US-0705 | 2 |
| FR-BOOK-03 | US-0701, US-0705 | 2 |
| FR-BOOK-04 | US-0701, US-0705 | 2 |
| FR-BOOK-05 | US-0701, US-0705 | 2 |
| FR-BOOK-06 | US-0702 | 1 |
| FR-BOOK-07 | US-0701 | 1 |
| FR-BOOK-08 | US-0701 | 1 |
| FR-BOOK-09 | US-0702 | 1 |
| FR-BOOK-10 | US-0703, US-0704 | 2 |
| FR-BOOK-11 | US-0701 | 1 |
| FR-BOOK-15 | US-0706 | 1 |
| FR-CAN-01 | US-1002 | 1 |
| FR-CAN-02 | US-1001 | 1 |
| FR-CAN-03 | US-1001 | 1 |
| FR-CAN-04 | US-1002 | 1 |
| FR-CAN-06 | US-1002 | 1 |
| FR-CAN-07 | US-1002 | 1 |
| FR-CAN-08 | US-1002 | 1 |
| FR-FARE-01 | US-0401 | 1 |
| FR-FARE-02 | US-0402 | 1 |
| FR-FARE-03 | US-0401 | 1 |
| FR-FARE-04 | US-0404 | 1 |
| FR-FARE-05 | US-0401 | 1 |
| FR-FARE-06 | US-0401 | 1 |
| FR-FARE-09 | US-0402 | 1 |
| FR-NTF-01 | US-1101, US-1102, US-1103 | 3 |
| FR-NTF-02 | US-1101, US-1102, US-1103 | 3 |
| FR-NTF-03 | US-1102 | 1 |
| FR-NTF-07 | US-1104 | 1 |
| FR-PAY-01 | US-0801, US-0802 | 2 |
| FR-PAY-02 | US-0802 | 1 |
| FR-PAY-03 | US-0801, US-0802 | 2 |
| FR-PAY-04 | US-0803 | 1 |
| FR-PAY-05 | US-0803, US-0804 | 2 |
| FR-PAY-06 | US-0702, US-0805 | 2 |
| FR-PAY-07 | US-0804 | 1 |
| FR-PAY-08 | US-0801 | 1 |
| FR-PAY-09 | US-0806 | 1 |
| FR-PAY-11 | US-1005 | 1 |
| FR-REF-01 | US-0805, US-1003 | 2 |
| FR-REF-02 | US-1003 | 1 |
| FR-REF-03 | US-1004 | 1 |
| FR-REF-04 | US-1003 | 1 |
| FR-REF-05 | US-1003 | 1 |
| FR-REF-07 | US-1005 | 1 |
| FR-RPT-01 | US-1205 | 1 |
| FR-RPT-02 | US-1205 | 1 |
| FR-RPT-03 | US-1205 | 1 |
| FR-RT-01 | US-0301 | 1 |
| FR-RT-02 | US-0303 | 1 |
| FR-RT-03 | US-0304 | 1 |
| FR-RT-04 | US-0303 | 1 |
| FR-RT-05 | US-0303 | 1 |
| FR-RT-06 | US-0303 | 1 |
| FR-SCH-01 | US-0305 | 1 |
| FR-SCH-02 | US-0306 | 1 |
| FR-SCH-04 | US-0309 | 1 |
| FR-SCH-06 | US-0302, US-0307 | 2 |
| FR-SEAT-01 | US-0307 | 1 |
| FR-SEAT-02 | US-0504 | 1 |
| FR-SEAT-03 | US-0601 | 1 |
| FR-SEAT-04 | US-0601 | 1 |
| FR-SEAT-05 | US-0602, US-0603 | 2 |
| FR-SEAT-06 | US-0604 | 1 |
| FR-SEAT-07 | US-0505 | 1 |
| FR-SEAT-09 | US-0604 | 1 |
| FR-SRCH-01 | US-0502 | 1 |
| FR-SRCH-02 | US-0502 | 1 |
| FR-SRCH-03 | US-0502, US-0503 | 2 |
| FR-SRCH-04 | US-0502, US-0503 | 2 |
| FR-SRCH-05 | US-0502 | 1 |
| FR-SRCH-06 | US-0301, US-0501 | 2 |
| FR-SRCH-07 | US-0503 | 1 |
| FR-SRCH-11 | US-0502, US-0504 | 2 |
| FR-TKT-01 | US-0702, US-0901 | 2 |
| FR-TKT-02 | US-0902 | 1 |
| FR-TKT-03 | US-0901 | 1 |
| FR-TKT-04 | US-0903, US-0904, US-0905 | 3 |
| FR-TKT-05 | US-0903 | 1 |
| FR-TKT-06 | US-0903 | 1 |
| FR-TKT-08 | US-0904 | 1 |
| FR-TKT-09 | US-0906 | 1 |
| FR-TKT-10 | US-0903 | 1 |
| NFR-AVL-01 | US-1504 | 1 |
| NFR-AVL-02 | US-1101 | 1 |
| NFR-AVL-03 | US-1501 | 1 |
| NFR-AVL-04 | US-1503 | 1 |
| NFR-CMP-01 | US-1301 | 1 |
| NFR-CMP-02 | US-0503, US-1301, US-1404 | 3 |
| NFR-DAT-01 | US-0104, US-0601, US-0604, US-0605, US-1403 | 5 |
| NFR-DAT-02 | US-0104, US-0701, US-0702, US-0803, US-1002 | 5 |
| NFR-DAT-03 | US-0805, US-1003 | 2 |
| NFR-DAT-04 | US-0302, US-0304, US-0307, US-0504, US-0601, US-0603 | 6 |
| NFR-DAT-05 | US-0903 | 1 |
| NFR-MNT-01 | US-0101, US-0102, US-0605, US-1401, US-1405 | 5 |
| NFR-MNT-02 | US-0101, US-0102, US-0104, US-1501, US-1502 | 5 |
| NFR-MNT-03 | US-0105, US-1101, US-1504 | 3 |
| NFR-MNT-04 | US-0105, US-1005, US-1104, US-1504, US-1602 | 5 |
| NFR-MNT-05 | US-0103, US-0403, US-1203, US-1601, US-1603 | 5 |
| NFR-MNT-06 | US-1503 | 1 |
| NFR-PERF-01 | US-0301, US-0501, US-0502, US-1205, US-1403 | 5 |
| NFR-PERF-02 | US-0504, US-0505, US-1403 | 3 |
| NFR-PERF-03 | US-0702 | 1 |
| NFR-PERF-04 | US-0903, US-0904 | 2 |
| NFR-PRV-01 | US-0204, US-0205, US-1201, US-1204 | 4 |
| NFR-PRV-03 | US-0204 | 1 |
| NFR-PRV-05 | US-0402, US-0806 | 2 |
| NFR-SCL-01 | US-1403 | 1 |
| NFR-SCL-03 | US-0306 | 1 |
| NFR-SCL-04 | US-1403 | 1 |
| NFR-SEC-01 | US-0105, US-0201, US-0202, US-0206, US-1402 | 5 |
| NFR-SEC-02 | US-0801, US-0802 | 2 |
| NFR-SEC-03 | US-0207, US-0905, US-1202, US-1303, US-1402 | 5 |
| NFR-SEC-04 | US-0202, US-0206, US-0207, US-0703, US-1201, US-1202, US-1402 | 7 |
| NFR-SEC-05 | US-0201, US-0203, US-1103, US-1402 | 4 |
| NFR-SEC-06 | US-0103, US-1501 | 2 |
| NFR-SEC-07 | US-0102 | 1 |
| NFR-SEC-08 | US-0901, US-1402 | 2 |
| NFR-UX-01 | US-0503, US-0704, US-0705 | 3 |
| NFR-UX-02 | US-0308, US-0904, US-1301, US-1404 | 4 |
| NFR-UX-03 | US-0501, US-0904, US-1301, US-1404 | 4 |
| NFR-UX-04 | US-0308, US-0503, US-0704, US-0705, US-0902, US-0904, US-1004, US-1102, US-1302, US-1303 | 10 |
| NFR-UX-05 | US-0705, US-0706, US-1303 | 3 |
| NFR-UX-06 | US-0503 | 1 |

## 5. Traceability gaps and deferrals

The following requirements are not represented by a story. Each is either
deferred by MVP_SCOPE.md or blocked by an open question. This is a deliberate
record, not an omission.

| Group | Requirements | Reason |
|---|---|---|
| Guest and identity | FR-ACC-06, FR-ACC-09, FR-ACC-10 | Account required in MVP (Q-15, ASM-07); social sign-in P3; data export P2 and blocked by Q-89. |
| Search breadth | FR-SRCH-08, FR-SRCH-09, FR-SRCH-10, FR-SRCH-12 | Connecting, return, multi-city and flexible-date search are P2/P3 in MVP_SCOPE.md. |
| Network breadth | FR-RT-07, FR-RT-08, FR-RT-09 | Suspension periods and map views are P2/P3; bulk import is P2 and blocked by Q-89. |
| Schedule breadth | FR-SCH-03, FR-SCH-05, FR-SCH-08, FR-SCH-09 | Exceptions, delay notices, platforms and charting are P2/P3; FR-SCH-04 is US-0309. |
| Inventory breadth | FR-SEAT-08, FR-SEAT-10, FR-SEAT-11, FR-SEAT-12, FR-SEAT-13 | Attributes, waitlist, quotas, blocking and segment resale are deferred or blocked by Q-11/Q-70/Q-78. |
| Booking breadth | FR-BOOK-12, FR-BOOK-13, FR-BOOK-14 | Modification, group booking and waitlist are P3; cancel-and-rebook covers MVP. |
| Pricing breadth | FR-FARE-07, FR-FARE-08 | Promotions and dynamic pricing are P2/P3. |
| Payment breadth | FR-PAY-10, FR-PAY-12, FR-PAY-13, FR-PAY-14 | Extra methods, disputes, tokenisation and instalments are P1–P3; one local method is covered by FR-PAY-08. |
| Ticket breadth | FR-TKT-07, FR-TKT-11, FR-TKT-12 | Offline verification, gate hardware and transfer are deferred; manual PNR fallback covers MVP. |
| After-sales breadth | FR-CAN-09, FR-CAN-10, FR-CAN-11, FR-REF-06, FR-REF-08, FR-REF-09 | Operator cancellation, staff cancellation, no-show and manual approval are P2/P3 or policy-open. |
| Admin and reporting | FR-ADM-10, FR-ADM-11, FR-ADM-12, FR-ADM-13, FR-RPT-04, FR-RPT-05 | Exception approvals, templates, bulk import, alerts and advanced reporting are P2/P3. |
| Notification and audit | FR-NTF-04, FR-NTF-05, FR-NTF-06, FR-AUD-03, FR-AUD-04 | Disruption notices, reminders, preferences, PII access logging and retention automation are P2. |

**Registered gaps that do block scheduled scope.** Q-87 blocks US-0905;
Q-89 affects trip-generation status and all 202 job endpoints; Q-88 blocks
cancellation-policy versioning inside US-1001; Q-27 and Q-41 gate the entire
money path. These are tracked in PROJECT_RISKS.md and DEPENDENCY_MAP.md.

## 6. Backlog health

- 82 stories, 68 features, 16 epics.
- 72 P0 stories (483 points).
- 10 P1 stories (46 points).
- 11 stories blocked by an open decision; 3 stories unscheduled.
- Largest story: 13 points. Stories above 8 points: 7.

## 7. Unscheduled stories

| Story | Title | Points | Status | Why not scheduled |
|---|---|---:|---|---|
| US-0309 | Trip status lifecycle and delay updates | 5 | Not started | P1 trip lifecycle; first descope candidate. |
| US-0905 | Trip manifest scoped to the examiner | 5 | Blocked (Q-87) | Examiner trip assignment is not persisted (Q-87). |
| US-0906 | Ticket reissue with a single entitlement | 5 | Not started | P1 ticket reissue; first descope candidate. |

## 8. Definition of Ready and Done

A story enters a sprint only when DEFINITION_OF_READY.md is satisfied. It is
accepted only when DEFINITION_OF_DONE.md is satisfied. The backlog status is
not evidence of either; the sprint review is.
