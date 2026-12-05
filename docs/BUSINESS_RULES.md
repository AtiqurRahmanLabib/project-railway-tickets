# Railway Express — Business Rules

| Field | Value |
|---|---|
| Version | 0.1 (Draft) |
| Status | For review |
| Nature | Consolidated rule register (business truth, not implementation) |
| Related | DOMAIN_MODEL.md, BOOKING_LIFECYCLE.md, OPEN_QUESTIONS.md |

---

## 1. How to read this register

### 1.1 Relationship to earlier documents

This file **supersedes §5 of `REQUIREMENTS.md` as the authoritative rule
catalogue**. It restates every rule that already existed there **without changing
its ID or meaning**, then adds rules discovered during domain analysis.

**Rule IDs are permanent.** A rule may be withdrawn (status `Withdrawn`) but its
ID is never reused or renumbered. Other documents reference rules by ID, so
renumbering would silently break them.

### 1.2 Status legend

| Status | Meaning |
|---|---|
| **Firm** | A structural truth. Violating it produces an invalid system. Unlikely to change. |
| **Proposed** | The intended MVP behaviour, pending confirmation of the referenced question. |
| **Open** | Cannot be stated until a business decision is made. The rule text describes only the *shape*. |
| **Withdrawn** | No longer applicable. Kept for traceability. |

### 1.3 What a rule is not

A rule is not a UI message, a database constraint or a validation function. It is
a statement that must remain true regardless of how the system is built. Several
rules require enforcement in more than one place.

---

## 2. Rule precedence

When rules appear to conflict, resolve in this order:

| Priority | Source | Example |
|---|---|---|
| 1 | Law and regulation | Consumer refund rights override a "no refunds" policy |
| 2 | Binding contract with the passenger | Published terms at time of purchase |
| 3 | Published operator policy | Cancellation slabs, no-show policy |
| 4 | This rule register | Structural and operational rules |
| 5 | Configuration defaults | Hold duration, booking cut-off |
| 6 | Operational convenience | Manual overrides, support workarounds |

**Absolute constraint:** no precedence may be used to violate a Firm structural
rule. "The law requires a refund" does not permit refunding more than was paid,
nor selling the same seat twice.

Two specific precedence rules:

- **Operator-caused disruption outranks passenger cancellation terms.** If the
  operator cancels or materially changes the trip, the passenger is not treated
  as if they chose not to travel (BR-CAN-06, BR-ADM-01).
- **Ambiguity resolves in the passenger's favour only where money is owed.**
  Ambiguity about entitlement (is this ticket valid?) resolves to *invalid*, not
  valid, because verification must fail closed (BR-TKT-07).

---

## 3. Service, route and time

### 3.1 Train, schedule and trip

| ID | Rule | Status | Note |
|---|---|---|---|
| BR-TRIP-01 | A booking references a dated Trip, never a Schedule or a Train. | Firm | Prevents retroactive change of what was sold |
| BR-TRIP-02 | A Trip is uniquely identified by train, service date and direction/route variant. | Firm | Two runs of the same train on one date must not collide |
| BR-TRIP-03 | Trips are generated for a defined booking horizon and become immutable in identity once sold. | Proposed | Changes flow through the disruption process, not silent edits |
| BR-TRIP-04 | A Trip's service date is its departure date at the origin stop, regardless of when a passenger boards. | Proposed | Essential for overnight services (Q-66) |
| BR-TRIP-05 | A Trip may be cancelled, truncated or diverted only through the disruption process, which must identify affected passengers and honour BR-ADM-01. | Firm | Applied to Train 305 mid-journey as well as before departure |
| BR-TRIP-06 | No booking may be created for a Trip after departure from the passenger's boarding station, or after the cut-off in BR-BOOK-04, whichever is earlier. | Firm | Prevents sales for trains already gone |

### 3.2 Routes, stops and segments

