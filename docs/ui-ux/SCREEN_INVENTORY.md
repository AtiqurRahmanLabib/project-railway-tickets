# Railway Express — Screen Inventory

| Field | Value |
|---|---|
| Version | 0.2 (Draft for approval — Stitch sequence added) |
| Status | Proposed inventory — not an approved scope change |
| Owner | Product + Design |
| Screens | 39 total: 21 passenger, 3 staff, 14 admin, 1 future super-admin gap |
| Sources | `docs/REQUIREMENTS.md`, `docs/MVP_SCOPE.md`, `docs/USER_ROLES.md`, `docs/BUSINESS_RULES.md`, `docs/BOOKING_LIFECYCLE.md`, `docs/PRODUCT_BACKLOG.md`, `docs/API_SPECIFICATION.md`, `docs/API_AUTHORIZATION.md`, `docs/SYSTEM_ARCHITECTURE.md` |
| Related | `DESIGN_DIRECTION.md`, `DESIGN_SYSTEM.md`, `DESIGN_PROMPT_INDEX.md`, `STITCH_DESIGN_WORKFLOW.md`, `stitch-prompts/` |

> **Scope rule.** A screen is listed only when an approved requirement, role
> permission, story acceptance criterion or API resource requires it. Features
> explicitly deferred in `MVP_SCOPE.md` are excluded. The super-admin screen is
> documented as a future gap, not as MVP scope.

---

## 1. Status legend

| Status | Meaning |
|---|---|
| **MVP P0** | Required for the MVP definition of done. Design and build. |
| **MVP P1** | Included if capacity allows; first to descope. |
| **Blocked** | A named open question prevents a final design. The prompt may design the structure but must mark unresolved values. |
| **Future** | Not in MVP. No approved requirement. Design only a gap/discovery brief. |
| **Supporting** | Required policy/content surface rather than a transactional screen. |

---

## 2. Passenger and public screens

| ID | Screen | Route (proposed) | Actor | Priority | Status | Journeys | Traces | Prompt |
|---|---|---|---|---|---|---|---|---|
| P-01 | Home and trip search | `/` | Guest, Passenger | P0 | MVP P0 | J1 | FR-SRCH-01, FR-SRCH-06, NFR-UX-01/06 | `P-01-home-search.md` |
| P-02 | Search results and filters | `/search` | Guest, Passenger | P0 | MVP P0 | J1 | FR-SRCH-02/03/04/05/07/11, US-0503 | `P-02-search-results.md` |
| P-03 | Trip, class and fare selection | `/trips/[tripId]` | Guest, Passenger | P0 | MVP P0 | J1, J2 | FR-SRCH-03, FR-FARE-02/09, FR-BOOK-01, US-0502/0504 | `P-03-trip-fare-selection.md` |
| P-04 | Seat selection | `/trips/[tripId]/seats` | Passenger | P1 | MVP P1 | J2 | FR-SEAT-07, US-0505, Q-78 | `P-04-seat-selection.md` |
| P-05 | Passenger details | `/book/[holdId]/passengers` | Passenger | P0 | MVP P0 | J2 | FR-BOOK-01/02/03/04/08, US-0701/0705 | `P-05-passenger-details.md` |
| P-06 | Review and payment handoff | `/book/[holdId]/review` | Passenger | P0 | MVP P0 | J2 | FR-BOOK-05/07, FR-PAY-01/02/03, US-0705/0802 | `P-06-review-payment.md` |
| P-07 | Payment return and pending | `/book/[holdId]/payment/return` | Passenger | P0 | MVP P0 | J2 | FR-PAY-04/05/07, US-0803/0804, Q-67 | `P-07-payment-return.md` |
| P-08 | Booking confirmation | `/bookings/[bookingId]/confirmation` | Passenger | P0 | MVP P0 | J2, J3 | FR-BOOK-09, FR-TKT-01/02, US-0702/0902 | `P-08-booking-confirmation.md` |
| P-09 | Booking lookup | `/lookup` | Guest, Passenger | P0 | MVP P0 | J2, J7 | FR-BOOK-10, US-0703 | `P-09-booking-lookup.md` |
| P-10 | My bookings | `/account/bookings` | Passenger | P0 | MVP P0 | J2, J5 | FR-BOOK-10, US-0704 | `P-10-my-bookings.md` |
| P-11 | Booking detail | `/account/bookings/[bookingId]` | Passenger | P0 | MVP P0 | J2, J3, J5 | FR-BOOK-10, FR-TKT-02, US-0704 | `P-11-booking-detail.md` |
| P-12 | Ticket view and download | `/account/bookings/[bookingId]/tickets/[ticketId]` | Passenger | P0 | MVP P0 | J3 | FR-TKT-02/03, US-0902 | `P-12-ticket-view.md` |
| P-13 | Cancellation quote and confirmation | `/account/bookings/[bookingId]/cancel` | Passenger | P0 | Blocked — Q-41 | J5 | FR-CAN-01/02/03/07, US-1001 | `P-13-cancellation-quote.md` |
| P-14 | Refund status | `/account/bookings/[bookingId]/refund` | Passenger | P0 | Blocked — Q-33, Q-41 | J5 | FR-REF-03, US-1004 | `P-14-refund-status.md` |
| P-15 | Sign in | `/sign-in` | Passenger, Staff | P0 | MVP P0 | J2, J7 | FR-ACC-02, US-0202 | `P-15-sign-in.md` |
| P-16 | Register | `/register` | Guest | P0 | MVP P0 | J2 | FR-ACC-01, US-0201 | `P-16-register.md` |
| P-17 | Verify contact | `/verify` | Guest, Passenger | P0 | MVP P0 | J2 | FR-ACC-01, US-0201 | `P-17-verify-contact.md` |
| P-18 | Password reset | `/forgot-password`, `/reset-password` | Guest, Passenger | P0 | MVP P0 | J2 | FR-ACC-02/08, US-0203 | `P-18-password-reset.md` |
| P-19 | Profile and sessions | `/account/profile` | Passenger | P0 | MVP P0 | J2, J7 | FR-ACC-04, US-0202/0204 | `P-19-profile-sessions.md` |
| P-20 | Saved travellers | `/account/travellers` | Passenger | P1 | MVP P1 | J2 | FR-ACC-05, US-0205 | `P-20-saved-travellers.md` |
| P-21 | Policy and legal pages | `/legal/terms`, `/legal/privacy`, `/legal/cancellation` | Guest, Passenger | P0 | Supporting | J1–J5 | NFR-PRV-06, Q-56, Q-41 | `P-21-policy-legal.md` |

### Passenger notes

- **P-01 and P-02** are separate routes but share the search form and URL state.
- **P-03** is the class/fare confirmation step before a hold. If the final design
  collapses it into P-02, the class/fare states still need a designed surface.
- **P-04** is optional because seat selection is P1; auto-assignment is the P0
  path.
- **P-06 and P-07** are distinct because the gateway is hosted and the return is
  a verification state, not a success state.
- **P-13** can design the flow, but must not invent refund slabs (Q-41).
- **P-14** can design the timeline, but must not promise an unapproved settlement
  window (Q-33).
