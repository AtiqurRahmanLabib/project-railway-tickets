# Railway Express — Database Relationship Diagrams

| Field | Value |
|---|---|
| Version | 0.1 (Proposed) |
| Status | For approval — **not implemented** |
| Nature | Logical and physical relationship maps, not executable schemas |
| Related | DATABASE_DESIGN.md, DOMAIN_MODEL.md, DATA_DICTIONARY.md, DATABASE_INDEXES.md |

> **How to read this document.** MongoDB has no foreign keys, so these diagrams
> show **logical references enforced by the application**, not database
> constraints. A solid arrow is a reference held by the source document. A
> diamond label marks an embedded sub-document. Cardinality is written as
> `1 — N`, `1 — 1` and `N — M` in crow's-foot terms.
>
> The diagrams are split by concern because one diagram of thirty-four
> collections would be unreadable and would hide the most important fact: **seat
> occupancy lives in exactly one document**.

---

## 1. The invariant the model is built around

```mermaid
flowchart LR
    subgraph Claim["One atomic claim"]
        TS["trip_seats<br/>one document per seat per trip"]
        A["allocations[]<br/>confirmed + held + blocked<br/>interval [fromSeq, toSeq)"]
        TS --> A
    end
    U1["Passenger A<br/>[0,3)"] -->|conditional update| TS
    U2["Passenger B<br/>[2,4)"] -->|conditional update| TS
    U2 -.->|"predicate fails:<br/>overlap [2,3)"| X["409 seat taken"]
```

The whole design exists to make this true: **one document holds every claim on
one physical seat**, so a single conditional write decides the race. Everything
else in this document is subordinate to that decision.

---

## 2. Network and timetable

Reference data is **versioned, not mutated**. A published route version is
immutable; a timetable change creates a new version and, if needed, new trips.

```mermaid
erDiagram
    STATIONS ||--o{ ROUTES : "origin/destination"
    ROUTES ||--o{ ROUTE_VERSIONS : "has versions"
    ROUTE_VERSIONS ||--|{ ROUTE_STOPS : "embeds stops[]"
    STATIONS ||--o{ ROUTE_STOPS : "stop station"
    ROUTE_VERSIONS ||--o{ SCHEDULES : "runs as"
    TRAINS ||--o{ SCHEDULES : "assigned to"
    SCHEDULES ||--o{ TRIPS : "generates dated"
    ROUTE_VERSIONS ||--o{ TRIPS : "materialised from"
    TRAINS ||--o{ TRIPS : "operates"

    STATIONS {
        ObjectId _id PK
        string code UK "e.g. NGT"
        string name
        string timezone
        geo coordinates
        string status
    }
    ROUTES {
        ObjectId _id PK
        string routeCode UK
        ObjectId originStationId FK
        ObjectId destinationStationId FK
        string direction
        int currentVersion
    }
    ROUTE_VERSIONS {
        ObjectId _id PK
        ObjectId routeId FK
        int version
        string status "draft|published|retired"
        array stops "embedded"
        date effectiveFrom
        date effectiveTo
    }
    ROUTE_STOPS {
        int seq
        ObjectId stationId FK
        int distanceKm
        bool boarding
        bool alighting
    }
    SCHEDULES {
        ObjectId _id PK
        ObjectId trainId FK
        ObjectId routeVersionId FK
        string servicePattern
        array calendar "days of week / exceptions"
        string status
    }
    TRAINS {
        ObjectId _id PK
        string trainNumber UK
        string name
        string operatorId
    }
    TRIPS {
        ObjectId _id PK
        string tripKey UK
        ObjectId trainId FK
        ObjectId scheduleId FK
        ObjectId routeVersionId FK
        string serviceDate
        string direction
        string status
        array stops "materialised snapshot"
    }
```

### 2.1 Why Route and Trip are separate

