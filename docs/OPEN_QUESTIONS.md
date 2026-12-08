# Railway Express — Open Questions

| Field | Value |
|---|---|
| Version | 0.1 (Draft) |
| Status | Open — decisions pending |
| Rule | No question here is answered by this document. "Provisional stance" is a placeholder for planning only and must not be treated as a decision. |

**Blocking levels**
- **A** — blocks architecture or the data model; cannot start the affected module.
- **B** — blocks MVP scope or policy; must be answered before build of that module.
- **C** — can be deferred beyond MVP without rework risk.
- **D** — needed before launch (legal, operational), but not before build.

---

## 1. Business model and context

| ID | Question | Why it matters | Provisional stance (not a decision) | Block |
|---|---|---|---|---|
| Q-01 | Is this a single-operator system, or a marketplace selling for multiple operators? | Determines tenancy, settlement, inventory ownership and the entire data model | Single operator | A |
| Q-02 | Is this a real commercial deployment, or a demonstration/portfolio project? | Real money and real passengers demand compliance, SLAs and security far beyond a demo | Real commercial system | A |
| Q-03 | Which country and market? Which currency, language and tax regime? | Drives payments, invoicing, refund law, localisation and hosting | Undetermined | A |
| Q-04 | Who is the system of record for inventory — this platform or an external rail system? | Determines whether we own seat truth or synchronise with an external authority | This platform | A |
| Q-05 | What is the revenue model (ticket margin, commission, service fee, subscription)? | Affects fare breakdown, invoicing and reporting | Service fee per booking | B |
| Q-06 | Are counter sales, call-centre sales or third-party resellers in scope? | Adds cash handling, shifts, reconciliation and partner APIs | Direct online only | B |

## 2. Network, routes and inventory

| ID | Question | Why it matters | Provisional stance | Block |
|---|---|---|---|---|
| Q-07 | What is the network shape — linear corridors, branching lines, loops, multiple operators? | Determines route modelling and search complexity | Branching national network | A |
| Q-08 | Do journeys cross midnight or span multiple days? Across timezones? | Forces explicit day-offset and timezone handling everywhere | Yes, multi-day and single timezone | A |
| Q-09 | Is a seat resellable on segments the original passenger does not use? | Changes inventory from simple counts to segment intervals | Segment-based inventory required | A |
| Q-10 | What seat types exist — seats, berths (lower/middle/upper), standing/unreserved? | Determines coach layout, seat map and fare basis | Seats and berths, no unreserved | A |
| Q-11 | Are waitlists, RAC, quotas or overbooking required? | A major behavioural and policy subsystem, not a small feature | None in MVP | B |
| Q-12 | Must passengers choose their own seat, or is automatic assignment acceptable? | Drives seat map UI and inventory locking granularity | Auto-assign, optional choice later | B |
| Q-13 | How often do timetables change, and who publishes them? What booking horizon is required? | Sets trip generation strategy and change management | Seasonal change, 60-day horizon | B |
| Q-14 | Who owns platform and boarding-point data, and how current must it be? | Affects operations scope and passenger communication | Out of MVP | C |
| Q-15 | Is guest checkout allowed, or is an account mandatory? | Affects identity, ticket retrieval and fraud control | Account required, guest later | B |

## 3. Booking, passengers and fares

| ID | Question | Why it matters | Provisional stance | Block |
|---|---|---|---|---|
| Q-16 | Is identity verification required, and for which passengers, using which documents? | Adds a third-party dependency and affects privacy obligations | Declared ID only, no verification | B |
| Q-17 | What is the maximum party size, and how are infants and children priced? | Affects booking limits, seat occupancy and fares | 6 passengers, child fare from age 3 | B |
| Q-18 | What is the fare basis — distance slabs, station pairs, class multipliers, dynamic? | Core pricing engine design | Distance and class based | A |
| Q-19 | Which concessions exist (child, senior, student, disability) and who validates eligibility? | Legal and fraud implications; requires evidence at booking or boarding | Child and senior only | B |
| Q-20 | Are return trips and multi-city journeys required at launch? | Multiplies booking and refund complexity | Not in MVP | C |
| Q-21 | When does booking close before departure? | Affects inventory cut-off, verification and no-show handling | 30 minutes | B |
| Q-22 | How long should a seat hold last, and should holds be visible to other users? | Balances conversion against inventory blocking | 10 minutes, not visible | B |
| Q-23 | Is name change or ticket transfer permitted? | Fraud risk and policy complexity | Not permitted | C |
| Q-24 | Can a passenger cancel some passengers but not all? | Affects refund granularity and seat release | Whole booking only in MVP | B |
| Q-25 | If payment succeeds but the seat can no longer be allocated, what happens? | Defines the compensating transaction and passenger remedy | Automatic full refund plus notification | A |
| Q-26 | Are displayed fares tax-inclusive or exclusive, and how is rounding handled? | Consumer-protection and accounting correctness | Tax-inclusive, round to minor unit | B |

