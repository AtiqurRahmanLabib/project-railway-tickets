# Railway Express — Booking Lifecycle

| Field | Value |
|---|---|
| Version | 0.1 (Draft) |
| Status | For review |
| Nature | State model and failure analysis — no implementation |
| Related | DOMAIN_MODEL.md, BUSINESS_RULES.md, OPEN_QUESTIONS.md |

---

## 1. The central idea

"Booking" is not one status. Five independent state machines run at the same time:

| Machine | Question it answers |
|---|---|
| **Hold** | Are these seats temporarily protected for this checkout? |
| **Booking** | Is there a commercial commitment? |
| **Payment** | Has money actually moved? |
| **Ticket** | Can this traveller present a valid credential? |
| **Refund** | Has money been returned? |

A single `status` field on a booking cannot represent "payment captured, seats
allocated, ticket not yet issued, refund not applicable". Forcing it produces
exactly the failure mode this document exists to prevent: support staff cannot
tell whether the passenger has a seat, has paid, or has a valid ticket.

The five machines are linked by **invariants** (§7), not by shared state.

## 2. The happy path, end to end

A single timeline makes the hand-offs visible. Times are illustrative.

| Time | Actor | Event | Machine effect |
|---|---|---|---|
| 09:40:00 | Passenger | Searches NGT → SMV on 14 Mar | — |
| 09:42:10 | Passenger | Selects Train 214, Standard class, 2 passengers | — |
| 09:42:20 | System | Places hold on seats 2A and 2B, `[0,3)`, expires 09:52:20 | Hold: Active |
| 09:43:00 | Passenger | Enters traveller details | Booking: Draft |
| 09:43:40 | System | Issues fare quote for 2 × 1,000 = 2,000 | — |
| 09:44:00 | Passenger | Confirms and is handed to gateway | Booking: AwaitingPayment; Payment: Initiated |
| 09:44:05 | Gateway | Authorises 2,000 | Payment: Pending → Authorised |
| 09:44:12 | Gateway | Sends capture notification | Payment: Captured |
| 09:44:13 | System | Verifies status with gateway, allocates seats, confirms booking | Booking: Confirmed; Hold: Consumed |
| 09:44:14 | System | Issues two tickets, PNR generated | Ticket: Issued ×2 |
| 09:44:20 | System | Sends confirmation and tickets | Notification logged |
| 14 Mar 09:50 | Examiner | Scans ticket at SMV | Ticket: Used; ScanEvent recorded |

Two details matter more than they look:

- The PNR is generated **at confirmation**, not at hold. A hold has no PNR.
- Seat allocation and booking confirmation happen **together**, after payment
  verification. If allocation fails here, the passenger has paid and must be
  refunded (Q-25).

## 3. Machine 1 — Hold

### 3.1 States

| State | Meaning | Seat blocked? |
|---|---|---|
| `Active` | Held, within TTL | Yes |
| `Consumed` | Used to confirm a booking | Yes (now as an allocation) |
| `Expired` | TTL elapsed without confirmation | No |
| `Released` | Voluntarily abandoned | No |

```
           place hold
               │
               ▼
           ┌────────┐   confirm booking   ┌───────────┐
           │ Active │────────────────────▶│ Consumed  │
           └───┬────┘                     └───────────┘
               │
       ┌───────┴────────┐
       ▼                ▼
  ┌──────────┐    ┌──────────┐
  │ Expired  │    │ Released │
  └──────────┘    └──────────┘
```

### 3.2 Transition rules

| From | Event | To | Guard |
|---|---|---|---|
| — | Hold placed | Active | All requested seats available for the interval, atomically |
| Active | Booking confirmed | Consumed | Hold still active at confirmation instant; payment captured |
| Active | TTL reached | Expired | Server time ≥ expiry |
| Active | User abandons / re-selects | Released | — |
| Active | Payment fails and user gives up | Expired | TTL still applies; no manual release required |
| Expired | Any | Expired | Idempotent no-op |
| Consumed | Any | Consumed | Terminal |

### 3.3 Hold semantics that are easy to get wrong

- **A hold is invisible.** Other passengers do not see "seat 2A is being held".
- **A hold is not extendable by default.** Extension, if allowed at all, is an
  explicit rule with a cap (Q-67).
- **Expiry is not deletion.** The record remains for audit; only the blocking
  effect ends.
- **A hold covers seats, not a count.** "2 seats in Standard" is not a hold.

