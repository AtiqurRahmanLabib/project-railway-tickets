# Railway Express — Data Dictionary

| Field | Value |
|---|---|
| Version | 0.1 (Proposed) |
| Status | For approval — **not implemented** |
| Nature | Field-level definition of every application collection |
| Related | DATABASE_DESIGN.md, ER_DIAGRAM.md, DATABASE_INDEXES.md, DOMAIN_GLOSSARY.md |
| Consolidated view | `COLLECTION_SCHEMAS.md` (derived; this dictionary remains authoritative) |

> **Authority.** This document is the field-level reference. Where a diagram, an
> example document or an older note disagrees with this table, **this table
> wins**. Where a field depends on an undecided policy, the question id is named.
>
> **Scope.** It covers application-owned collections. Better Auth collections
> (`user`, `session`, `account`, `verification`, two-factor) are **not defined
> here**; the library owns their shape (ADR-021).

---

## 1. Conventions used in every collection

| Convention | Meaning |
|---|---|
| `_id` | `ObjectId` primary key unless stated |
| `schemaVersion` | `int`, required, incremented by migrations |
| `createdAt` / `updatedAt` | BSON `Date`, UTC, server-set |
| Money | Integer minor units in `*Minor` fields + ISO-4217 `currency` |
| Enums | lowercase `snake_case`, closed set, validated |
| `operatorId` | `string`, present on root documents, constant in MVP (Q-01) |
| `Req` column | `Y` required, `N` optional, `C` conditional (rule stated) |
| `null` | Explicitly allowed only where the table says so |
| `seq` | Stop sequence index, `0`-based, half-open intervals `[from, to)` |
| `serviceDate` | `"YYYY-MM-DD"`, departure date at trip origin (BR-TRIP-04) |

### 1.1 Shared audit fields

Every mutable application collection carries:

| Field | Type | Req | Description |
|---|---|---|---|
| `createdAt` | date | Y | Creation instant, server clock |
| `updatedAt` | date | Y | Last mutation instant |
| `schemaVersion` | int | Y | Document shape version, ≥ 1 |
| `version` | int | N | Optimistic-concurrency counter on hot mutable documents |

`version` is diagnostic and supports guarded updates. It is **not** the primary
correctness mechanism; conditional filters are.

---

## 2. Network and timetable

### 2.1 `stations`

