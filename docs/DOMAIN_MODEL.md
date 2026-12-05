# Railway Express — Domain Model

| Field | Value |
|---|---|
| Version | 0.1 (Draft) |
| Status | For review |
| Nature | Conceptual domain model — **not** a database schema, API contract or class design |
| Related | REQUIREMENTS.md, BUSINESS_RULES.md, BOOKING_LIFECYCLE.md, DOMAIN_GLOSSARY.md |

> **What this document is.** A description of the business concepts a railway
> reservation system must represent, how they relate, and which states are
> impossible. It deliberately avoids tables, columns, indexes and code.
>
> **What it is not.** It does not decide open business policy. Where a concept
> depends on an undecided policy, the dependency is named and linked to
> `OPEN_QUESTIONS.md`.

---

## 1. Why the domain is harder than it looks

A cinema booking sells "a seat for a show". A railway sells **a seat for part of
a journey that shares a physical vehicle with other passengers' parts of the same
journey**, on a date that may not match the calendar date the passenger boards,
with a price that depends on where they get on and off, and with a right to
cancel that changes value by the minute.

Almost every serious defect in reservation systems comes from collapsing one of
these distinctions:

| Naive view | Reality |
|---|---|
| "The train is sold out." | The *segment* may be sold out while other segments are empty. |
| "Seat 12L is booked." | Seat 12L is booked *for certain segments*, not the whole trip. |
| "Availability = capacity − bookings." | Availability is a per-segment function over interval allocations. |
| "The booking is pending/unpaid." | Booking, payment, hold, ticket and refund are five independent state machines. |
| "The ticket date is the travel date." | Service date, boarding date and verification date can be three different days. |
| "Cancelling frees the seat." | Cancelling may free *part* of a seat's timeline, and may not be refundable. |

## 2. Running example used throughout the documentation

A single corridor keeps every example checkable by hand.

### 2.1 The Coastal Line

| Stop index | Station | Code | Cumulative km | Train 214 arrival | Train 214 departure |
|---|---|---|---|---|---|
| 0 | Northgate | NGT | 0 | — | 07:15 |
| 1 | Riverton | RVT | 42 | 07:58 | 08:00 |
| 2 | Oakhill | OKH | 88 | 08:47 | 08:50 |
| 3 | Summervale | SMV | 130 | 09:36 | 09:39 |
| 4 | Harbour End | HBE | 176 | 10:40 | — |

**Train 214, "Coastal Express"** — a same-day service, operates daily.

### 2.2 The overnight variant

**Train 305, "Nightliner"** uses the same route but departs late:

| Stop index | Station | Arrival | Departure | Day offset |
|---|---|---|---|---|
| 0 | NGT | — | 21:40 | 0 |
| 1 | RVT | 22:23 | 22:25 | 0 |
| 2 | OKH | 23:12 | 23:15 | 0 |
| 3 | SMV | 00:06 | 00:09 | **+1** |
| 4 | HBE | 01:12 | — | **+1** |

A passenger boarding at SMV at 00:09 is travelling on the trip whose **service
date is the previous day**. This single fact breaks naive date handling in
search, ticketing, cancellation and verification.

### 2.3 Coach and seat example

Train 214 carries, for this example, one Standard class coach `C1` with six
sellable seats: `1A, 1B, 2A, 2B, 3A, 3B`.

Train 305 carries sleeper coach `S3` with berths `12L, 12M, 12U, 13L, 13M, 13U`.

These small numbers make the segment arithmetic in §7 verifiable by inspection.

## 3. Domain areas

The model is easier to reason about as five areas with different rates of change
and different correctness needs.

| Area | Concern | Changes | Correctness need |
|---|---|---|---|
| **Network & timetable** | Stations, routes, schedules, trips | Seasonally | Historical accuracy |
| **Inventory & seating** | Coaches, seats, holds, allocations | Every second | Absolute (no double sale) |
| **Sales & booking** | Passengers, bookings, fares | Every second | Strong |
| **Money** | Payments, cancellations, refunds | Every second | Absolute (no over-refund) |
| **Fulfilment & validation** | Tickets, scans, verification | At boarding | Strong, fail-closed |

A useful discipline: **inventory is the only area where two concurrent writes can
destroy the business**. Everything else can be retried or reconciled.

## 4. The five distinctions that define the model

### 4.1 Train vs Schedule vs Trip

These are three different things and must never share one entity.

