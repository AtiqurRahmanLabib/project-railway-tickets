# Railway Express — MVP Scope

| Field | Value |
|---|---|
| Version | 0.1 (Draft) |
| Status | For review |
| Related | REQUIREMENTS.md, OPEN_QUESTIONS.md |

---

## 1. MVP definition

The MVP is the smallest coherent system in which **one real passenger can buy one
real seat on one real trip, receive a ticket that a real examiner can verify, and
get a correct refund if they cancel** — while an operator can publish the
timetable and fares that make this possible.

If a capability is not required for that sentence to be true, it is not MVP.

## 2. Primary journeys

| ID | Journey | Actor | Success looks like |
|---|---|---|---|
| J1 | Find a train | Guest / Passenger | Relevant trips for the route and date, with honest availability and fares |
| J2 | Reserve and pay | Passenger | Seats held, payment verified, booking confirmed exactly once |
| J3 | Receive the ticket | Passenger | Ticket delivered and retrievable with a scannable, unforgeable code |
| J4 | Verify at boarding | Examiner | Valid ticket confirmed in under a second; reuse flagged |
| J5 | Cancel and be refunded | Passenger | Correct refund calculated, requested, tracked and notified |
| J6 | Publish timetable and fares | Operations / Admin | Trips become bookable and visible to search |
| J7 | Resolve a problem | Support | Booking understood and fixed within policy, fully audited |

## 3. MVP functional scope

P0 requirements are mandatory. P1 requirements are included only if capacity
allows and are the first to be cut. See `REQUIREMENTS.md` for full wording.

### 3.1 Included — P0

| Module | Included requirements |
|---|---|
| Accounts | FR-ACC-01, 02, 03, 04, 07, 08 |
| Search | FR-SRCH-01, 02, 03, 04, 06, 11 |
| Network | FR-RT-01, 02, 03, 05, 06 |
| Schedules | FR-SCH-01, 02, 06 |
| Inventory | FR-SEAT-01, 02, 03, 04, 05, 06 |
| Booking | FR-BOOK-01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11 |
| Fares | FR-FARE-01, 02, 03, 09 |
| Payments | FR-PAY-01 to 08 |
| Tickets | FR-TKT-01, 02, 03, 04, 05, 06, 08 |
| Cancellation | FR-CAN-01, 02, 03, 04, 06, 07, 08 |
| Refunds | FR-REF-01, 02, 03, 04, 05 |
| Administration | FR-ADM-01 to 06 |
| Notifications | FR-NTF-01, 02 |
| Audit | FR-AUD-01 |
| Business rules | BR-* marked "Firm", plus ratified versions of "Proposed" |

### 3.2 Included — P1 (first to descope)

FR-ACC-05, FR-SRCH-05, 07, FR-RT-04, FR-SCH-04, 07, FR-SEAT-07, 09,
FR-BOOK-15, FR-FARE-04, 05, 06, FR-PAY-09, 10, FR-TKT-09, 10,
FR-CAN-05, FR-REF-07, FR-ADM-07, 08, 09, FR-NTF-03, 07,
FR-AUD-02, FR-RPT-01, 02, 03.

### 3.3 Explicitly deferred

| Capability | Requirements | Why deferred |
|---|---|---|
| Connecting itineraries | FR-SRCH-08 | Requires multi-leg inventory and through-fare logic |
| Return / multi-city | FR-SRCH-09, 10 | Multiplies booking complexity; not needed to prove the loop |
| Waitlist / RAC / overbooking | FR-SEAT-10, FR-BOOK-14 | Policy-heavy, high support risk |
| Quotas | FR-SEAT-11 | Needs category rules and legal review |
| Seat attribute model | FR-SEAT-08 | Auto-assignment is sufficient initially |
| Segment resale | FR-SEAT-13 | Advanced yield optimisation |
| Ticket transfer / name change | FR-TKT-12 | Fraud and policy exposure |
| Offline verification | FR-TKT-07 | Manual PNR fallback covers MVP |
| Gate hardware integration | FR-TKT-11 | Procurement, not software |
| Booking modification | FR-BOOK-12 | Cancel-and-rebook covers the need |
| Group bookings | FR-BOOK-13 | Separate commercial policy |
| Promotions / dynamic pricing | FR-FARE-07, 08 | Revenue optimisation, not core |
| Operator-initiated cancellation flow | FR-CAN-09 | Operational process must be defined first |
| No-show policy | FR-CAN-11 | Requires legal and commercial decision |
| Manual refund approval workflow | FR-REF-06, FR-ADM-10 | Thresholds must be set |
| Counter / agent sales | R-05, Q-06 | Introduces cash and shift reconciliation |
| Native apps | OUT-07 | Mobile web is sufficient |
| Loyalty, OTA APIs, BI feed | OUT-03, OUT-04, FR-RPT-05 | Growth features |
| Social login | FR-ACC-09 | No MVP value |

