# Railway Express — Transaction Strategy

| Field | Value |
|---|---|
| Version | 0.1 (Proposed) |
| Status | For approval — **not implemented** |
| Database | MongoDB Atlas replica set, MongoDB 7.x or later |
| Driver | Official MongoDB Node.js Driver |
| Related | DATABASE_DESIGN.md, BOOKING_LIFECYCLE.md, DOMAIN_MODEL.md, BUSINESS_RULES.md |

> **Purpose.** State exactly which operations are single-document atomic writes,
> which require a multi-document transaction, how each fails, and how the system
> compensates when a failure crosses a system boundary. This is the document that
> decides whether INV-01 and INV-07 survive production.

---

## 1. The governing rule

> **Make the invariant fit in one document. Use a transaction only when it
> cannot.**

Seat allocation fits in one document, so it never uses a transaction for the
claim. Booking confirmation spans seats, booking, tickets and outbox, so it does.
Payment capture spans our database and a gateway, so it cannot be transactional
at all and must be compensated.

---

## 2. Decision matrix

| Operation | Single-document atomic | Multi-document transaction | Compensation | Idempotency |
|---|---|---|---|---|
| Place one seat hold | **Yes** | No | n/a | Request key |
| Place multi-seat hold | Per seat | No | Release claimed seats; expiry | Request key |
| Release / expire hold | **Yes** (per seat) | No | n/a | Hold id + guard |
| Confirm booking | No | **Yes** | Refund if capture without seats | Payment + booking key |
| Cancel booking | No | **Yes** | Refund retry if gateway fails | Cancellation key |
| Complete refund | No | **Yes** | Retry; remain owed | Refund id |
| Record payment capture | **Yes** | No | Refund if unfulfilled | Gateway event id |
| Ticket scan | **Yes** (ticket) | No | Evidence projection retried | Device + offline id |
| Trip generation | Per trip | No | Re-run upsert | Trip key |
| Trip disruption | No | Per booking | Batch retry | Disruption + booking |
| Role assignment + audit | No | **Yes** (when audit is mandatory) | Retry | Request key |
| Config change + audit | No | **Yes** (when audit is mandatory) | Retry | Config version |
| Outbox dispatch | **Yes** (claim) | No | Retry / dead letter | Event id |

---

## 3. Concurrency primitives

### 3.1 Conditional single-document write

The primitive is a filter that expresses the precondition and an update that
changes state. MongoDB applies both atomically on one document. There is no
read-then-write window.

Used for:

- seat claim (`allocations` does not contain an active overlap);
- hold release (`state = held` and expired/owned);
- payment state transition (`status = pending` → `captured`);
- ticket state transition (`status = issued` → `used`);
- outbox claim (`status = pending` and `availableAt <= now`);
- job lease acquisition.

### 3.2 Unique index as a concurrency control

A unique index is a correctness tool, not just a lookup aid:

| Unique constraint | Prevents |
|---|---|
| `bookings.pnr` | Duplicate PNR (IS-11) |
| `tickets.codeHash` | Two credentials for one code |
| `(bookingId, itemId)` partial on issued tickets | Two active tickets for one entitlement |
| `payments.gatewayPaymentId` | Two local records for one gateway charge |
| `(bookingId)` partial on `capturedAt` | Two captures for one booking (BR-PAY-07) |
| `(gateway, eventId)` | Duplicate webhook processing (BR-PAY-03) |
| `(paymentId, scopeKey)` | Two refunds for one scope, including compensation refunds (INV-08) |
| `(scope, key)` idempotency | Duplicate mutation (BR-BOOK-15) |
| `tripKey`, `(trainId, serviceDate, direction)` | Duplicate trips (CR-11) |

### 3.3 Transaction

A multi-document transaction is used only where several documents must become
visible together. It is kept short, touches a bounded number of documents, and
contains no external calls.

### 3.4 Read-time expiry

A hold is inactive once `blockingUntil <= now`, whether or not a sweeper has run.
This removes the job from the correctness path and makes expiry a comparison, not
a write.