| Concept | Question answered | Example | Changes |
|---|---|---|---|
| **Train** | Which commercial service is this? | Train 214, "Coastal Express" | Rarely (renumbering) |
| **Schedule** | When is it supposed to run? | Daily, 1 Mar – 30 Jun, route R-01 | Seasonally |
| **Trip** | Which actual run can I book? | Train 214 departing NGT on 14 Mar | Never after departure |

A **Trip** is the only sellable unit. A booking always references a Trip, never a
Schedule and never a Train.

Why this matters: if bookings pointed at a Schedule, then changing the schedule
would silently change what passengers already bought. The Trip is the stable,
dated contract.

**"Train journey"** in everyday speech means the Trip. The project reserves
"Journey" for *what the passenger buys as a whole*, which in MVP is one Trip but
may later be several Trips with a change. See `DOMAIN_GLOSSARY.md` §3.

### 4.2 Station vs Stop vs Segment

| Concept | Definition | Example |
|---|---|---|
| **Station** | A physical place with a unique code and timezone | `OKH` — Oakhill |
| **RouteStop** | A station's position in a route, with distance and scheduled offset | Stop 2 on route R-01, 88 km, +1h32 from origin |
| **TripStop** | The materialised time of that stop on one dated Trip | OKH on 14 Mar, arrive 08:47, depart 08:50, platform 2 |
| **Segment** | An ordered pair of stops on the same route, `from < to` | `NGT → OKH` = stops `[0, 2)` |

A Segment is a **value**, not a row. It is identified by `(trip, fromStop, toStop)`
and is the unit of pricing, availability and allocation.

### 4.3 Class vs Coach vs Seat

| Concept | Definition | Example |
|---|---|---|
| **TravelClass** | The commercial service tier | Standard, Sleeper, First |
| **CoachType** | A physical layout template with a fixed seat count and labels | "Sleeper 72-berth", "Chair 2+2" |
| **Coach** | One physical vehicle | Coach `S3` |
| **Seat** | One physical position within a coach | Berth `12L` |
| **TripCoach** | A coach instance assigned to a Trip | `S3` on Train 305, 14 Mar |
| **TripSeat** | A sellable seat instance on a Trip | `S3 / 12L` on Train 305, 14 Mar |

One class may span several coaches. One coach belongs to exactly one class. A
seat's **physical identity is stable**; its **occupancy is per trip and per
segment**.

### 4.4 Inventory vs Availability

| Concept | Definition |
|---|---|
| **Inventory** | The set of TripSeats that exist and are not blocked from sale |
| **Allocation** | A confirmed claim on one TripSeat for one segment interval |
| **Hold** | A temporary, expiring claim on one TripSeat for one segment interval |
| **Availability** | A **derived count** of TripSeats in a class with no conflicting hold or allocation for the queried interval |

Availability is not a stored fact. It is a query result. Any stored counter is a
cache and may never be treated as truth at the moment of sale.

### 4.5 Entitlement vs Credential

| Concept | Definition | Example |
|---|---|---|
| **BookingItem** (entitlement) | The right of one named traveller to travel a segment on a trip | "Asha, NGT→SMV, Coach C1, seat 2A" |
| **Ticket** (credential) | The presentable, verifiable artefact proving that entitlement | PDF with signed QR `TKT-8F2K...` |
| **ScanEvent** | Evidence that a credential was presented and validated | Scan at 09:12, device D-17, result Valid |

Reissuing a ticket creates a new **credential** for the same **entitlement**. It
must never create a second entitlement.

## 5. Entity catalogue

Identity is described conceptually; this is not a key design.

### 5.1 Network and timetable

| Entity | Definition | Identity | Notes |
|---|---|---|---|
| **Operator** | Organisation running the service | Operator code | Single operator in MVP (Q-01) |
| **Train** | Commercial service identity | Train number | Not a physical rake |
| **Station** | Stop with code, name, timezone, coordinates | Station code | Timezone is essential for display |
| **Route** | Ordered sequence of stops for a service pattern | Route code + version | Versioned; published versions immutable |
| **RouteStop** | One stop within a route | (route, sequence) | Distance, offset, boarding/alighting flags |
| **Schedule** | Recurring service definition | Schedule code + version | Train + route + calendar + validity |
| **Trip** | One dated, bookable run | (train, service date, direction) | The unit of sale |
| **TripStop** | Materialised stop time on a trip | (trip, stop) | Scheduled/actual times, day offset, platform |
| **CoachType** | Seat layout template | Coach type code | Defines seat count and labels |
| **TravelClass** | Commercial tier | Class code | Fare basis, coach mapping |
| **TripCoach** | Coach assigned to a trip | (trip, coach position) | Composition per trip |
| **TripSeat** | Sellable seat instance | (trip, coach, seat label) | Blocked flag, class inherited |

