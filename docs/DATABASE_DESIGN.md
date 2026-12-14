# Railway Express — Database Design

| Field | Value |
|---|---|
| Version | 0.1 (Proposed) |
| Status | For approval — **not implemented** |
| Database | MongoDB Atlas, replica set, MongoDB 7.x or later |
| Driver | Official MongoDB Node.js Driver |
| Related | DOMAIN_MODEL.md, BUSINESS_RULES.md, BOOKING_LIFECYCLE.md, SYSTEM_ARCHITECTURE.md |
| Companions | ER_DIAGRAM.md, DATABASE_INDEXES.md, DATA_DICTIONARY.md, COLLECTION_SCHEMAS.md, TRANSACTION_STRATEGY.md |

> **Basis and honesty note.** The requirements baseline is *Draft v0.1*, not
> formally approved. This document is a **proposed physical design** derived from
> the domain model and rule register. It does not override an open business
> question. Where a field exists only to keep an undecided policy cheap to add,
> the dependency is named (Q-*). No application or database code is implemented
> here; the query fragments are design shapes.

---

## 1. Design goals and non-goals

### 1.1 Goals

| Goal | Design consequence |
|---|---|
| **Zero double allocation** (INV-01, BR-SEAT-01) | One document owns all occupancy for one TripSeat; claim is one conditional write |
| **Zero over-refund** (INV-07, BR-PAY-08) | Refunds are append-only records; payment holds a guarded refunded total |
| **Immediate release** (BR-SEAT-02) | Expiry is evaluated at read time; deletion is never the release mechanism |
| **Historical accuracy** (BR-TRIP-01, BR-ROUTE-01) | Bookings and tickets snapshot what was sold; published routes are immutable |
| **Five independent machines** | Hold, Booking, Payment, Ticket and Refund are separate collections/states |
| **Operable by a small team** | One replica set, few indexes per hot collection, no cross-shard transactions in MVP |
| **Auditability** | Append-only audit stream with tamper-evident chaining |

### 1.2 Non-goals

- No waitlist, quota, overbooking or dynamic pricing (MVP_SCOPE.md).
- No multi-trip journey aggregate; one booking references one Trip (BR-BOOK-08).
- No raw card data, ever (BR-PAY-04).
- No sharding in MVP; the design names the future shard key but does not require it.
- No stored availability counter used as truth (BR-INV-02, BR-INV-10).

### 1.3 The one decision everything else follows

A **TripSeat** is represented by exactly one document in `trip_seats`. That
document contains every interval claim on the seat: confirmed allocations,
temporary holds and operational blocks. The claim operation is a single-document
conditional update whose predicate asserts **no active interval overlaps**.

This is the physical expression of INV-01 and ADR-004. It is why the design can
avoid distributed locks, and why splitting inventory into another service would
be a correctness regression, not a scaling win.

---

## 2. Conventions

| Concern | Convention |
|---|---|
| Collection names | `snake_case`, plural |
| Document keys | `camelCase` |
| Internal identity | `ObjectId` unless stated; human references (`PNR`, ticket number) are separate unique strings |
| Tenant | `operatorId` on root documents; constant in MVP (Q-01) but present to avoid a later migration |
| Money | Integer **minor units** in `amountMinor`; ISO-4217 `currency`; never floats |
| Instants | BSON `Date`, UTC |
| Service date | `"YYYY-MM-DD"` string, the departure date at the trip origin (BR-TRIP-04) |
| Station-local date | `serviceDate` plus explicit `dayOffset`; never inferred from a clock time (BR-TIME-01) |
| Segment | Half-open stop indices `[fromSeq, toSeq)`; `fromSeq < toSeq` (BR-ROUTE-02, BR-ROUTE-05) |
| States | lowercase `snake_case` enums, closed sets |
| History | Snapshots on commercial documents; reference data is versioned, not mutated |
| Deletion | Financial and audit records are never hard-deleted; PII is anonymised |

---

## 3. Collection catalogue

Thirty-four collections plus the Better Auth-owned identity collections. "Owner" is
the module that may write the collection (MB-1).

### 3.1 Network and timetable

| Collection | Owner | Purpose | Growth |
|---|---|---|---|
| `stations` | Network | Physical stations, codes, timezones | Tiny |
| `routes` | Network | Versioned ordered stop patterns | Small, versioned |
| `route_versions` | Network | Immutable published stop pattern per version | Small, versioned |
| `trains` | Network | Commercial train identity | Tiny |
| `schedules` | Network | Recurring service definition and calendar | Small, versioned |
| `trips` | Network | Dated, sellable run with materialised stops | Bounded by horizon |
| `coach_types` | Inventory | Seat layout templates | Tiny |
| `travel_classes` | Pricing | Commercial tiers | Tiny |
| `trip_coaches` | Inventory | Coaches assigned to a trip | Linear in trips |
| `trip_seats` | Inventory | **TripSeat occupancy document** — the atomic unit | Trips × seats |
| `fare_versions` | Pricing | Effective-dated fare definitions | Small, versioned |
| `trip_fares` | Pricing | Materialised fare per trip/segment/class/category | Trips × pairs × classes |
| `fare_quotes` | Pricing | Priced offer bound to a fare version | Per checkout |

### 3.2 Commercial

| Collection | Owner | Purpose | Growth |
|---|---|---|---|
| `passenger_profiles` | Identity | Domain profile keyed to a Better Auth user | Accounts |
| `saved_travellers` | Booking | Optional reusable traveller records | Accounts × few |
| `role_assignments` | Identity | Staff role grants with scope and audit | Staff × roles |
| `holds` | Booking | Temporary, expiring claim with no PNR | Per checkout |
| `bookings` | Booking | Commercial aggregate; items embed travellers, fares and seats | Per sale |
| `payments` | Payments | One charge attempt; gateway references; no card data | Per attempt |
| `payment_events` | Payments | Verified webhook ledger, idempotent by gateway event id | Per event |
| `cancellations` | Refunds | Cancellation event and computed refund basis | Per cancellation |
| `refunds` | Refunds | One monetary reversal per scope | Per cancellation/item |
| `tickets` | Ticketing | Credential for one entitlement | Per passenger |
| `scan_events` | Ticketing | Append-only verification evidence | Per scan |

### 3.3 Operations and governance

| Collection | Owner | Purpose | Growth |
|---|---|---|---|
| `audit_events` | Governance | Append-only, tamper-evident privileged-action record | Unbounded |
| `outbox_events` | Platform | Transactional outbox for side effects | Per domain event |
| `idempotency_keys` | Platform | Request deduplication and stored responses | Per mutation |
| `config_parameters` | Governance | Effective-dated operational configuration | Small |
| `job_leases` | Platform | Distributed lease for scheduled jobs | Fixed |
| `notification_deliveries` | Notifications | Delivery intent and retry state | Per message |
| `trip_disruptions` | Operations | Cancellation, truncation, diversion records | Per incident |

### 3.4 Read models

| Collection | Rebuildable | Purpose |
|---|---|---|
| `rm_trip_availability` | Yes | Advisory availability for search; never authoritative |
| `rm_trip_load` | Yes | Occupancy and load factor for operations |
| `rm_daily_sales` | Yes | Daily sales, refunds and net for reporting |

### 3.5 Better Auth-owned collections