## 4. Payments

| ID | Question | Why it matters | Provisional stance | Block |
|---|---|---|---|---|
| Q-27 | Which payment gateway(s), in which country, supporting which methods? | Everything about payments depends on this | Undetermined | A |
| Q-28 | Who bears gateway fees, including on refunds? | Margin impact and refund amount accuracy | Operator bears fees | B |
| Q-29 | Are refunds automatic on cancellation, or manually approved? What threshold? | Determines workflow and staffing | Automatic below threshold | B |
| Q-30 | Are partial payments, pay-later, instalments or wallets required? | Significant state-machine complexity | Not in MVP | C |
| Q-31 | How are chargebacks and disputes handled and by whom? | Financial exposure and process ownership | Post-MVP | C |
| Q-32 | May passengers save payment methods? | Tokenisation scope and PCI implications | Not in MVP | C |
| Q-33 | What is the refund settlement timeline promised to passengers? | Consumer law and support expectations | 5–7 business days | D |

## 5. Ticketing and verification

| ID | Question | Why it matters | Provisional stance | Block |
|---|---|---|---|---|
| Q-34 | Which ticket media are required — PDF, QR, SMS, wallet pass, printed paper? | Determines issuance and delivery design | PDF + QR + SMS link | B |
| Q-35 | Who verifies tickets — on-board conductor, gate staff, or both? | Defines roles, devices and duplicate-scan rules | On-board conductor | B |
| Q-36 | What connectivity exists on board and at stations? | Decides whether offline verification is mandatory | Intermittent, manual fallback acceptable | A |
| Q-37 | What does "verified" mean — checked in at a gate, or inspected on board? | Changes the ticket state model | Inspected on board, single use | B |
| Q-38 | Is identity checked against the ticket at boarding, and by whom? | Fraud control versus boarding speed | Spot checks only | C |
| Q-39 | What are the reissue and reprint rules? | Prevents duplicate entitlements | Reissue allowed, same ticket identity | C |
| Q-40 | What is the procedure for a forged or duplicated ticket? | Legal and operational response | Report and refuse boarding | D |

## 6. Cancellation and refunds

| ID | Question | Why it matters | Provisional stance | Block |
|---|---|---|---|---|
| Q-41 | What are the exact refund slabs by time before departure and fare type? | Core business rule; must be published and legally sound | Undetermined — must not be assumed | B |
| Q-42 | What is the no-show policy? | Revenue protection and fairness | No refund | B |
| Q-43 | Must refunds return to the original instrument, or may account credit be offered? | Consumer law and payment constraints | Original instrument only | B |
| Q-44 | Who approves refunds, and what are the authorised limits? | Separation of duties and fraud control | Administrator approves in MVP | B |
| Q-45 | When the operator cancels a train, what is owed beyond a refund? | Compensation obligations | Full refund only | C |
| Q-46 | How are partial refunds handled when only some passengers cancel? | Depends on Q-24 | Not applicable in MVP | B |

## 7. Administration and governance

| ID | Question | Why it matters | Provisional stance | Block |
|---|---|---|---|---|
| Q-47 | Which roles exist in the operator's organisation, and who holds each? | The role model must match real staffing | Roles in USER_ROLES.md | B |
| Q-48 | Who may change fares, and is an approval step required? | Financial control and audit | Admin with audit | B |
| Q-49 | Which reports are mandatory — tax, regulatory, board? | Determines reporting scope and data retention | Sales and refunds only | C |
| Q-50 | How long must booking, payment, ticket and audit data be retained? | Legal obligation and storage design | 7 years financial, 2 years PII | D |
| Q-51 | What must be logged for audit, and can logs ever be deleted? | Compliance evidence | Append-only, no deletion | B |