## 4. Machine 2 — Booking

### 4.1 States

| State | Meaning | Tickets? |
|---|---|---|
| `Draft` | Traveller details being entered | No |
| `AwaitingPayment` | Price fixed, payment in progress | No |
| `Confirmed` | Paid and fully allocated | Yes |
| `Cancelled` | Cancelled by passenger, support or operator | No (invalidated) |
| `Expired` | Never paid within the hold window | No |
| `Completed` | Travel date passed and trip completed | Historical |

```
  Draft ──▶ AwaitingPayment ──▶ Confirmed ──▶ Completed
                 │                  │
                 ▼                  ▼
             Expired            Cancelled
```

### 4.2 Transition rules

| From | Event | To | Guard / side effect |
|---|---|---|---|
| Draft | Travellers submitted | AwaitingPayment | Hold active; fare quoted |
| AwaitingPayment | Verified capture | Confirmed | All items allocated; PNR issued; tickets issued |
| AwaitingPayment | Payment fails | AwaitingPayment | Retry allowed while hold active |
| AwaitingPayment | Hold expires | Expired | Seats released; no PNR |
| AwaitingPayment | User cancels | Expired | Hold released; late capture must be refunded |
| Confirmed | Cancellation confirmed | Cancelled | Allocations released; tickets invalidated; refund may follow |
| Confirmed | Operator cancels trip | Cancelled | Reason = operator; full refund path |
| Confirmed | Trip completed | Completed | No further cancellation |
| Cancelled / Expired / Completed | Any | same | Terminal |

### 4.3 What "Confirmed" guarantees

A booking in `Confirmed` asserts all of the following simultaneously:

1. A captured payment exists and equals the booking total.
2. Every booking item has a confirmed seat allocation on the trip.
3. A PNR exists and is unique.
4. A ticket exists, or is being issued, for every item.

If any one is missing, the booking is not `Confirmed` — it is an incident
(IS-03, IS-04).

## 5. Machine 3 — Payment

### 5.1 States

| State | Meaning |
|---|---|
| `Initiated` | Payment created locally, not yet at gateway |
| `Pending` | Sent to gateway, outcome unknown |
| `Authorised` | Funds reserved, not yet captured |
| `Captured` | Funds taken |
| `Failed` | Attempt definitively failed |
| `Cancelled` | Attempt abandoned before completion |
| `PartiallyRefunded` | Some amount returned |
| `Refunded` | Fully returned |
| `Disputed` | Chargeback or dispute raised |

```
 Initiated ─▶ Pending ─┬─▶ Authorised ─▶ Captured ─┬─▶ PartiallyRefunded ─▶ Refunded
                       │                            └─▶ Disputed
                       ├─▶ Failed
                       └─▶ Cancelled
```

### 5.2 Transition rules

| From | Event | To | Guard |
|---|---|---|---|
| Initiated | Gateway accepted | Pending | Request id recorded |
| Pending | Gateway authorises | Authorised | — |
| Pending | Gateway declines | Failed | — |
| Pending | User abandons | Cancelled | Only if gateway confirms no capture |
| Authorised | Capture confirmed | Captured | Amount equals booking total |
| Captured | Refund partially completed | PartiallyRefunded | Sum of refunds < captured |
| Captured | Refunds equal captured | Refunded | Sum of refunds = captured |
| Captured | Chargeback received | Disputed | — |
| Failed | New attempt | Initiated | New idempotency key |

### 5.3 The three payment truths

| Truth | Source | Use |
|---|---|---|
| What the browser says | Redirect parameters | Never trusted |
| What the gateway says now | Authoritative status lookup | Used to resolve ambiguity |
| What the gateway said then | Signed notification, stored | Used as evidence and for reconciliation |

Confirmation requires the second and is corroborated by the third (BR-PAY-02).
A mismatch is never resolved by choosing the more convenient answer.

## 6. Machine 4 — Ticket

### 6.1 States

| State | Meaning | Verifies as |
|---|---|---|
| `Issued` | Valid, not yet used | Valid |
| `Used` | Validated for travel | AlreadyUsed |
| `Cancelled` | Booking cancelled before travel | Cancelled |
| `Refunded` | Refund completed | Refunded |
| `Revoked` | Withdrawn (operator cancellation, fraud) | Revoked |
| `Expired` | Trip completed | TooLate / expired |