`user`, `session`, `account`, `verification` and the two-factor collection are
**owned by Better Auth** (ADR-021). This design does not define their fields,
does not add application validators to them, and does not write them directly.
`passenger_profiles.userId` stores the Better Auth user id as an opaque string.
Auth schema migrations are library migrations, reviewed separately.

---

## 4. Embedding versus referencing

The rule: **embed what is bounded, read together and owned by the same
aggregate; reference what is shared, unbounded or independently mutable.**

| Relationship | Choice | Reason |
|---|---|---|
| Route → RouteStops | **Embed** `stops[]` | Bounded (≤ 50), always read with the route, immutable once published |
| Trip → TripStops | **Embed** `stops[]` | Materialised per date, immutable, needed for segment math |
| TripCoach → TripSeat | **Reference** (`tripId`, `coachCode`) | Seat occupancy is hot and large; keep it out of the coach document |
| TripSeat → Allocations | **Embed** `allocations[]` | This is the atomic claim unit; bounded by route length |
| Booking → Items/Travellers/Fare breakdown | **Embed** `items[]` | Max 6 (Q-17), read as one aggregate, immutable after confirmation |
| Booking → Payment/Ticket/Cancellation | **Reference** | Independent state machines with their own lifecycles |
| Payment → Refund | **Reference** | Refunds are append-only and independently retried |
| Ticket → Scan history | **Embed** small `scans[]` + reference `scan_events` | Ticket state must flip atomically; the event log is separate evidence |
| Booking/Ticket → Station, Train, Seat labels | **Snapshot** | History must not change when reference data is renamed or retired |
| Account → Bookings | **Reference** | Unbounded |
| Anything → Audit | **Reference** | Polymorphic, append-only, separate retention |

### 4.1 Snapshot rule

A confirmed booking and an issued ticket store the values that were sold:
station codes, scheduled times, coach, seat label, class, fare components, fare
version and policy version. They never rely on a join to display history. This
is what makes BR-TRIP-01 and BR-ROUTE-01 true after a timetable change.

### 4.2 No database foreign keys

MongoDB does not enforce references. Referential integrity is an application
responsibility plus a daily reconciliation job (§14). The database enforces
**shape** with JSON Schema and **uniqueness** with indexes; it does not enforce
cross-collection truth.

## 5. The TripSeat document

`trip_seats` is the most important collection. Each document is one sellable
seat on one dated trip. It is both the seat catalogue entry and the occupancy
ledger.

### 5.1 Shape

```json
{
  "_id": { "$oid": "665f1c2a9b1e4a0012ab34cd" },
  "operatorId": "op_default",
  "tripId": { "$oid": "665f1c2a9b1e4a0012ab3400" },
  "tripKey": "214:2026-03-14:out",
  "coachCode": "C1",
  "seatLabel": "2A",
  "seatKey": "C1/2A",
  "classCode": "STD",
  "attributes": { "window": true, "lower": false, "accessible": false, "category": null },
  "status": "sellable",
  "allocations": [
    {
      "allocationId": "9f4c2d1e-7a11-4b7e-9c2a-1d2e3f4a5b60",
      "kind": "confirmed",
      "state": "confirmed",
      "fromSeq": 0,
      "toSeq": 3,
      "bookingId": { "$oid": "665f1c2a9b1e4a0012ab3500" },
      "bookingItemId": "itm_01",
      "holdId": null,
      "blockingUntil": null,
      "createdAt": { "$date": "2026-03-01T09:42:20Z" },
      "confirmedAt": { "$date": "2026-03-01T09:44:13Z" }
    },
    {
      "allocationId": "3b7e9c2a-1d2e-4f4a-8b60-9f4c2d1e7a11",
      "kind": "hold",
      "state": "held",
      "fromSeq": 3,
      "toSeq": 4,
      "bookingId": null,
      "bookingItemId": null,
      "holdId": { "$oid": "665f1c2a9b1e4a0012ab3600" },
      "blockingUntil": { "$date": "2026-03-01T09:52:20Z" },
      "createdAt": { "$date": "2026-03-01T09:42:20Z" },
      "confirmedAt": null
    }
  ],
  "version": 2,
  "createdAt": { "$date": "2026-02-01T00:00:00Z" },
  "updatedAt": { "$date": "2026-03-01T09:42:20Z" },
  "schemaVersion": 1
}
```

### 5.2 Allocation fields

| Field | Meaning |
|---|---|
| `allocationId` | Unique id for this claim; the handle used by release and confirmation |
| `kind` | `hold`, `confirmed` or `block` |
| `state` | `held`, `confirmed` or `blocked` |
| `fromSeq`, `toSeq` | Half-open segment interval |
| `holdId` | Set for holds; links to `holds._id` |
| `bookingId`, `bookingItemId` | Set for confirmed allocations |
| `expiresAt` | Hold expiry instant (server clock) |
| `blockingUntil` | The instant after which the entry stops blocking. For holds this is `expiresAt` plus any explicit grace (Q-67). `null` on confirmed means indefinite |
| `createdAt`, `confirmedAt` | Audit timestamps |

`blockingUntil` is deliberately separate from `expiresAt`. It lets the system
express "the hold expired but a payment already in flight is inside an approved
grace window" without rewriting the hold's stated expiry. The grace is explicit,
bounded and audited (BR-HOLD-07).

### 5.3 Why the document is bounded

A route with `n` stops admits at most `n − 1` disjoint confirmed intervals plus
active holds plus operational blocks. For a 30-stop route that is well under 100
entries, comfortably below the 16 MB document limit. Expired holds are ignored
logically and removed by the sweeper; a monitoring check alerts if
`$size: "$allocations"` exceeds `4 × (n − 1)`, which would indicate a stuck
sweeper rather than legitimate growth.

### 5.4 Whole-seat state versus interval state

- `status`: `sellable`, `blocked` or `removed`. A `blocked`/`removed` seat is not
  offered at all and cannot be claimed. Removing a coach with active allocations
  is refused (BR-INV-09).
- `allocations[]`: interval-level truth. A seat can be free for one segment and
  occupied for another.

---

## 6. Atomic reservation: preventing two passengers from taking the same seat

### 6.1 The conflict predicate

For a requested interval `[i, j)` on one TripSeat, an existing allocation
conflicts **iff**:

```
a.fromSeq < j  AND  a.toSeq > i
```

This is the half-open overlap rule from BR-INV-04. Equality is compatible:
`[0,2)` and `[2,4)` do not conflict. A positive shared interval always does.

An allocation is **active** if:

- `state = "confirmed"`, or
- `state = "held"` and `blockingUntil > now`, or
- `state = "blocked"` and (`blockingUntil` is `null` or `blockingUntil > now`).

### 6.2 The conditional update

The claim is one `updateOne` against one document. The filter contains the
predicate; the update appends the new allocation. **No prior read is used to
decide.** The filter and the write are one atomic operation.