A **Route** is the ordered pattern of stops: "Colombo → Kandy → Badulla". A
**Trip** is one dated run of that pattern: "Train 214, 14 March 2026". Passengers
buy seats on a Trip, never on a Route. The Trip embeds a **copy** of the stop
sequence so that a later route edit cannot rewrite what was sold (BR-ROUTE-01).

### 2.2 Trip key

`tripKey = "{trainNumber}:{serviceDate}:{direction}"` is the natural identity
used by upserts, logs and support. It is unique. It is not the primary key, so a
train renumbering can be handled by a new trip, not by mutating history.

---

## 3. Inventory: the seat aggregate

This is the hot path. `trip_coaches` is the catalogue of coaches; `trip_seats`
is the occupancy ledger. They are deliberately separate documents so that seat
claims never contend on a coach document.

```mermaid
erDiagram
    TRIPS ||--o{ TRIP_COACHES : "has coaches"
    COACH_TYPES ||--o{ TRIP_COACHES : "layout template"
    TRIP_COACHES ||--o{ TRIP_SEATS : "has seats"
    TRAVEL_CLASSES ||--o{ TRIP_SEATS : "class of seat"
    TRIP_SEATS ||--o{ ALLOCATIONS : "embeds allocations[]"
    TRIPS ||--o{ TRIP_FARES : "priced by"
    FARE_VERSIONS ||--o{ TRIP_FARES : "derived from"
    FARE_VERSIONS ||--o{ FARE_QUOTES : "quoted as"

    TRIP_COACHES {
        ObjectId _id PK
        ObjectId tripId FK
        string coachCode "C1"
        string coachTypeCode
        string classCode
        int position
        string status "active|removed"
    }
    COACH_TYPES {
        ObjectId _id PK
        string code UK
        string layout "2+2|2+1|berth"
        array seatTemplate "rows, labels, attributes"
        int totalSeats
    }
    TRIP_SEATS {
        ObjectId _id PK
        ObjectId tripId FK
        string seatKey "C1/2A"
        string coachCode
        string seatLabel
        string classCode
        string status "sellable|blocked|removed"
        array allocations "THE CLAIM UNIT"
        int version
    }
    ALLOCATIONS {
        string allocationId
        string kind "hold|confirmed|block"
        string state
        int fromSeq
        int toSeq
        ObjectId holdId FK
        ObjectId bookingId FK
        string bookingItemId
        date blockingUntil
    }
    TRIP_FARES {
        ObjectId _id PK
        ObjectId tripId FK
        string classCode
        int fromSeq
        int toSeq
        string passengerCategory
        int amountMinor
        ObjectId fareVersionId FK
    }
    FARE_VERSIONS {
        ObjectId _id PK
        string fareCode
        int version
        string status
        array rules "slabs, multipliers"
        date effectiveFrom
    }
    FARE_QUOTES {
        ObjectId _id PK
        string quoteRef UK
        ObjectId tripId FK
        ObjectId fareVersionId FK
        int fromSeq
        int toSeq
        int amountMinor
        date expiresAt
    }
    TRAVEL_CLASSES {
        ObjectId _id PK
        string code UK "STD|1AC|2AC"
        string name
        int rank
    }
```

### 3.1 The allocation interval

`fromSeq` and `toSeq` are **stop sequence indices**, half-open: `[fromSeq, toSeq)`.
A passenger travelling from stop 0 to stop 3 occupies stops 0, 1 and 2, and
vacates at stop 3. Another passenger may board at stop 3 (`[3, 5)`) without
conflict. This is the only representation that makes segment resale correct.

```mermaid
flowchart LR
    S0["Stop 0<br/>Colombo"] --> S1["Stop 1<br/>Rambukkana"]
    S1 --> S2["Stop 2<br/>Kandy"]
    S2 --> S3["Stop 3<br/>Nanu Oya"]
    S3 --> S4["Stop 4<br/>Badulla"]
    A["Passenger A [0,3)"] -.->|occupies| S0
    A -.-> S1
    A -.-> S2
    B["Passenger B [3,5)"] -.->|occupies| S3
    B -.-> S4
    A -.->|"valid: no shared stop"| B
```