```
 Issued ─┬─▶ Used
         ├─▶ Cancelled ─▶ Refunded
         ├─▶ Revoked
         └─▶ Expired
```

### 6.2 Transition rules

| From | Event | To | Guard |
|---|---|---|---|
| — | Issue | Issued | Booking confirmed |
| Issued | Successful first scan | Used | Correct trip/date/segment; not cancelled |
| Issued | Cancellation | Cancelled | Cancellation confirmed |
| Issued | Refund completes | Refunded | Refund completed |
| Issued / Cancelled | Trip cancelled by operator | Revoked | Disruption process |
| Issued | Trip completed without scan | Expired | End of service date |
| Used | Second scan | Used | Flagged as AlreadyUsed; state unchanged |
| Used | Supervisor reversal | Issued | Reason and audit required (BR-TKT-11) |

**Note on reissue.** A reissued ticket is a new credential for the same
entitlement (BR-TKT-06). The old credential becomes `Revoked`, not `Issued` again,
so the two cannot both verify.

## 7. Machine 5 — Refund

### 7.1 States

| State | Meaning |
|---|---|
| `Requested` | Calculated and recorded |
| `Approved` | Authorised for submission |
| `Rejected` | Not payable under policy |
| `Submitted` | Sent to gateway |
| `Completed` | Gateway confirmed |
| `Failed` | Gateway rejected or errored |
| `Reversed` | Completed refund later reversed (chargeback) |

```
 Requested ─┬─▶ Approved ─▶ Submitted ─┬─▶ Completed ─▶ Reversed
            │                          └─▶ Failed ──▶ Submitted (retry)
            └─▶ Rejected
```

### 7.2 Transition rules

| From | Event | To | Guard |
|---|---|---|---|
| — | Cancellation confirmed | Requested | Refundable amount > 0 |
| Requested | Policy/approval satisfied | Approved | Threshold and separation-of-duties rules |
| Requested | Outside policy | Rejected | Reason recorded |
| Approved | Sent to gateway | Submitted | Gateway reference recorded |
| Submitted | Gateway confirms | Completed | Amount matches request |
| Submitted | Gateway fails | Failed | Remain owed; retry or escalate (BR-REF-07) |
| Completed | Chargeback | Reversed | New adjustment, never an edit |

## 8. Cross-machine invariants

These are the checks that keep the five machines coherent. Each maps to an
invariant in `DOMAIN_MODEL.md` §10.

| ID | Invariant | Machines involved |
|---|---|---|
| XL-01 | `Confirmed` ⇒ captured payment and all items allocated | Booking, Payment |
| XL-02 | `Confirmed` ⇒ PNR exists and is unique | Booking |
| XL-03 | `Confirmed` ⇒ every item has a ticket (issued or issuing) | Booking, Ticket |
| XL-04 | `Used` ⇒ booking is not `Cancelled` | Ticket, Booking |
| XL-05 | `Cancelled` booking ⇒ no `Issued` ticket | Booking, Ticket |
| XL-06 | Sum of `Completed` refunds ≤ `Captured` | Refund, Payment |
| XL-07 | At most one active refund per cancellation scope | Refund |
| XL-08 | `Expired` booking ⇒ no outstanding capture | Booking, Payment |
| XL-09 | Active hold and confirmed allocation never overlap on one seat | Hold, Booking |
| XL-10 | A ticket never outlives its entitlement | Ticket, Booking |

## 9. Difficult scenarios

Each scenario is a real failure mode, not a hypothetical. None of them is fully
resolved by a single rule; they are where the model earns its keep.

### S1 — The last seat, two buyers

**Setup.** One seat remains, `S3/12L`, segment `[0,4)`.

**What happens.** Two passengers press "Continue" within the same millisecond.
Both saw availability = 1.

**Why it is hard.** The read and the write are separated in time. If both
requests read first and write second, both hold the seat.

**Correct outcome.** Exactly one hold succeeds. The other receives "no longer
available" and is offered alternatives. No partial state is created.

**If unhandled.** Two confirmed bookings, one berth, a confrontation at boarding,
two refunds, and a support incident. See IS-01, CR-01.

### S2 — Payment succeeds after the hold expired

**Setup.** Hold expires at 09:52:20. The passenger completes payment at 09:52:35;
the capture notification arrives at 09:52:38.

**Why it is hard.** Money has moved, but the seat may already be sold to someone
else. You cannot un-charge a card cheaply, and you cannot invent a seat.