- **P-21** content is blocked by jurisdiction/privacy decisions (Q-03, Q-56).

---

## 3. Staff screens

| ID | Screen | Route (proposed) | Actor | Priority | Status | Journeys | Traces | Prompt |
|---|---|---|---|---|---|---|---|---|
| S-00 | Staff sign-in, MFA and step-up | `/sign-in`, `/mfa`, step-up dialog | Ticket Examiner, Support, Refund Officer, Operations, Administrator | P0 | MVP P0 | J2, J7 | FR-ACC-07, US-0206 | `S-00-staff-auth.md` |
| S-01 | Ticket verification | `/staff/verify` | Ticket Examiner | P0 | MVP P0 | J4 | FR-TKT-04/05/06/08, US-0904 | `S-01-ticket-verification.md` |
| S-02 | Trip manifest | `/staff/trips/[tripId]/manifest` | Ticket Examiner | P0 | Blocked — Q-87 | J4 | FR-TKT-04, US-0905 | `S-02-trip-manifest.md` |

### Staff notes

- **S-00** is a shared staff authentication surface. It reuses P-15 for the first
  factor, then adds mandatory TOTP enrolment/challenge and the step-up dialog.
- **S-01** is the primary examiner screen and must be designed for 360px width,
  one hand and intermittent connectivity.
- **S-02** is recorded as blocked because examiner-to-trip assignment is not
  resolved (Q-87). The prompt must produce a conditional brief, not invent an
  assignment model.

---

## 4. Administrator and back-office screens

| ID | Screen | Route (proposed) | Actor | Priority | Status | Journeys | Traces | Prompt |
|---|---|---|---|---|---|---|---|---|
| A-01 | Admin dashboard | `/admin` | Support, Refund, Operations, Administrator | P1 | MVP P1 | J6, J7 | FR-ADM-07, US-1205 | `A-01-admin-dashboard.md` |
| A-02 | Support console | `/admin/support` | Support Agent, Administrator | P0 | MVP P0 | J7 | FR-ADM-05, US-1201 | `A-02-support-console.md` |
| A-03 | User and role administration | `/admin/users` | Administrator | P0 | MVP P0 | J7 | FR-ADM-04, US-1202, Q-47 | `A-03-user-role-admin.md` |
| A-04 | Operational configuration | `/admin/config` | Administrator | P0 | MVP P0 | J6, J7 | FR-ADM-06, US-1203 | `A-04-operational-config.md` |
| A-05 | Audit trail | `/admin/audit` | Administrator; Staff see own actions | P0 | MVP P0 | J7 | FR-ADM-09, FR-AUD-01/02, US-1204 | `A-05-audit-trail.md` |
| A-06 | Refund operations | `/admin/refunds` | Refund Officer, Administrator | P1 | Blocked — Q-41, Q-44 | J5, J7 | FR-REF-07, US-1005 | `A-06-refund-operations.md` |
| A-07 | Reports and exports | `/admin/reports` | Refund, Operations, Administrator | P1 | MVP P1 | J6, J7 | FR-RPT-01/02/03, FR-ADM-08, US-1205 | `A-07-reports.md` |
| A-08 | Station registry | `/admin/network/stations` | Operations, Administrator | P0 | MVP P0 | J6 | FR-RT-01, FR-ADM-01, US-0301 | `A-08-station-registry.md` |
| A-09 | Train and coach-type registry | `/admin/network/trains` | Operations, Administrator | P0 | MVP P0 | J6 | FR-ADM-02, FR-SCH-06, US-0302 | `A-09-train-registry.md` |
| A-10 | Route and route-version editor | `/admin/network/routes` | Operations, Administrator | P0 | MVP P0 | J6 | FR-RT-02/03/04, US-0303/0304 | `A-10-route-editor.md` |
| A-11 | Schedule and trip generation | `/admin/network/schedules` | Operations, Administrator | P0 | MVP P0 | J6 | FR-SCH-01/02, US-0305/0306 | `A-11-schedule-trip-generation.md` |
| A-12 | Trip detail, composition and disruption | `/admin/trips/[tripId]` | Operations, Administrator | P0 | MVP P0 | J6 | FR-SCH-06, FR-ADM-01/02, US-0307/0308/0309 | `A-12-trip-detail-disruption.md` |
| A-13 | Fare version editor | `/admin/fares` | Administrator | P0 | MVP P0 | J6 | FR-ADM-03, FR-FARE-01/03, US-0403 | `A-13-fare-version-editor.md` |
| A-14 | Cancellation and refund policy editor | `/admin/policies` | Administrator | P0 | Blocked — Q-41, Q-88 | J5, J6 | FR-ADM-03, BR-CAN-03, US-1001/1203 | `A-14-policy-editor.md` |

### Admin notes

- **A-02** is the support surface: PNR/email/phone search, masked detail, resend,
  case notes.
- **A-03** covers users, role grants/revocations and suspension. Super-admin
  assignment is future and is not included.
- **A-06** is P1 and includes retry/reconciliation; approval controls are P2 and
  blocked by Q-44. Do not design an invented approval threshold.
- **A-08 to A-12** are required by FR-ADM-01/02 and the network lifecycle. They
  are back-office CRUD/versioning surfaces, not new product scope.
- **A-13 and A-14** are versioned policy editors. Published versions are
  immutable and effective dates are prospective.
- **A-01 and A-07** are P1 and are first candidates for descope.

---

## 5. Future super-administrator screen

| ID | Screen | Route (proposed) | Actor | Priority | Status | Traces | Prompt |
|---|---|---|---|---|---|---|---|
| SA-01 | Super Administrator break-glass and privilege elevation | `/admin/break-glass` | Super Administrator (R-12) | Not in MVP | Future — no approved requirement | `USER_ROLES.md` R-12, SOD-03 | `SA-01-future-super-admin-break-glass.md` |

> **Important.** R-12 Super Administrator is explicitly **not in MVP**
> (`USER_ROLES.md` §3, `API_AUTHORIZATION.md` §2.3). No functional requirement,
> story, API endpoint or acceptance criterion defines a super-admin screen.
> `SA-01` is therefore a **gap/discovery prompt**, not a screen design. It must
> not be implemented or used to expand MVP scope.

---

## 6. Excluded screens

These are deliberately not designed because the approved scope defers them or
because no requirement defines them.