A physical boarding/alighting point.

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `code` | string | Y | Unique station code, 2–8 uppercase alphanumeric (e.g. `NGT`). Immutable. |
| `name` | string | Y | Display name, 1–120 chars |
| `timezone` | string | Y | IANA zone, e.g. `Asia/Colombo` (Q-08) |
| `coordinates` | object | N | `{ lat: double, lng: double }`, WGS-84 |
| `status` | enum | Y | `active` \| `inactive` |
| `operatorId` | string | Y | Owning operator |
| `createdAt` | date | Y | — |
| `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** `code` is never reused. A closed station becomes `inactive`, never
deleted while referenced. Snapshots on bookings preserve the historical name.

### 2.2 `routes`

The logical ordered pattern, independent of dates.

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `routeCode` | string | Y | Unique, e.g. `CMB-BAD-MAIN` |
| `name` | string | Y | Display name |
| `originStationId` | ObjectId | Y | Reference `stations._id` |
| `destinationStationId` | ObjectId | Y | Reference `stations._id` |
| `direction` | enum | Y | `out` \| `in` \| `loop` |
| `currentVersion` | int | Y | Latest published version number |
| `status` | enum | Y | `draft` \| `published` \| `retired` |
| `operatorId` | string | Y | — |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

### 2.3 `route_versions`

An immutable published stop pattern.

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `routeId` | ObjectId | Y | Reference `routes._id` |
| `version` | int | Y | ≥ 1, unique per route |
| `status` | enum | Y | `draft` \| `published` \| `retired` |
| `stops` | array | Y | Ordered `route_stop` objects (below), 2–50 |
| `effectiveFrom` | date | Y | Start of validity |
| `effectiveTo` | date | N | Null = open-ended |
| `publishedAt` | date | N | Set on publish |
| `publishedBy` | string | N | Actor id |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Embedded `route_stop`:**

| Field | Type | Req | Description |
|---|---|---|---|
| `seq` | int | Y | 0-based, contiguous |
| `stationId` | ObjectId | Y | Reference `stations._id` |
| `stationCode` | string | Y | Snapshot of the code at publish time |
| `distanceKm` | int | Y | Cumulative distance from origin, ≥ 0 |
| `arrivalOffsetMin` | int | N | Minutes from trip departure; null at origin |
| `departureOffsetMin` | int | N | Minutes from trip departure; null at destination |
| `dayOffset` | int | Y | Calendar days after `serviceDate`, ≥ 0 (Q-66) |
| `boarding` | bool | Y | Passengers may board here |
| `alighting` | bool | Y | Passengers may alight here |

**Rules.** A published version is never edited; a change creates a new version
(BR-ROUTE-01). `seq` values are contiguous and ordered. At least one stop must
have `boarding = true` before the last, and at least one `alighting = true` after
the first.

### 2.4 `trains`

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `trainNumber` | string | Y | Unique, 1–10 alphanumeric |
| `name` | string | Y | Display name |
| `operatorId` | string | Y | — |
| `status` | enum | Y | `active` \| `retired` |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

### 2.5 `schedules`

A recurring service definition used to generate trips.

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `scheduleKey` | string | Y | Unique, e.g. `214-daily` |
| `trainId` | ObjectId | Y | Reference `trains._id` |
| `routeVersionId` | ObjectId | Y | Reference `route_versions._id`, must be published |
| `calendar` | object | Y | `{ daysOfWeek: [1..7], startDate, endDate, exceptions: [dates] }` |
| `departureTimeLocal` | string | Y | `"HH:mm"` at origin, station-local |
| `status` | enum | Y | `active` \| `suspended` \| `retired` |
| `operatorId` | string | Y | — |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** `calendar` is bounded (≤ 366 days). Generation is idempotent per
`(trainId, serviceDate, direction)`.

### 2.6 `trips`

A dated, sellable run. **Only a Trip can be sold.**

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `tripKey` | string | Y | Unique, `{trainNumber}:{serviceDate}:{direction}` |
| `trainId` | ObjectId | Y | Reference `trains._id` |
| `trainNumber` | string | Y | Snapshot |
| `scheduleId` | ObjectId | Y | Reference `schedules._id` |
| `routeId` | ObjectId | Y | Reference `routes._id` |
| `routeVersionId` | ObjectId | Y | Reference `route_versions._id` |
| `routeVersion` | int | Y | Snapshot of version number |
| `serviceDate` | string | Y | `"YYYY-MM-DD"`, origin departure date |
| `direction` | enum | Y | `out` \| `in` \| `loop` |
| `status` | enum | Y | `scheduled` \| `boarding` \| `departed` \| `completed` \| `cancelled` \| `truncated` |
| `stops` | array | Y | Materialised `trip_stop` objects, 2–50 |
| `originStationId` | ObjectId | Y | First boarding stop |
| `destinationStationId` | ObjectId | Y | Last alighting stop |
| `departureAt` | date | Y | UTC instant at origin |
| `arrivalAt` | date | Y | UTC instant at destination |
| `bookingCutoffAt` | date | Y | Departure minus configured cut-off (Q-21) |
| `generatedAt` | date | Y | When seats/fares were materialised |
| `disruptionId` | ObjectId | N | Reference `trip_disruptions._id` |
| `operatorId` | string | Y | — |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Embedded `trip_stop`:**

| Field | Type | Req | Description |
|---|---|---|---|
| `seq` | int | Y | 0-based, contiguous |
| `stationId` | ObjectId | Y | Reference `stations._id` |
| `stationCode` | string | Y | Snapshot |
| `stationName` | string | Y | Snapshot for display without a join |
| `timezone` | string | Y | IANA zone |
| `arrivalAt` | date | N | UTC; null at origin |
| `departureAt` | date | N | UTC; null at destination |
| `dayOffset` | int | Y | Days after `serviceDate` |
| `platform` | string | N | Display only |
| `boarding` | bool | Y | — |
| `alighting` | bool | Y | — |

**Rules.** `stops` is sorted by `seq` and immutable after generation. A trip is
`scheduled` only after all seats and fares exist. A trip with any confirmed
booking is never deleted.

---

## 3. Inventory

### 3.1 `coach_types`

Seat layout template.

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `code` | string | Y | Unique, e.g. `2P2-AC` |
| `name` | string | Y | Display name |
| `layout` | enum | Y | `2+2` \| `2+1` \| `3+2` \| `berth` |
| `totalSeats` | int | Y | ≥ 1, ≤ 200 |
| `seatTemplate` | array | Y | `{ label, row, column, window, lower, accessible, category }` |
| `status` | enum | Y | `active` \| `retired` |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** `seatTemplate` labels are unique within the template. Changing a
template never rewrites existing `trip_seats`; it creates new trips.

### 3.2 `trip_coaches`

A coach physically assigned to a trip.

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `tripId` | ObjectId | Y | Reference `trips._id` |
| `coachCode` | string | Y | Unique per trip, e.g. `C1` |
| `coachTypeCode` | string | Y | Reference `coach_types.code` |
| `classCode` | string | Y | Reference `travel_classes.code` |
| `position` | int | Y | Display order, ≥ 0 |
| `status` | enum | Y | `active` \| `removed` |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** A coach with any seat holding an active allocation cannot be set to
`removed` (BR-INV-09). Removal is a status change, not a delete, if history
exists.

### 3.3 `trip_seats`

**The atomic claim unit.** One document per seat per trip.

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `operatorId` | string | Y | — |
| `tripId` | ObjectId | Y | Reference `trips._id` |
| `tripKey` | string | Y | Denormalised for support and logs |
| `coachCode` | string | Y | e.g. `C1` |
| `seatLabel` | string | Y | e.g. `2A` |
| `seatKey` | string | Y | `{coachCode}/{seatLabel}`, unique per trip |
| `classCode` | string | Y | Reference `travel_classes.code` |
| `attributes` | object | Y | `{ window, lower, accessible, category }` |
| `status` | enum | Y | `sellable` \| `blocked` \| `removed` |
| `allocations` | array | Y | `allocation` objects (below), default `[]` |
| `version` | int | Y | Incremented on every claim/release |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Embedded `allocation`:**

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `allocationId` | string | Y | UUID v4, unique within the seat |
| `kind` | enum | Y | `hold` \| `confirmed` \| `block` |
| `state` | enum | Y | `held` \| `confirmed` \| `blocked` |
| `fromSeq` | int | Y | ≥ 0, start stop |
| `toSeq` | int | Y | > `fromSeq`, exclusive end stop |
| `holdId` | ObjectId | C | Set when `kind = hold`; reference `holds._id` |
| `bookingId` | ObjectId | C | Set when `kind = confirmed`; reference `bookings._id` |
| `bookingItemId` | string | C | Set when `kind = confirmed` |
| `expiresAt` | date | C | Set when `kind = hold`; stated expiry |
| `blockingUntil` | date | C | Last instant the entry blocks; null = indefinite for confirmed/blocked |
| `createdAt` | date | Y | Claim instant |
| `confirmedAt` | date | N | Set on conversion to confirmed |
| `reason` | string | N | For `block` kind: `maintenance` \| `staff` \| `accessibility` (Q-70) |

**Rules.**

- Active means `state = confirmed`, or `held`/`blocked` with
  `blockingUntil > now`.
- Two active allocations conflict iff `a.fromSeq < b.toSeq && a.toSeq > b.fromSeq`.
- `toSeq > fromSeq` is enforced by application and the claim filter; JSON Schema
  cannot express it.
- `blockingUntil` is never earlier than `expiresAt` for a hold.
- `status = removed` forbids new claims but never deletes existing allocations.
- `allocations` is bounded; alert at `4 × (stopCount − 1)`.

### 3.4 `travel_classes`

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `code` | string | Y | Unique, e.g. `STD`, `1AC` |
| `name` | string | Y | Display name |
| `rank` | int | Y | Display/sort order, higher = better |
| `status` | enum | Y | `active` \| `retired` |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

---

## 4. Pricing

### 4.1 `fare_versions`

Effective-dated pricing definition.

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `fareCode` | string | Y | e.g. `STD-DIST` |
| `version` | int | Y | ≥ 1, unique per code |
| `status` | enum | Y | `draft` \| `active` \| `retired` |
| `currency` | string | Y | ISO-4217 |
| `rules` | object | Y | `{ basis, slabs[], classMultipliers{}, categoryMultipliers{} }` |
| `effectiveFrom` | date | Y | — |
| `effectiveTo` | date | N | Null = open |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** At most one `active` version per `fareCode`. Refund slabs are **not**
defined here; they belong to the cancellation policy and Q-41.

### 4.2 `trip_fares`

Materialised price per trip, segment, class and category.

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `tripId` | ObjectId | Y | Reference `trips._id` |
| `classCode` | string | Y | — |
| `fromSeq` | int | Y | ≥ 0 |
| `toSeq` | int | Y | > `fromSeq` |
| `passengerCategory` | enum | Y | `adult` \| `child` \| `senior` \| `student` (Q-19) |
| `amountMinor` | int | Y | ≥ 0 |
| `currency` | string | Y | ISO-4217 |
| `fareVersionId` | ObjectId | Y | Reference `fare_versions._id` |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** Unique per `(tripId, classCode, fromSeq, toSeq, passengerCategory)`.
Materialisation is idempotent; a re-run never changes a sold fare.

### 4.3 `fare_quotes`

A priced offer bound to a fare version. Transient.

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `quoteRef` | string | Y | Unique, client-facing |
| `tripId` | ObjectId | Y | — |
| `classCode` | string | Y | — |
| `fromSeq` | int | Y | — |
| `toSeq` | int | Y | — |
| `passengerCategory` | enum | Y | — |
| `fareVersionId` | ObjectId | Y | — |
| `breakdown` | object | Y | `{ baseMinor, taxesMinor, feesMinor, discountMinor, totalMinor }` |
| `currency` | string | Y | — |
| `expiresAt` | date | Y | Quote validity (short) |
| `purgeAt` | date | Y | TTL field, set to `expiresAt + 24h` |
| `createdAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** A quote is advisory; the hold snapshots the amount. Deleting an
expired quote never changes a charge.