### 3.2 One seat, many intervals

```mermaid
flowchart TB
    Seat["trip_seats<br/>C1/2A"]
    Seat --> C1["confirmed [0,2)<br/>booking A"]
    Seat --> C2["confirmed [3,5)<br/>booking B"]
    Seat --> H1["held [2,3)<br/>hold X, expires 09:52"]
    Seat --> BL["blocked [0,5)<br/>maintenance, until 12:00"]
```

In this example the seat is fully occupied: confirmed `[0,2)` and `[3,5)`,
a live hold on `[2,3)`, and an overlapping maintenance block. A new claim for any
interval that intersects an active entry fails. A claim for `[2,3)` after the
hold expires succeeds, because `blockingUntil <= now` makes the hold inactive.

---

## 4. Commercial: hold, booking, payment

Five state machines are five collections (or embedded state within one), not one
`status` field.

```mermaid
erDiagram
    HOLDS ||--o| BOOKINGS : "converted into"
    BOOKINGS ||--o{ BOOKING_ITEMS : "embeds items[]"
    BOOKING_ITEMS ||--o| TICKETS : "fulfilled by"
    BOOKINGS ||--o{ PAYMENTS : "paid by"
    PAYMENTS ||--o{ PAYMENT_EVENTS : "confirmed by"
    PAYMENTS ||--o{ REFUNDS : "reversed by"
    BOOKINGS ||--o{ CANCELLATIONS : "cancelled by"
    CANCELLATIONS ||--o{ REFUNDS : "triggers"
    PASSENGER_PROFILES ||--o{ BOOKINGS : "owns"
    SAVED_TRAVELLERS ||--o{ BOOKING_ITEMS : "reused in"

    HOLDS {
        ObjectId _id PK
        string holdRef UK
        string accountId FK
        ObjectId tripId FK
        int fromSeq
        int toSeq
        array items "allocationId + seatKey"
        string state "placing|active|consumed|expired|released"
        date expiresAt
        date blockingUntil
    }
    BOOKINGS {
        ObjectId _id PK
        string pnr UK
        string accountId FK
        ObjectId holdId FK
        ObjectId tripId FK
        string status "pending|awaiting_payment|confirmed|cancelled|expired"
        array items "embedded"
        object totals
        object payment "captured summary"
        object policy "versions accepted"
    }
    BOOKING_ITEMS {
        string itemId
        int seq
        object traveller
        object segment "fromSeq, toSeq, station codes"
        object seat "coach, label, class"
        string allocationId FK
        object fare
        string status
        ObjectId ticketId FK
    }
    PAYMENTS {
        ObjectId _id PK
        string paymentRef UK
        ObjectId bookingId FK
        string gateway
        string gatewayPaymentId UK
        string idempotencyKey UK
        int amountMinor
        string status
        int capturedAmountMinor
        int refundedAmountMinor
    }
    PAYMENT_EVENTS {
        ObjectId _id PK
        string gateway
        string eventId
        string type
        object payload "verified, redacted"
        date receivedAt
    }
    CANCELLATIONS {
        ObjectId _id PK
        string cancellationRef UK
        ObjectId bookingId FK
        string scope "booking|items"
        object computation "paid, charge, refund"
        ObjectId policyVersionId FK
    }
    REFUNDS {
        ObjectId _id PK
        string refundRef UK
        ObjectId paymentId FK
        ObjectId cancellationId FK
        object scope
        int amountMinor
        string status
        string gatewayRefundId
    }
    PASSENGER_PROFILES {
        ObjectId _id PK
        string userId UK "Better Auth user id"
        string displayName
        object contact
        string status
    }
    SAVED_TRAVELLERS {
        ObjectId _id PK
        string accountId FK
        object traveller "name, category, id hash"
        string status
    }
    TICKETS {
        ObjectId _id PK
        string ticketNumber UK
        ObjectId bookingId FK
        string itemId FK
        string codeHash UK
        string status
        object snapshot
    }
```