| Capability | Why excluded | Source |
|---|---|---|
| Guest checkout | MVP assumes an account is required; Q-15 defers guest checkout | `OPEN_QUESTIONS.md` Q-15, `MVP_SCOPE.md` §6 |
| Group booking | FR-BOOK-13 is P3 | `REQUIREMENTS.md` |
| Counter/agent sales | R-05 Station Booking Clerk is future; Q-06 | `USER_ROLES.md`, `MVP_SCOPE.md` |
| Waitlist, RAC, overbooking | P3 and policy-heavy | `MVP_SCOPE.md` §3.3 |
| Quota-based inventory | P3 | `REQUIREMENTS.md` |
| Booking modification | FR-BOOK-12 P3; cancel-and-rebook is the MVP path | `MVP_SCOPE.md` §6 |
| Partial cancellation | MVP cancel whole booking; Q-24 | `BUSINESS_RULES.md` BR-CAN-05 |
| Seat attributes and filters | P2; Q-78 unresolved | `REQUIREMENTS.md`, `OPEN_QUESTIONS.md` |
| Seat blocking/reallocation | P2; staff tool not in MVP | `REQUIREMENTS.md` FR-SEAT-12 |
| Ticket transfer/name change | P3 | `REQUIREMENTS.md` |
| Offline verification sync | P2; manual PNR fallback is MVP | `REQUIREMENTS.md`, `MVP_SCOPE.md` |
| Gate hardware integration | P3 | `REQUIREMENTS.md` |
| Promotions/dynamic pricing | P2/P3 | `REQUIREMENTS.md` |
| Notification template management | P2 | `REQUIREMENTS.md` FR-ADM-11 |
| Bulk timetable/fare import | P2 | `REQUIREMENTS.md` FR-ADM-12 |
| Exception refund approval workflow | P2; Q-44 limits undecided | `REQUIREMENTS.md` FR-REF-06, `OPEN_QUESTIONS.md` |
| Operational alert console | P2 | `REQUIREMENTS.md` FR-ADM-13 |
| Auditor read-only console | R-11 future; not requested | `USER_ROLES.md` |
| Social sign-in | P3 | `REQUIREMENTS.md` |
| Native mobile apps | Out of MVP | `MVP_SCOPE.md` §3.3 |

---

## 7. Cross-screen states

Every screen prompt must account for these where applicable.

| State | Required treatment |
|---|---|
| Unauthenticated | Redirect to sign-in, preserve return path; explain why sign-in is needed. |
| Session expired | Return to the same step after sign-in; do not lose entered data. |
| Forbidden | Explain the missing permission; do not reveal protected resource existence. |
| Not found | Clear next action; for passenger-owned resources, do not confirm existence. |
| Hold expired | Explain that seats were released; offer fresh search; never silently restart. |
| Payment pending | Explain verification, what is not yet confirmed, and what to do next. |
| Payment failed | State clearly whether money was taken and what to do. |
| Dependency unavailable | Explain degraded behaviour and retry/fallback. |
| Offline | Examiner falls back to manual PNR; passenger sees recoverable error. |
| Unknown enum | Neutral “Status unavailable” fallback with raw code disclosure. |
| Empty | Explain why and provide one next action. |
| Loading | Skeleton matching final layout; accessible busy state. |
| Partial data | Show what is available and label what is missing. |
| Environment | Admin/staff shells show `LOCAL`, `STAGING`, `PREVIEW` outside production. |

---

## 8. Missing design information

These decisions are not answered by the approved documentation. Screen prompts
must surface them rather than invent them.

### 8.1 Brand and visual

- **Q-61:** no existing brand, design system or reference product. The Quiet Rail
  direction and all visual tokens are proposals pending approval.
- No approved logo, wordmark, photography library or illustration style.
- No approved dark-mode requirement.

### 8.2 Market, money and legal

- **Q-03:** country, currency, language, tax regime.
- **Q-82:** single vs multi-currency, ISO currency and rounding.
- **Q-26:** tax-inclusive vs exclusive display and rounding.
- **Q-27:** payment gateway and supported local methods.
- **Q-33:** refund settlement timeline promised to passengers.
- **Q-41:** exact cancellation/refund slabs. This blocks final values in P-13,
  P-14, A-06 and A-14.
- **Q-43:** refund to original instrument vs account credit.
- **Q-44/Q-29:** who approves refunds and at what threshold.
- **Q-56/Q-57:** privacy regime and legal accessibility standard.
- **Q-60:** regulatory licensing.
- **Q-40:** forged/duplicated ticket procedure.

### 8.3 Identity and booking rules

- **Q-15:** guest checkout.
- **Q-16/Q-38:** identity verification and boarding checks.
- **Q-17:** maximum party size, child/infant pricing and age bounds.
- **Q-19:** concession eligibility and evidence.
- **Q-21:** booking cut-off.
- **Q-22:** hold duration and whether holds are visible to others.
- **Q-24:** partial cancellation.
- **Q-67:** payment-in-flight grace.
- **Q-66:** overnight search date semantics.

### 8.4 Network and inventory

- **Q-78:** which seat attributes are stored and honoured.
- **Q-10:** seat/berth types and coach layouts.
- **Q-09:** segment resale.
- **Q-77:** maximum route stops, which affects seat-map scale.

### 8.5 Staff and administration

- **Q-35:** who verifies tickets (conductor, gate, both).
- **Q-36:** connectivity on board and at stations.
- **Q-47:** which roles actually exist in the operator's organisation.
- **Q-44:** whether Administrator and Refund Officer may be the same person in
  MVP.
- **Q-87:** how an examiner is assigned to a trip. This blocks S-02.
- **Q-88:** cancellation policy storage model. This affects A-14 but does not
  change the user-facing concept.
- **Q-48:** who may change fares and whether approval is required.
- **Q-89:** job-record model for imports/trip generation. This affects progress
  and status surfaces.

### 8.6 Compatibility

- **Q-58:** supported browsers and staff devices.
- **Q-52/Q-53:** scale and availability targets, which affect loading and
  performance states.
- **Q-03/Q-82:** localisation and currency.

---

## 9. Traceability summary

| Journey | Screens |
|---|---|
| J1 Find a train | P-01, P-02, P-03, P-21 |
| J2 Reserve and pay | P-01, P-02, P-03, P-04 (P1), P-05, P-06, P-07, P-08, P-09, P-10, P-11, P-15, P-16, P-17, P-18, P-19, P-20 (P1) |
| J3 Receive the ticket | P-08, P-11, P-12 |
| J4 Verify at boarding | S-00, S-01, S-02 (blocked) |
| J5 Cancel and be refunded | P-10, P-11, P-13, P-14, A-06, A-14 |
| J6 Publish timetable and fares | A-08, A-09, A-10, A-11, A-12, A-13, A-14 |
| J7 Resolve a problem | P-09, P-15, P-19, S-00, A-01, A-02, A-03, A-04, A-05, A-06, A-07 |

---

## 10. Stitch design sequence

The Stitch workflow designs **one screen at a time**, in dependency order. This
table is the authoritative prompt order for `stitch-prompts/`. It is a design
order, not a release order. The `Prompt` column in §2–§4 refers to the detailed
content brief in `design-prompts/`, not to a Stitch prompt.

- 38 screens are designable; `SA-01` is a future gap and is not generated.
- Only `01-public-home-search.md` exists at the time of writing.
- A screen moves to `Approved` only after its Stitch result is reviewed and its
  patterns are recorded in the workflow.
- Blocked screens may be designed structurally, with unresolved values marked.