## 5. Commercial

### 5.1 `passenger_profiles`

Domain profile keyed to a Better Auth user. Better Auth owns credentials; this
owns domain data.

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `userId` | string | Y | Unique; opaque Better Auth `user.id` |
| `displayName` | string | Y | 1–120 chars |
| `contact` | object | Y | `{ email, phone, preferredChannel }` |
| `locale` | string | N | BCP-47 |
| `status` | enum | Y | `active` \| `suspended` \| `anonymised` |
| `anonymisedAt` | date | N | Set when PII is replaced |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** No password, token or credential is stored here. Anonymisation keeps
the row (so bookings still resolve) but replaces name and contact with tokens.

### 5.2 `saved_travellers`

Optional reusable traveller records owned by an account.

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `accountId` | string | Y | Better Auth user id |
| `traveller` | object | Y | `{ fullName, category, dateOfBirth, idType, idLast4, idHash }` |
| `label` | string | N | e.g. "Self", "Child" |
| `status` | enum | Y | `active` \| `deleted` |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** Only `idLast4` and a keyed `idHash` are stored, never the full
document number. Deleting is a status change; bookings keep their own snapshot.

### 5.3 `holds`

A temporary claim with no PNR.

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `holdRef` | string | Y | Unique, client-facing |
| `accountId` | string | N | Null for guest checkout (Q-15) |
| `sessionId` | string | Y | Checkout session id |
| `tripId` | ObjectId | Y | Reference `trips._id` |
| `tripKey` | string | Y | Denormalised |
| `classCode` | string | Y | — |
| `fromSeq` | int | Y | Journey start |
| `toSeq` | int | Y | Journey end |
| `items` | array | Y | 1–6 `hold_item` objects |
| `totalMinor` | int | Y | Sum of item amounts |
| `currency` | string | Y | ISO-4217 |
| `state` | enum | Y | `placing` \| `active` \| `consumed` \| `expired` \| `released` |
| `expiresAt` | date | Y | Stated expiry |
| `blockingUntil` | date | Y | `expiresAt` + optional grace (Q-67) |
| `graceReason` | string | N | Set only when grace applied |
| `graceAppliedBy` | string | N | Actor or job id |
| `consumedByBookingId` | ObjectId | N | Set on conversion |
| `releaseCompletedAt` | date | N | Set when sweeper pulled allocations |
| `purgeAt` | date | N | TTL: `blockingUntil + 90d` once terminal |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Embedded `hold_item`:**