**Correct outcome (proposed, pending Q-67).** The system detects a captured
payment with no active hold. It attempts to re-allocate the same seats if still
free within a short grace window; otherwise it automatically creates a full
refund and notifies the passenger. The booking never becomes `Confirmed` without
seats (XL-01).

**If unhandled.** Captured payment with no booking (IS-15) or a booking confirmed
on an expired hold (CR-04).

### S3 — The duplicate and out-of-order webhook

**Setup.** The gateway sends `captured` at 09:44:12, retries it at 09:44:15, and
a stale `failed` event from an earlier attempt arrives at 09:44:17.

**Why it is hard.** Events arrive twice, late, and out of order. The last event
received is not the latest truth.

**Correct outcome.** Each event is idempotent by event identity. The stale
`failed` event is compared against the authoritative gateway status, which says
captured. The booking stays confirmed. No refund is triggered.

**If unhandled.** A confirmed booking is cancelled by a stale event, or a refund
is issued for a payment that succeeded. See BR-PAY-03, CR-05.

### S4 — Passenger cancels while payment is pending

**Setup.** The passenger taps "Cancel" at 09:44:10, while the gateway is still
authorising. The authorisation completes at 09:44:12.

**Why it is hard.** The cancellation and the payment are in different systems and
cross in flight.

**Correct outcome.** The booking moves to `Expired` (or `Cancelled` if already
confirmed), the hold is released, and the late capture triggers an automatic
refund. The passenger is never left charged with no entitlement.

**If unhandled.** Orphaned payment (CR-13) and a support ticket.

### S5 — Overlapping segments on the same berth

**Setup.** Seat `12L` is sold NGT → SMV, `[0,3)`. A second passenger requests
OKH → HBE, `[2,4)`.

**Why it is hard.** Both requests are individually plausible. The overlap is only
`[2,3)` — one stop — which a coarse "is the seat booked?" check would miss.

**Correct outcome.** The second request is refused for `12L` and offered another
seat. Adjacent-only resale (SMV → HBE, `[3,4)`) would be allowed if Q-65 permits
handover.

**If unhandled.** Two passengers assigned the same berth between OKH and SMV.
See IS-01, BR-INV-04.

### S6 — Boarding after midnight

**Setup.** Train 305 departs NGT on 2 March at 21:40 and reaches SMV at 00:09 on
3 March. A passenger wants to board at SMV.

**Why it is hard.** They will search for "3 March". The trip's service date is
2 March. If search and ticketing disagree on which date is authoritative, the
ticket cannot be found at verification.

**Correct outcome.** Search matches the departure date at the boarding station
(3 March) and returns the trip whose service date is 2 March. The ticket displays
both the service date and the boarding datetime, with a day offset. Verification
looks up by ticket identity, not by date guesswork.

**If unhandled.** The trip is invisible in search (lost sale) or the ticket fails
verification (IS-10). See BR-TIME-01, BR-TIME-02, Q-66.

### S7 — The operator cancels the train after sales

**Setup.** 180 passengers hold tickets for Train 214 on 14 March. Operations
cancels the trip on 12 March.

**Why it is hard.** Cancellation is not the passenger's action, so passenger
cut-off and refund slabs must not apply. Tickets must stop verifying immediately,
but the audit trail must remain.

**Correct outcome.** Trip is cancelled; every affected booking moves to
`Cancelled` with reason "operator"; every ticket becomes `Revoked`; refunds are
created under disruption terms (Q-45); all passengers are notified; the impact
list is recorded before the cancellation is committed (BR-ADM-08).

**If unhandled.** Passengers arrive to a cancelled train holding tickets that
still verify as valid (IS-18).

### S8 — Partial refund where the gateway fails

**Setup.** Three passengers cancel; refunds of 900 each are submitted. The gateway
accepts two and fails the third.

**Why it is hard.** The cancellation is complete, but the money is not. A naive
implementation marks the whole cancellation refunded.

**Correct outcome.** Two refunds `Completed`, one `Failed` and still owed. The
passenger sees "partially refunded, one item processing". Retry succeeds later.
No duplicate refund is created for the two that succeeded.

**If unhandled.** Over-refund on retry (IS-07) or an under-refund that nobody
notices (BR-REF-07).

### S9 — The same ticket scanned twice

**Setup.** The examiner scans a ticket at 09:50. A colleague scans the same QR at
09:58.

