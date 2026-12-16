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

### P-16 Register — UI scaffold only

- **Route:** `/register` (`web/app/register/page.tsx`) renders
  `components/auth/auth-layout.tsx` and `components/auth/register-form.tsx`.
  No `SiteHeader` is shown; the existing public page lives in the `(site)`
  route group so `/register` sits outside the public shell.
- **Scope:** presentation only. Submission is prevented; field validation,
  error/rate-limit states and the registration request are not implemented.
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
- **Follow-ups before wiring functions:**
  - Add password-requirements help per FR-ACC-08 and the backend policy.
  - Confirm phone requirement (Q-17) and consent wording/privacy regime (Q-56).
  - Provide `/sign-in`, `/legal/terms` and `/legal/privacy` routes; links
    currently point to unimplemented paths.
  - Wire the `(site)` layout's shared shells once other route groups exist.