| Field | Type | Req | Description |
|---|---|---|---|
| `allocationId` | string | C | Set once the seat is claimed |
| `seatKey` | string | Y | Target seat |
| `coachCode` | string | Y | — |
| `seatLabel` | string | Y | — |
| `passengerIndex` | int | Y | 1-based |
| `fareQuoteRef` | string | N | Reference `fare_quotes.quoteRef` |
| `amountMinor` | int | Y | Locked fare for this item |
| `claimState` | enum | Y | `pending` \| `claimed` \| `released` |

**Rules.**

- A hold is inserted in `placing` **before** seats are claimed.
- `blockingUntil ≥ expiresAt` always.
- Only `active` holds are usable by checkout; `placing` is never returned as
  usable.
- A `consumed` hold has `consumedByBookingId`.
- Expiry is evaluated at read time; the sweeper only cleans and emits.
- `purgeAt` is set only when terminal; never TTL on `expiresAt`.

### 5.4 `bookings`

The commercial aggregate. Immutable after confirmation except for status,
cancellation and refund fields.

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `pnr` | string | C | Unique 6-char code; set on confirmation |
| `operatorId` | string | Y | — |
| `accountId` | string | N | Null for guest booking |
| `holdId` | ObjectId | N | Reference `holds._id`; unique when present |
| `tripId` | ObjectId | Y | Reference `trips._id` |
| `tripKey` | string | Y | Denormalised |
| `serviceDate` | string | Y | `"YYYY-MM-DD"` |
| `status` | enum | Y | `pending` \| `awaiting_payment` \| `confirmed` \| `cancelled` \| `expired` |
| `contact` | object | Y | `{ name, email, phone }` |
| `items` | array | Y | 1–6 `booking_item` objects |
| `totals` | object | Y | `{ baseMinor, taxesMinor, feesMinor, discountMinor, totalMinor, currency }` |
| `payment` | object | N | `{ paymentId, capturedAmountMinor, capturedAt, gatewayReference }` |
| `policy` | object | Y | `{ fareVersionId, cancellationPolicyVersionId, termsAcceptedAt }` |
| `cancelledAt` | date | N | Set on cancellation |
| `cancellationId` | ObjectId | N | Reference `cancellations._id` |
| `expiredAt` | date | N | Set when abandoned/expired |
| `confirmedAt` | date | N | Set on confirmation |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Embedded `booking_item`:**

| Field | Type | Req | Description |
|---|---|---|---|
| `itemId` | string | Y | Stable id, e.g. `itm_01` |
| `seq` | int | Y | 1-based display order |
| `traveller` | object | Y | `{ fullName, category, dateOfBirth, idType, idLast4, idHash }` |
| `segment` | object | Y | `{ fromSeq, toSeq, fromStationCode, toStationCode, departureAt, arrivalAt }` |
| `seat` | object | Y | `{ coachCode, seatLabel, seatKey, classCode }` |
| `allocationId` | string | Y | Links to the seat allocation |
| `fare` | object | Y | `{ quoteRef, fareVersionId, baseMinor, taxesMinor, feesMinor, discountMinor, totalMinor, currency }` |
| `status` | enum | Y | `pending` \| `confirmed` \| `cancelled` \| `refunded` |
| `ticketId` | ObjectId | N | Reference `tickets._id` once issued |
| `cancelledAt` | date | N | Partial cancellation support (Q-24) |
| `refundAmountMinor` | int | N | Set when this item is refunded |