| # | ID | Screen | Phase | Design dependency | Stitch status |
|---:|---|---|---|---|---|
| 01 | P-01 | Home and trip search + public shell | 1 | — | **Ready — first prompt** |
| 02 | P-02 | Search results and filters | 1 | 01 | Planned |
| 03 | P-03 | Trip, class and fare selection | 1 | 02 | Planned |
| 04 | P-15 | Sign in | 2 | 01 | Planned |
| 05 | P-16 | Register | 2 | 04 | Planned |
| 06 | P-17 | Verify contact | 2 | 05 | Planned |
| 07 | P-18 | Password reset | 2 | 04 | Planned |
| 08 | P-05 | Passenger details | 2 | 03 | Planned |
| 09 | P-06 | Review and payment handoff | 2 | 08 | Planned |
| 10 | P-07 | Payment return and pending | 2 | 09 | Planned |
| 11 | P-08 | Booking confirmation | 2 | 10 | Planned |
| 12 | P-09 | Booking lookup | 3 | 04, 14 | Planned |
| 13 | P-10 | My bookings | 3 | 14 | Planned |
| 14 | P-11 | Booking detail | 3 | 13, 15 | Planned |
| 15 | P-12 | Ticket view and download | 3 | 14 | Planned |
| 16 | P-19 | Profile and sessions | 3 | 13 | Planned |
| 17 | P-13 | Cancellation quote and confirmation | 4 | 14 | **Blocked — Q-41, Q-88** |
| 18 | P-14 | Refund status | 4 | 17 | **Blocked — Q-33, Q-41** |
| 19 | P-21 | Policy and legal pages | 4 | 09, 17 | Supporting — content blocked |
| 20 | S-00 | Staff sign-in, MFA and step-up | 5 | 04 | Planned |
| 21 | S-01 | Ticket verification | 5 | 20 | Planned |
| 22 | S-02 | Trip manifest | 5 | 21 | **Blocked — Q-87** |
| 23 | A-08 | Station registry | 6 | — | Planned |
| 24 | A-09 | Train and coach-type registry | 6 | 23 | Planned |
| 25 | A-10 | Route and route-version editor | 6 | 23 | Planned |
| 26 | A-11 | Schedule and trip generation | 6 | 24, 25 | Planned |
| 27 | A-12 | Trip detail, composition and disruption | 6 | 26 | Planned |
| 28 | A-13 | Fare version editor | 6 | 27 | Planned |
| 29 | A-05 | Audit trail | 7 | 23–28 | Planned |
| 30 | A-03 | User and role administration | 7 | 29 | Planned |
| 31 | A-04 | Operational configuration | 7 | 29 | Planned |
| 32 | A-02 | Support console | 7 | 14, 15, 29 | Planned |
| 33 | A-07 | Reports and exports | 7 | 32 | Planned |
| 34 | A-01 | Admin dashboard | 7 | 32, 29, 33 | Planned |
| 35 | A-06 | Refund operations | 7 | 18, 29 | **Blocked — Q-41, Q-44, Q-29** |
| 36 | A-14 | Cancellation and refund policy editor | 7 | 28, 29 | **Blocked — Q-41, Q-88** |
| 37 | P-04 | Seat selection | 8 | 03, 08 | P1 — later pass |
| 38 | P-20 | Saved travellers | 8 | 16 | P1 — later pass |
| 39 | SA-01 | Future Super Administrator break-glass | 9 | — | Gap — not designed |

### 10.1 Phase summary

| Phase | Screens | Shared pattern established |
|---|---|---|
| 1 | P-01–P-03 | Public shell, timetable language, search-to-selection |
| 2 | P-15–P-08 | Identity, checkout, payment truth, confirmation |
| 3 | P-09–P-19 | Account archive, booking detail, ticket document |
| 4 | P-13–P-21 | Cancellation, refund tracking, policy reading |
| 5 | S-00–S-02 | Staff gate instrument and MFA |
| 6 | A-08–A-13 | Admin shell, tables, versioning, publication |
| 7 | A-05–A-14 | Audit, roles, config, support, reports, dashboard, refunds |
| 8 | P-04, P-20 | P1 additions without changing established patterns |
| 9 | SA-01 | Future gap record only |

### 10.2 Sequence rules

1. Do not run a prompt before its design dependency is approved.
2. Do not batch prompts. One screen per request.
3. Carry the approved header, footer, type scale and component shapes forward.
4. P1 screens (P-04, P-20) must fit the existing flow; if they do not, stop and
   request a design-system change.
5. Blocked screens must show what is unresolved and must not invent the value.
6. SA-01 is never run as a Stitch prompt.

---

## 11. Approval requested

- [ ] Confirm the 39-screen inventory and the four-actor grouping.
- [ ] Confirm P1 screens (P-04, P-20, A-01, A-06, A-07) remain in design scope.
- [ ] Confirm that blocked screens may proceed as structural designs with
      unresolved values clearly marked.
- [ ] Confirm that super-administrator scope is a future gap and not an MVP
      deliverable.
- [ ] Confirm the proposed routes are compatible with the `(public)`, `(account)`,
      `(staff)` and `(admin)` route groups.
- [ ] Resolve or explicitly defer the missing decisions in §8.

---

## 12. Implementation notes

### P-16 Register — UI and prototype email sign-up

- **Route:** `/register` (`web/app/register/page.tsx`) renders
  `components/auth/auth-layout.tsx` and `components/auth/register-form.tsx`.
  No `SiteHeader` is shown; the existing public page lives in the `(site)`
  route group so `/register` sits outside the public shell.
- **Current behaviour (prototype):** the form validates required fields,
  password length (8+), password confirmation and terms acceptance, disables
  the submit button while the request is in flight, renders errors in an
  accessible alert (`role="alert"`), calls
  `authClient.signUp.email(...)` (`web/lib/auth-client.ts`) and redirects to
  `/` on success. Better Auth is mounted at `web/app/api/auth/[...all]/route.ts`
  using the MongoDB adapter in `web/lib/auth.ts` (Atlas database `railwayDb`,
  overridable with `DB_NAME`, matching `API/src/config/db.ts`). New accounts
  default to the `passenger` role; authenticated visitors to `/register` are
  redirected to their role dashboard home.
- **Change-control flags (not yet approved):**
  - ADR-021 requires Better Auth to be mounted on the Express API and the web
    tier to hold no database credentials or auth secret. The prototype
    currently runs Better Auth in the Next.js web app with Atlas credentials
    in `web/.env`; this needs an explicit ADR change or rework to the API tier.
  - `phone` is collected in the UI but not persisted (no phone-number plugin;
    Q-17 still open).
  - Email verification and rate limiting are not implemented. Dashboard
    session guards and route protection are implemented (see the RBAC
    dashboard note below).
- **Photo:** `web/public/images/register-hero.jpg` — Pexels photo 16418189,
  used under the Pexels License.
- **Approved deviations from `P-16-register.md`** (per 2026-12-16 change
  request, to match the supplied sign-up mockup):
  - Two-column split layout (photo panel left, white form card right on the
    quiet-rail canvas) instead of a centred 480px panel.
  - "Continue with Google" button shown as an inert placeholder (federated
    sign-in is FR-ACC-09, P3).
  - Mockup copy and title-case headings used instead of the P-16 prompt copy.
  - Password requirements list and verification handoff note are not shown yet.
  - Route group is outside the public shell rather than inside `(public)`.
- **Follow-ups:**
  - Resolve the ADR-021 auth-tier conflict above before production.
  - Add password-requirements help per FR-ACC-08 and the backend policy.
  - Confirm phone requirement (Q-17) and consent wording/privacy regime (Q-56).
  - Provide `/sign-in`, `/legal/terms` and `/legal/privacy` routes; links
    currently point to unimplemented paths.
  - Wire the `(site)` layout's shared shells once other route groups exist.
  - Provide `/legal/terms` and `/legal/privacy` routes; links currently point
    to unimplemented paths. `/sign-in` is implemented.