```jsonc
// FILTER (design shape, not implementation)
{
  "tripId": { "$oid": "..." },
  "seatKey": "C1/2A",
  "status": "sellable",
  "allocations": {
    "$not": {
      "$elemMatch": {
        "fromSeq": { "$lt": 3 },
        "toSeq": { "$gt": 0 },
        "$or": [
          { "state": "confirmed" },
          { "state": "held",    "blockingUntil": { "$gt": "2026-03-01T09:42:20Z" } },
          { "state": "blocked", "blockingUntil": null },
          { "state": "blocked", "blockingUntil": { "$gt": "2026-03-01T09:42:20Z" } }
        ]
      }
    }
  }
}

// UPDATE (design shape)
{
  "$push": {
    "allocations": {
      "allocationId": "9f4c2d1e-7a11-4b7e-9c2a-1d2e3f4a5b60",
      "kind": "hold",
      "state": "held",
      "fromSeq": 0,
      "toSeq": 3,
      "holdId": { "$oid": "..." },
      "expiresAt": "2026-03-01T09:52:20Z",
      "blockingUntil": "2026-03-01T09:52:20Z",
      "createdAt": "2026-03-01T09:42:20Z"
    }
  },
  "$inc": { "version": 1 },
  "$set": { "updatedAt": "2026-03-01T09:42:20Z" }
}
```

Outcome:

- `matchedCount = 1` → the claim succeeded. The seat was free for that interval
  at the instant the write was applied.
- `matchedCount = 0` → conflict, seat missing, or seat not sellable. The caller
  treats this as "not available" and does not retry blindly.

The update is issued with `writeConcern: { w: "majority" }` and retryable writes
enabled. Seat documents are materialised at trip generation; reservation never
upserts. An upsert could create a partial document and is therefore forbidden.

### 6.3 Why this cannot double-sell

MongoDB guarantees that a single-document write is atomic. Two concurrent
requests for the same seat cannot both match the filter:

1. Request A filters for `[0,3)`. No active overlap exists, so it matches.
2. Request B filters for `[1,4)` at the same instant. Its predicate sees the
   same document state. If B is applied first, A's predicate fails; if A is
   applied first, B's predicate fails.
3. WiredTiger serialises the writes on the document. Exactly one `matchedCount`
   is 1.

The interleaving is not "read, decide, write". The decision is the write.

| Request A | Request B | Result |
|---|---|---|
| `[0,2)` | `[2,4)` | Both succeed (adjacent, no shared stop) |
| `[0,3)` | `[2,4)` | One succeeds; the other gets 0 matches (overlap `[2,3)`) |
| `[0,4)` | `[0,4)` | One succeeds |
| `[0,2)` expired hold present | `[0,2)` new hold | New hold succeeds; expired entry is inactive |
| `[0,2)` confirmed | `[0,2)` hold | Hold fails; confirmed is indefinite |

### 6.4 Multi-seat holds are all-or-nothing

BR-HOLD-02 requires that a party of four does not end up with two seats. The
implementation uses compensation, not a transaction:

1. Insert a `holds` document in state `placing` with all item allocation ids and
   one `expiresAt`.
2. Claim each seat with the conditional update.
3. If every claim succeeds, transition the hold to `active`.
4. If any claim fails, release the claims already made and mark the hold
   `released`.
5. If the process crashes mid-way, the allocations carry `blockingUntil`; the
   sweeper releases them at expiry. No partial hold is ever exposed as active.

A multi-seat transaction is deliberately **not** used for placement. It would
widen the conflict window and turn a normal "seat taken" outcome into a
transaction abort. Expiry makes partial failure safe.

### 6.5 Confirmation is a different operation

Confirmation does not re-run the overlap predicate. It converts specific held
allocations to confirmed, guarding on `state = "held"` and
`blockingUntil > now`. Because the interval was already claimed, no other
allocation can overlap it. If the guard fails, the hold was released or expired
and the transaction aborts (CR-04). Details in `TRANSACTION_STRATEGY.md`.

---

## 7. Holds, expiry and safe release

### 7.1 Hold lifecycle

| State | Meaning | Blocks? |
|---|---|---|
| `placing` | Claims are being acquired | Yes, until expiry |
| `active` | All seats claimed, checkout in progress | Yes |
| `consumed` | Converted to a confirmed booking | No (confirmed allocations now block) |
| `expired` | Server time passed `expiresAt` (+ grace) | No |
| `released` | Abandoned by the user or by compensation | No |

Expiry is a **state transition**, not a deletion (DOMAIN_MODEL §8.3). The hold
record remains for audit; the seat's allocation entry is pulled.

### 7.2 Placement sequence

```
POST /holds
  │
  ├─ idempotency check (scope = hold.place)
  ├─ insert holds { state: "placing", expiresAt, items[] }
  ├─ for each item: conditional push into trip_seats.allocations
  │     ├─ success → continue
  │     └─ failure → pull previously pushed, set hold released, return 409
  ├─ update holds { state: "active" } guarded on state "placing"
  └─ return holdRef + expiresAt
```

The hold document is inserted before the seats are claimed so that a crash
leaves a discoverable record. The seats carry the same `holdId` and
`blockingUntil`, so the sweeper can find them even if the hold transition never
completed.

### 7.3 Read-time expiry

Availability and the claim predicate treat a hold as inactive once
`blockingUntil <= now`, **whether or not the sweeper has run**. This is what
makes BR-SEAT-02 true at the expiry instant. The sweeper is for cleanup, audit
and events, not for correctness.

Consequence: an expired hold may remain physically in the array while a new
overlapping hold is placed. That is valid. Physical overlap of inactive records
is permitted; logical overlap of active records is not.

### 7.4 Safe release

Release is a conditional pull, never a blind delete:

```jsonc
// FILTER
{
  "tripId": { "$oid": "..." },
  "seatKey": "C1/2A",
  "allocations": {
    "$elemMatch": {
      "holdId": { "$oid": "..." },
      "state": "held",
      "blockingUntil": { "$lte": "2026-03-01T09:52:20Z" }
    }
  }
}

// UPDATE
{
  "$pull": {
    "allocations": {
      "holdId": { "$oid": "..." },
      "state": "held",
      "blockingUntil": { "$lte": "2026-03-01T09:52:20Z" }
    }
  },
  "$inc": { "version": 1 }
}
```

The guard matters. If a confirmation transaction has already flipped the entry
to `confirmed`, the filter does not match and the pull does nothing. If the pull
wins first, the confirmation's guard fails and its transaction aborts. Exactly
one outcome occurs (INV-10, CR-04).

Voluntary release uses the same shape without the expiry condition, guarded on
`state = "held"`.

### 7.5 Sweeper

- Trigger: every minute (Vercel Cron, ADR-023).
- Select: `holds` with `state in ["placing","active"]` and
  `blockingUntil <= now`, index `{state:1, blockingUntil:1}`, bounded batch.
- Claim each hold by a conditional update to `expired` so two runs cannot both
  process it.
- Pull each allocation by `holdId` and expiry guard.
- Mark `releaseCompletedAt`; emit `HoldExpired` through the outbox.
- A crash after state change but before pull is harmless: read-time expiry
  already freed the seat, and the next run repairs the array.

### 7.6 Grace for payment in flight (Q-67)

If policy allows a short grace, the hold sets `blockingUntil = expiresAt +
grace` at payment initiation, records `graceReason`, `graceAppliedBy` and an
audit event. Confirmation uses `blockingUntil`, so the grace is real. The grace
is bounded, single-use and never silently extended. If Q-67 resolves to
"automatic refund, no grace", the field simply equals `expiresAt`.

## 8. TTL indexes: what they can and cannot do

TTL indexes are useful housekeeping. They are **not** the release mechanism.

### 8.1 What TTL does

- A single-field TTL index with `expireAfterSeconds` asks a background monitor
  to delete documents whose indexed date has passed.
- The monitor runs approximately every 60 seconds. Deletion is not guaranteed at
  the expiry instant, and can lag under load.
- Deletion is a whole-document delete. It cannot remove one element from an
  array.