**Rules.**

- `pnr` required when `status = confirmed`.
- `confirmed` requires `payment.capturedAt` and every item `confirmed` with a
  `ticketId` (INV-03).
- `totals.totalMinor` equals `payment.capturedAmountMinor` at confirmation
  (INV-04).
- Items and their snapshots are immutable after confirmation; only status and
  refund fields change.
- A confirmed booking is never hard-deleted.

### 5.5 `payments`

One charge attempt. Never stores card data.

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `paymentRef` | string | Y | Unique, client-facing |
| `bookingId` | ObjectId | Y | Reference `bookings._id` |
| `accountId` | string | N | — |
| `gateway` | string | Y | Adapter key, e.g. `stub`, `stripe` (Q-27) |
| `gatewayPaymentId` | string | N | Unique per gateway when present |
| `idempotencyKey` | string | Y | Unique; prevents duplicate initiation |
| `amountMinor` | int | Y | Intended charge, ≥ 0 |
| `currency` | string | Y | ISO-4217 |
| `status` | enum | Y | `initiated` \| `pending` \| `authorised` \| `captured` \| `failed` \| `cancelled` \| `partially_refunded` \| `refunded` |
| `method` | enum | N | `card` \| `wallet` \| `bank` |
| `initiatedAt` | date | Y | — |
| `authorisedAt` | date | N | — |
| `capturedAt` | date | N | Unique per booking when set |
| `capturedAmountMinor` | int | N | Actual captured amount |
| `refundedAmountMinor` | int | Y | Default 0; never exceeds captured |
| `failureCode` | string | N | Normalised gateway failure |
| `failureMessage` | string | N | Redacted |
| `version` | int | Y | Guarded-update counter |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** No PAN, CVV, expiry or full cardholder data. `refundedAmountMinor ≤
capturedAmountMinor` is enforced by a guarded update (INV-07). One captured
payment per booking (BR-PAY-07).

### 5.6 `payment_events`

Verified webhook ledger. The unique index is the dedupe mechanism.

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `gateway` | string | Y | — |
| `eventId` | string | Y | Gateway event id; unique with `gateway` |
| `type` | string | Y | e.g. `payment.captured` |
| `gatewayPaymentId` | string | N | Reference to the charge |
| `paymentId` | ObjectId | N | Resolved local payment |
| `payload` | object | Y | Verified, redacted body |
| `signatureVerified` | bool | Y | Must be true to process |
| `receivedAt` | date | Y | — |
| `processedAt` | date | N | — |
| `purgeAt` | date | N | TTL, 7 years after settlement |
| `createdAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** An unverified event is stored but never processed. A duplicate
`(gateway, eventId)` insert is a no-op. Arrival order never decides state
(BR-PAY-02, BR-PAY-11).

### 5.7 `cancellations`

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `cancellationRef` | string | Y | Unique |
| `bookingId` | ObjectId | Y | Unique in MVP (Q-24) |
| `scope` | object | Y | `{ type: booking\|items, itemIds: [] }` |
| `cause` | enum | Y | `passenger` \| `operator` \| `support` \| `expired` |
| `reason` | string | N | Free text, redacted |
| `actorId` | string | N | Staff or system actor |
| `computation` | object | Y | `{ paidMinor, chargeMinor, refundMinor, policyVersionId, computedAt }` |
| `policyVersionId` | ObjectId | Y | Terms applied |
| `createdAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** The computation is a snapshot; it is never recomputed later. Refund
slabs come from policy (Q-41), not from this design.

### 5.8 `refunds`

One monetary reversal per scope.

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `refundRef` | string | Y | Unique; used as gateway idempotency key |
| `paymentId` | ObjectId | Y | Reference `payments._id` |
| `bookingId` | ObjectId | Y | — |
| `cancellationId` | ObjectId | N | Reference `cancellations._id`; absent for compensation refunds |
| `scope` | object | Y | `{ type: booking\|items, itemIds: [] }` |
| `scopeKey` | string | Y | `booking` or `item:{itemId}`; unique per payment |
| `allocations` | array | Y | `{ itemId, amountMinor }`, sum = `amountMinor` (Q-69) |
| `amountMinor` | int | Y | > 0 |
| `currency` | string | Y | — |
| `status` | enum | Y | `requested` \| `approved` \| `submitted` \| `completed` \| `failed` \| `rejected` |
| `gatewayRefundId` | string | N | Required when `completed` |
| `failureCode` | string | N | — |
| `attemptCount` | int | Y | Default 0 |
| `nextAttemptAt` | date | N | Retry schedule |
| `requestedAt` | date | Y | — |
| `completedAt` | date | N | — |
| `idempotencyKey` | string | Y | Equals `refundRef` |
| `version` | int | Y | — |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** `completed` requires `gatewayRefundId`. Completed refunds are
immutable; corrections are new documents (BR-REF-09). Unique
`(paymentId, scopeKey)` prevents double refund (INV-08) and also covers
compensation refunds that have no cancellation document.