---

## 4. Operation catalogue

### 4.1 Place a hold

**Boundary:** one conditional update per seat, plus a hold document. No
transaction.

```
Client                API                     holds              trip_seats
  │                    │                        │                    │
  ├─ POST /holds ─────▶│                        │                    │
  │                    ├─ idempotency check ────▶│                    │
  │                    ├─ insert placing ──────▶│                    │
  │                    ├─ claim seat 1 ─────────────────────────────▶│
  │                    │◀─ matched 1 ────────────────────────────────┤
  │                    ├─ claim seat 2 ─────────────────────────────▶│
  │                    │◀─ matched 0 (taken) ────────────────────────┤
  │                    ├─ release seat 1 ───────────────────────────▶│
  │                    ├─ set released ────────▶│                    │
  │◀─ 409 seat taken ──┤                        │                    │
```

**Guards.**

- Hold document is inserted first, in `placing`, with one `expiresAt` and one
  `blockingUntil`.
- Each seat claim uses the overlap predicate from `DATABASE_DESIGN.md` §6.2.
- `matchedCount = 0` is a business conflict, not an error to retry.
- On partial failure, release every allocation already claimed, guarded on
  `holdId` and `state = held`.
- If the process dies, allocations expire. A `placing` hold is never returned to
  the client as usable.

**Why no transaction.** A transaction spanning four seat documents would abort on
any conflict and increase the contention window. Expiry already makes partial
failure safe; compensation handles the common case.

**Idempotency.** Scope `hold.place`, key from the client. A duplicate completed
request returns the original hold; an in-progress duplicate gets 409/425.

### 4.2 Confirm a booking

**Boundary:** multi-document transaction. This is the moment the sale becomes
true.

**Preconditions outside the transaction.**

1. Payment is captured and verified against the gateway's authoritative status.
2. The booking is `awaiting_payment`.
3. The hold is `active` and not past `blockingUntil`.
4. The booking total equals the captured amount (BR-PAY-05).

**Inside the transaction.**

| Step | Document | Guard | Failure |
|---|---|---|---|
| 1 | `holds` | `state = active`, `blockingUntil > now` | `HoldLost` |
| 2 | `bookings` | `state = awaiting_payment`, total matches capture | `BookingStateConflict` |
| 3 | each `trip_seats` | allocation `allocationId` is `held` and `blockingUntil > now` | `HoldLost`; abort all |
| 4 | each seat allocation | set `state = confirmed`, `bookingId`, `bookingItemId`, `confirmedAt` | abort |
| 5 | `holds` | set `consumed`, `consumedAt` | abort |
| 6 | `bookings` | set `confirmed`, `pnr`, `confirmedAt`, payment summary | abort |
| 7 | `tickets` | insert one per item, status `issued` | duplicate → retry PNR/ticket code |
| 8 | `outbox_events` | insert `BookingConfirmed` | abort |

```
BEGIN
  hold  := find holds { _id, state:"active", blockingUntil > now }
  book  := find bookings { _id, state:"awaiting_payment" }
  for each item:
     seat := update trip_seats
             filter: allocationId matches, state "held", blockingUntil > now
             set:    state "confirmed", bookingId, itemId, confirmedAt
             if modified != 1 -> throw HoldLost
  update holds -> consumed
  update bookings -> confirmed (pnr generated)
  insert tickets
  insert outbox BookingConfirmed
COMMIT
```

**All-or-nothing.** If step 3 fails for seat 2 after seat 1 was confirmed, the
transaction aborts and seat 1 remains `held`. That is the point of the
transaction: no partially confirmed booking is observable (INV-03, IS-03).

**PNR generation.** Generate a random 6-character code from an unambiguous
alphabet, insert inside the transaction. A duplicate key aborts; retry the whole
transaction with a new code, maximum 5 attempts. No counter, no hot spot.

**If the transaction cannot commit after capture.** The passenger has paid but
has no seats. Do **not** retry forever. Mark the booking `expired`, record a
`capture_unfulfilled` incident, and create a full refund through the outbox
(Q-25, Q-67). The booking never becomes `confirmed` without seats.