## 8. Non-functional, operations and legal

| ID | Question | Why it matters | Provisional stance | Block |
|---|---|---|---|---|
| Q-52 | What scale is expected — trips per day, seats, peak concurrent users, bookings per second? | Sizes everything; unknown today | Undetermined | A |
| Q-53 | What availability target is required, and what degradation is acceptable? | Drives architecture and cost | 99.9% booking path | A |
| Q-54 | What are the RPO and RTO for booking and payment data? | Backup and disaster recovery design | RPO 15 min, RTO 4 h | A |
| Q-55 | Which hosting model and region — cloud, on-premise, data residency rules? | Architecture and compliance | Undetermined | A |
| Q-56 | Which privacy regime applies (GDPR-like, local data protection)? | Consent, deletion, retention and breach duties | Undetermined | D |
| Q-57 | What accessibility standard is legally required? | Scope of accessibility work | WCAG 2.1 AA | D |
| Q-58 | Which browsers and devices must be supported, including staff devices? | Compatibility scope | Current evergreen browsers, mobile web | B |
| Q-59 | Which notification channels are required, and is there a cost ceiling for SMS? | Delivery design and operating cost | Email + SMS | C |
| Q-60 | Are there regulatory approvals or licences needed to sell tickets? | Legal gating for launch | Unknown | D |

## 9. Delivery

| ID | Question | Why it matters | Provisional stance | Block |
|---|---|---|---|---|
| Q-61 | Is there an existing brand, design system or reference product to follow? | UI consistency and effort | None | C |
| Q-62 | What is the team size, budget and target launch date? | Scope realism | Undetermined | B |
| Q-63 | What are the agreed success metrics and their targets (BG-1 to BG-6)? | Defines "done" beyond feature completeness | Undetermined | C |
| Q-64 | Is a sandbox payment environment acceptable for MVP demonstrations? | Determines whether real money is required | Yes, sandbox | B |

---

## 10. Blocking summary

| Priority | Questions that must be answered first |
|---|---|
| **A — before any design** | Q-01, Q-02, Q-03, Q-04, Q-07, Q-08, Q-09, Q-10, Q-18, Q-25, Q-27, Q-36, Q-52, Q-53, Q-54, Q-55 |
| **B — before the affected module** | Q-05, Q-06, Q-11, Q-12, Q-13, Q-15, Q-16, Q-17, Q-19, Q-21, Q-22, Q-24, Q-26, Q-28, Q-29, Q-34, Q-35, Q-37, Q-41, Q-42, Q-43, Q-44, Q-46, Q-47, Q-48, Q-51, Q-58, Q-62, Q-64, Q-65, Q-66, Q-67, Q-71, Q-72, Q-73, Q-75, Q-77, Q-78, Q-82, Q-84, Q-86, Q-87, Q-88, Q-89 |
| **C — safe to defer** | Q-14, Q-20, Q-23, Q-30, Q-31, Q-32, Q-38, Q-39, Q-45, Q-49, Q-59, Q-61, Q-63, Q-68, Q-69, Q-70, Q-74, Q-76, Q-79, Q-80, Q-83, Q-85 |
| **D — before launch** | Q-33, Q-40, Q-50, Q-56, Q-57, Q-60, Q-81 |

> Q-65 – Q-70 were added on 2026-12-03 by the domain analysis in
> `DOMAIN_MODEL.md`. See §13.
>
> Q-71 – Q-76 were added on 2026-12-05 by the stack evaluation in
> `STACK_EVALUATION.md`. See §14.
>
> Q-77 – Q-81 were added on 2026-12-05 by the physical database design in
> `DATABASE_DESIGN.md`. See §15.

> Q-82 - Q-86 were added on 2026-12-05 by the API contract design in
> `API_SPECIFICATION.md`. See section 16.
>
> Q-87 - Q-89 were added on 2026-12-05 by the contract-to-storage map in
> `API_SPECIFICATION.md` section 20.3. See section 17.

## 11. Decision log