### 8.2 Why TTL cannot release a seat

| Requirement | TTL behaviour | Consequence |
|---|---|---|
| Release at the exact expiry instant (BR-SEAT-02) | Up to ~60 s lag, no guarantee | Seat stays blocked; violates the rule |
| Remove one interval from a seat's array | Cannot target array elements | The seat document would have to be deleted, losing confirmed history |
| Emit an audit event / `HoldExpired` | No application event | No audit trail, no notification |
| Survive a monitor outage | Deletion simply does not happen | Silent inventory leak |
| Distinguish expired hold from confirmed allocation | No predicate | Would delete the wrong thing or nothing |

### 8.3 Where TTL is allowed

| Collection | TTL field | Delay | Why safe |
|---|---|---|---|
| `idempotency_keys` | `purgeAt` | 24 h (general) / 7 days (payments) | A key past its window cannot be retried meaningfully |
| `outbox_events` | `purgeAt` | 30 days after terminal state | Only set when dispatched/dead |
| `scan_events` | `purgeAt` | 2 years | Evidence retained for dispute window, then removed |
| `notification_deliveries` | `purgeAt` | 90 days | Metadata only; no ticket content |
| `holds` | `purgeAt` | 90 days after `blockingUntil` | Audit window only; never `expiresAt` |
| `payment_events` | `purgeAt` | 7 years | Financial evidence; long retention |

`purgeAt` is set explicitly when a document reaches a terminal, non-correctness
state. Documents without `purgeAt` are never deleted by TTL. `holds` must never
have a TTL index on `expiresAt`; that would delete the audit record at the exact
moment the seat is released.

### 8.4 The rule

> TTL may delete history after the fact. It may never decide availability.

---

## 9. Data validation

### 9.1 Two layers

| Layer | Enforces | Does not enforce |
|---|---|---|
| Application (Zod) | Request shape, business rules, cross-document checks | Nothing at rest if a script bypasses the app |
| MongoDB JSON Schema | Document shape, required fields, enums, bounds | Cross-document invariants, interval non-overlap |

MongoDB validation is defence in depth, not the business rule engine. A JSON
Schema cannot prove that two allocations do not overlap, that a refund does not
exceed a capture, or that a booking's payment exists.

### 9.2 Validator policy

- `validationLevel: "strict"`, `validationAction: "error"` for application-owned
  collections.
- `moderate` temporarily during a backfill, then returned to `strict`.
- Better Auth collections: **no application validator**; the library owns them.
- `additionalProperties: false` on application collections to catch typos.
- Validators are updated with `collMod` and versioned in `infra/`.
- Validation is not a substitute for the conditional write. The overlap
  predicate remains the only proof against double sale.

### 9.3 Representative validator — `trip_seats`

```json
{
  "$jsonSchema": {
    "bsonType": "object",
    "required": ["operatorId", "tripId", "tripKey", "coachCode", "seatLabel",
                 "seatKey", "classCode", "status", "allocations", "version",
                 "createdAt", "updatedAt", "schemaVersion"],
    "additionalProperties": false,
    "properties": {
      "operatorId": { "bsonType": "string", "minLength": 1 },
      "tripId": { "bsonType": "objectId" },
      "tripKey": { "bsonType": "string", "pattern": "^[A-Za-z0-9]+:[0-9]{4}-[0-9]{2}-[0-9]{2}:(out|in|loop)$" },
      "coachCode": { "bsonType": "string", "minLength": 1, "maxLength": 8 },
      "seatLabel": { "bsonType": "string", "minLength": 1, "maxLength": 8 },
      "seatKey": { "bsonType": "string", "minLength": 3, "maxLength": 24 },
      "classCode": { "bsonType": "string", "minLength": 1, "maxLength": 8 },
      "status": { "enum": ["sellable", "blocked", "removed"] },
      "attributes": {
        "bsonType": "object",
        "additionalProperties": false,
        "required": ["window", "lower", "accessible"],
        "properties": {
          "window": { "bsonType": "bool" },
          "lower": { "bsonType": "bool" },
          "accessible": { "bsonType": "bool" },
          "category": { "bsonType": ["string", "null"] }
        }
      },
      "allocations": {
        "bsonType": "array",
        "maxItems": 256,
        "items": {
          "bsonType": "object",
          "required": ["allocationId", "kind", "state", "fromSeq", "toSeq", "createdAt"],
          "additionalProperties": false,
          "properties": {
            "allocationId": { "bsonType": "string", "minLength": 16, "maxLength": 64 },
            "kind": { "enum": ["hold", "confirmed", "block"] },
            "state": { "enum": ["held", "confirmed", "blocked"] },
            "fromSeq": { "bsonType": "int", "minimum": 0 },
            "toSeq": { "bsonType": "int", "minimum": 1 },
            "holdId": { "bsonType": ["objectId", "null"] },
            "bookingId": { "bsonType": ["objectId", "null"] },
            "bookingItemId": { "bsonType": ["string", "null"] },
            "expiresAt": { "bsonType": ["date", "null"] },
            "blockingUntil": { "bsonType": ["date", "null"] },
            "createdAt": { "bsonType": "date" },
            "confirmedAt": { "bsonType": ["date", "null"] },
            "reason": { "bsonType": ["string", "null"], "maxLength": 64 }
          }
        }
      },
      "version": { "bsonType": "int", "minimum": 0 },
      "createdAt": { "bsonType": "date" },
      "updatedAt": { "bsonType": "date" },
      "schemaVersion": { "bsonType": "int", "minimum": 1 }
    }
  }
}
```

Note what the validator **cannot** say: `fromSeq < toSeq` is expressible only
with a `$expr`-style check that JSON Schema does not support in MongoDB
validation; it is enforced by the application and by the claim filter. Interval
non-overlap is not expressible at all.

### 9.4 Other critical validators (summary)

| Collection | Required shape rules |
|---|---|
| `bookings` | `pnr` pattern; `items` 1–6; each item `fromSeq < toSeq`; confirmed implies `confirmedAt`, `pnr`, `payment.capturedAt`; totals are non-negative integers; `currency` 3 letters |
| `payments` | `amountMinor ≥ 0`; `status` enum; captured implies `capturedAt` and `gatewayPaymentId`; refunded total ≤ captured total (application guard) |
| `refunds` | `amountMinor > 0`; completed implies `gatewayRefundId` and `completedAt`; `allocations` sum equals `amountMinor` (application guard) |
| `tickets` | `ticketNumber` pattern; issued implies `credential.codeHash`; `status` enum |
| `holds` | `items` 1–6; `blockingUntil ≥ expiresAt`; active implies all items have `allocationId` |
| `trips` | stops sorted by `seq`; `fromSeq < toSeq`; service date format; unique trip key |

### 9.5 Cross-document invariants are tested, not declared

The following are enforced by conditional writes, transactions and reconciliation
jobs — never by a validator:

- INV-01/INV-10/INV-11: no overlapping active allocations (claim predicate).
- INV-03: confirmed booking has capture and allocations (confirmation transaction).
- INV-07: refunds ≤ capture (guarded update + unique refund scope).
- INV-09: cancelled booking has no active allocations or valid tickets
  (cancellation transaction).
- INV-15: expired booking has no outstanding capture (compensation job).

---

## 10. Query patterns

The index names refer to `DATABASE_INDEXES.md`. All list queries are bounded and
cursor-paginated; no unbounded collection scan is allowed on a request path.

