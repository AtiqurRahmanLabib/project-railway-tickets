# Railway Express — Domain Glossary

| Field | Value |
|---|---|
| Version | 0.1 (Draft) |
| Status | For review |
| Authority | Canonical terminology for all project documents |
| Related | DOMAIN_MODEL.md, BUSINESS_RULES.md, BOOKING_LIFECYCLE.md |

---

## 1. How to use this glossary

- **Canonical term** — the only term to use in requirements, designs, tickets and
  conversations. Its capitalised form (e.g. **Trip**) signals the precise meaning.
- **Aliases** — informal words people will use. They are acceptable in speech but
  must be translated before they reach a document.
- **Not to be confused with** — the neighbouring concept most often mixed up.

**Governance.** Where an earlier document used a term loosely, this glossary
governs. The main refinement is **Seat**: earlier text implied a seat is
"identified per trip segment". It is not. A Seat is a physical position in a
coach; its *occupancy* is per trip segment. This distinction is the foundation of
the whole model.

## 2. The running example

All examples refer to the Coastal Line:

| Stop | Station | Code | km |
|---|---|---|---|
| 0 | Northgate | NGT | 0 |
| 1 | Riverton | RVT | 42 |
| 2 | Oakhill | OKH | 88 |
| 3 | Summervale | SMV | 130 |
| 4 | Harbour End | HBE | 176 |

**Train 214 "Coastal Express"** runs daily, departing NGT 07:15.
**Train 305 "Nightliner"** runs daily, departing NGT 21:40 and reaching SMV after
midnight.

## 3. Overloaded words — the disambiguation table

These words cause the most expensive misunderstandings. Read this table before
reading the definitions.

| Word | Ambiguous meaning | Canonical meaning in this project |
|---|---|---|
| **Journey** | A single train run; a passenger's whole trip; a leg | **What the passenger buys as a whole.** In MVP, exactly one Trip |
| **Trip** | A holiday; a mistake; a train run | **One dated, bookable run of a train** |
| **Service** | A train; a customer service interaction; a religious ceremony | **The scheduled pattern**, embodied by a Schedule; in MVP, used loosely for Train |
| **Reservation** | A confirmed booking; a held seat | **Ambiguous — avoid.** Say Hold or Booking |
| **Booking** | A payment; a reservation; a receipt | **The commercial record identified by a PNR** |
| **Ticket** | A booking; a PDF; a seat entitlement | **The credential for one traveller's entitlement** |
| **Seat** | A physical position; an occupation right | **A physical position in a coach**; occupancy is separate |
| **Class** | A coach; a fare tier; a school class | **The commercial service tier** (Standard, Sleeper, First) |
| **Availability** | Seats remaining on the train; seats free for my segment | **Free seats for a specific segment and class** |
| **Fare** | The price; the pricing rule; the ticket | **The price for a segment, class and category under a fare version** |
| **Cancellation** | Refund; not travelling; operator cancelling the train | **The passenger's (or agent's) act of ending a booking**; the operator's act is **Trip cancellation** |
| **Refund** | The act; the amount; the reversal | **A monetary reversal**, tracked as its own entity |
| **Train** | The physical vehicle; the service number | **The commercial service identity** |
| **Route** | The path; the timetable; the line | **An ordered, versioned sequence of stops** |

**Rule of thumb.** If a sentence could mean two things, it is wrong. Rewrite it.

## 4. Network and timetable