| ID | Rule | Status | Note |
|---|---|---|---|
| BR-ROUTE-01 | A Route is versioned. A published version is immutable; changes create a new version. | Proposed | Guarantees that sold segments keep their meaning |
| BR-ROUTE-02 | A sellable segment must be an ordered pair of stops on the Trip's route with start strictly before end. | Firm | Rejects `OKH → NGT` on an outbound trip |
| BR-ROUTE-03 | A RouteStop's distance and offset must increase monotonically along the route. | Firm | Negative distance would corrupt fares and intervals |
| BR-ROUTE-04 | Boarding and alighting may be restricted at specific stops; restricted stops cannot be sold as origin or destination. | Proposed | Some stops are technical or crew-change only |
| BR-ROUTE-05 | Stop sequence indices are the stable identity of a segment; clock times are not. | Firm | Delays and schedule edits must not move an allocation |

### 3.3 Time and day offsets

| ID | Rule | Status | Note |
|---|---|---|---|
| BR-TIME-01 | Any arrival after midnight is expressed with an explicit day offset, never as a bare clock time. | Firm | "00:09" alone is ambiguous |
| BR-TIME-02 | A Trip remains associated with its origin service date even when a passenger boards on a later calendar date. | Proposed | Nightliner boarding at SMV at 00:09 next day (Q-66) |
| BR-TIME-03 | Time-based policy (cut-off, refund slab, booking window) is evaluated against the scheduled departure at the passenger's boarding station, in that station's timezone. | Proposed | Not the train's origin, not the server's timezone |
| BR-TIME-04 | Departed, delayed and cancelled status must be evaluated per stop, not per trip. | Proposed | A train can be "departed" at NGT and still "scheduled" at HBE |

---

## 4. Inventory and seat availability

### 4.1 The core inventory rules

| ID | Rule | Status | Note |
|---|---|---|---|
| BR-INV-01 | Inventory is scoped to a TripSeat and a segment interval. Occupancy is never a single per-seat flag. | Firm | The defining rule of the domain |
| BR-INV-02 | Availability for a segment and class is the count of TripSeats in that class with no active hold and no confirmed allocation overlapping the interval. | Firm | Derived, never stored as truth |
| BR-INV-03 | A TripSeat may be sold more than once on disjoint segments of the same Trip, subject to Q-65. | Proposed | Adjacent intervals only; no overlap |
| BR-INV-04 | Adjacent intervals never conflict; any positive overlap always conflicts. | Firm | `[0,2)` and `[2,4)` are compatible; `[0,3)` and `[2,4)` are not |
| BR-INV-05 | Displayed availability is advisory. An authoritative check occurs when a hold is placed and again when a booking is confirmed. | Firm | Prevents selling from a stale cache |
| BR-INV-06 | A blocked TripSeat is excluded from sale and from availability until explicitly unblocked. | Proposed | Staff, maintenance, accessibility holds (Q-70) |
| BR-INV-07 | Class capacity for a segment equals the number of sellable TripSeats in that class for that segment. | Firm | Capacity may vary by segment if coaches differ (it must not in MVP) |
| BR-INV-08 | Blocking a seat must not silently displace an existing allocation; a conflicting block is refused. | Proposed | Otherwise a sold seat becomes unsellable mid-trip |
| BR-INV-09 | Removing a coach from a Trip is refused while it carries active allocations. | Firm | Prevents orphan allocations (IS-05) |
| BR-INV-10 | Occupancy and revenue reporting derive from allocations and payments, never from cached counters. | Proposed | Counters are an optimisation only |

### 4.2 Seats and coaches