| # | Pattern | Shape | Index |
|---|---|---|---|
| Q1 | Search trips by date and station pair | `trips.find({serviceDate, status, "stops.stationId": {$all:[o,d]}})` then verify `fromSeq < toSeq` and boarding/alighting flags | `ix_trips_stations_date` |
| Q2 | Trip by key | `trips.findOne({tripKey})` | `ux_trips_key` |
| Q3 | Seat map for a trip/class | `trip_seats.find({tripId, classCode, status:"sellable"}).project(...)` | `ix_seats_trip_class` |
| Q4 | Availability count for a segment | Aggregation over `trip_seats`, filter active overlaps, `$count` | `ix_seats_trip_class` |
| Q5 | Place hold on one seat | Conditional `updateOne` (§6.2) | `ux_seats_trip_seatkey` |
| Q6 | Find holds due | `holds.find({state:{$in:["placing","active"]}, blockingUntil:{$lte:now}})` | `ix_holds_state_blocking` |
| Q7 | Release a hold's allocation | Conditional `$pull` (§7.4) | `ux_seats_trip_seatkey` |
| Q8 | Booking by PNR | `bookings.findOne({pnr})` | `ux_bookings_pnr` |
| Q9 | My bookings | `bookings.find({accountId}).sort({createdAt:-1})` | `ix_bookings_account_created` |
| Q10 | Trip manifest | `bookings.find({tripId, status:"confirmed"})` | `ix_bookings_trip_status` |
| Q11 | Payment by gateway id | `payments.findOne({gatewayPaymentId})` | `ux_payments_gateway` |
| Q12 | Webhook dedupe | `payment_events.insertOne({gateway,eventId,...})`; duplicate key = already seen | `ux_events_gateway_event` |
| Q13 | Refunds due for retry | `refunds.find({status:{$in:["approved","failed"]}, nextAttemptAt:{$lte:now}})` | `ix_refunds_status_next` |
| Q14 | Refund sum for a payment | `refunds.aggregate([{$match:{paymentId,status:"completed"}},{$group:{_id:null,total:{$sum:"$amountMinor"}}}])` | `ix_refunds_payment_status` |
| Q15 | Ticket by code hash | `tickets.findOne({codeHash})` | `ux_tickets_codehash` |
| Q16 | Trip tickets | `tickets.find({tripId, status:"issued"})` | `ix_tickets_trip_status` |
| Q17 | Outbox due | `outbox_events.findOneAndUpdate({status:"pending", availableAt:{$lte:now}}, ..., {sort:{availableAt:1}})` | `ix_outbox_status_available` |
| Q18 | Idempotency lookup | `idempotency_keys.findOne({scope,key})` | `ux_idem_scope_key` |
| Q19 | Effective config | `config_parameters.find({key, effectiveFrom:{$lte:now}}).sort({effectiveFrom:-1}).limit(1)` | `ux_config_key_effective` |
| Q20 | Audit for an entity | `audit_events.find({entityType,entityId}).sort({occurredAt:-1})` | `ix_audit_entity_time` |
| Q21 | Daily sales read | `rm_daily_sales.findOne({serviceDate, routeId})` | `ux_rm_sales_day_route` |

### 10.1 Availability aggregation (design shape)

```json
[
  { "$match": { "tripId": "...", "classCode": "STD", "status": "sellable" } },
  { "$project": {
      "free": {
        "$not": {
          "$anyElementTrue": {
            "$map": {
              "input": "$allocations",
              "as": "a",
              "in": {
                "$and": [
                  { "$lt": ["$$a.fromSeq", 3] },
                  { "$gt": ["$$a.toSeq", 0] },
                  { "$or": [
                    { "$eq": ["$$a.state", "confirmed"] },
                    { "$and": [
                        { "$eq": ["$$a.state", "held"] },
                        { "$gt": ["$$a.blockingUntil", "2026-03-01T09:42:20Z"] }
                    ] },
                    { "$and": [
                        { "$eq": ["$$a.state", "blocked"] },
                        { "$or": [
                            { "$eq": ["$$a.blockingUntil", null] },
                            { "$gt": ["$$a.blockingUntil", "2026-03-01T09:42:20Z"] }
                        ] }
                    ] }
                  ] }
                ]
              }
            }
          }
        }
      }
    }
  },
  { "$match": { "free": true } },
  { "$count": "available" }
]
```

This is authoritative but reads one document per seat. For search result pages,
use the advisory `rm_trip_availability` projection and label it as approximate.
The hold is always the authoritative check (BR-INV-05).

### 10.2 Queries that are forbidden

- `$where`, `$function`, or JavaScript predicates on the request path.
- Unanchored regular expressions on names.
- Counting a whole collection to derive availability.
- Sorting without an index on a large collection.
- `skip`-based pagination beyond a small admin page.
- Fetching all seat documents to the application when an aggregation can count.

---

## 11. Transaction boundaries (summary)

Full detail, retries and compensation are in `TRANSACTION_STRATEGY.md`.

| Operation | Mechanism | Why |
|---|---|---|
| Place one seat hold | Single-document conditional update | The invariant is per seat |
| Place multi-seat hold | Sequential claims + compensation + expiry | Avoid a wide transaction; expiry makes partial failure safe |
| Release/expire hold | Single-document conditional `$pull` | Idempotent, race-safe |
| Confirm booking | **Multi-document transaction** | Seats + booking + tickets + outbox must agree (INV-03) |
| Cancel booking | **Multi-document transaction** | Booking + allocations + cancellation + refund + outbox |
| Complete refund | **Multi-document transaction** | Refund + payment refunded total + outbox (INV-07) |
| Record payment capture | Single-document guarded update | External money movement is not transactional |
| Verify/scan ticket | Single-document ticket update (embedded scan) | Atomic state flip; evidence projected separately |
| Trip generation | Idempotent upserts, no transaction | Bulk, retryable, no cross-document invariant |
| Disruption affecting many bookings | Per-booking transactions in batches | A single giant transaction is not operable |
| Role/config change | Transaction when audit must be atomic | Privilege and money controls |

**Rule:** no external call (gateway, email, SMS) inside a transaction. Ever.

---

## 12. Concurrency control

| Mechanism | Use |
|---|---|
| **Conditional single-document write** | Seat claims, hold release, payment state guards, outbox claim |
| **Unique index** | PNR, ticket code hash, gateway event id, idempotency key, one capture per booking, one active ticket per item |
| **Multi-document transaction** | Confirmation, cancellation, refund completion |
| **Optimistic `version` field** | Diagnostics and guarded updates; not the primary correctness mechanism |
| **Database lease** | Scheduled jobs and outbox dispatch |
| **Read-time expiry** | Hold release without a job |
| **Idempotency key + request hash** | Client retries and duplicate webhooks |
| **Causal consistency** | Read-your-write after a hold, if the client immediately re-reads |

### 12.1 Write and read concern

| Path | Write concern | Read concern |
|---|---|---|
| Seat claim / release | `majority` | n/a (the write is the read decision) |
| Confirmation transaction | `majority` | `majority` |
| Cancellation/refund transaction | `majority` | `majority` |
| Advisory availability | n/a | `local` acceptable |
| Financial reporting | n/a | `majority` or read model |

### 12.2 Retry policy

- Retryable writes handle transient network errors.
- Transactions retry `TransientTransactionError` and
  `UnknownTransactionCommitResult` through the driver's transaction helper.