### 4.1 Why the booking embeds items but references payment

A booking and its items are read together, written together and immutable after
confirmation. They are one aggregate. Payment, tickets and cancellations have
**independent lifecycles and independent failure modes** — a ticket can be
scanned after the booking is settled; a refund can retry after the booking is
cancelled. They are separate documents so that their state machines never
interleave in one write.

### 4.2 The confirmation fan-in

```mermaid
flowchart LR
    P["payments<br/>captured"] --> T{{"confirmation<br/>transaction"}}
    H["holds<br/>active"] --> T
    B["bookings<br/>awaiting_payment"] --> T
    T --> S["trip_seats<br/>held → confirmed"]
    T --> BK["bookings<br/>confirmed + PNR"]
    T --> TK["tickets<br/>issued"]
    T --> O["outbox_events<br/>BookingConfirmed"]
```

This is the one place where several documents must become true together. It is a
transaction because a confirmed booking without tickets, or seats confirmed
without a booking, is an invalid state (INV-03, IS-03). The payment capture
itself is **outside** this transaction, because it happened at the gateway.

---

## 5. Fulfilment and governance

```mermaid
erDiagram
    TICKETS ||--o{ SCAN_EVENTS : "evidenced by"
    TICKETS ||--o{ SCANS : "embeds recent scans[]"
    AUDIT_EVENTS }o--|| AUTH_USER : "actor"
    ROLE_ASSIGNMENTS }o--|| AUTH_USER : "granted to"
    OUTBOX_EVENTS }o--|| AGGREGATES : "about"
    NOTIFICATION_DELIVERIES }o--|| OUTBOX_EVENTS : "caused by"
    TRIP_DISRUPTIONS }o--|| TRIPS : "affects"

    TICKETS {
        ObjectId _id PK
        string ticketNumber UK
        string codeHash UK
        string status "issued|used|cancelled|refunded|revoked|expired"
        object snapshot
        array scans "bounded"
        date usedAt
    }
    SCAN_EVENTS {
        ObjectId _id PK
        string deviceId
        string offlineId UK
        ObjectId ticketId FK
        string outcome "valid|already_used|cancelled|revoked|invalid"
        date scannedAt
    }
    AUDIT_EVENTS {
        ObjectId _id PK
        string actorId
        string action
        string entityType
        ObjectId entityId
        object before
        object after
        string prevHash
        string hash
    }
    ROLE_ASSIGNMENTS {
        ObjectId _id PK
        string userId FK
        string roleCode
        object scope
        date grantedAt
        date revokedAt
    }
    OUTBOX_EVENTS {
        ObjectId _id PK
        string eventId UK
        string type
        string aggregateType
        ObjectId aggregateId
        object payload
        string status
        date availableAt
        date purgeAt
    }
    NOTIFICATION_DELIVERIES {
        ObjectId _id PK
        string eventId FK
        string channel
        string recipientHash
        string status
        int attempts
    }
    TRIP_DISRUPTIONS {
        ObjectId _id PK
        ObjectId tripId FK
        string type "cancelled|truncated|diverted|delayed"
        int effectiveSeq
        string status
        object progress "per-booking cursor"
    }
```

`AUTH_USER` is the Better Auth-owned `user` collection (ADR-021). It is shown for
relationship context only; its fields are defined by the library, not by this
design.

### 5.1 Audit chain

```mermaid
flowchart LR
    A1["audit #1<br/>hash = H(prev=0, body)"] --> A2["audit #2<br/>hash = H(prev=#1, body)"]
    A2 --> A3["audit #3<br/>hash = H(prev=#2, body)"]
    A3 --> A4["audit #4<br/>hash = H(prev=#3, body)"]
```