### P-01 Home — hero refactor (approved 2026-12-18)

- **Route and composition:** `/` (`web/app/(site)/page.tsx`) renders `<Hero />`
  inside the `(site)` shell. `web/components/hero.tsx` builds the full home hero
  approved from the supplied reference: dark, full-bleed rail photograph
  (`web/public/images/register-hero.jpg`, Pexels photo 16418189) treated with
  ink overlays and a rounded carriage-window frame; centred white headline
  "Book your train seat in minutes.", supporting copy, generic payment/trust
  chips and two checks; an overlapping white booking panel
  (`web/components/hero-search-panel.tsx`); and a deep-green three-promise band
  (`web/components/hero-promises.tsx`) on `green.700`.
- **Hero-only visual exception:** approved 2026-12-18 for P-01 only (recorded
  in `DESIGN_DIRECTION.md` §4.7). The cinematic dark photo stage, centred hero
  copy, white overlapping panel and deep-green promise band intentionally depart
  from the proposed Quiet Rail "warm paper, no marketing hero / no green band"
  rules. No other route or documented screen adopts this style.
- **Booking panel:** "Book a seat" is the active panel heading and "My bookings"
  links to the existing `/account/bookings` route. The form is a real
  `GET /trains` form with fields `from`, `to`, `date` (required, empty by
  default — no approved market timezone to default from; Q-03/Q-66),
  `passengers` (`min=1`, no hard-coded maximum; Q-17) and `class`
  (`any` = "Any class"; class taxonomy not confirmed). The swap button exchanges
  From/To values client-side, is labelled "Swap origin and destination" and
  keeps focus. There is no station autocomplete, validation summary or result
  handling yet.
- **Truthful copy:** no market/country, payment-provider names, card-network
  logos, currencies, class names or passenger caps are claimed. Payment chips
  are generic "Cards" and "Mobile banking"; trust checks read "No overbooking,
  ever" and "PNR on confirmed payment" (aligned with proposed BR-SEAT-03 and
  payment-verification rules). Promise copy states atomic seat claims,
  server-verified payment before confirmation, and account-saved/email/SMS
  paperless tickets. The mini ticket stubs and payment card in the green band
  are illustrative HTML/CSS samples (`aria-hidden="true"`; the sample PNR
  K7Q2XM is not real data), not live bookings or policy promises.
- **Design-system additions:** shadcn/base-ui `Badge`, `Label` and `Select`
  generated in `web/components/ui/`; existing `Button` and `Input` reused;
  `web/app/globals.css` exposes the existing `green.700`, `green.100`,
  `ink.600` tokens and `--font-mono`; `web/app/layout.tsx` loads IBM Plex Mono
  alongside Archivo and Public Sans. No other route uses the added green/mono
  utilities yet.
- **Verification (2026-12-18):** `web npm run typecheck`, `lint` and `build`
  passed (build retains the pre-existing GitHub social-provider warning noted
  under Open follow-ups). Headless Chrome/CDP checks at 1440, 1024, 768, 390
  and 320 px showed no horizontal overflow. The form serialised via GET to
  `/trains` with `from`, `to`, `date`, `passengers` and `class`; the swap control
  exchanged values and kept focus; the Class select opened with ArrowDown,
  exposed "Any class" and closed on Escape; the browser console had zero errors.
  Lighthouse on the 1000px tab scored Best Practices 100 and Accessibility 96;
  the only accessibility audit failure was the pre-existing missing document
  `<title>` (SEO 60 from missing `<title>` and meta description, not introduced
  by this change). Screenshots were reviewed at 1440, 1024, 768, 390 and
  320 px. No automated test runner exists in `web`, so no unit or E2E tests
  were added or run.
- **Follow-ups / known gaps:**
  - The form now targets the approved P-02 route `/search`; that page
    implements the form, total train count and station filtering (see the
    P-02 note below). Other `/trains` links
    (site-header "Trains", `/account` and `/account/bookings` CTAs) still reach
    a 404 and remain follow-up work.
  - Public trip search API, station autocomplete/validation, locale-aware date
    defaults, class taxonomy, passenger limits and payment providers remain
    open/not implemented (Q-03, Q-17, Q-27, Q-66).
  - Add browser E2E coverage when a web test runner is introduced; no web test
    runner exists today.

### P-02 Search results — search form, total train count and station filtering (approved 2026-12-18; station filtering 2026-12-19)