- Write conflicts inside a transaction are retried with jitter, maximum 3, then
  surfaced as a 503/409 depending on cause.
- A failed overlap predicate is **not** retried. It is a business outcome.
- A `HoldLost` guard failure is **not** retried. It triggers compensation.

### 12.3 The races from the domain register

| Risk | Control |
|---|---|
| CR-01 last-seat double sale | Conditional claim predicate |
| CR-02 read–write race | No decision from a prior read |
| CR-03 multi-seat partial lock | Compensation + expiry |
| CR-04 expiry vs confirmation | `state + blockingUntil` guard on both sides |
| CR-05 duplicate webhook | Unique `(gateway,eventId)` + monotonic state guard |
| CR-06 cancel vs scan | Ticket status guard; cancellation transaction revokes |
| CR-07 refund double-spend | Unique refund scope + guarded refunded total |
| CR-08 counter drift | No authoritative counter; reconciliation |
| CR-09 offset shift | Allocations use stop sequence, not clock time |
| CR-10 composition change | Refuse coach removal with active allocations |
| CR-11 duplicate trip publication | Unique `(trainId, serviceDate, direction)` |
| CR-12 offline scan conflict | Unique `(deviceId, offlineId)` + ticket state guard |
| CR-13 late capture | Compensation refund for captured-but-unfulfilled |
| CR-14 retry storm | Idempotency key + stored response |

## 13. Data retention and privacy

Retention is **provisional** pending Q-50 and legal review. The design makes the
policy configurable rather than hard-coded.

| Data | Proposed retention | Basis | Mechanism |
|---|---|---|---|
| Bookings, tickets, payments, refunds, cancellations | 7 years after travel or settlement | Financial and consumer law | Archive, then delete/anonymise |
| Audit events | 7 years | Compliance evidence | Cold archive; hash chain preserved |
| Scan events | 2 years | Dispute and fraud window | TTL on `purgeAt` |
| Payment webhook events | 7 years | Financial evidence | Archive; TTL only after legal sign-off |
| Holds | 90 days after expiry | Support and audit | TTL on `purgeAt` |
| Idempotency keys | 24 h general; 7 days payments | Retry window | TTL on `purgeAt` |
| Outbox events | 30 days after terminal state | Debugging | TTL on `purgeAt` |
| Notification deliveries | 90 days | Delivery disputes | TTL on `purgeAt` |
| Sessions | Better Auth policy (e.g. 30 days) | Security | Library-managed TTL |
| Read models | Rebuildable; 2 years | Reporting | Rebuild/truncate |
| Config versions | Indefinite | Audit of operational change | Never delete |

### 13.1 Privacy rules

- No raw card data, ever (BR-PAY-04).
- Traveller identity: store `idType`, `idLast4` and a keyed `idHash` for duplicate
  detection; never the full document number.
- Contact data is PII: minimise, mask in support views, never log in full.
- Anonymisation replaces names/contacts with irreversible tokens while keeping
  the financial and audit skeleton.
- Legal hold overrides deletion; the job checks a hold flag before purging.
- Backups inherit retention; restoring an old backup must not resurrect data that
  was lawfully deleted without re-applying the deletion log.

---

## 14. Integrity and reconciliation

The database cannot enforce cross-collection invariants. A daily job proves them
and alerts on any mismatch. A non-zero result is an incident, not a warning.

| Check | Query intent | Invariant |
|---|---|---|
| Overlapping active allocations | Per `trip_seats`, sort active allocations by `fromSeq`; assert `prev.toSeq <= next.fromSeq` | INV-01, INV-11 |
| Hold vs confirmed overlap | Same check including held entries with `blockingUntil > now` | INV-10 |
| Confirmed booking without capture | `bookings` confirmed left-join `payments` captured | INV-03 |
| Captured payment without confirmed booking | `payments` captured where booking not confirmed and no refund | INV-15 |
| Ticket without confirmed item | `tickets` issued left-join `bookings.items` | INV-05 |
| Refund sum exceeds capture | `refunds` completed grouped by payment vs captured | INV-07 |
| Duplicate active refund | Unique scope + group check | INV-08 |
| Cancelled booking with active allocation | `bookings` cancelled join `trip_seats.allocations` | INV-09 |
| Orphan allocation | Allocation `bookingId` or `holdId` does not exist | IS-03/IS-05 |
| Coach removed with allocations | `trip_coaches` removed where seats have active allocations | BR-INV-09 |
| Duplicate PNR / ticket code | Unique indexes already prevent; check for legacy imports | IS-11 |
| Stuck expired hold | `holds` expired but allocation still active past grace | IS-13 |
| Counter drift | Read model vs source aggregation | IS-12 |

The reconciliation job is read-only. Repairs are separate, audited, and
idempotent; a repair never silently deletes a confirmed allocation.

---

## 15. Capacity, document size and sharding

### 15.1 Order-of-magnitude estimate

Assume 50 trains/day, 60-day horizon, 500 seats/train:

- Trips: 3,000
- TripSeats: 1.5 million
- Active bookings at peak: tens of thousands
- Seat document: typically < 4 KB; bounded by route length

One replica set handles this comfortably. The write hot spot is a small number of
popular trips, concentrated on individual seat documents, not a global counter.

### 15.2 Sharding (not in MVP)

If sharding becomes necessary:

- Shard `trip_seats` by `{tripId: "hashed"}` so all seats of a trip co-locate and
  the claim stays single-shard.
- Shard `bookings` by `{tripId: "hashed"}` to keep confirmation transactions
  single-shard where possible.
- Accept that PNR lookup becomes a scatter-gather; add a PNR→trip lookup
  collection if that becomes hot.
- Do not shard before measurement (ADR-005, Q-52).

### 15.3 Document limits

- `trip_seats.allocations`: monitor `$size`; alert above `4 × (n − 1)`.
- `bookings.items`: hard maximum 6 (Q-17); validator enforces.
- `tickets.scans`: bounded; older scans live in `scan_events`.
- `audit_events`: one event per document; never an array.

---

## 16. Security and access control

| Control | Design |
|---|---|
| Transport | TLS required; Atlas requires TLS |
| Authentication | SCRAM-SHA-256 per service user |
| Authorisation | Least privilege: `svc_api`, `svc_jobs`, `svc_reporting`, `svc_migration`; no shared admin user |
| Network | Atlas allow-list; broad because Vercel egress IPs are not fixed (ADR-022); compensate with strong credentials and audit |
| Encryption at rest | Atlas-managed encryption; customer-managed keys if required by Q-55 |
| PII | Minimise, mask, hash identity numbers; no card data |
| Secrets | Vercel environment secrets; never in documents |
| Audit | Append-only, hash-chained privileged actions |
| Backups | Encrypted, PITR, restore drills |

### 16.1 Service users

| User | Read | Write |
|---|---|---|
| `svc_api` | Business collections, reference data | Business collections except audit (append only) |
| `svc_jobs` | Holds, outbox, refunds, bookings, tickets | Job state, outbox, refunds, notifications |
| `svc_reporting` | Read models and approved projections | None |
| `svc_migration` | All | Schema/index operations only, from CI |

Better Auth collections are accessed only by `svc_api`.

### 16.2 Connection budget (Vercel + Atlas)

The API runs as request-scoped Vercel Functions with no connection affinity. A
per-request `MongoClient` would exhaust Atlas connections under load, so the
client is a **module-scoped singleton** reused across invocations in the same
instance.