Each audit event stores the hash of the previous event for its stream. Editing or
deleting an event breaks the chain, which a verification job detects. Audit is
append-only; it is never updated or deleted (BR-ADM-02, Q-51).

---

## 6. Read models

Read models are **derived, rebuildable and never authoritative**. They exist to
keep search and reporting off the hot inventory path.

```mermaid
flowchart LR
    TS["trip_seats<br/>authoritative"] -->|projection| RA["rm_trip_availability<br/>advisory counts"]
    BK["bookings"] -->|projection| RL["rm_trip_load<br/>occupancy %"]
    BK -->|projection| RS["rm_daily_sales<br/>sales & refunds"]
    PY["payments"] --> RS
    RF["refunds"] --> RS
    RA -.->|"never used for claim"| U["search UI"]
```

A search result may say "12 seats left" from `rm_trip_availability`. That number
is **advisory**; the hold is the authoritative check (BR-INV-05). If the
projection lags, the worst outcome is a disappointing click, never a double sale.

---

## 7. Ownership map

Which module may write which collection. Cross-module writes go through the
owning module or an outbox event, never a direct write.

```mermaid
flowchart TB
    subgraph Network
        ST[stations]
        RT[routes]
        RV[route_versions]
        TR[trains]
        SC[schedules]
        TP[trips]
    end
    subgraph Inventory
        CT[coach_types]
        TC[trip_coaches]
        TS[trip_seats]
    end
    subgraph Pricing
        TC2[travel_classes]
        FV[fare_versions]
        TF[trip_fares]
        FQ[fare_quotes]
    end
    subgraph Booking
        HD[holds]
        BK[bookings]
        SV[saved_travellers]
    end
    subgraph Payments
        PY[payments]
        PE[payment_events]
    end
    subgraph Refunds
        CN[cancellations]
        RF[refunds]
    end
    subgraph Ticketing
        TK[tickets]
        SE[scan_events]
    end
    subgraph Platform
        OB[outbox_events]
        IK[idempotency_keys]
        JL[job_leases]
    end
    subgraph Governance
        AU[audit_events]
        CP[config_parameters]
        RA[role_assignments]
    end
    subgraph Notifications
        ND[notification_deliveries]
    end

    Booking -->|claims via Inventory API| Inventory
    Booking -->|prices via Pricing API| Pricing
    Payments -->|emits| OB
    Refunds -->|emits| OB
    Ticketing -->|emits| OB
    OB -->|triggers| Notifications
```

### 7.1 Ownership rules

| Collection | Sole writer | Others may |
|---|---|---|
| `trip_seats` | Inventory | read; request a claim through Inventory |
| `bookings` | Booking | read; request cancellation through Booking |
| `payments` | Payments | read |
| `refunds` | Refunds | read |
| `tickets` | Ticketing | read; request reissue through Ticketing |
| `audit_events` | Governance | append through the audit API |
| `outbox_events` | Platform | read |
| Better Auth tables | Better Auth | none |

---

## 8. Logical reference catalogue

Every reference in the model, with the integrity rule the application must
enforce. MongoDB will not enforce any of these.