### 5.9 `tickets`

A credential for one booking item.

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `ticketNumber` | string | Y | Unique, human-readable |
| `bookingId` | ObjectId | Y | Reference `bookings._id` |
| `itemId` | string | Y | Reference `bookings.items[].itemId` |
| `tripId` | ObjectId | Y | — |
| `passengerSeq` | int | Y | 1-based |
| `status` | enum | Y | `issued` \| `used` \| `cancelled` \| `refunded` \| `revoked` \| `expired` |
| `credential` | object | Y | `{ codeHash, codeLast4, signedPayloadVersion, issuedAt, expiresAt }` |
| `snapshot` | object | Y | `{ serviceDate, fromSeq, toSeq, fromStationCode, toStationCode, coachCode, seatLabel, classCode, passengerName }` |
| `scans` | array | Y | Recent `{ scanId, scannedAt, deviceId, outcome }`, ≤ 20 |
| `usedAt` | date | N | First successful scan |
| `cancelledAt` | date | N | — |
| `revokedAt` | date | N | Operator/fraud revocation |
| `revokeReason` | string | N | — |
| `version` | int | Y | Guarded state transitions |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** `codeHash` is unique; the raw code is never stored. One active ticket
per `(bookingId, itemId)` (partial unique). A ticket never exists for an
unconfirmed item (INV-05). `scans` is bounded; overflow lives in `scan_events`.

### 5.10 `scan_events`

Append-only verification evidence.

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `ticketId` | ObjectId | Y | Reference `tickets._id` |
| `tripId` | ObjectId | Y | — |
| `deviceId` | string | Y | Scanning device |
| `offlineId` | string | N | Unique per device when present |
| `scannedAt` | date | Y | Device or server time |
| `outcome` | enum | Y | `valid` \| `already_used` \| `cancelled` \| `revoked` \| `expired` \| `invalid` \| `wrong_trip` |
| `actorId` | string | N | Conductor/staff |
| `location` | object | N | `{ stationCode, lat, lng }` |
| `purgeAt` | date | N | TTL, 2 years |
| `createdAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** Append-only. Unique `(deviceId, offlineId)` makes offline replay
idempotent. The authoritative state flip is on `tickets`, not here.

## 6. Platform and governance

### 6.1 `role_assignments`

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `userId` | string | Y | Better Auth user id |
| `roleCode` | string | Y | e.g. `R-10` from USER_ROLES.md |
| `scopeKey` | string | Y | `global` or `operator:{id}` |
| `grantedBy` | string | Y | Actor |
| `grantedAt` | date | Y | — |
| `revokedBy` | string | N | — |
| `revokedAt` | date | N | Null while active |
| `reason` | string | N | — |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** Unique `(userId, roleCode, scopeKey)`. Revocation is a status change.
Separation-of-duties rules (BR-ADM-03) are checked by the application before a
grant.

### 6.2 `audit_events`

Append-only, tamper-evident.

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `streamId` | string | Y | Hash-chain stream, e.g. `global` or `booking:{id}` |
| `seq` | int | Y | Monotonic per stream |
| `actorId` | string | Y | User or system actor |
| `actorRole` | string | N | Role at time of action |
| `action` | string | Y | e.g. `booking.cancel`, `role.grant` |
| `entityType` | string | Y | Target collection/type |
| `entityId` | string | Y | Target id |
| `before` | object | N | Redacted prior state |
| `after` | object | N | Redacted new state |
| `reason` | string | N | Justification |
| `ip` | string | N | Hashed or truncated |
| `occurredAt` | date | Y | — |
| `prevHash` | string | Y | Previous event hash in stream |
| `hash` | string | Y | Hash of `(prevHash, seq, body)` |
| `createdAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** Never updated or deleted. Unique `(streamId, seq)`. PII is redacted
before storage. Hash chain is verified by a scheduled job.

### 6.3 `outbox_events`