| ID | Rule | Status | Note |
|---|---|---|---|
| BR-SEAT-01 | A seat may be allocated to at most one booking per Trip and overlapping segment. | Firm | Extends to holds via BR-INV-02 |
| BR-SEAT-02 | Released or expired seats return to availability immediately. | Firm | "Immediately" means at the state change, not at the next batch run |
| BR-SEAT-03 | MVP does not permit overbooking. | Proposed | Waitlist and overbooking need explicit policy (Q-11) |
| BR-SEAT-04 | A coach belongs to exactly one TravelClass; a seat belongs to exactly one coach. | Firm | Mixed-class coaches would break fare and counting logic |
| BR-SEAT-05 | A seat is sellable only if its coach is part of the Trip's composition. | Firm | The coach type may exist without being assigned |
| BR-SEAT-06 | Category-restricted seats may be allocated only to eligible passengers where the restriction is active. | Proposed | Ladies/accessible berths, P2 (Q-19) |
| BR-SEAT-07 | Seat preferences (window, lower, adjacency) are advisory; only explicit restrictions are binding. | Proposed | Preferences must never silently block a sale |
| BR-SEAT-08 | A passenger's entitlement ends at their booked destination. The system does not extend occupancy beyond it, and does not treat the seat as occupied past it. | Proposed | Physical overstaying is an operational matter |
| BR-SEAT-09 | Seat identity is stable across trips; occupancy is not. | Firm | Seat `12L` exists in the coach type; `12L` on 14 Mar is a TripSeat |

### 4.3 The segment arithmetic, stated as a rule

For a Trip with stops `0 … n`, and a TripSeat with confirmed allocation set `A`:

```
Available(tripSeat, i, j)  =  no allocation a in A has  max(a.start, i) < min(a.end, j)
Available(class, i, j)     =  count of sellable tripSeats in class where the above holds
```

A single trip-level count must never be used to answer a segment-level question
(see the worked example in `DOMAIN_MODEL.md` §7.3, where the correct answer is 2
for one segment and 0 for another on the same three seats).

---

## 5. Temporary reservations (holds)

| ID | Rule | Status | Note |
|---|---|---|---|
| BR-HOLD-01 | A hold is scoped to specific TripSeats and one segment interval. | Firm | A hold on "2 seats" without seats is not valid |
| BR-HOLD-02 | Hold placement is all-or-nothing for the requested set; a partial hold is not created. | Proposed | Prevents a party of 4 occupying 2 seats indefinitely |
| BR-HOLD-03 | Hold expiry is determined by server time; client clocks are never trusted. | Firm | Clock skew is otherwise a free extension |
| BR-HOLD-04 | Expiry is idempotent and releases inventory at the expiry instant. | Firm | Repeated expiry must not corrupt counters |
| BR-HOLD-05 | A hold is not a booking: it has no PNR, no ticket and no payment entitlement. | Firm | Prevents "reserved" being shown as "booked" |
| BR-HOLD-06 | Hold duration is configurable (BR-BOOK-02). Extension is allowed only under an explicit, bounded rule. | Proposed | Q-67 |
| BR-HOLD-07 | A payment being in flight does not silently extend a hold; any grace period must be explicit and audited. | Proposed | The riskiest race in the system (Q-67) |
| BR-HOLD-08 | A hold may be converted to a confirmed allocation only if it is still active at the moment of confirmation. | Firm | Prevents confirming an expired claim |
| BR-HOLD-09 | A checkout session holds at most one active hold per trip and class. | Proposed | Prevents inventory exhaustion by one user |
| BR-HOLD-10 | Holds are not visible to other passengers as seat selections. | Proposed | Visibility invites gaming and is not required |

---

## 6. Booking

| ID | Rule | Status | Note |
|---|---|---|---|
| BR-BOOK-01 | A seat is reserved only after verified successful payment. | Proposed | Hold ≠ sale; confirmation is post-payment |
| BR-BOOK-02 | Holds expire after a configurable window (proposed 10 minutes). | Proposed | Q-22 |
| BR-BOOK-03 | Maximum passengers per booking is configurable (proposed 6). | Proposed | Q-17 |
| BR-BOOK-04 | Booking closes a configurable interval before departure (proposed 30 minutes). | Proposed | Q-21 |
| BR-BOOK-05 | A passenger may hold only one active ticket for the same trip and overlapping segment. | Proposed | Requires identity matching to detect duplicates |
| BR-BOOK-06 | A PNR is unique, never reused and never reassigned. | Proposed | Even after cancellation the reference is retired |
| BR-BOOK-07 | The passenger must carry identification matching the ticket when required. | Proposed | Q-16, Q-38 |
| BR-BOOK-08 | In MVP a booking references exactly one Trip; multi-trip journeys are out of scope. | Firm | Simplifies allocation and refunds |
| BR-BOOK-09 | In MVP all travellers on a booking share the same Trip and class. | Proposed | Mixed-class bookings complicate fare and seat allocation |
| BR-BOOK-10 | A booking has exactly one owning account; travellers may be different people. | Firm | Ownership drives who may cancel |
| BR-BOOK-11 | Once confirmed, the booking total is immutable except through cancellation, refund or an approved change. | Firm | Prevents silent price drift |
| BR-BOOK-12 | A confirmed booking may contain several independently cancellable items only when partial cancellation is enabled. | Proposed | Q-24 |
| BR-BOOK-13 | A booking is complete only when every item has a confirmed seat allocation. | Firm | No partial confirmations |
| BR-BOOK-14 | Booking creation after the cut-off is refused regardless of availability. | Firm | Availability does not override timing |
| BR-BOOK-15 | Duplicate submissions carrying the same idempotency key return the original result and create nothing new. | Firm | Covers retries and double-clicks |
| BR-BOOK-16 | A booking's contact must be reachable, because it is the channel for ticket delivery and disruption notices. | Proposed | Unreachable contact makes disruption handling impossible |