| Source field | Target | Cardinality | On delete | Integrity rule |
|---|---|---|---|---|
| `routes.originStationId` | `stations._id` | N — 1 | Refuse if routes exist | Must exist and be active |
| `route_versions.routeId` | `routes._id` | N — 1 | Refuse | Must exist |
| `schedules.routeVersionId` | `route_versions._id` | N — 1 | Refuse | Must be published |
| `trips.scheduleId` | `schedules._id` | N — 1 | Refuse | Must exist |
| `trips.trainId` | `trains._id` | N — 1 | Refuse | Must exist |
| `trip_coaches.tripId` | `trips._id` | N — 1 | Cascade with trip | Must exist |
| `trip_seats.tripId` | `trips._id` | N — 1 | Cascade with trip | Must exist |
| `trip_seats.allocations[].holdId` | `holds._id` | N — 1 | Pull allocation | Must exist while active |
| `trip_seats.allocations[].bookingId` | `bookings._id` | N — 1 | Never (history) | Must exist |
| `trip_fares.tripId` | `trips._id` | N — 1 | Cascade with trip | Must exist |
| `fare_quotes.fareVersionId` | `fare_versions._id` | N — 1 | Refuse | Must be effective at quote time |
| `holds.tripId` | `trips._id` | N — 1 | Never while active | Must be sellable |
| `bookings.holdId` | `holds._id` | 1 — 1 | Never | Hold must be `consumed` once confirmed |
| `bookings.accountId` | `passenger_profiles.userId` | N — 1 | Anonymise | Guest booking may be null (Q-15) |
| `bookings.items[].ticketId` | `tickets._id` | 1 — 1 | Never | One active ticket per item |
| `payments.bookingId` | `bookings._id` | N — 1 | Never | Must exist |
| `payment_events` | (no FK; keyed by gateway ids) | — | Never | Unique `(gateway,eventId)` |
| `cancellations.bookingId` | `bookings._id` | N — 1 | Never | Booking must be confirmed |
| `refunds.paymentId` | `payments._id` | N — 1 | Never | Must be captured |
| `refunds.cancellationId` | `cancellations._id` | N — 1 | Never | Must exist |
| `tickets.bookingId` | `bookings._id` | N — 1 | Never | Must be confirmed |
| `tickets.itemId` | `bookings.items[].itemId` | 1 — 1 | Never | Must match an item |
| `scan_events.ticketId` | `tickets._id` | N — 1 | Never | Must exist |
| `role_assignments.userId` | Better Auth `user.id` | N — 1 | Revoke | Must exist |
| `outbox_events.aggregateId` | varies by `aggregateType` | N — 1 | Never | Polymorphic; resolved by type |
| `notification_deliveries.eventId` | `outbox_events.eventId` | N — 1 | Never | Must exist |
| `trip_disruptions.tripId` | `trips._id` | N — 1 | Never | Must exist |

### 8.1 Deletion policy by reference

| Situation | Behaviour |
|---|---|
| Trip removed before sale | Cascade delete coaches, seats, fares (no bookings exist) |
| Trip with bookings | Never delete; mark `cancelled` or `archived` |
| Coach removed | Refuse if any seat has an active allocation (BR-INV-09) |
| Station renamed | Do not mutate; snapshots on bookings and tickets preserve history |
| Account deleted | Anonymise profile and PII; keep booking financial skeleton |
| Ticket cancelled | Status change, never delete |
| Payment/refund | Never delete; retain per Q-50 |
| Audit | Never delete; append only |

---

## 9. Embedding map

What is embedded, in which document, and why the bound is safe.

| Parent | Embedded field | Bound | Why embedded |
|---|---|---|---|
| `route_versions` | `stops[]` | ≤ 50 | Read with the version, immutable once published |
| `trips` | `stops[]` | ≤ 50 | Materialised per date, needed for segment math |
| `coach_types` | `seatTemplate[]` | ≤ 120 | Layout definition, read whole |
| `trip_seats` | `allocations[]` | `4 × (n − 1)` alert threshold | The atomic claim unit |
| `bookings` | `items[]` | ≤ 6 (Q-17) | One aggregate, read and written together |
| `bookings.items[]` | `traveller`, `segment`, `seat`, `fare` | fixed | Snapshot of what was sold |
| `tickets` | `scans[]` | ≤ 20 recent | Fast display; full evidence in `scan_events` |
| `schedules` | `calendar` | ≤ 366 days | Small, read with schedule |
| `trip_disruptions` | `progress` | one cursor | Durable batch cursor |

### 9.1 The bounded-array rule

> Never embed an array whose length is chosen by a user or by time.