| Term | Definition | Example | Not to be confused with |
|---|---|---|---|
| **Operator** | The organisation responsible for running services | The railway company | Train |
| **Train** | The commercial service identity, identified by a train number | Train 214, "Coastal Express" | The physical rake; the Trip |
| **Station** | A physical stop with a unique code, name and timezone | `OKH` — Oakhill | RouteStop; TripStop |
| **Station code** | The short unique identifier for a station | `OKH` | PNR |
| **Timezone** | The local time rules of a station, used for all display | Oakhill local time | Server time |
| **Route** | A versioned, ordered sequence of stops defining a path | Route R-01: NGT–RVT–OKH–SMV–HBE | Schedule; Trip |
| **RouteStop** | One station's place in a route, with sequence, distance and offset | Stop 2, OKH, 88 km, +1h32 | Station; TripStop |
| **Stop index** | The zero-based position of a stop in the route | NGT = 0, HBE = 4 | Platform number |
| **Cumulative distance** | Distance from the route origin to a stop | OKH = 88 km | Segment distance |
| **Offset** | Scheduled time from origin departure to a stop | OKH = +1h32 | Arrival time; delay |
| **Schedule** | A recurring definition: train, route, operating days, validity | Train 214, daily, 1 Mar–30 Jun | Trip |
| **Service date** | The date a Trip departs from its **origin** | 14 Mar for the run leaving NGT that day | Boarding date |
| **Trip** | One dated, bookable run of a train | Train 214 departing NGT on 14 Mar | Schedule; Journey |
| **TripStop** | The materialised stop time on a specific Trip | OKH, 14 Mar, arrive 08:47, depart 08:50 | RouteStop |
| **Day offset** | How many calendar days after the service date a time occurs | SMV arrival `+1` on the Nightliner | Clock time |
| **Direction** | The travel orientation of a trip; up or down | NGT → HBE is "down" | Route variant |
| **Route variant** | A version of a route used by some trips | Weekend diversion via a different stop | Direction |
| **Truncation** | Shortening a Trip so it terminates before its normal destination | Nightliner terminates at OKH | Cancellation |

### 4.1 The overnight trap

The Nightliner departs NGT on **2 March** at 21:40 and reaches SMV at **00:09 on
3 March**.

- Its **service date** is 2 March.
- A passenger boarding at SMV boards on **3 March**.
- The **day offset** of the SMV stop is `+1`.

A search for "3 March" must still find this trip for a boarding at SMV. A ticket
must show both facts without ambiguity. Confusing the two dates is the classic
source of "my ticket disappeared" incidents (Q-66).

## 5. Segments and routes

| Term | Definition | Example | Not to be confused with |
|---|---|---|---|
| **Segment** | An ordered pair of stops on the same route, `from < to` | NGT → OKH, stops `[0, 2)` | Leg; Journey |
| **Leg** | Informal synonym for one continuous ride; avoid in documents | "the first leg" | Segment |
| **Adjacent segments** | Two segments sharing exactly one boundary stop and no interval | `[0,2)` and `[2,4)` | Overlapping segments |
| **Overlapping segments** | Two segments sharing at least one stop interval | `[0,3)` and `[2,4)` overlap on `[2,3)` | Adjacent segments |
| **Interval** | The half-open representation of a segment, `[start, end)` | `[0,3)` | Time window |
| **Segment distance** | Cumulative distance at destination minus at origin | RVT→HBE = 176 − 42 = 134 km | Route length |
| **Through journey** | A journey spanning more than one Trip | NGT→HBE via a change at OKH | Direct trip |
| **Boarding station** | The stop where the passenger actually boards | SMV | Origin station |
| **Alighting station** | The stop where the passenger actually leaves | HBE | Terminus |
| **Origin** | The first stop of the Trip | NGT | Boarding station |
| **Terminus** | The last stop of the Trip | HBE | Alighting station |

### 5.1 Why half-open intervals

`[0, 2)` includes stop 0 and excludes stop 2. This makes adjacency exact: a seat
used NGT → OKH is free from OKH onward, because `[0,2)` and `[2,4)` do not
overlap. Using closed intervals would falsely make every handover a conflict.

## 6. Coaches, seats and classes

| Term | Definition | Example | Not to be confused with |
|---|---|---|---|
| **TravelClass** | The commercial service tier with its own fare basis | Standard, Sleeper, First | Coach; CoachType |
| **Class code** | Short identifier for the class | `STD`, `SLP`, `FIR` | Coach label |
| **CoachType** | A layout template defining seat count, labels and attributes | "Sleeper 72-berth" | Coach |
| **Coach** | One physical vehicle in a train | Coach `S3` | CoachType; TripCoach |
| **Coach label** | The identifier printed on the coach | `S3` | CoachType code |
| **Seat** | A physical position within a coach | Berth `12L` | TripSeat; allocation |
| **Berth** | A seat type that is a bed, often lower/middle/upper | `12L` = berth 12, lower | Seat class |
| **Seat label** | The identifier printed for a seat | `12L`, `2A` | Seat id |
| **TripCoach** | A coach assigned to a specific Trip | Coach `S3` on Train 305, 14 Mar | Coach |
| **TripSeat** | A sellable seat instance on a Trip | `S3/12L` on 14 Mar | Seat |
| **Seat attribute** | A characteristic used for preference or restriction | Window, lower, ladies-only, accessible | Class |
| **Composition** | The set of coaches assigned to a Trip | 4 sleeper coaches + 2 chair coaches | Route |
| **Capacity** | The number of sellable seats in a class for a segment | 3 in the worked example | Availability |