**Transaction size.** At most 6 seat documents + 1 hold + 1 booking + 6 tickets +
1 outbox event. Well below limits. Target duration under 1 second.

### 4.3 Cancel a booking

**Boundary:** multi-document transaction.

**Inputs:** booking id, scope (whole booking in MVP), cause (passenger, operator,
support), idempotency key, actor.

| Step | Document | Guard / effect |
|---|---|---|
| 1 | `bookings` | `status = confirmed`; set `cancelled`, `cancelledAt`, reason |
| 2 | `trip_seats` | pull allocations with `bookingId` and `state = confirmed` |
| 3 | `tickets` | set `cancelled` for every issued ticket of the booking |
| 4 | `cancellations` | insert with computed paid/charge/refund and policy version |
| 5 | `refunds` | insert `requested` (or `approved`) with unique scope |
| 6 | `outbox_events` | insert `BookingCancelled` and `RefundRequested` |

**Guards.**

- Cancellation is refused after the cut-off (BR-CAN-01) and after departure.
- A repeated cancellation returns the prior result and creates no second refund
  (BR-CAN-11, INV-08).
- Seat release is immediate and inside the transaction (BR-CAN-04).
- If the refund amount is zero, no refund document is created.
- If the booking has a captured payment but no refundable amount, the
  cancellation still records the computation.

**Failure.** If the transaction aborts, nothing changed: the booking remains
confirmed and the seats remain allocated. Retry is safe. The gateway is not
called inside the transaction.

**After commit.** A job submits the refund. If the gateway fails, the refund
remains owed (`failed`), and retries continue (BR-REF-07). The seat is already
free; the debt is tracked separately.

### 4.4 Complete a refund

**Boundary:** gateway call first, then a multi-document transaction.

```
job: refund approved
  ├─ call gateway with idempotency key = refundRef
  ├─ gateway returns success + gatewayRefundId
  └─ BEGIN
       update refunds { _id, status in [approved, failed, submitted] }
         set status completed, gatewayRefundId, completedAt
       update payments
         filter: _id, capturedAt exists,
                 refundedAmountMinor + amount <= capturedAmountMinor
         inc: refundedAmountMinor
         set: status = (refunded total == captured ? refunded : partially_refunded)
       insert outbox RefundCompleted
     COMMIT
```

**Why the gateway call is outside.** It cannot participate in a MongoDB
transaction. The refund document is the durable intent; the gateway call is the
side effect. A crash after the gateway succeeds but before the transaction
commits leaves the refund `submitted`; the retry uses the same idempotency key
and the gateway returns the same result. The local transaction then completes.

**Over-refund guard.** The payment update uses a conditional expression that
refuses to increment beyond `capturedAmountMinor`. Even if a duplicate refund
document were created, the unique `(paymentId, scopeKey)` and the guarded
increment prevent over-refund (INV-07, BR-PAY-08).

**Completed refunds are immutable.** A correction is a new adjustment document,
never an edit (BR-REF-09).

### 4.5 Record a payment capture / webhook

**Boundary:** single-document event insert + single-document payment update. No
transaction.

```
verify signature
  ├─ insert payment_events { gateway, eventId }   // unique
  │    duplicate key -> 200, no-op
  ├─ find payment by gatewayPaymentId
  ├─ guarded update:
  │    pending/authorised -> captured
  │    stale failed after captured -> no-op
  └─ if captured and booking awaiting_payment -> enqueue confirmation
```

**Why no transaction.** The event ledger and the payment state are separate
truths; a crash between them is repaired by the retry job. The unique event id
makes replay harmless. The payment state guard prevents out-of-order regression
(CR-05).

**Late capture.** If the booking expired or the hold was lost, the capture is
recorded, then a compensation refund is created. The system never confirms
without seats (INV-15).

### 4.6 Verify / scan a ticket

**Boundary:** one conditional ticket update, plus an asynchronous evidence
projection.