`bookings.items[]` is bounded by the party-size policy. `trip_seats.allocations[]`
is bounded by route length and a sweeper that removes dead entries.
`tickets.scans[]` is capped and overflow goes to `scan_events`. Nothing else is
allowed to grow without a cap, because an unbounded array eventually breaches the
16 MB document limit and turns a read into a failure.

---

## 10. Document maps for the three critical aggregates

### 10.1 Seat (occupancy)

```
trip_seats
├── _id, tripId, tripKey, seatKey, coachCode, seatLabel, classCode
├── status: sellable | blocked | removed
├── attributes: window, lower, accessible, category
├── allocations[]                      ← every claim on this seat
│   ├── allocationId, kind, state
│   ├── fromSeq, toSeq                 ← half-open interval
│   ├── holdId | bookingId + bookingItemId
│   ├── expiresAt, blockingUntil
│   └── createdAt, confirmedAt
├── version, createdAt, updatedAt, schemaVersion
└── INDEX: (tripId, seatKey) unique
```

### 10.2 Booking (commercial)

```
bookings
├── _id, pnr, operatorId, accountId, holdId, tripId, tripKey, serviceDate
├── status: pending | awaiting_payment | confirmed | cancelled | expired
├── contact: name, email, phone
├── items[]                            ← 1..6
│   ├── itemId, seq
│   ├── traveller: name, category, dob, idLast4, idHash
│   ├── segment: fromSeq, toSeq, station codes
│   ├── seat: coach, label, key, class
│   ├── allocationId, ticketId
│   ├── fare: components, total, currency, fareVersionId
│   └── status: pending | confirmed | cancelled | refunded
├── totals: base, taxes, fees, discount, total, currency
├── payment: paymentId, capturedAmountMinor, capturedAt, gatewayReference
├── policy: fareVersionId, cancellationPolicyVersionId, termsAcceptedAt
├── createdAt, confirmedAt, cancelledAt, schemaVersion
└── INDEX: pnr unique, (accountId, createdAt), (tripId, status)
```

### 10.3 Ticket (fulfilment)

```
tickets
├── _id, ticketNumber, bookingId, itemId, tripId, passengerSeq
├── status: issued | used | cancelled | refunded | revoked | expired
├── credential: codeHash, codeLast4, signedPayloadVersion, issuedAt, expiresAt
├── snapshot: serviceDate, segment, stations, coach, seat, class, passengerName
├── scans[]                            ← recent, bounded
├── usedAt, revokedAt, version
└── INDEX: ticketNumber unique, codeHash unique, (bookingId,itemId) partial,
          (tripId, status)
```

---

## 11. Anti-patterns this model rejects

| Rejected design | Why it is wrong here |
|---|---|
| One `seats` collection with `isBooked: true` | Cannot express segment resale; a seat is free for some segments |
| A `seat_allocations` collection, one document per interval | Claiming two documents is not atomic; needs a transaction per seat |
| An `availableSeats` counter on `trips` | Drifts, and is wrong at segment level (IS-12) |
| One `status` on a booking | Cannot represent paid-but-unticketed (BOOKING_LIFECYCLE §1) |
| Payment and booking in one document | Two independent state machines with different failure modes |
| Tickets embedded in the booking | Ticket lifecycle outlives booking edits; unbounded scans |
| Route stops referenced, not snapshotted | A timetable change rewrites history (BR-ROUTE-01) |
| TTL on `expiresAt` as the release mechanism | Up to a minute late, no event, cannot target array elements |

---

## 12. Diagram maintenance

- Diagrams describe **logical** relationships; `DATA_DICTIONARY.md` is the
  field-level authority and wins on any conflict.
- A new collection must appear in the ownership map (§7) and the reference
  catalogue (§8) before it is implemented.
- An embedded array must appear in the embedding map (§9) with a stated bound.
- Cardinality changes are design changes and require an ADR update.