---

## 7. Fares

| ID | Rule | Status | Note |
|---|---|---|---|
| BR-FARE-01 | Fare is determined by served segment, class, passenger category and effective fare version. | Proposed | Distance is usually the segment's basis |
| BR-FARE-02 | The quoted fare is locked for the duration of the hold. | Proposed | Otherwise the price changes at payment |
| BR-FARE-03 | Fare and fee amounts are authoritative on the server and shown itemised to the passenger. | Firm | Client-supplied amounts are never trusted |
| BR-FARE-04 | A quote is bound to the Trip, segment, class, category and fare version; it cannot be reused across any of them. | Firm | Prevents applying an old price to a new trip |
| BR-FARE-05 | A quote expires no later than the hold it accompanies; after expiry it must be re-quoted. | Proposed | Q-22 |
| BR-FARE-06 | Fares do not depend on other passengers' prices or remaining inventory unless dynamic pricing is explicitly enabled. | Proposed | Fairness and auditability |
| BR-FARE-07 | Concession eligibility must be evidenced where policy requires; an unproven concession is either charged at full fare or refused. | Open | Depends on Q-19 |
| BR-FARE-08 | Rounding is applied once, at the final payable total, using a single defined rule. | Proposed | Per-component rounding creates unexplained totals (Q-26) |
| BR-FARE-09 | The fare breakdown must account for every charged unit: base fare, taxes, fees, concessions, discounts. | Firm | The parts must sum to the total |

### 7.1 Worked fare example (illustrative only)

Distance-based, using the Coastal Line: NGT 0 km, RVT 42 km, OKH 88 km,
SMV 130 km, HBE 176 km.

| Journey | Distance | Rate (assumed) | Base fare |
|---|---|---|---|
| NGT → SMV | 130 km | 1.20 / km | 156.00 |
| RVT → HBE | 134 km | 1.20 / km | 160.80 |
| NGT → HBE | 176 km | 1.20 / km | 211.20 |

The rate, currency and rounding rule are **not decided** (Q-03, Q-18, Q-26).
The example exists only to show that fare is a function of *the segment*, not of
the trip's full length.

---

## 8. Payments

| ID | Rule | Status | Note |
|---|---|---|---|
| BR-PAY-01 | A booking becomes confirmed only on verified successful payment. | Firm | |
| BR-PAY-02 | The gateway's authoritative status, not the browser redirect, determines payment outcome. | Firm | A redirect is a hint, not evidence |
| BR-PAY-03 | A payment notification is processed at most once. | Firm | Duplicate events are no-ops |
| BR-PAY-04 | No raw card data is stored, logged or transmitted through the platform. | Firm | Hosted fields/tokenisation only |
| BR-PAY-05 | The captured amount must equal the booking total at the time of capture. | Firm | Neither less nor more |
| BR-PAY-06 | A payment attempt is idempotent per booking and idempotency key. | Firm | Retries cannot double-charge |
| BR-PAY-07 | Captured amounts across all attempts for a booking may not exceed the booking total; at most one attempt may be captured. | Firm | Prevents double capture |
| BR-PAY-08 | Refunds may not exceed captured amount minus prior completed refunds. | Firm | Prevents over-refund |
| BR-PAY-09 | Confirmation and capture span two systems and are not atomic; a compensating action is mandatory when one succeeds and the other fails. | Proposed | Q-25 |
| BR-PAY-10 | Multiple payment attempts are allowed, but abandoned attempts must not leave the booking in a permanently pending state. | Proposed | Pending expires with the hold |
| BR-PAY-11 | Payment status is never inferred from the absence of a failure. | Firm | Silence is not success |