| ID | Decision | Decided by | Date | Affects |
|---|---|---|---|---|
| D-001 | *(no decisions recorded yet)* | — | — | — |
| D-002 | Vercel is the hosting platform; the client/server split is deployment-only, not a service split | Product owner | 2026-12-05 | Q-55, ADR-001, ADR-002, ADR-022 |
| D-003 | Better Auth is the authentication authority; shadcn/ui is the component approach | Product owner | 2026-12-05 | ADR-021, ADR-010 |

## 12. Working assumptions register

These assumptions are currently used for planning and appear in `REQUIREMENTS.md` §9.
They remain **unconfirmed**.

| Assumption | Depends on | Risk if wrong |
|---|---|---|
| Single-operator system | Q-01 | High — multi-tenancy is a deep architectural change |
| Real commercial deployment | Q-02 | High — compliance and security scope changes entirely |
| One currency and language at launch | Q-03 | Medium — localisation rework |
| Segment-based inventory | Q-09 | High — inventory model redesign |
| No waitlist or overbooking in MVP | Q-11 | Medium — booking state machine redesign |
| Account required, guest checkout later | Q-15 | Low |
| Automatic seat assignment | Q-12 | Low |
| Refund to original instrument | Q-43 | Medium |
| Manual verification fallback is sufficient | Q-36 | High — offline sync is a separate subsystem |
| 30-minute booking cut-off | Q-21 | Low |

## 13. Domain analysis additions (2026-12-03)

These questions emerged while modelling the domain. They are registered here so
that `DOMAIN_MODEL.md`, `BUSINESS_RULES.md` and `BOOKING_LIFECYCLE.md` reference a
single register.

| ID | Question | Why it matters | Provisional stance | Block |
|---|---|---|---|---|
| Q-65 | Is same-seat handover at an intermediate station permitted, and with what minimum turnaround and operational responsibility? | Decides whether adjacent-interval resale is operationally safe or merely arithmetically possible | Handover allowed, turnaround undefined | B |
| Q-66 | For overnight services, does search match the departure date at the boarding station or the trip's service date? | Determines the primary search path, ticket display and verification lookup | Match boarding-station departure date; keep service date on the ticket | B |
| Q-67 | If payment is in flight when a hold expires, is there a grace period, a hold extension, or an automatic refund? | The riskiest race in the system; decides whether passengers can be charged without a seat | Short grace window, then automatic full refund | B |
| Q-68 | When the operator changes a trip's schedule, which cancellation and refund terms apply? | Time-based policy is evaluated against a time the operator moved | Apply the more favourable of original and changed terms | C |
| Q-69 | How is a single payment allocated across multiple passengers for partial refunds? | Determines refund arithmetic, reporting and rounding rules | Pro-rata by fare paid | C |
| Q-70 | May staff block seats for maintenance, staff use or accessibility, and how is that capacity released? | Decides whether blocked seats are inventory exclusions or allocations | Blocking allowed with reason and expiry | C |

## 14. Hosting and platform additions (2026-12-05)

These questions emerged from the stack evaluation. Vercel is a confirmed hard
requirement; these are the decisions that requirement leaves open.

| ID | Question | Why it matters | Provisional stance | Block |
|---|---|---|---|---|
| Q-71 | Will the project use Vercel Pro, and who owns the cost? | Hobby cron runs once per day; the hold sweep and outbox require one-minute schedules | Pro, owned by the project | B |
| Q-72 | Which custom domain and DNS zone will be used, and can the app and API share one site? | Determines cookie topology, CORS and whether Better Auth works in Safari | `app.example.com`, `/api` on the same site | B |
| Q-73 | Which MongoDB Atlas tier and region, and does it satisfy data residency (Q-55)? | Transactions, PITR, connection budget and latency all depend on it | Dedicated replica set, co-located with functions | B |
| Q-74 | What is the policy for preview deployments and authentication? | Previews have different origins and must not touch production identity | Mock auth, synthetic data, no production secrets | C |
| Q-75 | Is up to 60 seconds of delay acceptable for notifications and refund retries? | Sets the background-latency budget and the support promise | Yes, 60 seconds | B |
| Q-76 | May the API and jobs move off Vercel later if limits or cost demand it? | Determines whether portability work is funded now or deferred | Yes; Express and job code stay portable | C |