```
update tickets
  filter: _id, status "issued", tripId, serviceDate, segment/seat match,
          now within boarding window
  set:    status "used", usedAt
  push:   scans { scanId, scannedAt, deviceId, outcome }
```

The ticket state flip is atomic. If the same ticket is scanned twice
concurrently, one update matches and the other sees `status = used`, returning
`AlreadyUsed` (BR-TKT-02, IS-20).

`scan_events` is written by an idempotent projection keyed on
`(deviceId, offlineId)`. If the projection is delayed, the ticket remains
correct; the evidence catches up. This avoids a transaction on the boarding path.

### 4.7 Trip generation

**Boundary:** idempotent upserts per trip, then bulk materialisation of coaches,
seats and fares. No transaction.

- Upsert `trips` by `tripKey`; unique `(trainId, serviceDate, direction)`.
- Upsert `trip_coaches` by `(tripId, coachCode)`.
- Upsert `trip_seats` by `(tripId, seatKey)` with `$setOnInsert` for immutable
  fields; never overwrite existing allocations.
- Upsert `trip_fares` by `(tripId, classCode, fromSeq, toSeq, category)`.
- A re-run is safe; a partially generated trip is completed by the next run.
- A trip is marked `scheduled` only after all seats and fares exist.

### 4.8 Trip disruption

**Boundary:** one transaction per affected booking, processed in batches.

A disruption can affect hundreds of bookings. A single transaction is not
operable and would hold locks too long. The disruption record is the durable
cursor:

1. Insert `trip_disruptions` with type, effective stop, reason, status.
2. Mark the trip `cancelled`/`truncated`.
3. Revoke affected tickets in batches.
4. For each affected booking, run the cancellation transaction (§4.3) with
   cause `operator`.
5. Record progress in the disruption document; retry failed bookings.
6. Emit notifications through the outbox.

The system is eventually consistent across bookings, but each booking is
individually consistent. A passenger never sees a half-cancelled booking.

### 4.9 Role, configuration and audit

When an audit record is mandatory for a privileged change (BR-ADM-02), the state
change and the audit insert share a transaction:

- role assignment + audit;
- fare/policy change + audit;
- refund approval + audit;
- manual ticket reversal + audit;
- configuration change + audit.

If the audit write fails, the privileged change fails. That is intentional.

---

## 5. Transaction configuration

| Setting | Value | Reason |
|---|---|---|
| `readConcern` | `majority` | Read data that cannot be rolled back |
| `writeConcern` | `majority` | Survive primary failover |
| `readPreference` | `primary` | Transactions read the primary |
| Retry (transient) | Driver transaction helper | Handles transient and unknown commit |
| Retry (write conflict) | Max 3, exponential backoff + jitter | Bounded, observable |
| `maxCommitTimeMS` | 5,000 | Fail fast rather than hang |
| Target duration | < 1 s | Keep lock footprint small |
| Max documents | ~15 | Confirmation/cancellation are bounded |
| External calls | **None** | A network call inside a transaction is forbidden |
| Transaction lifetime | Well below the 60 s server limit | Operability |

### 5.1 Error taxonomy

| Error | Meaning | Action |
|---|---|---|
| `TransientTransactionError` | Conflict or transient failure | Retry whole transaction |
| `UnknownTransactionCommitResult` | Commit outcome unknown | Retry commit; then verify |
| `WriteConflict` (112) | Concurrent write | Retry with backoff, max 3 |
| `DuplicateKey` on PNR/ticket code | Collision | Retry with a new code, max 5 |
| `HoldLost` | Hold expired/released | Abort; compensate if captured |
| `BookingStateConflict` | Wrong state | Abort; return 409 |
| `OverRefund` | Guard refused increment | Abort; alert; never force |
| `DocumentValidationFailure` | Shape violation | Bug; do not retry blindly |

---

## 6. Compensation and the saga boundary

Payment and inventory are different systems. The following are the only
cross-system sequences, and each has an explicit compensation.