### 6.1 Seat identity versus occupancy

`12L` is a **Seat** — it exists in the Sleeper coach type on every trip that
carries that coach type. `12L` on the 14 March Nightliner is a **TripSeat**.
Whether it is free depends on the **segment**: it may be occupied NGT→OKH and free
OKH→SMV.

There is no such thing as "seat 12L is booked" without a trip and a segment.

## 7. Inventory and availability

| Term | Definition | Example | Not to be confused with |
|---|---|---|---|
| **Inventory** | The sellable TripSeats of a Trip, excluding blocked seats | 6 berths in coach S3 | Availability |
| **Allocation** | A confirmed claim on a TripSeat for one segment interval | Asha, `S3/12L`, `[0,3)` | Hold; Booking |
| **Hold** | A temporary, expiring claim on TripSeats for a segment | Checkout holds 2A and 2B until 09:52 | Booking; allocation |
| **Blocked seat** | A TripSeat removed from sale for operational reasons | Berth held for staff | Allocation |
| **Availability** | Count of TripSeats in a class free for a specific segment | 2 seats free OKH→SMV | Capacity |
| **Sold out** | Zero availability **for the queried segment** | NGT→HBE sold out while OKH→SMV is not | Train full |
| **Overbooking** | Selling more entitlements than seats | Not permitted in MVP | Waitlist |
| **Waitlist** | A queue of passengers without a confirmed seat | Not in MVP | Overbooking |
| **RAC** | Reservation against cancellation; a shared berth entitlement | Not in MVP | Waitlist |
| **Quota** | Ring-fenced inventory for a passenger category | Not in MVP | Concession |
| **Counter drift** | A cached availability count disagreeing with actual allocations | Cache says 1, truth is 0 | Capacity change |

### 7.1 The sentence that must never be written

> "There is one seat left on the train."

It is meaningless without a segment. The correct statements are:

- "One seat is available from NGT to HBE."
- "Two seats are available from OKH to SMV."

Both can be true on the same three seats at the same time (see
`DOMAIN_MODEL.md` §7.3).

## 8. Commercial terms

| Term | Definition | Example | Not to be confused with |
|---|---|---|---|
| **Passenger** | A person travelling; in the UI, also the account holder | Asha | Account |
| **Account** | The registered user who owns bookings | Asha's login | Traveller |
| **Traveller** | A named person on a booking | Asha's son, age 7 | Account |
| **Booking** | The commercial record of a purchase, identified by a PNR | PNR `7XK2QP`, 2 travellers | Ticket; Payment |
| **PNR** | Passenger Name Record; the public booking reference | `7XK2QP` | Ticket number |
| **BookingItem** | One traveller's entitlement within a booking | Asha, NGT→SMV, 2A | Booking |
| **Fare** | The price for a segment, class and category | 156 units NGT→SMV | Fee; total |
| **Fare basis** | The rule that determines the fare | Distance × class rate | Fare version |
| **Fare version** | A dated, immutable version of a fare rule | Fare v7 effective 1 Mar | Quote |
| **FareQuote** | A priced offer valid for a limited time | 2 × 1,000 = 2,000 until 09:52 | Fare |
| **Concession** | A reduced fare for an eligible category | Child fare | Discount code |
| **Promotion** | A campaign-based reduction | 10% off (future) | Concession |
| **Total** | The final payable amount, including taxes and fees | 2,000 | Base fare |
| **Currency unit** | The unit of money; currency itself is undecided | "units" in examples | — |

## 9. Money and after-sales

| Term | Definition | Example | Not to be confused with |
|---|---|---|---|
| **Payment** | One charge attempt through a gateway | Capture of 2,000 | Booking; Refund |
| **Authorisation** | Funds reserved but not yet taken | Card authorised | Capture |
| **Capture** | Funds actually taken | Captured at 09:44:12 | Authorisation |
| **Refund** | A monetary reversal owed or made | 900 returned | Cancellation |
| **Cancellation** | Ending a booking before travel | Passenger cancels | Refund; Trip cancellation |
| **No-show** | Not travelling without cancelling | Passenger misses the train | Cancellation |
| **Chargeback** | A card dispute reversing a capture | Bank-initiated | Refund |
| **Reconciliation** | Matching gateway settlements to bookings and refunds | Daily report | Audit |
| **Idempotency key** | A value that makes a retried request safe | One per confirmation attempt | Correlation id |
| **Compensating action** | The corrective step when one side of a cross-system operation fails | Auto-refund after failed allocation | Retry |