---

## 9. Tickets and verification

| ID | Rule | Status | Note |
|---|---|---|---|
| BR-TKT-01 | A ticket is valid only for the booked trip, date, segment, coach and seat. | Firm | |
| BR-TKT-02 | A ticket is used once; a second validation for the same trip is flagged, not silently accepted. | Firm | |
| BR-TKT-03 | Verification must remain possible through manual PNR lookup when the code cannot be scanned. | Firm | Connectivity is not guaranteed (Q-36) |
| BR-TKT-04 | A cancelled or refunded ticket is invalid for travel. | Firm | |
| BR-TKT-05 | A ticket is issued only for a confirmed booking item. | Firm | No ticket before payment |
| BR-TKT-06 | Ticket identity is stable across reissues; a reissue produces a new credential for the same entitlement. | Proposed | Prevents two entitlements from one purchase |
| BR-TKT-07 | Verification returns an explicit outcome. Unknown, ambiguous or incomplete data is never treated as valid. | Firm | Fail closed (NFR-DAT-05) |
| BR-TKT-08 | A ticket is valid only within its own segment; boarding outside it is governed by policy, not silently allowed. | Proposed | Early boarding consumes a seat that may be sold |
| BR-TKT-09 | Verification after the trip has completed is invalid for travel but retained for audit. | Proposed | Evidence outlives the journey |
| BR-TKT-10 | Operator cancellation or truncation invalidates all affected tickets. | Firm | Linked to BR-TRIP-05 |
| BR-TKT-11 | A used ticket cannot be un-used by a normal action; reversal requires a supervisor action, a reason and an audit entry. | Proposed | Prevents casual fraud remediation |

### 9.1 Verification outcomes

The verification result is a closed set. Anything not in the "valid" outcome must
be refused.

| Outcome | Meaning | Travel allowed |
|---|---|---|
| Valid | Correct trip, date, segment, seat, not previously used | Yes |
| AlreadyUsed | Previously validated for this trip | No (escalate) |
| Cancelled | Booking cancelled | No |
| Refunded | Refund completed | No |
| Revoked | Trip cancelled or ticket withdrawn | No |
| WrongTrip | Ticket belongs to a different trip | No |
| WrongDate | Ticket belongs to a different service date | No |
| NotYetValid | Outside the permitted boarding window | No (wait) |
| TooLate | Trip has departed the boarding station | No |
| Unknown | No matching ticket | No |

---

## 10. Cancellation

| ID | Rule | Status | Note |
|---|---|---|---|
| BR-CAN-01 | Cancellation is permitted only before the configured cut-off. | Proposed | After departure it is a no-show, not a cancellation |
| BR-CAN-02 | Refund amount is computed from fare rules, time before departure and applicable charges. | Proposed | |
| BR-CAN-03 | Refund slabs are a business decision and must be published before launch. | Open | Q-41 — must not be invented by engineering |
| BR-CAN-04 | Cancelled seats are released immediately and may be resold. | Firm | |
| BR-CAN-05 | In MVP cancellation applies to the whole booking; per-item cancellation is a later capability. | Proposed | Q-24 |
| BR-CAN-06 | Operator-initiated cancellation or truncation overrides the passenger cut-off and entitles affected passengers to a refund under the disruption terms. | Proposed | Q-45 |
| BR-CAN-07 | A passenger who does not travel is a no-show, not a cancellation, once departure has passed. | Proposed | Q-42 |
| BR-CAN-08 | The applicable charge is determined at the moment cancellation is confirmed, not when it was requested. | Proposed | Prevents "started at 47:59" abuse |
| BR-CAN-09 | When the operator materially changes the schedule, the passenger is entitled to the more favourable of the original and changed terms. | Proposed | Q-68 |
| BR-CAN-10 | Cancelling one item must not silently invalidate the remaining items. | Firm | Partial cancellation safety |
| BR-CAN-11 | Cancellation is idempotent; a repeated request returns the prior outcome and creates no second refund. | Firm | |