| Setting | Value | Reason |
|---|---|---|
| Client scope | Module-level singleton | Reuse the pool across warm invocations |
| `maxPoolSize` | 5 | Bounds connections per function instance |
| `minPoolSize` | 0 | Scale to zero when idle; no idle cost |
| `maxIdleTimeMS` | 60,000 | Release sockets Atlas may have closed |
| `serverSelectionTimeoutMS` | 5,000 | Fail fast rather than hang a request |
| `connectTimeoutMS` | 10,000 | Bound cold-start connection |
| `socketTimeoutMS` | 45,000 | Below the function timeout |
| `retryWrites` | true | Transient network tolerance |
| `retryReads` | true | Idempotent reads only |

**Sizing rule.** `Atlas connection limit > peak concurrent function instances ×
maxPoolSize + jobs + migration headroom`. With 100 concurrent instances at
`maxPoolSize: 5`, that is 500 connections before jobs. Q-73 must choose a tier
that accommodates this; an undersized tier produces `connection refused` under
peak load, not slow queries.

**Transaction rule.** A transaction uses the same client and the same pool. It
must not open a second client, and it must release its session promptly. Long
transactions hold a connection and a snapshot; §5 of
`TRANSACTION_STRATEGY.md` bounds them to under a second.

---

## 17. Migrations and schema evolution

- Every document carries `schemaVersion`.
- Migrations are forward-only, versioned scripts, applied by a controlled job.
- Additive changes first; backfill in batches; switch reads; remove old fields
  only after a full deploy cycle.
- Validators are updated with `collMod`; a validator change is reviewed like code.
- Index builds use rolling/hidden builds where the tier permits; never build a
  large index during peak.
- No destructive migration without a backup and a restore plan.
- Published route versions and confirmed financial documents are never rewritten
  by a migration; they are versioned snapshots.

---

## 18. Open questions that shape the schema

| Question | Effect on this design | Current provision |
|---|---|---|
| Q-01 single vs multi-operator | `operatorId` on all root docs; unique keys may need it | Present, constant `op_default` |
| Q-17 max passengers | `bookings.items` maxItems | 6, configurable |
| Q-22 hold duration | `expiresAt`/`blockingUntil` | 10 minutes, configurable |
| Q-24 partial cancellation | `items[].status`, cancellation scope | Whole booking in MVP; model supports items |
| Q-27 gateway | `payments.gateway`, `gatewayPaymentId` | Generic adapter fields |
| Q-41 refund slabs | `cancellations.computation`, policy version | Snapshot only; no invented slabs |
| Q-50 retention | `purgeAt`, anonymisation | Provisional table above |
| Q-65 seat handover | Adjacency allowed by predicate; policy flag | Model permits, policy may refuse |
| Q-66 overnight search | `serviceDate` + `dayOffset`; search by boarding date | Both stored |
| Q-67 payment grace | `blockingUntil` separate from `expiresAt` | Grace 0 until decided |
| Q-69 refund allocation | `refunds.allocations[]` per item | Pro-rata placeholder |
| Q-70 seat blocking | `allocations.kind = "block"` | Supported, disabled by policy |
| Q-73 Atlas tier/region | Transactions, PITR, connection budget | Not yet chosen |
| Q-77 max route length | `trip_seats.allocations[]` bound, alert threshold | 50 stops assumed |
| Q-78 seat attributes | `trip_seats.attributes`, assignment | Window/lower/accessible stored |
| Q-79 seat history retention | `trip_seats` archival | Snapshots in booking/ticket |
| Q-80 availability staleness | `rm_trip_availability` cadence | ≤ 60 s advisory |
| Q-81 audit anchoring | `audit_events` chain | Internal chain in MVP |

---

## 19. Example documents

### 19.1 Trip

```json
{
  "_id": { "$oid": "665f1c2a9b1e4a0012ab3400" },
  "operatorId": "op_default",
  "tripKey": "214:2026-03-14:out",
  "trainId": { "$oid": "665f1c2a9b1e4a0012ab3000" },
  "trainNumber": "214",
  "scheduleId": { "$oid": "665f1c2a9b1e4a0012ab3100" },
  "routeId": { "$oid": "665f1c2a9b1e4a0012ab3200" },
  "routeVersionId": { "$oid": "665f1c2a9b1e4a0012ab3203" },
  "routeVersion": 3,
  "serviceDate": "2026-03-14",
  "direction": "out",
  "status": "scheduled",
  "stops": [
    { "seq": 0, "stationId": { "$oid": "..." }, "stationCode": "NGT", "stationName": "Nuwara Eliya",
      "timezone": "Asia/Colombo",
      "arrivalAt": null, "departureAt": { "$date": "2026-03-14T01:45:00Z" }, "dayOffset": 0,
      "platform": "1", "boarding": true, "alighting": false },
    { "seq": 1, "stationId": { "$oid": "..." }, "stationCode": "RVT", "stationName": "Rathnapura",
      "timezone": "Asia/Colombo",
      "arrivalAt": { "$date": "2026-03-14T02:28:00Z" }, "departureAt": { "$date": "2026-03-14T02:30:00Z" },
      "dayOffset": 0, "platform": "2", "boarding": true, "alighting": true },
    { "seq": 2, "stationId": { "$oid": "..." }, "stationCode": "KND", "stationName": "Kandy",
      "timezone": "Asia/Colombo",
      "arrivalAt": { "$date": "2026-03-14T03:20:00Z" }, "departureAt": { "$date": "2026-03-14T03:25:00Z" },
      "dayOffset": 0, "platform": "3", "boarding": true, "alighting": true },
    { "seq": 3, "stationId": { "$oid": "..." }, "stationCode": "SMV", "stationName": "Nanu Oya",
      "timezone": "Asia/Colombo",
      "arrivalAt": { "$date": "2026-03-14T04:40:00Z" }, "departureAt": { "$date": "2026-03-14T04:45:00Z" },
      "dayOffset": 0, "platform": "1", "boarding": true, "alighting": true },
    { "seq": 4, "stationId": { "$oid": "..." }, "stationCode": "BAD", "stationName": "Badulla",
      "timezone": "Asia/Colombo",
      "arrivalAt": { "$date": "2026-03-14T05:30:00Z" }, "departureAt": null,
      "dayOffset": 0, "platform": "1", "boarding": false, "alighting": true }
  ],
  "originStationId": { "$oid": "..." },
  "destinationStationId": { "$oid": "..." },
  "departureAt": { "$date": "2026-03-14T01:45:00Z" },
  "arrivalAt": { "$date": "2026-03-14T05:30:00Z" },
  "bookingCutoffAt": { "$date": "2026-03-14T01:15:00Z" },
  "generatedAt": { "$date": "2026-02-01T00:00:00Z" },
  "createdAt": { "$date": "2026-02-01T00:00:00Z" },
  "updatedAt": { "$date": "2026-02-01T00:00:00Z" },
  "schemaVersion": 1
}
```

### 19.2 Hold