### 9.1 Cancellation versus refund versus trip cancellation

| Event | Who acts | What ends | Money |
|---|---|---|---|
| **Cancellation** | Passenger or agent | The booking | Refund may follow, per policy |
| **Trip cancellation** | Operator | The whole Trip and all bookings on it | Refund under disruption terms |
| **No-show** | Nobody acts | Nothing; the seat is wasted | Usually no refund |
| **Refund** | System/finance | Nothing; it is a money movement | Reverses a payment |

Mixing these four up is how policies get applied to the wrong passenger.

## 10. Fulfilment and validation

| Term | Definition | Example | Not to be confused with |
|---|---|---|---|
| **Ticket** | The credential proving one traveller's entitlement | PDF with QR `TKT-8F2K` | Booking; entitlement |
| **Entitlement** | The right to travel, held in a BookingItem | Asha may travel NGT→SMV | Ticket |
| **Ticket number** | Unique identifier of a credential | `TKT-8F2K` | PNR |
| **Reissue** | A new credential for the same entitlement | Reprint after losing the PDF | New booking |
| **Verification** | Confirming a ticket is valid for a trip and unused | Scan at the gate | Check-in |
| **ScanEvent** | A recorded verification attempt | 09:50, device D-17, Valid | Ticket |
| **AlreadyUsed** | A verification outcome for a ticket previously validated | Second scan at 09:58 | Invalid |
| **Revoked** | A ticket withdrawn because the trip was cancelled or fraud was found | Operator cancellation | Cancelled |
| **Manifest** | The list of passengers expected on a trip | Used by the examiner | Booking list |
| **Fail closed** | Treating uncertainty as invalid | Unknown code → refuse | Fail open |

## 11. Governance and system terms

| Term | Definition | Example |
|---|---|---|
| **Business rule** | A statement that must remain true regardless of implementation | BR-INV-01 |
| **Invariant** | A condition that must hold across all states | INV-01 |
| **Invalid state** | A combination that must never be observable | IS-01 |
| **Policy version** | A dated version of cancellation or refund terms | Policy v3 |
| **Effective date** | The date from which a version applies | 1 April |
| **Audit event** | An append-only record of a privileged action | Refund approved |
| **Separation of duties** | Requiring different people to initiate and approve | SOD-01 |
| **Cut-off** | The last moment an action is permitted | 30 min before departure |
| **Booking horizon** | How far ahead trips are bookable | 60 days |
| **Grace period** | A short allowance after a nominal deadline | Payment in flight (Q-67) |

## 12. Abbreviations

| Abbreviation | Expansion | Note |
|---|---|---|
| PNR | Passenger Name Record | The booking reference |
| O-D | Origin–Destination | A segment pair |
| TTL | Time to live | Hold duration |
| RPO / RTO | Recovery point / time objective | Disaster recovery targets |
| SOD | Separation of duties | Governance control |
| INV / IS / CR | Invariant / invalid state / concurrency risk | Identifier prefixes |
| WCAG | Web Content Accessibility Guidelines | Accessibility standard |

## 13. Naming rules for the project

1. **Capitalise domain terms** in documents: Trip, Segment, Booking, Hold.
2. **Never write "reservation"** without saying whether you mean a Hold or a Booking.
3. **Never write "seat is booked"** without a trip and a segment.
4. **Never write "the train is full"**; write which segment and class.
5. **Always pair a time with a station and a day offset** when it could be
   misunderstood.
6. **Use "Trip cancellation"** for operator action, "cancellation" for passenger
   action.
7. **Use "credential"** when the distinction between a Ticket and an entitlement
   matters.
8. **Do not invent new synonyms** in code, tickets or conversations. If a new
   concept is needed, add it here first.

## 14. Terms deliberately absent

The following are **not** defined because they are not in MVP. Using them in
requirements is a scope signal, not a vocabulary gap.

| Term | Why absent |
|---|---|
| Waitlist position | No waitlist in MVP |
| RAC status | No RAC in MVP |
| Quota bucket | No quotas in MVP |
| Berth preference guarantee | Preferences are advisory |
| Through-fare | No multi-trip journeys in MVP |
| Seat map hold | Holds are not visible |
| Loyalty tier | No loyalty programme |
| Agent commission | No agent channel |