| Sequence | Success | Failure after partial success | Compensation |
|---|---|---|---|
| Capture → confirm | Booking confirmed | Capture succeeded, confirm failed | Full refund + booking expired + incident |
| Cancel → refund | Seats released, refund owed | Refund gateway fails | Refund remains `failed`, retry/escalate |
| Confirm → notify | Booking confirmed | Notification fails | Outbox retry |
| Disruption → per-booking cancel | Each booking cancelled | Some bookings fail | Disruption cursor retries failed ones |
| Ticket reissue | New credential issued | Old revoke fails | Both credentials may verify → alert, revoke by hand |

### 6.1 The capture-without-seat path

This is the most important compensation (S2 in `BOOKING_LIFECYCLE.md`):

```
payment captured
  ├─ confirmation transaction succeeds -> confirmed
  └─ confirmation fails (hold lost / trip departed / allocation missing)
       ├─ booking -> expired
       ├─ record incident { type: "capture_unfulfilled" }
       ├─ create refund (idempotent, full amount)
       ├─ notify passenger
       └─ never retry confirmation blindly
```

If Q-67 permits a short grace, confirmation may retry within `blockingUntil`.
After that, compensation is mandatory. The passenger is never charged without an
entitlement.

### 6.2 Compensation is not a rollback

A refund is a new financial fact, not an undo. It is recorded, audited and
reconciled. The original capture remains in the ledger.

---

## 7. Failure matrix

| Failure point | State before | State after recovery | User sees |
|---|---|---|---|
| Crash after hold insert, before claims | `placing` | Expired; seats never claimed | Retry succeeds |
| Crash after 2 of 4 claims | 2 held | All expire; 2 released | 409 after retry or expiry |
| Crash after all claims, before `active` | `placing` | Expires; seats release | Retry |
| Hold expires during payment | `active` → expired | Confirmation fails; refund | "Seat lost, refund issued" |
| Confirmation aborts on seat 2 | seat 1 held | Transaction rolled back; hold intact or expired | Retry or refund |
| Capture succeeds, confirm crashes | captured | Compensation refund | Refund notice |
| Duplicate capture webhook | captured | No change | Confirmed |
| Stale failed webhook after capture | captured | No change | Confirmed |
| Cancel commits, refund call fails | cancelled, refund owed | Retry completes refund | "Refund processing" |
| Refund succeeds at gateway, DB commit fails | submitted | Retry same idempotency key; completes | "Refund completed" |
| Scan succeeds, evidence write fails | used | Evidence projection retries | Valid → AlreadyUsed |
| Two scans race | issued | One `used`, one `AlreadyUsed` | Escalation |
| Trip generation crashes mid-way | partial trip | Next run completes; not sellable until complete | No search result |
| Disruption batch crashes | some cancelled | Cursor resumes | Each booking consistent |

---

## 8. Idempotency

### 8.1 Client mutations

`idempotency_keys` stores `(scope, key)`, a hash of the request body, status,
and the stored response.

- Same key, same body, completed → return the stored response.
- Same key, different body → 409 (key reuse with a different request).
- Same key, in progress → 409/425; the client retries later.
- Stale in-progress (lease expired) → allowed to retry.
- TTL: 24 hours general, 7 days for payment-affecting scopes.

Scopes: `hold.place`, `booking.create`, `payment.initiate`,
`cancellation.create`, `refund.approve`, `ticket.reissue`.

### 8.2 Webhooks

The gateway event id is the idempotency key. `payment_events` has a unique
`(gateway, eventId)`. A duplicate insert is a no-op. Out-of-order events are
resolved by the authoritative status lookup, not by arrival order (BR-PAY-02,
BR-PAY-11).

### 8.3 Jobs

Every job is idempotent by construction:

- hold sweep: conditional state change + conditional pull;
- outbox: unique event id + consumer idempotency;
- refund retry: same `refundRef` as the gateway idempotency key;
- reconciliation: read-only;
- projection refresh: upsert by natural key.

---

## 9. Outbox