## 4. MVP journeys in acceptance terms

**J2 Reserve and pay**
- Given available seats, when the passenger confirms passenger details, then seats
  are held and the hold expiry is visible.
- When payment succeeds and is verified, then exactly one booking is confirmed,
  one PNR is issued, seats become booked, and the hold is consumed.
- When payment fails or the hold expires, then no booking exists, no money is
  outstanding, and the seats return to availability.
- When the same submission is retried, then no duplicate booking or charge occurs.

**J4 Verify at boarding**
- Given a valid ticket, when the examiner scans it, then trip, date, coach, seat
  and passenger are shown and the ticket is marked used.
- Given an already-used ticket, when scanned again for the same trip, then it is
  flagged as used and the examiner sees when and where it was first validated.
- Given a cancelled ticket, when scanned, then it is rejected as invalid.
- Given an unreadable code, when the examiner enters the PNR manually, then
  verification completes with the same outcome.

**J5 Cancel and be refunded**
- Given a confirmed booking inside the cancellation window, when the passenger
  requests cancellation, then the charge and expected refund are shown before
  confirmation.
- When confirmed, then the booking is cancelled, seats are released, a refund
  record is created, and the passenger is notified.
- Given a refund already issued, when the cancellation is retried, then no second
  refund is created.

## 5. MVP non-functional targets

| Area | MVP target |
|---|---|
| Double allocation | Zero tolerated; treated as a severity-1 defect |
| Booking path availability | 99.9% monthly (proposed) |
| Search p95 latency | ≤ 1.5 s (proposed) |
| Verification p95 latency | ≤ 1 s (proposed) |
| Accessibility | WCAG 2.1 AA |
| Payment data | No raw card data stored |
| Audit | 100% of privileged actions recorded |
| Backup | Daily backup with tested restore |

## 6. MVP simplifying assumptions

These are conscious simplifications, each tied to an open question:

1. One operator, one currency, one language (ASM-01, ASM-03).
2. Segment-based inventory, but no quotas, waitlists or overbooking (ASM-04, ASM-05).
3. Auto seat assignment; optional seat map is P1 (ASM-06).
4. Manual verification fallback instead of offline sync (ASM-09).
5. Refunds go to the original instrument (ASM-08).
6. One payment gateway (Q-27).
7. Refund approval may sit with the Administrator in MVP with a documented
   control gap (Q-44).
8. No booking modification; cancel and rebook (FR-BOOK-12 deferred).

## 7. Milestones

| ID | Milestone | Exit criteria |
|---|---|---|
| M0 | Discovery closed | Blocking questions answered; policies ratified |
| M1 | Network and timetable | Stations, routes, schedules, trips and coach composition manageable; search returns correct trips |
| M2 | Inventory and booking | Holds, atomic allocation, expiry and availability are correct under concurrent load |
| M3 | Payments and ticketing | Verified payment confirms exactly one booking; ticket issued and retrievable |
| M4 | Verification | Examiner can validate, flag reuse and reject cancelled tickets |
| M5 | Cancellation and refunds | Policy-driven refund calculated, requested, tracked and reconciled |
| M6 | Back office and hardening | Admin, audit, reports, accessibility, performance and security sign-off |

M1–M5 can overlap; M0 cannot be skipped for payment and refund policy items.

## 8. MVP definition of done

- All P0 requirements implemented and demonstrated.
- Every P1 requirement either implemented or formally descoped and recorded.
- J1–J7 pass end-to-end against a staging environment with a sandbox gateway.
- Zero known double-allocation defects.
- Accessibility audit completed against WCAG 2.1 AA.
- Security review covering access control, payment handling and ticket forgery.
- Cancellation and refund policies published and reflected exactly in the system.
- Operational runbook for failed payments, stuck bookings and refund exceptions.
- Audit trail verified for all privileged actions.

## 9. Descope order

If schedule pressure appears, cut in this order:
1. P1 items, from the bottom of §3.2 upward.
2. Seat map selection (FR-SEAT-07).
3. Saved co-passengers (FR-ACC-05).
4. Dashboard and reports beyond the daily sales report.
5. Partial cancellation (FR-CAN-05).

**Never cut:** atomic allocation, payment verification, ticket verification,
cancellation refund correctness, audit of privileged actions.

## 10. Future roadmap

### Release 2 — "Complete the booking experience"
Connecting itineraries, return trips, seat maps with attributes, partial
cancellation, offline verification, promotions, richer reporting, operator
cancellation flow, manual refund approvals, multilingual support.

### Release 3 — "Scale and commercialise"
Waitlists and quotas, dynamic pricing, group bookings, counter and agent sales,
ticket transfer, native apps, station gate integration, loyalty, OTA/partner APIs.

### Release 4 — "Intelligence and reach"
Demand forecasting, ancillary services, real-time tracking, BI warehouse,
multi-operator marketplace, international expansion.