Transactional outbox for side effects.

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `eventId` | string | Y | Unique; consumer idempotency key |
| `type` | string | Y | e.g. `BookingConfirmed` |
| `aggregateType` | string | Y | e.g. `booking` |
| `aggregateId` | ObjectId | Y | Subject id |
| `payload` | object | Y | Minimal, redacted |
| `occurredAt` | date | Y | — |
| `availableAt` | date | Y | Retry backoff gate |
| `status` | enum | Y | `pending` \| `processing` \| `dispatched` \| `dead` |
| `attempts` | int | Y | Default 0 |
| `leaseOwner` | string | N | Dispatcher instance |
| `leaseUntil` | date | N | Lease expiry |
| `lastError` | string | N | Redacted |
| `purgeAt` | date | N | TTL, 30 days after terminal |
| `createdAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** Written in the same transaction as the state change it describes.
Claimed with a conditional update. After max attempts, `dead` and alert.

### 6.4 `idempotency_keys`

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `scope` | string | Y | e.g. `hold.place`, `booking.create` |
| `key` | string | Y | Client-supplied key |
| `requestHash` | string | Y | Hash of the request body |
| `state` | enum | Y | `in_progress` \| `completed` \| `failed` |
| `responseStatus` | int | N | Stored HTTP status |
| `responseBody` | object | N | Stored response (redacted) |
| `leaseOwner` | string | N | — |
| `leaseUntil` | date | N | Stale in-progress recovery |
| `purgeAt` | date | Y | TTL: 24 h general, 7 days payments |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** Unique `(scope, key)`. Same key with a different `requestHash` is a
409. A completed duplicate returns the stored response.

### 6.5 `config_parameters`

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `key` | string | Y | e.g. `hold.ttl_minutes` |
| `value` | mixed | Y | Typed by `valueType` |
| `valueType` | enum | Y | `int` \| `decimal` \| `bool` \| `string` \| `json` |
| `effectiveFrom` | date | Y | — |
| `effectiveTo` | date | N | Null = open |
| `changedBy` | string | Y | Actor |
| `changeReason` | string | N | — |
| `createdAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** Unique `(key, effectiveFrom)`. History is never deleted. Reads take
the latest `effectiveFrom <= now`. Changes are audited.

### 6.6 `job_leases`

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `jobName` | string | Y | Unique, e.g. `hold_sweeper` |
| `owner` | string | Y | Instance id |
| `leaseUntil` | date | Y | — |
| `lastRunAt` | date | N | — |
| `lastOutcome` | string | N | — |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** A job runs only if it can take the lease with a conditional update.
Expired leases are reclaimable. This prevents overlapping Vercel cron runs.

### 6.7 `notification_deliveries`

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `eventId` | string | Y | Reference `outbox_events.eventId` |
| `channel` | enum | Y | `email` \| `sms` \| `push` |
| `recipientHash` | string | Y | Hashed address; raw address not stored |
| `templateKey` | string | Y | — |
| `status` | enum | Y | `pending` \| `sent` \| `failed` \| `suppressed` |
| `attempts` | int | Y | Default 0 |
| `nextAttemptAt` | date | N | — |
| `providerMessageId` | string | N | — |
| `lastError` | string | N | Redacted |
| `purgeAt` | date | N | TTL, 90 days |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** Unique `(eventId, channel, recipientHash)`. No ticket content is stored
in the delivery record; the template resolves it at send time.

### 6.8 `trip_disruptions`

| Field | Type | Req | Description / constraints |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `disruptionRef` | string | Y | Unique |
| `tripId` | ObjectId | Y | Reference `trips._id` |
| `type` | enum | Y | `cancelled` \| `truncated` \| `diverted` \| `delayed` |
| `effectiveSeq` | int | N | Stop from which the change applies |
| `reason` | string | Y | — |
| `status` | enum | Y | `open` \| `processing` \| `completed` \| `failed` |
| `progress` | object | Y | `{ lastBookingId, processed, failed }` |
| `createdBy` | string | Y | Actor |
| `createdAt` / `updatedAt` | date | Y | — |
| `schemaVersion` | int | Y | — |

**Rules.** The document is the durable cursor for per-booking cancellation. A
failed batch resumes from `progress.lastBookingId`.

---

## 7. Read models

Read models are derived, rebuildable and **never authoritative**.

### 7.1 `rm_trip_availability`

| Field | Type | Req | Description |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `tripId` | ObjectId | Y | — |
| `classCode` | string | Y | — |
| `segments` | array | Y | `{ fromSeq, toSeq, available }` |
| `totalSeats` | int | Y | — |
| `updatedAt` | date | Y | Projection watermark |

**Rules.** Advisory only. Never read to authorise a claim. A stale value causes a
disappointing click, never a double sale.

### 7.2 `rm_trip_load`

| Field | Type | Req | Description |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `tripId` | ObjectId | Y | — |
| `serviceDate` | string | Y | — |
| `seatsSold` | int | Y | — |
| `seatKilometres` | int | Y | Occupancy measure |
| `loadFactor` | double | Y | 0–1 |
| `updatedAt` | date | Y | — |

### 7.3 `rm_daily_sales`

| Field | Type | Req | Description |
|---|---|---|---|
| `_id` | ObjectId | Y | Primary key |
| `serviceDate` | string | Y | — |
| `routeId` | ObjectId | Y | — |
| `bookingsConfirmed` | int | Y | — |
| `grossMinor` | int | Y | — |
| `refundsMinor` | int | Y | — |
| `netMinor` | int | Y | `gross − refunds` |
| `currency` | string | Y | — |
| `updatedAt` | date | Y | — |

---

## 8. Cross-collection invariants and where they live

The dictionary defines shape. These invariants are **not** field constraints and
are enforced by conditional writes, transactions or reconciliation.