### 5.2 Commercial

| Entity | Definition | Identity | Notes |
|---|---|---|---|
| **PassengerAccount** | Registered user | Account id | Owner of bookings |
| **Traveller** | Person travelling on a booking | (booking, sequence) | May differ from account owner |
| **Booking** | Commercial aggregate for a purchase | PNR | The customer-visible reservation |
| **BookingItem** | One traveller's entitlement | (booking, sequence) | Fare, class, seat, status |
| **Hold** | Temporary claim during checkout | Hold token | Expires; no PNR |
| **FareQuote** | Priced offer for a segment and class | Quote reference | Bound to a fare version |
| **FareRule / FareVersion** | Pricing definition | Fare code + version | Effective-dated |

### 5.3 Money and after-sales

| Entity | Definition | Identity | Notes |
|---|---|---|---|
| **Payment** | One charge attempt through a gateway | Payment reference | Never stores card data |
| **Refund** | One monetary reversal | Refund reference | Linked to payment and cancellation |
| **Cancellation** | Record of a cancellation event | Cancellation reference | Scope: booking or items |
| **PolicyVersion** | Cancellation/refund terms | Policy code + version | Effective-dated |

### 5.4 Fulfilment and governance

| Entity | Definition | Identity | Notes |
|---|---|---|---|
| **Ticket** | Credential for a BookingItem | Ticket number | Signed, verifiable |
| **ScanEvent** | Verification attempt | Scan id | Actor, device, time, outcome |
| **Notification** | Outbound message intent | Notification id | Delivery handled externally |
| **AuditEvent** | Record of a privileged action | Audit id | Append-only |
| **UserRoleAssignment** | Role granted to a staff account | (account, role, scope) | See USER_ROLES.md |

## 6. Relationships

### 6.1 Structural relationships

```
Train 1 ──── * Schedule 1 ──── * Trip 1 ──── * TripStop
                                   │
                                   ├──── * TripCoach 1 ──── * TripSeat
                                   │
                                   ├──── * Booking 1 ──── * BookingItem
                                   │                          │
                                   │                          ├── 1 Ticket
                                   │                          └── * SeatAllocation
                                   │
                                   └──── * Hold * ──── * TripSeat

Booking 1 ──── * Payment
Booking 1 ──── * Cancellation 1 ──── * Refund * ──── 1 Payment
Station * ──── * Route (through RouteStop, ordered)
```

### 6.2 Relationship rules

| Rule | Explanation |
|---|---|
| A Trip belongs to exactly one Schedule and one Route version. | Route changes create a new Trip generation, not a silent mutation. |
| A TripStop references a RouteStop. | Stop sequence is stable even when times slip. |
| A TripSeat belongs to exactly one TripCoach. | Seats cannot float between coaches. |
| A Booking belongs to exactly one Trip in MVP. | Multi-trip journeys are future scope. |
| A BookingItem belongs to exactly one Booking and one TripSeat allocation in MVP. | Transfers would allow several allocations later. |
| A Ticket belongs to exactly one BookingItem. | Credential ≠ entitlement. |
| A Refund references exactly one Payment. | Refunds cannot be split across payments in MVP. |
| A Hold references one or more TripSeats and one segment interval. | A hold is not a booking. |

## 7. Segment algebra

### 7.1 Interval notation

A route with stops numbered `0 … n` yields segments represented as half-open
intervals of stop indices:

```
Segment (i, j) = [i, j)   where 0 ≤ i < j ≤ n
```

Half-open means stop `i` is included and stop `j` is excluded. This makes
adjacency exact: the seat used from `NGT` to `OKH` is free from `OKH` onward.

### 7.2 Overlap rule

Two claims on the same TripSeat conflict **if and only if**:

```
max(start₁, start₂) < min(end₁, end₂)
```

Strictly less-than means adjacent intervals do **not** conflict. Any shared stop
interval does.

| Allocation | Interval | Meaning |
|---|---|---|
| A | `[0, 3)` | NGT → SMV |
| B | `[3, 4)` | SMV → HBE |
| C | `[2, 4)` | OKH → HBE |
| D | `[0, 2)` | NGT → OKH |