State changes and the events they imply are written in the same transaction:

| Transaction | Events |
|---|---|
| Confirm booking | `BookingConfirmed`, `TicketIssued` |
| Cancel booking | `BookingCancelled`, `RefundRequested` |
| Complete refund | `RefundCompleted` |
| Disruption | `TripCancelled`, `TicketRevoked` |
| Hold expiry (sweeper) | `HoldExpired` |

Dispatch:

1. Claim one due event with `findOneAndUpdate` (`status: pending` →
   `processing`, set lease).
2. Call the consumer with `eventId` as the idempotency key.
3. On success, mark `dispatched`, set `purgeAt`.
4. On failure, increment `attempts`, set `availableAt` with backoff; after the
   limit, mark `dead` and alert.
5. A crashed dispatcher's lease expires; another run picks it up.

No broker is required in MVP (ADR-008). Dispatch latency is up to one minute
(ADR-023).

---

## 10. What must be tested

| Test | Proves |
|---|---|
| Two concurrent claims for the last seat, same interval | Exactly one succeeds (CR-01) |
| Concurrent claims for adjacent intervals | Both succeed (BR-INV-04) |
| Concurrent claims for partially overlapping intervals | One succeeds (CR-02) |
| Expired hold present, new claim for same interval | New claim succeeds; old confirmation fails |
| Confirmation vs expiry at the same instant | Exactly one wins; never sold and released (CR-04) |
| Multi-seat hold, third seat taken | No active partial hold; claims released (CR-03) |
| Duplicate capture webhook | No duplicate effect (CR-05) |
| Stale failed webhook after capture | State does not regress |
| Cancel vs scan | No `Used` ticket on a cancelled booking (CR-06) |
| Two cancellations for one booking | One refund only (CR-07, INV-08) |
| Refund sum beyond capture | Guard refuses; no over-refund (INV-07) |
| Crash between gateway refund and commit | Retry completes exactly once |
| Confirmation transaction aborts on item 2 | No partial booking, no ticket (IS-03) |
| PNR collision | Retry succeeds with a new PNR |
| Ticket double scan | One `Used`, one `AlreadyUsed` (IS-20) |
| Coach removal with allocations | Refused (BR-INV-09) |

Tests run against a **real replica set**, not a mock. A standalone `mongod`
cannot run transactions and will give false confidence.

---

## 11. Anti-patterns explicitly forbidden

| Anti-pattern | Why |
|---|---|
| Read availability, then insert an allocation | The classic double-sale race |
| Retry a failed overlap predicate | It is a business outcome, not a transient error |
| Hold a transaction open across a gateway call | Locks held for network latency; can exceed limits |
| Use TTL deletion to release a seat | Up to a minute late; no event; cannot target array elements |
| Store `available = capacity − sold` as truth | Counter drift; wrong at segment level (IS-12) |
| One giant transaction for a disruption | Unbounded lock footprint; inoperable |
| Trust the browser redirect for payment | BR-PAY-02 |
| Mark a refund completed without a gateway reference | IS-19 |
| Use `upsert` for a seat claim | Can create a partial seat document |
| Use a transaction for a single-seat claim | Unnecessary contention; the document is the boundary |
| Delete a confirmed allocation to "fix" a bug | Destroys financial and audit history |
| Put a queue call inside the confirmation transaction | External call in a transaction; can hang commit |

---

## 12. Approval gates

- [ ] Confirm the single-document claim design and the overlap predicate.
- [ ] Confirm the confirmation transaction's document set.
- [ ] Confirm the cancellation/refund transaction split.
- [ ] Confirm Q-67 grace behaviour and the capture-without-seat compensation.
- [ ] Confirm Q-24 whole-booking cancellation for MVP.
- [ ] Confirm Q-41 refund arithmetic is supplied by business, not engineering.
- [ ] Confirm the outbox dispatch latency budget (≤ 60 s).
- [ ] Confirm the Atlas tier supports transactions and PITR.
- [ ] Run the concurrency test suite against a real replica set before build.