**Why it is hard.** Screenshots circulate. The second scan looks identical to the
first.

**Correct outcome.** First scan sets `Used`. Second scan returns `AlreadyUsed`,
showing the first scan's time and device. Boarding is refused pending
explanation. Both scans are recorded.

**If unhandled.** Two people travel on one ticket, or a legitimate passenger is
wrongly accused because there is no evidence either way.

### S10 — A schedule change crosses a refund boundary

**Setup.** Departure moves from 10:00 to 10:40, pushing a cancellation from
"under 24 hours" to "over 24 hours", or the reverse.

**Why it is hard.** The policy is time-based, and the operator moved the
reference time.

**Correct outcome (proposed, pending Q-68).** Where the operator materially
changed the schedule, the passenger receives the more favourable of the original
and changed terms (BR-CAN-09). The change is recorded with its effective time so
the calculation can be explained.

**If unhandled.** The passenger is penalised for a change they did not cause.

## 10. Expiry and timing semantics

| Concept | Authority | Behaviour at boundary |
|---|---|---|
| Hold expiry | Server clock | At `expiry`, hold is no longer active; seat free |
| Quote validity | Server clock | At expiry, re-quote before payment |
| Booking cut-off | Scheduled departure at boarding station, station timezone | Request at cut-off exactly is refused |
| Cancellation cut-off | Same | Cancellation at cut-off exactly is refused |
| Refund slab boundary | Scheduled departure at boarding station | Evaluated once, at confirmed cancellation |
| Verification window | Scheduled departure at boarding station | Before/after window returns NotYetValid / TooLate |

**Boundary rule.** Every time-based decision must define its inclusivity
explicitly. "Before departure" is ambiguous at the exact instant. The project
standard is: **the boundary instant belongs to the less permissive outcome**,
unless a passenger-favourable rule says otherwise.

## 11. Invalid transitions

These attempts must be rejected or treated as no-ops, never silently accepted.

| Attempt | Correct response |
|---|---|
| Confirm a booking on an expired hold | Refuse; require re-selection or refund |
| Confirm without captured payment | Refuse |
| Confirm with one item unallocated | Refuse (all-or-nothing) |
| Capture more than the booking total | Refuse; escalate |
| Capture twice for one booking | Second is a no-op; investigate |
| Issue a ticket for a non-confirmed booking | Refuse |
| Mark a cancelled ticket as Used | Refuse; show Cancelled |
| Cancel a booking twice | Idempotent; return first outcome |
| Refund more than captured minus prior refunds | Refuse |
| Refund a non-cancelled booking | Refuse unless an approved adjustment exists |
| Un-use a ticket without supervisor action | Refuse |
| Delete a booking or payment | Refuse; state change only |
| Edit a completed refund | Refuse; create an adjustment |
| Move a booking to another trip | Not supported in MVP; cancel and rebook |

## 12. What must be recorded

The lifecycle is only auditable if these events are persisted with actor, time and
correlation reference:

| Event | Why it is needed |
|---|---|
| HoldPlaced / HoldExpired / HoldReleased | Explains seat availability changes |
| BookingCreated / BookingConfirmed / BookingExpired / BookingCancelled | Commercial history |
| PaymentInitiated / PaymentCaptured / PaymentFailed / PaymentRefunded | Money trail |
| TicketIssued / TicketVerified / TicketRevoked | Entitlement and fraud evidence |
| CancellationRequested / CancellationConfirmed | Policy application |
| RefundRequested / RefundSubmitted / RefundCompleted / RefundFailed | Money owed vs money moved |
| TripCancelled / TripTruncated / ScheduleChanged | Disruption accountability |
| AdminOverride | Privilege audit |

Every event carries a correlation reference so that one passenger's incident can
be reconstructed end to end without guesswork.

## 13. Open questions affecting the lifecycle

| Question | Affects |
|---|---|
| Q-22 | Hold duration and quote validity |
| Q-25 | Compensation when payment succeeds but allocation fails |
| Q-41 | Refund slabs used at cancellation |
| Q-44 | Refund approval thresholds and separation of duties |
| Q-46 | Partial cancellation and refund scope |
| Q-65 | Same-seat handover at intermediate stations |
| Q-66 | Search and ticket date semantics for overnight trips |
| Q-67 | Grace period when payment is in flight at hold expiry |
| Q-68 | Which terms apply after an operator schedule change |
| Q-69 | Refund allocation across multiple passengers |