### 10.1 Cancellation charge — shape, not policy

The charge is a function of:

- the amount paid for the cancelled scope;
- the time remaining before scheduled departure at the boarding station;
- the fare type (refundable / non-refundable);
- whether the operator or the passenger caused the cancellation;
- fixed administrative fees, if any.

```
refund = paid_for_scope − cancellation_charge(paid_for_scope, time_remaining, fare_type, cause) − non_refundable_components
```

The **specific slab values are open** (Q-41). `BR-CAN-03` exists precisely to stop
this table being filled in without a business decision. See §12 for an arithmetic
example that is explicitly not a proposal.

---

## 11. Refunds

| ID | Rule | Status | Note |
|---|---|---|---|
| BR-REF-01 | Refunds return to the original payment instrument unless policy states otherwise. | Proposed | Q-43 |
| BR-REF-02 | A refund is issued at most once per cancelled entitlement. | Firm | |
| BR-REF-03 | Refund completion timelines are stated to the passenger at cancellation. | Proposed | Q-33 |
| BR-REF-04 | Refund amount equals the amount paid for the cancelled scope minus the applicable charge and non-refundable components. | Firm | The formula; the policy inputs are open |
| BR-REF-05 | Refund amounts allocated across items must sum exactly to the total refund, with no rounding loss. | Proposed | Q-69 |
| BR-REF-06 | A refund references exactly one Payment and one Cancellation scope. | Proposed | Prevents untraceable money |
| BR-REF-07 | A failed gateway refund leaves the refund owed, never cancelled; it must be retried or escalated. | Firm | Debt does not disappear because a call failed |
| BR-REF-08 | Refund currency equals the payment currency; no implicit conversion. | Firm | Conversion requires an explicit policy |
| BR-REF-09 | Completed refunds are immutable; corrections are new adjustments, never edits. | Proposed | Financial audit requirement |
| BR-REF-10 | A refund may not be marked Completed without a gateway reference. | Firm | IS-19 |

---

## 12. Worked refund example (illustrative arithmetic only)

**Setup.** A booking for three passengers costs 3,000 units in one payment,
1,000 per passenger.

**Scenario A — whole booking cancelled.**
Assume, purely for arithmetic, a 10% charge.

```
charge = 3,000 × 10% = 300
refund = 3,000 − 300 = 2,700
```

**Scenario B — one passenger cancels (partial cancellation enabled).**
The refundable scope is that passenger's 1,000.

```
charge = 1,000 × 10% = 100
refund = 1,000 − 100 = 900
```

The other two passengers remain confirmed and their seats remain occupied.
If the three passengers were seated together, the group is now split; the system
does not silently reseat them (BR-SEAT-07, BR-CAN-10).

**Scenario C — refund arithmetic must reconcile.**

```
sum of item refunds = 900
total refunded      = 900
captured            = 3,000
remaining refundable = 2,100
```

If item-level rounding produced 899.99 and 0.01 elsewhere, that is a defect
unless a documented rounding rule accounts for it (BR-FARE-08, BR-REF-05).

> **Not a proposal.** The 10% figure is chosen only so the sums are easy to check.
> Real slabs are governed by Q-41.

---

## 13. Administration and governance