## 15. Database design additions (2026-12-05)

These questions emerged while writing the physical database design. Each one
changes a document shape, a bound or a retention rule, so it is registered rather
than assumed.

| ID | Question | Why it matters | Provisional stance | Block |
|---|---|---|---|---|
| Q-77 | What is the maximum number of stops on a route, and therefore the maximum number of intervals on one seat? | Bounds `trip_seats.allocations[]` and the 16 MB document limit; drives the alert threshold and the seat-document size estimate | 50 stops per route | B |
| Q-78 | Which seat attributes must be stored and honoured (window, aisle, lower/middle/upper berth, accessible, ladies-only), and must automatic assignment respect them? | Determines `coach_types.seatTemplate`, `trip_seats.attributes` and the assignment algorithm; getting it wrong forces a backfill on live inventory | Window/lower/accessible stored; auto-assign respects accessibility only | B |
| Q-79 | After a trip completes, how long must per-seat allocation history be retained, and may `trip_seats` be archived or purged? | Seat documents are the largest collection; retention decides whether history lives in the seat document or only in booking/ticket snapshots | Keep booking/ticket snapshots; archive seat docs after the dispute window | C |
| Q-80 | How stale may the advisory availability read model be before the UI must re-check authoritatively? | Sets the projection refresh cadence and the wording of "N seats left"; the hold remains authoritative either way | ≤ 60 seconds | C |
| Q-81 | Must the audit hash chain be anchored externally (WORM storage, notarisation) to be tamper-evident, or is an internal chain sufficient? | An internal chain detects edits made through the application but not an attacker with database write access | Internal chain for MVP; external anchoring post-MVP | D |

## 16. API contract additions (2026-12-05)

These questions emerged while designing the REST contracts. Each one changes a
schema, an error code or a published artefact, so it is registered rather than
assumed.

| ID | Question | Why it matters | Provisional stance | Block |
|---|---|---|---|---|
| Q-82 | Is the MVP single-currency, and if not, which currencies and which exchange-rate source apply? | `Money` carries a currency on every value; multi-currency changes fare storage, rounding, refunds and reporting | One currency per deployment, ISO-4217 code carried on every amount | B |
| Q-83 | Should the API publish a public machine-readable availability or fare feed for partners, or is search browser-only? | A partner feed needs stable credentials, quotas, caching and a contract distinct from the passenger UI | No public feed in MVP | C |
| Q-84 | Should `GET /api/v1/openapi.json` and the `/api/v1/docs` UI be public in production, or restricted to staff? | The document exposes the full surface and error catalogue; hiding it is obscurity, not security, but it is still a policy choice | Public document, no secrets in it | B |
| Q-85 | How long must a deprecated major API version run in parallel with its successor? | Sets the deprecation window, the cost of dual-running and the client migration deadline | Six months after the successor is generally available | C |
| Q-86 | How long must idempotency records for payment-affecting operations be retained? | Replay protection and audit evidence compete with storage and data-minimisation duties | 7 days for payment scopes, 24 hours for others | B |

## 17. API persistence additions (2026-12-05)

These questions were raised by the contract-to-storage map in
`API_SPECIFICATION.md` §20.3. Each one blocks an endpoint that is specified but
not yet backed by an approved collection.

| ID | Question | Why it matters | Provisional stance | Block |
|---|---|---|---|---|
| Q-87 | How is a ticket examiner assigned to a trip: a scoped `role_assignments` row, a dedicated assignment collection, or a roster imported from operations? | R-04 manifest and verification scope cannot be enforced without a persisted assignment; `role_assignments.scopeKey` currently documents only `global` and `operator:{id}` | Scoped role assignment with `scopeKey = trip:{tripId}` | B |
| Q-88 | Are cancellation policies a dedicated versioned collection, or structured entries in `config_parameters`? | Bookings and cancellations reference `cancellationPolicyVersionId`; the API exposes version creation and activation, so the storage must support immutability and effective dates | Dedicated `cancellation_policies` collection | B |
| Q-89 | Do imports, data exports and trip generations share one durable job-record collection, or reuse `job_leases`? | Each returns `202` with a status URL; `job_leases` holds a lease, not a durable result, so status cannot be served reliably today | One `job_runs` collection with status, progress and result | B |