```json
{
  "_id": { "$oid": "665f1c2a9b1e4a0012ab3600" },
  "holdRef": "hld_7QK2M9X4",
  "accountId": "usr_01H...",
  "sessionId": "chk_01H...",
  "tripId": { "$oid": "665f1c2a9b1e4a0012ab3400" },
  "tripKey": "214:2026-03-14:out",
  "classCode": "STD",
  "fromSeq": 0,
  "toSeq": 3,
  "items": [
    { "allocationId": "9f4c...", "seatKey": "C1/2A", "coachCode": "C1", "seatLabel": "2A",
      "passengerIndex": 1, "fareQuoteRef": "qte_...", "amountMinor": 100000, "claimState": "claimed" }
  ],
  "totalMinor": 100000,
  "currency": "USD",
  "state": "active",
  "expiresAt": { "$date": "2026-03-01T09:52:20Z" },
  "blockingUntil": { "$date": "2026-03-01T09:52:20Z" },
  "createdAt": { "$date": "2026-03-01T09:42:20Z" },
  "schemaVersion": 1
}
```

### 19.3 Booking

```json
{
  "_id": { "$oid": "665f1c2a9b1e4a0012ab3500" },
  "pnr": "7QK2M9",
  "operatorId": "op_default",
  "accountId": "usr_01H...",
  "holdId": { "$oid": "665f1c2a9b1e4a0012ab3600" },
  "tripId": { "$oid": "665f1c2a9b1e4a0012ab3400" },
  "tripKey": "214:2026-03-14:out",
  "serviceDate": "2026-03-14",
  "status": "confirmed",
  "contact": { "name": "Asha", "email": "asha@example.com", "phone": "+94..." },
  "items": [
    {
      "itemId": "itm_01",
      "seq": 1,
      "traveller": { "fullName": "Asha", "category": "adult", "dateOfBirth": "1990-01-01",
                     "idType": "national_id", "idLast4": "1234", "idHash": "hmac..." },
      "segment": { "fromSeq": 0, "toSeq": 3, "fromStationCode": "NGT", "toStationCode": "SMV" },
      "seat": { "coachCode": "C1", "seatLabel": "2A", "seatKey": "C1/2A", "classCode": "STD" },
      "allocationId": "9f4c...",
      "fare": { "quoteRef": "qte_...", "fareVersionId": { "$oid": "..." }, "baseMinor": 100000,
                "taxesMinor": 0, "feesMinor": 0, "discountMinor": 0, "totalMinor": 100000, "currency": "USD" },
      "status": "confirmed",
      "ticketId": { "$oid": "665f1c2a9b1e4a0012ab3700" }
    }
  ],
  "totals": { "baseMinor": 100000, "taxesMinor": 0, "feesMinor": 0, "discountMinor": 0,
              "totalMinor": 100000, "currency": "USD" },
  "payment": { "paymentId": { "$oid": "..." }, "capturedAmountMinor": 100000,
               "capturedAt": { "$date": "2026-03-01T09:44:12Z" }, "gatewayReference": "gw_..." },
  "policy": { "fareVersionId": { "$oid": "..." }, "cancellationPolicyVersionId": { "$oid": "..." },
              "termsAcceptedAt": { "$date": "2026-03-01T09:43:50Z" } },
  "createdAt": { "$date": "2026-03-01T09:43:00Z" },
  "confirmedAt": { "$date": "2026-03-01T09:44:13Z" },
  "schemaVersion": 1
}
```

### 19.4 Payment, refund, ticket

```json
{
  "_id": { "$oid": "..." }, "paymentRef": "pay_...", "bookingId": { "$oid": "..." },
  "accountId": "usr_01H...", "gateway": "stub", "gatewayPaymentId": "gw_...",
  "idempotencyKey": "pay:booking:01H...", "amountMinor": 100000, "currency": "USD",
  "status": "captured", "method": "card", "initiatedAt": { "$date": "..." },
  "authorisedAt": { "$date": "..." }, "capturedAt": { "$date": "..." },
  "capturedAmountMinor": 100000, "refundedAmountMinor": 0, "version": 3
}
```

```json
{
  "_id": { "$oid": "..." }, "refundRef": "rfd_...", "paymentId": { "$oid": "..." },
  "bookingId": { "$oid": "..." }, "cancellationId": { "$oid": "..." },
  "scope": { "type": "booking", "itemIds": [] },
  "allocations": [{ "itemId": "itm_01", "amountMinor": 90000 }],
  "amountMinor": 90000, "currency": "USD", "status": "completed",
  "gatewayRefundId": "gw_rf_...", "requestedAt": { "$date": "..." },
  "completedAt": { "$date": "..." }, "attemptCount": 1, "idempotencyKey": "refund:..."
}
```

```json
{
  "_id": { "$oid": "..." }, "ticketNumber": "TKT-8F2K-7QK2", "bookingId": { "$oid": "..." },
  "itemId": "itm_01", "tripId": { "$oid": "..." }, "passengerSeq": 1,
  "status": "issued",
  "credential": { "codeHash": "sha256:...", "codeLast4": "7QK2", "signedPayloadVersion": 1,
                  "issuedAt": { "$date": "..." }, "expiresAt": { "$date": "..." } },
  "snapshot": { "serviceDate": "2026-03-14", "fromSeq": 0, "toSeq": 3,
                "fromStationCode": "NGT", "toStationCode": "SMV",
                "coachCode": "C1", "seatLabel": "2A", "classCode": "STD", "passengerName": "Asha" },
  "scans": [], "usedAt": null, "revokedAt": null, "version": 1
}
```

### 19.5 Outbox event

```json
{
  "_id": { "$oid": "..." },
  "eventId": "evt_01H...",
  "type": "BookingConfirmed",
  "aggregateType": "booking",
  "aggregateId": { "$oid": "..." },
  "payload": { "pnr": "7QK2M9", "tripKey": "214:2026-03-14:out" },
  "occurredAt": { "$date": "..." },
  "availableAt": { "$date": "..." },
  "status": "pending",
  "attempts": 0,
  "leaseOwner": null,
  "leaseUntil": null,
  "purgeAt": null,
  "schemaVersion": 1
}
```

---

## 20. Approval gates

This design is not ready to implement until these are confirmed:

- [ ] Q-01 tenancy model (single operator assumed).
- [ ] Q-17 maximum party size (6 assumed).
- [ ] Q-22 hold duration and Q-67 grace policy.
- [ ] Q-24 whole-booking versus partial cancellation.
- [ ] Q-27 gateway and its idempotency/webhook contract.
- [ ] Q-41 refund slabs (no invented numbers).
- [ ] Q-50 retention and legal hold policy.
- [ ] Q-65 seat handover policy (model permits adjacency; policy may forbid).
- [ ] Q-70 seat blocking policy.
- [ ] Q-73 Atlas tier, region and connection budget.
- [ ] Q-77 maximum route length per trip (document-size bound).
- [ ] Q-78 seat attributes and automatic-assignment constraints.
- [ ] Approval of the transaction boundaries in `TRANSACTION_STRATEGY.md`.
- [ ] Approval of the index catalogue and unique constraints in `DATABASE_INDEXES.md`.
- [ ] Approval of the field definitions in `DATA_DICTIONARY.md`.

---

## 21. Companion documents

| Document | Contents |
|---|---|
| `ER_DIAGRAM.md` | Entity relationships, ownership and document maps |
| `DATABASE_INDEXES.md` | Every index, unique constraint, TTL and write-cost budget |
| `DATA_DICTIONARY.md` | Field-level definitions for every collection |
| `COLLECTION_SCHEMAS.md` | Consolidated per-collection schema reference derived from the dictionary |
| `TRANSACTION_STRATEGY.md` | Transaction catalogue, retries, compensation and failure matrix |