- A and B: `max(0,3)=3`, `min(3,4)=3` → **no conflict** (seat handover at SMV).
- A and C: `max(0,2)=2`, `min(3,4)=3` → **conflict** on `[2,3)`.
- B and D: adjacent at 3? D ends at 2, B starts at 3 → no shared stop → **no conflict**.
- C and D: `max(0,2)=2`, `min(2,4)=2` → **no conflict** (D ends where C begins).

### 7.3 Availability is a per-segment function

Take these three seats in one class on one trip:

| TripSeat | Allocation | Interval |
|---|---|---|
| 1A | none | free |
| 2A | P1 NGT → OKH | `[0, 2)` |
| 3A | P2 RVT → HBE | `[1, 4)` |

Now query availability for different segments that passengers might actually buy:

| Query | Interval | Conflicts | Available seats | Count |
|---|---|---|---|---|
| NGT → RVT | `[0, 1)` | 2A | 3A | **2** |
| NGT → OKH | `[0, 2)` | 2A, 3A | — | **1** |
| NGT → HBE | `[0, 4)` | 2A, 3A | — | **1** |
| RVT → SMV | `[1, 3)` | 2A, 3A | — | **1** |
| OKH → SMV | `[2, 3)` | 3A | 1A | **2** |
| SMV → HBE | `[3, 4)` | 3A | 1A | **2** |

The same train, the same three seats, and the answer alternates between 1 and 2
depending on where the passenger travels.

**The classic failure.** A naive implementation stores
`available = capacity − bookings = 3 − 2 = 1` for the whole trip. It then:

- wrongly refuses an OKH → SMV booking when 2 seats are genuinely free, and
- wrongly accepts an NGT → HBE booking when 0 seats are free.

Both errors are invisible in a demo with one origin and one destination. They
appear the moment a route has an intermediate stop.

### 7.4 The seat handover scenario

Allocation A (`NGT → SMV`) and allocation B (`SMV → HBE`) on the same seat are
compatible **in the model**. Operationally they require the first passenger to
vacate at SMV before the second boards.

This is a genuine business decision, not a modelling detail:

- Is handover at an intermediate station allowed at all?
- What minimum turnaround is required?
- Who bears the consequence if the train is late and the second passenger boards
  while the seat is still occupied?

Registered as **Q-65**. Until answered, segment resale must not be assumed safe
just because the arithmetic permits it (BR-INV-03).

### 7.5 Direction and route variants

Segments are only comparable within the same route and direction. A return
service is a different Trip with its own stop ordering; stop indices from the
outbound trip must never be reused for the inbound one. Route variants (e.g. a
weekend diversion) are different route versions, and allocations do not carry
across versions.

## 8. Holds, reservations and the moment of truth

### 8.1 Why a hold exists

Between "I chose a seat" and "the gateway has confirmed my money", the seat must
be protected without being sold. That is a **Hold**: a temporary claim with an
expiry.

A hold is:

- scoped to specific TripSeats and a specific segment interval;
- owned by one checkout session;
- expiring on server time;
- invisible to other passengers;
- **not** a booking, and carrying no PNR or ticket.

### 8.2 The authoritative moment

Two distinct decisions happen at different times:

| Decision | When | Authority |
|---|---|---|
| "These seats are provisionally yours" | Hold placement | Inventory |
| "This seat is sold" | Confirmation after verified payment | Inventory + payment together |

A hold never survives as a half-sold state. If confirmation cannot complete, the
hold must expire and the money must be returned.

### 8.3 Expiry semantics

Expiry is a **state transition**, not a deletion. The seat becomes free at the
expiry instant; the hold record remains for audit.

Three properties are required:

1. **Server clock authority.** Client clocks are never trusted.
2. **Idempotence.** Expiring an already-expired hold changes nothing.
3. **Race safety.** If a confirmation and an expiry occur together, exactly one
   wins, and the outcome is never "seat sold and released".

## 9. Booking and money states are separate

A booking is not "paid" or "unpaid" as one field. Five machines run in parallel:

| Machine | States (summary) | Owns |
|---|---|---|
| **Hold** | Active → Consumed / Expired / Released | Seat protection |
| **Booking** | Draft → AwaitingPayment → Confirmed → Cancelled / Expired / Completed | Commercial commitment |
| **Payment** | Initiated → Pending → Authorised → Captured → Refunded / Failed | Money movement |
| **Ticket** | Issued → Used / Cancelled / Refunded / Expired / Revoked | Travel entitlement presentation |
| **Refund** | Requested → Approved → Submitted → Completed / Failed / Rejected | Money reversal |

Why this matters: the same visible situation ("my payment went through but I have
no ticket") is a *combination* of states, not one state. A single `status` column
cannot express it, and any attempt to force one will lose the information needed
to resolve the incident.

Full transitions are in `BOOKING_LIFECYCLE.md`.

## 10. Cross-entity invariants

These must hold at all times. They are stated as business truths, not database
constraints.

| ID | Invariant |
|---|---|
| INV-01 | A TripSeat has at most one confirmed allocation for any pair of overlapping segment intervals. |
| INV-02 | A confirmed BookingItem has exactly one confirmed SeatAllocation in MVP. |
| INV-03 | A Booking cannot be Confirmed unless every BookingItem is allocated and the linked Payment is Captured. |
| INV-04 | A confirmed Booking cannot have a captured amount different from its stated total. |
| INV-05 | A Ticket cannot exist for a BookingItem that is not confirmed. |
| INV-06 | A Ticket cannot be Used on a Trip other than the one on its entitlement. |
| INV-07 | Total completed refunds for a Payment never exceed its captured amount. |
| INV-08 | At most one active Refund exists per Cancellation scope. |
| INV-09 | A cancelled Booking has no active allocations and no valid Tickets. |
| INV-10 | A Hold never coexists with a confirmed allocation on overlapping intervals for the same TripSeat. |
| INV-11 | A TripSeat's confirmed allocations never exceed one occupant at any single stop interval. |
| INV-12 | Every BookingItem's segment lies within the Trip's route, with `start < end`. |
| INV-13 | A Booking's Trip is not cancelled and not departed at the time of confirmation. |
| INV-14 | A Payment marked Captured has a gateway-confirmed capture reference. |
| INV-15 | An Expired Booking has no captured payment outstanding; any capture is refunded. |

## 11. Invalid business states

Each of these is a defect if observed, regardless of how it arose.

| ID | Invalid state | Typical cause |
|---|---|---|
| IS-01 | Two confirmed allocations on one TripSeat with overlapping intervals | Lost update / write skew |
| IS-02 | Confirmed booking with no captured payment | Trusting client redirect |
| IS-03 | Confirmed booking with an unallocated traveller | Partial allocation accepted |
| IS-04 | Ticket issued before payment capture | Ordering bug in confirmation |
| IS-05 | Seat allocated on a coach absent from the trip composition | Stale seat map |
| IS-06 | Allocation with `start ≥ end` or stops outside the route | Bad segment input |
| IS-07 | Refund total greater than captured payment | Duplicate or mis-scoped refund |
| IS-08 | Two active refunds for the same cancellation scope | Non-idempotent cancellation |
| IS-09 | Cancelled booking whose ticket still verifies as valid | Ticket not invalidated |
| IS-10 | Ticket marked Used on a different trip or date | Verification lookup too loose |
| IS-11 | Duplicate PNR | Non-atomic reference generation |
| IS-12 | Negative availability or occupancy above capacity | Counter drift |
| IS-13 | Hold still blocking a seat long after expiry | Expiry job failure |
| IS-14 | Booking confirmed after the trip departed from the boarding station | Cut-off not enforced |
| IS-15 | Payment captured for an Expired booking with no refund | Missing compensation |
| IS-16 | Passenger holding two overlapping tickets on the same trip | Duplicate purchase not detected (BR-BOOK-05) |
| IS-17 | Fare quote reused after its fare version expired | Quote not bound to version |
| IS-18 | Trip cancelled while tickets remain valid | Disruption flow incomplete |
| IS-19 | Refund marked Completed without a gateway reference | Untracked money movement |
| IS-20 | Same ticket used twice with both scans accepted | Double-use not flagged |

## 12. Concurrency risk register

Inventory is a shared, contended resource. These are the domain-level races; the
required invariant and a detection signal are listed for each. Control mechanism
is an engineering choice and is out of scope here.

| ID | Risk | Concrete scenario | Invariant threatened | Detection |
|---|---|---|---|---|
| CR-01 | Last-seat double sale | Two buyers select `S3/12L` for `[0,4)` simultaneously; both pass the availability check | INV-01 | Two confirmations with overlapping intervals |
| CR-02 | Read–write race | One request reads availability 1, another does too, both write | INV-01 | Allocation audit |
| CR-03 | Multi-seat partial lock | Party of 3 grabs 2 of 3 seats; the third is taken; seats leak | INV-10 | Holds with incomplete sets |
| CR-04 | Expiry vs confirmation | Hold expires at 10:00:00; payment confirmation starts at 09:59:59 and writes at 10:00:02 | INV-03, INV-10 | Booking confirmed on expired hold |
| CR-05 | Duplicate webhook | Gateway sends `captured` twice, or `failed` after `captured` | INV-14 | Payment event replay |
| CR-06 | Concurrent cancellation and scan | Passenger cancels at the same moment the examiner scans | INV-09, INV-06 | Ticket Used on cancelled booking |
| CR-07 | Refund double-spend | Two cancellation requests for the same item race | INV-07, INV-08 | Refund sum exceeds capture |
| CR-08 | Counter drift | Cached availability says 1 seat; allocations say 0 | INV-11 | Periodic reconciliation mismatch |
| CR-09 | Offset shift | Trip times updated (delay/change) while allocations reference times | INV-12 | Allocations outside trip window |
| CR-10 | Composition change | Coach removed from a trip after seats were sold on it | IS-05 | Orphan allocations |
| CR-11 | Concurrent schedule publication | Two operators publish conflicting trip versions | INV-13 | Duplicate trips for same train/date |
| CR-12 | Offline scan conflict | Two examiner devices mark the same ticket Used while disconnected | IS-20 | Divergent scan events |
| CR-13 | Late capture | Payment captured minutes after checkout abandonment | INV-15 | Payment with no active booking |
| CR-14 | Retry storm | Client retries confirmation after a timeout that actually succeeded | IS-01, IS-07 | Duplicate confirmation attempts |

## 13. Deliberately excluded from this model

These are real railway concepts intentionally left out of MVP. Naming them now
prevents accidental partial implementation.

| Concept | Why excluded | Where it would attach |
|---|---|---|
| Waitlist / RAC | Policy-heavy, changes booking semantics | New BookingItem status and promotion workflow |
| Quota (general, ladies, tatkal) | Requires allocation policy and legal review | TripSeat pool or booking-time reservation |
| Multi-trip journey with change | Through-fares and connection risk | Journey aggregate above Booking |
| Seat attribute restrictions | Auto-assignment is sufficient initially | TripSeat attributes and eligibility rules |
| Dynamic pricing | Revenue policy, not domain structure | FareRule with demand inputs |
| Chart preparation | Operational process not yet defined | Trip manifest snapshot |
| Physical rake / rolling stock | Operations domain, not sales | Train composition source |
| Ancillary sales | Different product domain | Separate order type |

## 14. Questions raised by this analysis

These extend the register in `OPEN_QUESTIONS.md` (appended there as Q-65 – Q-70).

| ID | Question | Why the model cannot proceed without it |
|---|---|---|
| Q-65 | Is same-seat handover at an intermediate station permitted, and with what minimum turnaround and operational responsibility? | Determines whether adjacent-interval resale is allowed in practice |
| Q-66 | Does search match the passenger's boarding date or the trip's service date for overnight services? | Determines the primary lookup path and ticket display |
| Q-67 | If payment is in flight when a hold expires, is there a grace period, an extension, or an automatic refund? | Determines the hold/booking/payment interaction at the riskiest moment |
| Q-68 | When the operator changes a trip's schedule, which terms apply to cancellation and refund? | Determines whether policy is evaluated on old or new times |
| Q-69 | How is a single payment allocated across multiple passengers for partial refunds? | Determines refund arithmetic and reporting |
| Q-70 | May staff block seats for maintenance or accessibility, and how is that capacity released? | Determines whether blocked seats are inventory or allocation |

## 15. Summary

The model rests on four separations:

1. **Train ≠ Schedule ≠ Trip.** Only the Trip is sold.
2. **Seat ≠ Seat-for-a-segment.** Occupancy is an interval on a trip, not a flag.
3. **Booking ≠ Payment ≠ Ticket ≠ Refund.** Five machines, five truths.
4. **Hold ≠ Sale.** Protection is temporary; confirmation is permanent.

Get these wrong and the system will look correct in a single-origin,
single-destination demo and fail on the first intermediate stop.