| ID | Rule | Status | Note |
|---|---|---|---|
| BR-ADM-01 | A published timetable change affecting sold tickets requires passenger notification and a refund or rebooking option. | Firm | |
| BR-ADM-02 | Every privileged change requires an actor, timestamp and reason in the audit log. | Firm | |
| BR-ADM-03 | Refund approval is separated from refund initiation where policy requires. | Proposed | Q-44 |
| BR-ADM-04 | Fare and policy changes apply only from their effective date and never retroactively to confirmed bookings. | Firm | |
| BR-ADM-05 | Configuration changes are versioned and take effect prospectively. | Firm | Includes hold duration and cut-off |
| BR-ADM-06 | Bookings, payments, tickets and audit records are never hard-deleted. | Firm | Cancellation is a state, not a deletion |
| BR-ADM-07 | Manual overrides (refund, fare, seat) require a reason, an actor and approval above a defined threshold. | Proposed | |
| BR-ADM-08 | Trip cancellation or truncation requires an impact list of affected bookings before it is committed. | Proposed | Prevents silent mass invalidation |

---

## 14. Data, audit and time

| ID | Rule | Status | Note |
|---|---|---|---|
| BR-DATA-01 | Personal data is retained only as long as operationally or legally required. | Proposed | Q-50 |
| BR-OPS-01 | Timetable times are stored unambiguously and displayed in station-local time with day offsets. | Firm | |
| BR-AUD-01 | Financial and privilege events are append-only. | Firm | Corrections are new events |
| BR-AUD-02 | Access to personal data is logged where required by policy. | Proposed | Q-51 |

---

## 15. Configuration parameters

These are the values the rules depend on. All are configurable; the values shown
are **provisional** and must be ratified.

| Parameter | Provisional value | Rule | Question |
|---|---|---|---|
| Hold duration | 10 minutes | BR-BOOK-02 | Q-22 |
| Booking cut-off | 30 minutes before departure | BR-BOOK-04 | Q-21 |
| Maximum passengers per booking | 6 | BR-BOOK-03 | Q-17 |
| Booking horizon | 60 days | BR-TRIP-03 | Q-13 |
| Quote validity | Equal to hold duration | BR-FARE-05 | Q-22 |
| Payment-in-flight grace | Undecided | BR-HOLD-07 | Q-67 |
| Minimum seat turnaround at handover | Undecided | BR-INV-03 | Q-65 |
| Refund slabs | Undecided — must not be assumed | BR-CAN-03 | Q-41 |
| Refund completion promise | 5–7 business days | BR-REF-03 | Q-33 |
| Refund approval threshold | Undecided | BR-ADM-07 | Q-44 |

---

## 16. Rules that are deliberately open

These cannot be finalised by analysis; they require a business decision. Each is
documented as a *shape* so that no implementation silently invents the answer.

| Rule | What is open | Owner |
|---|---|---|
| BR-CAN-03 | Exact refund slabs, fees and exceptions | Finance + Legal (Q-41) |
| BR-CAN-06 | What operator cancellation owes beyond a refund | Commercial + Legal (Q-45) |
| BR-CAN-07 | No-show treatment | Commercial (Q-42) |
| BR-FARE-07 | Concession evidence and enforcement | Commercial + Legal (Q-19) |
| BR-INV-03 | Whether intermediate seat handover is permitted operationally | Operations (Q-65) |
| BR-HOLD-07 | Grace period when payment is in flight at expiry | Product + Finance (Q-67) |
| BR-TKT-08 | Boarding outside the booked segment | Operations (Q-38) |
| BR-ADM-07 | Override thresholds and approvers | Finance (Q-44) |

---

## 17. Summary of the non-negotiables

If the team remembers only ten rules, these are the ten:

1. **BR-INV-01** — occupancy is per seat *and* per segment.
2. **BR-INV-02** — availability is derived, never trusted from a counter.
3. **BR-SEAT-01** — no seat sold twice for overlapping segments.
4. **BR-BOOK-13** — no partially confirmed booking.
5. **BR-PAY-01** — no confirmation without verified payment.
6. **BR-PAY-03** — payment events are processed at most once.
7. **BR-TKT-07** — verification fails closed.
8. **BR-REF-02 / BR-REF-04** — never refund twice, never refund more than paid.
9. **BR-CAN-04** — cancellation releases the seat immediately.
10. **BR-ADM-06** — nothing financially meaningful is ever hard-deleted.