| Invariant | Enforced by | Collection(s) |
|---|---|---|
| INV-01 no overlapping confirmed allocation | Claim predicate (single-document) | `trip_seats` |
| INV-02 one confirmed allocation per item | Confirmation transaction | `trip_seats`, `bookings` |
| INV-03 confirmed ⇒ allocated + captured | Confirmation transaction | `bookings`, `trip_seats`, `payments` |
| INV-04 captured amount = stated total | Confirmation guard | `bookings`, `payments` |
| INV-05 ticket ⇒ confirmed item | Ticket insert inside transaction | `tickets`, `bookings` |
| INV-07 refunds ≤ capture | Guarded increment + unique scope | `payments`, `refunds` |
| INV-08 one refund per scope | Unique `(paymentId, scopeKey)` | `refunds` |
| INV-09 cancelled ⇒ no active allocation/ticket | Cancellation transaction | `bookings`, `trip_seats`, `tickets` |
| INV-10 no hold/confirmed overlap | Same claim predicate | `trip_seats` |
| INV-11 no two holds overlap | Same claim predicate | `trip_seats` |
| INV-15 captured ⇒ entitlement or refund | Compensation job | `payments`, `bookings`, `refunds` |

Full statements are in `DOMAIN_MODEL.md` §10; enforcement is in
`TRANSACTION_STRATEGY.md`.

---

## 9. Field ownership

| Field group | Owner module | Others |
|---|---|---|
| `trip_seats.allocations` | Inventory | read-only |
| `bookings.items`, `bookings.totals` | Booking | read-only |
| `payments.status`, `refundedAmountMinor` | Payments | read-only |
| `refunds.status` | Refunds | read-only |
| `tickets.status`, `scans` | Ticketing | read-only |
| `audit_events.*` | Governance | append via audit API |
| `outbox_events.*` | Platform | read-only |
| `config_parameters.*` | Governance | read-only |
| Better Auth tables | Better Auth | none |

A module never writes another module's collection directly. Cross-module effects
travel through the outbox or a module API call.

---

## 10. Naming and value conventions

| Concern | Rule | Example |
|---|---|---|
| Collection names | plural `snake_case` | `trip_seats` |
| Field names | `camelCase` | `blockingUntil` |
| Money fields | suffix `Minor` | `amountMinor` |
| Dates | suffix `At` | `capturedAt` |
| Date-only | suffix `Date` | `serviceDate` |
| Booleans | `is`/`has`/adjective | `boarding`, `signatureVerified` |
| Enums | lowercase snake | `awaiting_payment` |
| References | suffix `Id` | `tripId` |
| Snapshots | `snapshot` or inline object | `tickets.snapshot` |
| Hash fields | suffix `Hash` | `codeHash`, `idHash` |

### 10.1 Forbidden values

- Floats for money. Integer minor units only.
- Local time strings for instants. BSON `Date` in UTC.
- Full card numbers, CVV, or full government id numbers.
- Raw ticket codes; store `codeHash`.
- Empty strings standing in for null; use explicit `null`.
- Arrays with unbounded growth.

---

## 11. Open questions affecting fields

| Question | Field(s) affected | Current provision |
|---|---|---|
| Q-01 tenancy | `operatorId` everywhere | Constant `op_default` |
| Q-15 guest checkout | `bookings.accountId`, `holds.accountId` | Nullable |
| Q-17 party size | `bookings.items` max, `holds.items` max | 6 |
| Q-19 concessions | `passengerCategory` enum | adult/child/senior/student |
| Q-21 booking cut-off | `trips.bookingCutoffAt` | Config-driven |
| Q-22 hold duration | `holds.expiresAt` | 10 minutes |
| Q-24 partial cancellation | `bookings.items[].status`, `cancellations.scope` | Whole booking |
| Q-27 gateway | `payments.gateway`, `payment_events` | Generic adapter |
| Q-41 refund slabs | `cancellations.computation` | Snapshot only |
| Q-50 retention | `purgeAt` on several collections | Provisional |
| Q-65 seat handover | `trip_seats.allocations` adjacency | Permitted by predicate |
| Q-66 overnight search | `serviceDate`, `stops[].dayOffset` | Both stored |
| Q-67 payment grace | `holds.blockingUntil`, `graceReason` | Grace 0 |
| Q-69 refund allocation | `refunds.allocations[]` | Pro-rata placeholder |
| Q-70 seat blocking | `allocations.kind = block`, `reason` | Supported, disabled |
| Q-73 Atlas tier | (none; infrastructure) | Not chosen |

---

## 12. Change control

- A field addition requires an entry here and in `DATABASE_DESIGN.md` if it
  changes an aggregate.
- A field removal requires a migration and a `schemaVersion` bump.
- A new enum value requires an update to this dictionary and the JSON Schema
  validator in the same change.
- A new collection requires an ownership entry, an index entry and a reference
  entry before implementation.
- Renaming a field is a breaking change; use a new field and a backfill, never an
  in-place rename on live data.