- **Route and composition:** `/search` (`web/app/(site)/search/page.tsx`) inside
  the `(site)` shell. Renders the Quiet Rail page header (Archivo H1 "Search
  trips" plus one supporting line), the journey-strip search form on the warm
  paper canvas, and a "Total trains" row beneath it separated by a hairline
  rule. Matching trains render below the count with train number/name, status,
  route, departure, arrival, fare and a "Book this train" action.
- **Train loading and count:** the server page calls
  `apiGet<TrainRow[]>("/api/v1/trains")` on every request. When `from` or
  `to` is present in the query, the loaded trains are filtered by
  case-insensitive partial substring match on `originStationId` (for
  `from`) and `destinationStationId` (for `to`), with AND logic; an empty
  value applies no filter and shows all trains. The count reflects the
  filtered set (currently 24 total when no filters are given). The count
  renders in IBM Plex Mono tabular numerals beside the "Total trains"
  heading. When no trains match, the count shows 0 and an empty state ("No
  trains match the search." with a "Clear search" link) is shown. When the
  API fails, the count is omitted and an accessible `role="alert"` message
  "We could not load trains right now." with a "Try again" link (preserving
  `from`, `to`, `date`, `passengers`) is shown instead; a failed request
  never displays 0.
  The implemented endpoint returns `{ data: Train[] }`; the documented
  `TrainPage` shape is not implemented.
- **Navigation:** the P-01 booking panel form
  (`web/components/hero-search-panel.tsx`) submits `GET /search`, carrying
  `from`, `to`, `date`, `passengers` and `class` as query parameters.
- **Search form (`web/components/search-form.tsx`, client component):** a real
  `GET /search` form with `from` and `to` (plus a swap button labelled "Swap
  origin and destination"), `date` (required, native date input), `passengers`
  (number, `min=1`, required, default 1) and `class` (native select with the
  single option "Any class" → `any`; class taxonomy unconfirmed). Submit
  button "Search trips". Layout is one white ruled strip with hairline cell
  dividers and a route-line motif between From and To; cells are borderless
  with a hover tint and a 2px teal `focus-within` outline on the cell. Stacks
  to one column on mobile.
- **URL prefill:** the server page awaits `searchParams` and prefills `from`,
  `to`, `date` (accepted only as `YYYY-MM-DD`, otherwise empty), and
  `passengers` (integer ≥ 1, otherwise 1); duplicate query keys use the first
  value. `class` always renders `any`.
- **Booking navigation:** each train row's "Book this train" link navigates to
  `/trips/[trainId]` and carries the current search query (`from`, `to`, `date`,
  `passengers`, `class` when present). The train `_id` is used as `trainId`. The
  booking page's "Back to search" link restores `/search` with those
  parameters; browser back also preserves the previous search.
- **Not implemented:** sticky search summary, filters, sort, loading/partial
  states, station autocomplete and validation, and the full API integration
  from `P-02-search-results.md`.
- **Verification (2026-12-18):** `npm run typecheck`, `npm run lint` and
  `npm run build` passed. Runtime: prefilled URL returned 200 with values in
  the inputs; invalid `date=bogus&passengers=0` fell back to an empty date and
  passenger 1. The swap control exchanged From/To, form data serialised
  `from`, `to`, `date`, `passengers`, `class=any`, and submitting navigated to
  `/search?from=Mumbai&to=Delhi&date=2026-12-20&passengers=2&class=any`.
  Headless Chrome light-mode screenshots at 1440, 768, 390 and 320 px showed
  no horizontal overflow (`scrollWidth === clientWidth`). No automated test
  runner exists in `web`, so no unit or E2E tests were added.
- **Verification — total train count and station filtering (2026-12-19):**
  `npm run typecheck`, `npm run lint` and `npm run build` passed. Runtime
  against the running API: `/search` returned 200 with "Total trains" and
  count `24`; `/search?from=station-dhaka` returned 200 with count `18`
  (trains whose `originStationId` contains "station-dhaka",
  case-insensitive); `/search?from=ST-DHK-001` returned 200 with count `2`;
  `/search?from=station-dhaka&to=station-khulna` returned 200 with count
  `1` (AND logic); `/search?from=Delhi&to=Mumbai` returned 200 with count
  `0` and the "No trains match the search." empty state; `/search?from=zzz`
  returned 200 with count `0` and the same empty state. With
  `API_BASE_URL` pointed at an unreachable port, `/search` returned 200
  with the `role="alert"` message and a "Try again" link preserving the
  query, and rendered no count. Light-mode 1440 and 390 px headless Chrome
  checks showed no horizontal overflow.
- **Out of scope:** other `/trains` links (site-header "Trains", `/account` and
  `/account/bookings` CTAs) still reach a 404.

### P-03 Trip, class and fare selection — minimal placeholder (2026-12-19)

- **Route and behavior:** `/trips/[trainId]`
  (`web/app/(site)/trips/[trainId]/page.tsx`) is a minimal placeholder inside
  the `(site)` shell. It awaits `params` and `searchParams`, confirms the
  selected train ID, renders a "Back to search" link that reconstructs
  `/search` from allowlisted query parameters (`from`, `to`, `date`,
  `passengers`, `class`; fallback `/search`), and renders the booking form.
- **Booking form (prototype):** `web/components/booking-form.tsx` renders the
  screenshot-inspired passenger-first layout: "Who's travelling?" page header,
  guest login banner (shown only when signed out), passenger cards generated
  from the search query's `passengers` value (default 1, UI safety cap 6),
  icon-prefixed fields, segmented gender radios, an optional NID/birth
  registration field, a ticket-contact card (phone and email), and footer
  Back / "Continue to review" actions. Local-only required checks show inline
  errors and focus the first invalid field. Submitting a valid form calls the
  booking Server Action (`web/app/(site)/trips/[trainId]/actions.ts`), which
  requires a signed-in session and forwards the booking to
  `POST /api/v1/bookings`; on success the browser is sent to the payment review
  page `/bookings/[bookingId]/payment`, while signed-out guests are prompted to
  sign in. Country code, age, gender and ID requirements stay UI-only pending
  Q-03/Q-16/Q-17/Q-19/Q-38; the screenshot's trip/fare sidebar, seat badges,
  hold timer and payment CTA are intentionally omitted because the
  authoritative trip/hold/fare APIs do not exist yet.
- **Not implemented:** trip lookup/validation, class and fare selection, holds,
  payment, confirmation, seat selection and the P-03 states from
  `P-03-trip-fare-selection.md`.
- **Booking draft save (2026-12-23):** `POST /api/v1/bookings` persists a
  booking with status `unpaid` (owned by the signed-in account), snapshots the
  train and a server-derived total (`fare × passengers`), and returns
  `data.bookingId`. The form sends the selected `trainId`, search `date`
  (`serviceDate`), `from`/`to`/`class` values, contact email/phone and
  passenger full name/age/gender/optional ID; the raw ID number is hashed
  server-side and never stored. Unknown trains return `404 TRAIN_NOT_FOUND`;
  responses omit `_id`, `accountId` and passenger `idHash`. On success the form
  navigates to `/bookings/[bookingId]/payment`. Payment, holds and confirmation
  remain unimplemented.
- **Payment review placeholder (2026-12-23):** `/bookings/[bookingId]/payment`
  (`web/app/(site)/bookings/[bookingId]/payment/page.tsx`) is a minimal P-06
  placeholder laid out as a single travel-document ticket with a route-line
  header and a tear-off fare stub. Signed-in owners load their booking through
  `GET /api/v1/bookings/{bookingId}` and review the booking reference/status,
  trip summary (train snapshot, service date, stations, class, departure and
  arrival when available), passengers (with ID last four only, masked as
  `••••1234`), contact details and server-provided total due. Unauthenticated
  visitors are redirected to `/sign-in` with `next`; missing/other bookings
  show an error state. **Pay Now** (`web/components/pay-now-button.tsx`) shows
  the total due on the button and is UI-only, stating that online payment is
  not connected yet, so no charge is made.
- **Not implemented:** payment gateway initiation/callbacks, hold timers,
  fare breakdowns/taxes, cancellation terms, consent, payment return states
  (P-07) and confirmation.
- **Verification (2026-12-19):** `npm.cmd run typecheck`, `npm.cmd run lint` and
  `npm.cmd run build` passed in `web/`. Runtime against the running API:
  `/search?from=station-dhaka&to=station-khulna&date=2026-12-20&passengers=2&class=any`
  returned 200 with one matching train, a "Book this train" link to
  `/trips/<trainId>?from=station-dhaka&to=station-khulna&date=2026-12-20&passengers=2&class=any`,
  and no Select button. Opening that booking link returned 200 confirming the
  selected train ID, with a "Back to search" link restoring the full
  `/search?...` query. The refactored booking page also returned 200 with the
  "Who's travelling?" heading, guest login banner, two passenger cards for
  `passengers=2` (safety-capped at 6 for `passengers=99`), segmented gender
  radios, optional ID fields, ticket-contact fields, footer Back link and
  "Continue to review" button, with no API request from the handler.

### Role-based dashboards, sign-in and API authorization (prototype)

Approved increment for Passenger, Admin and Operator dashboards with
server-enforced authorization (approved plan, 2026-12-17).

- **Roles and assignment (prototype deviation):** a single Better Auth user
  field `role` holds `passenger | admin | operator` (`web/lib/auth.ts` and
  `API/src/lib/auth.ts`, `input: false`, default `passenger`). Missing or
  legacy values normalize to `passenger` in server code. This is a deliberate
  simplification of the documented `role_assignments` / `R-xx` model in
  `USER_ROLES.md`; the mapping is not yet approved for production and needs an
  ADR/change request before implementing multi-role assignments. Dev/bootstrap
  assignment uses the server-side CLI:
  `cd API && npm run set-role -- <email> <passenger|admin|operator>`. A
  prototype admin user list and role-change flow now exist (see **Admin user
  and role management** below); it still uses this single-field role model.
- **Admin user and role management (A-03 prototype increment, approved
  2026-12-17):**
  - `/admin/users` (`web/app/(dashboard)/admin/users/page.tsx`, `loading.tsx`,
    `users-manager.tsx`, `actions.ts`) provides case-insensitive email search
    (substring, up to 100 characters), role filtering, URL-backed
    `q`/`role`/`page` state and 25-row pagination, with a desktop table and
    mobile labelled cards. Search submits explicitly; changing the role filter
    resets to page 1; filtering and pagination preserve one another.
    Out-of-range pages show an honest empty state with a link to the last page
    and hide the pagination controls.
  - Columns: Name (own row tagged “You”), Email, Role, Status, Registration
    date and Actions. Status derives from `emailVerified` as **Verified** /
    **Unverified** (prototype simplification; suspension/account lifecycle is
    not modelled).
  - Eligible rows show **Change role**, opening a shadcn/base-ui `Dialog`
    (manually added `web/components/ui/dialog.tsx`; no new dependency) with
    target identity, current role, new role (current role excluded), loading
    state, accessible error alert, ESC cancel without change, and a status
    notification on success. The signed-in admin's own row shows **Current
    account** and has no role control.
  - `GET /api/v1/admin/users?q=&role=&page=&pageSize=` (admin only) returns
    `{ data: { items, page, pageSize, total, totalPages } }`; defaults
    `page=1`, `pageSize=25` (max 200); sorted `createdAt` descending with
    `_id` tiebreaker; invalid parameters return `400 VALIDATION_FAILED`;
    search input is regex-escaped; the `passenger` filter includes missing or
    legacy role values that normalize to `passenger`.
  - `PATCH /api/v1/admin/users/:userId/role` (admin only) accepts `{ role }`
    with `passenger | admin | operator`, allowing all transitions except the
    target's current role. Responses: `400 VALIDATION_FAILED` (invalid,
    missing or unchanged role), `401 UNAUTHENTICATED`,
    `403 INSUFFICIENT_ROLE`, `403 SOD_VIOLATION` (self-role change),
    `404 USER_NOT_FOUND`, `409 LAST_ADMIN`. On success it updates
    `role`/`updatedAt` and revokes the target's Better Auth sessions via
    `internalAdapter.deleteUserSessions`; revocation failure is logged without
    undoing the committed role change. Authorization still reads role from
    MongoDB on every request.
  - The web Server Action (`actions.ts`) independently checks session, admin
    role, input and self-change before forwarding to the authoritative Express
    API.
  - **Still not implemented for full A-03/US-1202:** multi-role
    `role_assignments`/`R-xx` model and global/operator scopes (Q-47),
    reason-required grants/revocations and audit trail/reference (A-05,
    US-1204), step-up re-authentication (S-00), SOD-01/SOD-03 conflict checks
    beyond self-change (including refund-officer separation Q-44), user
    detail drawer/page, suspension/account lifecycle, last-active metadata,
    masked-contact unmasking, name/status/scope filters, and a
    transaction-safe last-admin guard for simultaneous cross-demotions (the
    current check-then-write can race). No Super Administrator (R-12) surface
    exists. US-1202 remains not done against its full acceptance criteria.
- **Auth placement (existing ADR-021 deviation):** Better Auth remains mounted
  in the Next.js web app at `web/app/api/auth/[...all]/route.ts`. The Express
  API independently verifies the same session cookie via `better-auth` against
  the shared `railwayDb` database and matching `BETTER_AUTH_SECRET`
  (`API/src/lib/auth.ts`, `API/src/middleware/auth.ts`), then reads the role
  from the `user` document by BSON `ObjectId`; it never trusts a
  client-supplied role. Required local env: `API/.env` must set
  `BETTER_AUTH_SECRET` (same as `web/.env`) and
  `BETTER_AUTH_URL=http://localhost:3000`; `web/.env` sets
  `API_BASE_URL=http://localhost:4000` (fallback in `web/lib/api.ts`).
- **Backend routes (`/api/v1`):**
  - `GET /me`, `/me/profile`, `/me/bookings`, `/me/tickets`, `/me/payments`:
    any authenticated role; results are scoped to the session user's own id.
  - `GET /payments` (existing endpoint): now admin-only.
  - `GET /admin/summary`, `/admin/users`, `/admin/trains`, `/admin/bookings`,
    `/admin/payments`: `admin` only. Provider reference IDs and password
    fields are excluded from projections.
  - `PATCH /admin/users/:userId/role`: `admin` only; validates the requested
    role, blocks self-changes and final-admin demotion, updates the user and
    revokes the target's sessions (contract under **Admin user and role
    management** below).
  - `GET /operator/summary`, `/operator/trains`, `/operator/schedules`,
    `/operator/bookings`, `/operator/passengers`: `operator` or `admin`.
    `/operator/trains` is owner-scoped: an `operator` sees only trains where
    `createdBy` matches their user id; an `admin` sees all trains. Trains
    without `createdBy` are admin-visible only.
  - `POST /operator/trains`: `operator` or `admin`; creates a train with
    validated train number, name, origin/destination station IDs, timezone,
    departure/arrival, fare, capacity, and status (`201 Train`). Duplicate
    numbers return `409 TRAIN_NUMBER_EXISTS`; invalid payloads return
    `400 VALIDATION_FAILED`. `createdBy` (authenticated user id),
    `confirmedCount` and timestamps are server-owned; client-supplied values
    are ignored.
  - `PATCH /operator/trains/:trainId`: `operator` or `admin`; updates full
    validated train details plus `updatedAt` (`200 Train`). Operators can
    update only their own trains and admins can update any train; non-owner,
    unknown or malformed ids return `404 TRAIN_NOT_FOUND`. Duplicate train
    numbers return `409 TRAIN_NUMBER_EXISTS`; invalid payloads return
    `400 VALIDATION_FAILED`. `createdBy`, `confirmedCount` and `createdAt`
    remain unchanged and client-supplied values are ignored.
  - `DELETE /operator/trains/:trainId`: `operator` or `admin`; permanently
    removes the train (`204`). Operators can delete only their own trains and
    admins can delete any train; non-owner, unknown or malformed ids return
    `404 TRAIN_NOT_FOUND`. Hard delete is a current-build deviation from the
    target soft-retire contract until schedules/trips reference trains.
  - Middleware (`API/src/middleware/auth.ts`) returns the approved problem
    envelope (`application/problem+json`, `API_ERROR_FORMAT.md`) for
    `401 UNAUTHENTICATED`, `403 INSUFFICIENT_ROLE`, `404 NOT_FOUND` and
    `500 INTERNAL_ERROR` (`API/src/lib/problem.ts`, `API/src/app.ts`).
- **Web routes and UI:**
  - `/sign-in` (`web/app/sign-in/page.tsx`,
    `web/components/auth/sign-in-form.tsx`) uses the existing `AuthLayout`,
    validates email/password, shows accessible errors, accepts only a safe
    relative `next` path and falls back to `/dashboard`; authenticated
    visitors are redirected to their role home.
  - `/dashboard` (`web/app/dashboard/page.tsx`) redirects unauthenticated
    users to `/sign-in?next=%2Fdashboard` and authenticated users to their
    role home: passenger → `/account`, admin → `/admin`, operator →
    `/operator`.
  - `web/app/(dashboard)/account/*` (Overview, My bookings, Tickets,
    Payments, Profile), `admin/*` (Overview, Users, Trains, Bookings,
    Payments), and `operator/*` (Overview, Assigned trains, Schedules,
    Bookings, Passengers) each have a separate role layout using the shared
    `DashboardShell` with role-specific sidebar/navigation, mobile drawer,
    top bar role badge, sign-out, and environment badge outside production.
    Layouts call `requireDashboardRole` (`web/lib/dashboard-guard.ts`):
    unauthenticated → sign-in with `next`; wrong role → own role home. The
    API remains authoritative; Server Components fetch it through
    `web/lib/api.ts` forwarding the session cookie.
  - `SiteHeader` (`web/components/site-header.tsx`) shows one conditional
    **Dashboard** navbar link (desktop and mobile) only for authenticated
    users; guest headers do not render it. `(site)/layout.tsx` loads the
    session server-side (`web/lib/session.ts`) and `site-header-with-session`
    wires sign-out.
- **Data states (no fabricated data):** users, trains, payments and summaries
  read real `railwayDb` collections (`user`, `trains`, `payments`). Booking,
  ticket and passenger-operation collections do not exist yet, so those
  lists show honest empty states. Operator train views show only trains
  created by the signed-in operator (admins see all network trains; trains
  without a stored creator are admin-visible only); the Assigned trains page
  (`/operator/trains`) includes **Add train**, **Edit**, and **Delete** dialog
  flows backed by `POST /operator/trains` and
  `PATCH`/`DELETE /operator/trains/:trainId` (`operator`/`admin`). Create
  records the signed-in user as `createdBy`; edit pre-fills all train fields
  (converting stored UTC times to browser-local inputs), sends only train
  details, and delete shows a confirmation before permanent removal.
  Trip assignment is still not modelled (Q-87); the operator Passengers metric
  returns `null` and renders **Data unavailable** rather than zero. No sample
  bookings/tickets were seeded.
- **UI system notes:** uses existing Quiet Rail tokens, `Button`/`Input` and
  typography; account content max 1200px, admin/operator 1440px; desktop
  tables have mobile card equivalents; loading skeletons are per role;
  `(dashboard)/error.tsx` provides the error boundary. `/account/profile`
  shows account metadata only (no profile editing, saved travellers or
  session management yet).
- **Checks run (2026-12-17):** `API npm run typecheck` passed;
  `web npm run typecheck`, `lint` and `build` passed. Live checks against
  running web/API verified 401/403/200 per role for all added endpoints,
  `application/problem+json` error envelopes, role redirects for
  `/dashboard`, `/account`, `/admin`, `/operator`, cross-role redirects,
  authenticated page content, and the Dashboard link appearing only for
  authenticated visitors. Headless Chrome checks additionally verified desktop
  and 360px layouts (no horizontal overflow, sidebar hidden, drawer opens),
  sign-in with `next`, cross-role redirects, sign-out, invalid-credential
  alerts and zero browser console errors; temporary test accounts were removed
  afterwards. No automated test runner exists yet; ownership/
  cross-owner (IDOR) paths for bookings/tickets/payments were not exercised
  because those collections are empty.
- **Admin user and role management checks (2026-12-17):**
  `API npm run typecheck`, `web npm run typecheck`, `lint` and `build` passed.
  Live API checks (41/41) verified 401 unauthenticated, 403 insufficient role
  for passengers/operators, search/filter/pagination validation, all six role
  transitions, self-change `403 SOD_VIOLATION`, same-role `400`, invalid or
  unknown id `404`, target session revocation, and refreshed authorization
  after promotion/demotion. A direct service check confirmed sole-admin
  demotion returns `LAST_ADMIN` without modifying the admin (the HTTP route
  cannot reach it with an admin actor unless two admins demote each other
  concurrently, as noted). Headless Chrome verified 16 admin-user UI checks
  (search/filter/clear, own row without role control, dialog preview, success
  notification, ESC cancel, revert, 360px no horizontal overflow, no console
  errors) and 8 pagination checks (25-row pages, page 2, query/role
  preservation, filter reset, out-of-range empty state and last-page link).
  A final boundary check verified an oversized `page` returns
  `400 VALIDATION_FAILED` and out-of-range pages hide pagination controls.
  Temporary accounts, sessions and 30 pagination fixtures were removed
  afterwards.
- **Operator train creation and ownership checks (2026-12-17):**
  `API npm run typecheck` and `API npm test` passed (14 tests: 9 validation
  tests covering normalization, defaults, invalid bodies/fields, duplicate
  station rejection, timezone, datetime ordering, fare, capacity, and status;
  plus 5 ownership tests covering creator-scoped filters, admin visibility,
  future single-train ownership filtering, and server-assigned `createdBy`
  ignoring forged ownership). `web npm run typecheck`, `web npm run lint` and
  `web npm run build` passed. No live MongoDB/API create request or browser E2E
  was run for this change; validation and ownership are covered by unit tests
  and the HTTP route/action retain existing session and role guards.
- **Operator train management checks (2026-12-17):**
  `API npm run typecheck` and `API npm test` passed (26 tests: 9 validation,
  5 ownership, and 12 management tests covering owner-scoped update/delete
  filters, non-owner and malformed-id `404 TRAIN_NOT_FOUND` responses,
  duplicate-number `409 TRAIN_NUMBER_EXISTS`, keeping a train's own number,
  admin update/delete any train, `updatedAt` updates without writable
  `createdBy`/`confirmedCount`/`createdAt`, controller response mapping, and
  `204` delete). `web npm run typecheck`, `web npm run lint` and
  `web npm run build` passed. No live MongoDB/API update/delete request or
  browser E2E was run for this change; service/controller/action logic is
  covered by unit tests and the HTTP routes retain session and role guards.
- **Open follow-ups:**
  - Resolve the `role` field vs `role_assignments`/R-xx model and the ADR-021
    auth-tier deviation through change control.
  - Add automated API authorization/contract tests and browser E2E coverage.
  - Implement bookings/tickets/payment ownership flows, operator trip
    assignment (Q-87), profile editing, password reset, and `/legal/*` pages.
  - Close the remaining A-03/US-1202 gaps listed under **Admin user and role
    management** (scopes, reasons, audit, step-up, SOD conflicts, account
    lifecycle, concurrency-safe last-admin guard).
  - Add a unique index on `trainNumber` to close the check-then-write race on
    train create/update, and reconcile the current hard-delete behavior with
    the target soft-retire contract when schedules/trips reference trains.
    Admin train management is API-only; `/admin/trains` UI has no edit/delete
    controls yet.
  - `web/lib/auth.ts` still carries an unused GitHub social provider that
    warns at build when credentials are absent; remove or configure it under
    a separate task.
