# Railway Express — Database Indexes and Constraints

| Field | Value |
|---|---|
| Version | 0.1 (Proposed) |
| Status | For approval — **not implemented** |
| Database | MongoDB Atlas replica set, MongoDB 7.x or later |
| Related | DATABASE_DESIGN.md, ER_DIAGRAM.md, DATA_DICTIONARY.md, TRANSACTION_STRATEGY.md |

> **Purpose.** Enumerate every index the design needs, the access pattern each one
> serves, the unique constraints that act as concurrency controls, and the TTL
> indexes that are safe. It also states what is deliberately **not** indexed, so
> that missing indexes are decisions rather than accidents.
>
> Index names are stable identifiers. They are referenced by `DATABASE_DESIGN.md`
> §10 and must not be renamed without updating that table.

---

## 1. Principles

| Principle | Consequence |
|---|---|
| **Every request-path query has an index** | No collection scan on a hot path |
| **Indexes are written cost** | Each index slows every insert/update on that collection; the budget is explicit (§9) |
| **Unique index = concurrency control** | PNR, ticket code, gateway event, idempotency key are correctness tools, not just lookups |
| **Compound order matters** | Equality fields first, then range, then sort |
| **Partial indexes shrink hot sets** | Only index rows that can match, e.g. active holds, issued tickets |
| **No index on a field nobody queries** | Unused indexes are pure write overhead |
| **TTL only on terminal, non-correctness fields** | Never on `expiresAt`; always on an explicit `purgeAt` |

### 1.1 Naming convention

| Prefix | Meaning |
|---|---|
| `ux_` | Unique index |
| `ix_` | Non-unique index |
| `ttl_` | TTL index |
| `px_` | Partial index |
| `tx_` | Text index (not used in MVP) |

Format: `{prefix}_{collection}_{fields}`, lower snake case, e.g.
`ux_bookings_pnr`, `ix_seats_trip_class`.

---

## 2. Access-pattern → index matrix

Every pattern from `DATABASE_DESIGN.md` §10, with its index and selectivity.

| # | Pattern | Collection | Index | Type |
|---|---|---|---|---|
| Q1 | Search trips by date and station pair | `trips` | `ix_trips_stations_date` | compound |
| Q2 | Trip by key | `trips` | `ux_trips_key` | unique |
| Q3 | Seat map for trip/class | `trip_seats` | `ix_seats_trip_class` | compound |
| Q4 | Availability count for segment | `trip_seats` | `ix_seats_trip_class` | compound |
| Q5 | Place hold on one seat | `trip_seats` | `ux_seats_trip_seatkey` | unique |
| Q6 | Holds due for expiry | `holds` | `ix_holds_state_blocking` | compound |
| Q7 | Release a hold's allocation | `trip_seats` | `ux_seats_trip_seatkey` | unique |
| Q8 | Booking by PNR | `bookings` | `ux_bookings_pnr` | unique |
| Q9 | My bookings | `bookings` | `ix_bookings_account_created` | compound |
| Q10 | Trip manifest | `bookings` | `ix_bookings_trip_status` | compound |
| Q11 | Payment by gateway id | `payments` | `ux_payments_gateway` | unique |
| Q12 | Webhook dedupe | `payment_events` | `ux_events_gateway_event` | unique |
| Q13 | Refunds due for retry | `refunds` | `ix_refunds_status_next` | compound |
| Q14 | Refund sum for a payment | `refunds` | `ix_refunds_payment_status` | compound |
| Q15 | Ticket by code hash | `tickets` | `ux_tickets_codehash` | unique |
| Q16 | Trip tickets | `tickets` | `ix_tickets_trip_status` | compound |
| Q17 | Outbox due | `outbox_events` | `ix_outbox_status_available` | compound |
| Q18 | Idempotency lookup | `idempotency_keys` | `ux_idem_scope_key` | unique |
| Q19 | Effective config | `config_parameters` | `ux_config_key_effective` | unique |
| Q20 | Audit for an entity | `audit_events` | `ix_audit_entity_time` | compound |
| Q21 | Daily sales read | `rm_daily_sales` | `ux_rm_sales_day_route` | unique |

---

## 3. Full index catalogue

### 3.1 `stations`

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ux_stations_code` | `{ code: 1 }` | unique | Lookup by station code, import dedupe |
| `ix_stations_name` | `{ name: 1 }` | plain | Admin search, autocomplete (prefix) |
| `ix_stations_status` | `{ status: 1, name: 1 }` | compound | List active stations |

`code` is the human identity (e.g. `NGT`). It is unique and immutable. Renaming a
station changes `name`, never `code`.

### 3.2 `routes` and `route_versions`

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ux_routes_code` | `{ routeCode: 1 }` | unique | Route identity |
| `ix_routes_origin_dest` | `{ originStationId: 1, destinationStationId: 1, direction: 1 }` | compound | Find route for a station pair |
| `ux_route_versions_route_version` | `{ routeId: 1, version: 1 }` | unique | One document per version |
| `ix_route_versions_status` | `{ routeId: 1, status: 1, effectiveFrom: -1 }` | compound | Current published version |

A route may have at most one `published` version at a time; the application
enforces this in a transaction, because a partial unique index on
`{routeId:1}` where `status:"published"` would also work and is preferred:

| Index | Keys | Type | Partial filter |
|---|---|---|---|
| `px_route_versions_published` | `{ routeId: 1 }` | unique | `{ status: "published" }` |

Use `px_route_versions_published`; it turns "two published versions" into a
database error rather than an application bug.

### 3.3 `trains` and `schedules`

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ux_trains_number` | `{ trainNumber: 1 }` | unique | Train identity |
| `ix_trains_status` | `{ status: 1, trainNumber: 1 }` | compound | Active train list |
| `ux_schedules_key` | `{ scheduleKey: 1 }` | unique | Schedule identity |
| `ix_schedules_train` | `{ trainId: 1, status: 1 }` | compound | Schedules for a train |
| `ix_schedules_route_version` | `{ routeVersionId: 1, status: 1 }` | compound | Trips to generate |

### 3.4 `trips`

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ux_trips_key` | `{ tripKey: 1 }` | unique | Q2, idempotent generation |
| `ux_trips_train_date_dir` | `{ trainId: 1, serviceDate: 1, direction: 1 }` | unique | CR-11 duplicate trip |
| `ix_trips_stations_date` | `{ serviceDate: 1, status: 1, "stops.stationId": 1 }` | compound, multikey | Q1 search |
| `ix_trips_route_version` | `{ routeVersionId: 1, serviceDate: 1 }` | compound | Regeneration, disruption |
| `ix_trips_status_date` | `{ status: 1, serviceDate: 1 }` | compound | Operations: trips today |

**Q1 caveat.** A multikey index on `stops.stationId` supports `$all: [origin,
destination]`, but it cannot prove that origin precedes destination. The search
query therefore:

1. uses the index to narrow to trips serving both stations on that date;
2. verifies `fromSeq < toSeq` and boarding/alighting flags in the document.

That is correct and cheap because the candidate set per date is small (hundreds,
not millions). A materialised `stationPairs[]` array is a possible optimisation
if Q-52 shows search volume high enough; it is **not** needed for MVP.

### 3.5 `coach_types`, `trip_coaches`, `travel_classes`

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ux_coach_types_code` | `{ code: 1 }` | unique | Layout lookup |
| `ux_trip_coaches_trip_code` | `{ tripId: 1, coachCode: 1 }` | unique | One coach per code per trip |
| `ix_trip_coaches_trip` | `{ tripId: 1, position: 1 }` | compound | Seat map ordering |
| `ux_travel_classes_code` | `{ code: 1 }` | unique | Class lookup |
| `ix_travel_classes_rank` | `{ rank: 1 }` | plain | Display order |

### 3.6 `trip_seats` — the hot collection

This collection carries the most write traffic. It gets **exactly two** indexes:
the unique identity and one covering index for the seat map. Every additional
index here multiplies the cost of every seat claim.

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ux_seats_trip_seatkey` | `{ tripId: 1, seatKey: 1 }` | unique | Q5 claim, Q7 release, identity |
| `ix_seats_trip_class` | `{ tripId: 1, classCode: 1, status: 1 }` | compound | Q3 seat map, Q4 availability |

**Why `seatKey` and not `_id`.** The claim filter must identify a seat by
`(tripId, seatKey)` because the client knows the coach and seat label, not an
ObjectId. `_id` remains the primary key, but the unique compound index is the
functional identity used by the claim.

**Why no index on `allocations.bookingId`.** It is tempting to index the array
for "find the seat for this booking". But:

- the booking already stores `allocationId` and `seatKey` per item;
- cancellation knows the seat key and pulls by `allocationId`;
- an index on a growing array is expensive on every claim.

If a reconciliation query needs "all seats for a booking", it scans by
`tripId` (bounded to one trip) and filters in memory. That is acceptable for a
daily job and unacceptable on a request path — and it is never on one.

**Array growth and index size.** The index is on scalar fields only, so array
growth does not affect it. This is deliberate: an index on `allocations` would
grow with every hold.

### 3.7 `fare_versions`, `trip_fares`, `fare_quotes`

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ux_fare_versions_code_version` | `{ fareCode: 1, version: 1 }` | unique | Version identity |
| `px_fare_versions_active` | `{ fareCode: 1 }` | unique, partial `{ status: "active" }` | One active version per code |
| `ux_trip_fares_key` | `{ tripId: 1, classCode: 1, fromSeq: 1, toSeq: 1, passengerCategory: 1 }` | unique | Idempotent materialisation, price lookup |
| `ix_trip_fares_trip_class` | `{ tripId: 1, classCode: 1 }` | compound | Fare table for a trip |
| `ux_fare_quotes_ref` | `{ quoteRef: 1 }` | unique | Quote retrieval |
| `ttl_fare_quotes_purge` | `{ purgeAt: 1 }` | TTL | Expired quotes (24 h after `expiresAt`) |

`fare_quotes` is the only pricing collection with a TTL: a quote is a transient
offer, not a financial record. The hold snapshots the amount, so deleting an
expired quote never changes what a passenger was charged.

### 3.8 `holds`

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ux_holds_ref` | `{ holdRef: 1 }` | unique | Client retrieval |
| `ix_holds_state_blocking` | `{ state: 1, blockingUntil: 1 }` | compound | Q6 sweeper |
| `ix_holds_account_created` | `{ accountId: 1, createdAt: -1 }` | compound | "My active holds" |
| `px_holds_active_session` | `{ sessionId: 1 }` | unique, partial `{ state: { $in: ["placing","active"] } }` | One live hold per checkout session |
| `ttl_holds_purge` | `{ purgeAt: 1 }` | TTL | Audit retention only |

**`px_holds_active_session` matters.** It prevents a double-submit from creating
two live holds for the same checkout session, independently of the idempotency
key. It is partial so historical holds do not collide.

**TTL is on `purgeAt`, never `expiresAt`.** A TTL on `expiresAt` would delete the
audit record at the exact moment the seat is released, and TTL runs at most once
per minute — it could not release the seat on time anyway (DATABASE_DESIGN §8).

### 3.9 `bookings`

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ux_bookings_pnr` | `{ pnr: 1 }` | unique, partial `{ pnr: { $type: "string" } }` | Q8; PNR is absent until confirmation, so pending bookings must not collide |
| `ix_bookings_account_created` | `{ accountId: 1, createdAt: -1 }` | compound | Q9 |
| `ix_bookings_trip_status` | `{ tripId: 1, status: 1 }` | compound | Q10 manifest |
| `ix_bookings_status_created` | `{ status: 1, createdAt: -1 }` | compound | Ops: awaiting payment, stuck bookings |
| `ux_bookings_hold` | `{ holdId: 1 }` | unique, partial `{ holdId: { $type: "objectId" } }` | One booking per hold |
| `ix_bookings_service_date` | `{ serviceDate: 1, status: 1 }` | compound | Daily ops, reporting |

**`ux_bookings_hold` is a correctness index.** A hold can become at most one
booking. A retried confirmation that tries to create a second booking for the
same hold hits a duplicate key, which the transaction treats as "already
confirmed" and returns the existing booking. Sparse because guest or migrated
bookings may lack a hold.

**Why `pnr` is unique but not the `_id`.** PNR is human-facing, may be
regenerated on a rare collision, and is what support and passengers use. The
`_id` is internal and stable.

### 3.10 `payments`

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ux_payments_ref` | `{ paymentRef: 1 }` | unique | Client retrieval |
| `ux_payments_gateway` | `{ gateway: 1, gatewayPaymentId: 1 }` | unique, partial `{ gatewayPaymentId: { $type: "string" } }` | Q11 webhook resolution |
| `ux_payments_idem` | `{ idempotencyKey: 1 }` | unique | Prevent duplicate charge initiation |
| `ix_payments_booking` | `{ bookingId: 1, createdAt: -1 }` | compound | Payment history for a booking |
| `px_payments_captured_booking` | `{ bookingId: 1 }` | unique, partial `{ capturedAt: { $type: "date" } }` | One capture per booking (BR-PAY-07) |
| `ix_payments_status_created` | `{ status: 1, createdAt: -1 }` | compound | Ops: stuck pending, reconciliation |

**`px_payments_captured_booking` is the strongest financial guard.** It makes a
second successful capture for the same booking impossible at the database level,
even if two webhook handlers race. The application still checks, but the index is
the backstop.

`gatewayPaymentId` is sparse because a payment may exist before the gateway
returns an id.

### 3.11 `payment_events`

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ux_events_gateway_event` | `{ gateway: 1, eventId: 1 }` | unique | Q12 dedupe |
| `ix_events_payment_received` | `{ gatewayPaymentId: 1, receivedAt: -1 }` | compound | Event history for a payment |
| `ttl_events_purge` | `{ purgeAt: 1 }` | TTL | 7-year financial retention |

The unique index **is** the dedupe mechanism: the handler inserts first and
treats a duplicate-key error as "already processed". No read-then-insert race.

### 3.12 `cancellations` and `refunds`

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ux_cancellations_ref` | `{ cancellationRef: 1 }` | unique | Retrieval |
| `ux_cancellations_booking` | `{ bookingId: 1 }` | unique | One cancellation per booking in MVP (Q-24) |
| `ux_refunds_ref` | `{ refundRef: 1 }` | unique | Retrieval, gateway idempotency key |
| `ux_refunds_scope` | `{ paymentId: 1, scopeKey: 1 }` | unique | INV-08 one refund per scope, including compensation refunds with no cancellation |
| `ix_refunds_status_next` | `{ status: 1, nextAttemptAt: 1 }` | compound | Q13 retry job |
| `ix_refunds_payment_status` | `{ paymentId: 1, status: 1 }` | compound | Q14 refund sum |
| `ix_refunds_booking` | `{ bookingId: 1, createdAt: -1 }` | compound | Refund history |

`ux_cancellations_booking` assumes whole-booking cancellation (Q-24). If partial
cancellation is enabled, it becomes `{ bookingId: 1, scopeKey: 1 }`.

`scopeKey` is `"booking"` for a whole-booking refund or `"item:{itemId}"` for a
partial one. It is a string so the unique index works for both shapes.

### 3.13 `tickets` and `scan_events`

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ux_tickets_number` | `{ ticketNumber: 1 }` | unique | Display, support |
| `ux_tickets_codehash` | `{ codeHash: 1 }` | unique | Q15 verification |
| `px_tickets_active_item` | `{ bookingId: 1, itemId: 1 }` | unique, partial `{ status: { $in: ["issued","used"] } }` | One active ticket per item |
| `ix_tickets_trip_status` | `{ tripId: 1, status: 1 }` | compound | Q16 manifest, revocation |
| `ix_tickets_booking` | `{ bookingId: 1, createdAt: -1 }` | compound | Tickets for a booking |
| `ix_tickets_status_expiry` | `{ status: 1, "credential.expiresAt": 1 }` | compound | Expiry job |

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ux_scan_device_offline` | `{ deviceId: 1, offlineId: 1 }` | unique, partial `{ offlineId: { $type: "string" } }` | CR-12 offline dedupe |
| `ix_scan_ticket_time` | `{ ticketId: 1, scannedAt: -1 }` | compound | Scan history |
| `ix_scan_trip_time` | `{ tripId: 1, scannedAt: -1 }` | compound | Trip scan report |
| `ttl_scan_purge` | `{ purgeAt: 1 }` | TTL | 2-year retention |

`px_tickets_active_item` allows a cancelled ticket and a reissued ticket to
coexist historically while forbidding two live credentials for one entitlement
(BR-TKT-09).

### 3.14 `audit_events`

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ix_audit_entity_time` | `{ entityType: 1, entityId: 1, occurredAt: -1 }` | compound | Q20 |
| `ix_audit_actor_time` | `{ actorId: 1, occurredAt: -1 }` | compound | "What did this admin do?" |
| `ix_audit_action_time` | `{ action: 1, occurredAt: -1 }` | compound | Action-type investigation |
| `ux_audit_stream_seq` | `{ streamId: 1, seq: 1 }` | unique | Hash-chain ordering |
| `ix_audit_time` | `{ occurredAt: -1 }` | plain | Time-range export |

Audit is append-only. There is **no TTL**: retention is archive-then-delete under
policy (Q-50), not automatic expiry.

### 3.15 `outbox_events`

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ux_outbox_event` | `{ eventId: 1 }` | unique | Idempotent producer |
| `ix_outbox_status_available` | `{ status: 1, availableAt: 1 }` | compound | Q17 dispatcher claim |
| `ix_outbox_aggregate` | `{ aggregateType: 1, aggregateId: 1, occurredAt: -1 }` | compound | Event history |
| `ttl_outbox_purge` | `{ purgeAt: 1 }` | TTL | 30 days after terminal |

The dispatcher claims with `findOneAndUpdate` on
`{ status: "pending", availableAt: { $lte: now } }` sorted by `availableAt`.
The compound index makes that a bounded, ordered read, not a scan.

### 3.16 `idempotency_keys`

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ux_idem_scope_key` | `{ scope: 1, key: 1 }` | unique | Q18 |
| `ix_idem_state_lease` | `{ state: 1, leaseUntil: 1 }` | compound | Recover stale in-progress |
| `ttl_idem_purge` | `{ purgeAt: 1 }` | TTL | 24 h general / 7 days payments |

The unique index makes duplicate request detection atomic: the handler inserts
the key before doing work. A duplicate-key error means "someone else has this
key"; the handler then reads the stored state.

### 3.17 `config_parameters`, `job_leases`, `role_assignments`

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ux_config_key_effective` | `{ key: 1, effectiveFrom: 1 }` | unique | Q19 version identity |
| `ix_config_key_time` | `{ key: 1, effectiveFrom: -1 }` | compound | Latest effective value |

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ux_job_leases_name` | `{ jobName: 1 }` | unique | One lease per job |
| `ix_job_leases_expiry` | `{ leaseUntil: 1 }` | plain | Expired lease recovery |

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ux_role_user_role_scope` | `{ userId: 1, roleCode: 1, scopeKey: 1 }` | unique | No duplicate grant |
| `ix_role_user` | `{ userId: 1, revokedAt: 1 }` | compound | Effective roles for a user |
| `ix_role_role` | `{ roleCode: 1, revokedAt: 1 }` | compound | Who holds a role |

### 3.18 `notification_deliveries`

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ux_notif_event_channel` | `{ eventId: 1, channel: 1, recipientHash: 1 }` | unique | No duplicate send |
| `ix_notif_status_next` | `{ status: 1, nextAttemptAt: 1 }` | compound | Retry job |
| `ttl_notif_purge` | `{ purgeAt: 1 }` | TTL | 90 days |

### 3.19 `trip_disruptions`

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ux_disruptions_ref` | `{ disruptionRef: 1 }` | unique | Retrieval |
| `ix_disruptions_trip_status` | `{ tripId: 1, status: 1 }` | compound | Active disruption for a trip |
| `ix_disruptions_status_created` | `{ status: 1, createdAt: 1 }` | compound | Batch job cursor |

### 3.20 Read models

| Index | Keys | Type | Serves |
|---|---|---|---|
| `ux_rm_sales_day_route` | `{ serviceDate: 1, routeId: 1 }` | unique | Q21 |
| `ix_rm_availability_trip` | `{ tripId: 1, classCode: 1 }` | unique | Availability lookup |
| `ix_rm_load_trip` | `{ tripId: 1 }` | unique | Load factor lookup |

Read models are rebuildable, so their indexes may be dropped and recreated
without correctness risk.

---

## 4. Unique constraints as concurrency controls

These are not lookup aids. They prevent invalid states that no application check
can make race-free on its own.

| Constraint | Index | Invalid state prevented | Invariant |
|---|---|---|---|
| One seat identity per trip | `ux_seats_trip_seatkey` | Two seat documents for the same physical seat | INV-01 |
| One PNR | `ux_bookings_pnr` | Two bookings share a PNR | IS-11 |
| One booking per hold | `ux_bookings_hold` | Retried confirmation creates a second booking | INV-03 |
| One capture per booking | `px_payments_captured_booking` | Double charge recorded | BR-PAY-07 |
| One gateway charge | `ux_payments_gateway` | Two local records for one charge | CR-05 |
| One gateway event | `ux_events_gateway_event` | Duplicate webhook effect | BR-PAY-03 |
| One refund per scope | `ux_refunds_scope` | Double refund | INV-08 |
| One cancellation per booking | `ux_cancellations_booking` | Two cancellation records | BR-CAN-11 |
| One active ticket per item | `px_tickets_active_item` | Two live credentials | BR-TKT-09 |
| One ticket code | `ux_tickets_codehash` | Code collision / forgery target | IS-20 |
| One offline scan | `ux_scan_device_offline` | Replayed offline scan | CR-12 |
| One live hold per session | `px_holds_active_session` | Double-submit creates two holds | BR-BOOK-15 |
| One trip per train/date/direction | `ux_trips_train_date_dir` | Duplicate trip publication | CR-11 |
| One published route version | `px_route_versions_published` | Two current route versions | BR-ROUTE-01 |
| One idempotent mutation | `ux_idem_scope_key` | Duplicate mutation | BR-BOOK-15 |
| One active fare version | `px_fare_versions_active` | Two active fare tables | BR-FARE-03 |
| One event per channel/recipient | `ux_notif_event_channel` | Duplicate notification | — |

### 4.1 Partial unique index syntax note

A partial unique index enforces uniqueness **only over documents matching the
filter**. This is exactly what is needed for "one active X" constraints without
forbidding historical rows. The filter must be immutable; it cannot reference
`$expr` or a computed field.

### 4.2 Sparse versus partial — a trap

A **single-field** `sparse` index omits documents that lack the field. That is
safe for `tickets.codeHash` because every ticket has one.

A **compound** `sparse` index is **not** the same thing: MongoDB indexes a
document if **any** indexed field is present. For
`{ gateway: 1, gatewayPaymentId: 1 }`, `gateway` is always present, so every
payment is indexed and a missing `gatewayPaymentId` becomes an indexed `null`.
Only one such payment per gateway could exist — a silent, severe bug.

Therefore the optional-identity indexes use an explicit partial filter on the
field's BSON type, not `sparse`:

| Index | Filter | Why |
|---|---|---|
| `ux_bookings_pnr` | `{ pnr: { $type: "string" } }` | Pending bookings have no PNR |
| `ux_bookings_hold` | `{ holdId: { $type: "objectId" } }` | Guest/migrated bookings may have no hold |
| `ux_payments_gateway` | `{ gatewayPaymentId: { $type: "string" } }` | A payment exists before the gateway id |
| `ux_scan_device_offline` | `{ offlineId: { $type: "string" } }` | Online scans have no offline id |

`$type` is preferred over `$exists` because it also excludes an explicitly stored
`null`, which is the failure mode `sparse` does not protect against.

---

## 5. TTL index catalogue

TTL is housekeeping. It never decides availability (DATABASE_DESIGN §8).

| Index | Collection | Field | Delay | Why safe |
|---|---|---|---|---|
| `ttl_idem_purge` | `idempotency_keys` | `purgeAt` | 24 h / 7 days | A key past its window cannot be retried meaningfully |
| `ttl_outbox_purge` | `outbox_events` | `purgeAt` | 30 days after terminal | Debugging only |
| `ttl_scan_purge` | `scan_events` | `purgeAt` | 2 years | Dispute window elapsed |
| `ttl_notif_purge` | `notification_deliveries` | `purgeAt` | 90 days | Metadata only |
| `ttl_holds_purge` | `holds` | `purgeAt` | 90 days after expiry | Audit window only |
| `ttl_quotes_purge` | `fare_quotes` | `purgeAt` | 24 h after expiry | Transient offer |

### 5.1 Rules for TTL

1. The TTL field is **always** `purgeAt`, never a business timestamp.
2. `purgeAt` is set only when the document reaches a terminal, non-correctness
   state.
3. A document without `purgeAt` is never deleted by TTL.
4. `holds` must never have a TTL on `expiresAt` or `blockingUntil`.
5. `bookings`, `payments`, `refunds`, `tickets`, `audit_events` have **no TTL**;
   they are archived under policy.
6. TTL monitor lag (up to ~60 s) is acceptable only because nothing correctness-
   critical depends on deletion.

### 5.2 What TTL cannot do

| Need | TTL capability |
|---|---|
| Release a seat at the expiry instant | No; up to a minute late |
| Remove one element from an array | No; deletes whole documents |
| Emit an event | No |
| Delete conditionally on state | No; only on a date field |
| Survive monitor downtime | No; deletion simply stops |

Therefore seat release is a conditional `$pull` at read/claim time plus a
sweeper, not a TTL delete.

---

## 6. Indexes deliberately omitted

| Tempting index | Why omitted |
|---|---|
| `trip_seats.allocations.bookingId` | Array grows on every claim; the booking already knows its seat key |
| `trip_seats.allocations.holdId` | Same; release knows the seat key from the hold item |
| `bookings.contact.email` | PII; lookups go through account or PNR, not email |
| `bookings.items.traveller.idHash` | Sensitive; duplicate detection is an offline job |
| Text index on `stations.name` | Autocomplete uses a prefix range, not full-text |
| `payments.gatewayPaymentId` alone | Superseded by the compound unique with `gateway` |
| `refunds.amountMinor` | No query filters by amount alone |
| `audit_events.payload` | Unbounded; audit is read by entity/actor/time |
| Index on `trip_seats.version` | Diagnostic field, never a query predicate |
| `bookings.status` alone | Low selectivity; always combined with trip or date |

Each omission is a decision. If a new query needs one, it is added with a
measured access pattern, not speculatively.

---

## 7. Index selectivity and query shapes

### 7.1 Equality-before-range

A compound index is usable for a range on the **last** field only. The design
follows this everywhere:

| Index | Equality fields | Range/sort field |
|---|---|---|
| `ix_trips_stations_date` | `serviceDate`, `status` | `stops.stationId` (multikey) |
| `ix_holds_state_blocking` | `state` | `blockingUntil` |
| `ix_refunds_status_next` | `status` | `nextAttemptAt` |
| `ix_outbox_status_available` | `status` | `availableAt` |
| `ix_notif_status_next` | `status` | `nextAttemptAt` |
| `ix_audit_entity_time` | `entityType`, `entityId` | `occurredAt` |

### 7.2 Covered queries

The seat map query (Q3) can be covered by `ix_seats_trip_class` if the projection
is limited to indexed fields:

```
find({ tripId, classCode, status: "sellable" })
projection({ seatKey: 1, seatLabel: 1, coachCode: 1, classCode: 1, status: 1, _id: 0 })
```

This avoids fetching full seat documents (with their allocation arrays) just to
draw a seat map. The allocation array is read only when availability is computed
or a seat is claimed.

### 7.3 Multikey caveat

`ix_trips_stations_date` is multikey on `stops.stationId`. A multikey index
cannot be used for a covered sort on another array field, and `$all` on a
multikey index can produce duplicate index entries for one document. The query
must not assume ordering; it verifies sequence after fetch. This is documented
because it is a common source of wrong assumptions.

---

## 8. Index build and migration strategy

| Concern | Approach |
|---|---|
| Creating indexes | Versioned scripts in `infra/indexes/`, applied by `svc_migration` from CI |
| Large collections | Build during low traffic; use rolling builds if the tier supports them |
| Unique index on existing data | Pre-scan for duplicates; fail the build if any exist |
| Renaming an index | Create new, deploy code, drop old — never `dropIndex` first |
| Dropping an index | Only after confirming no query uses it (profiler / `$indexStats`) |
| Partial index changes | Cannot `collMod` the filter; create a new index and drop the old |
| TTL changes | `collMod` the `expireAfterSeconds`, or recreate the index |

### 8.1 Order of operations for a new unique index

1. Add the application check (so new writes respect it).
2. Backfill or dedupe existing documents.
3. Build the index as non-unique and verify no duplicates.
4. Drop and rebuild as unique, or build unique directly in a maintenance window.
5. Monitor write latency for 24 h.

Building a unique index on a hot collection without step 3 is how a deploy
fails at 2 a.m.

---

## 9. Write-cost budget

Every index adds work to each write. The hot collections are budgeted
explicitly.

| Collection | Write rate (est.) | Indexes | Rationale |
|---|---|---|---|
| `trip_seats` | High during sales | **2** | Claim + seat map only; every extra index taxes every claim |
| `holds` | Medium | 5 | Sweeper, session guard, retrieval, TTL |
| `bookings` | Medium | 6 | PNR, account, trip, status, hold, date |
| `payments` | Low–medium | 6 | Correctness guards dominate |
| `refunds` | Low | 7 | Retry, sum, scope, history |
| `tickets` | Medium at boarding | 6 | Verification, manifest, active-item guard |
| `scan_events` | High at boarding | 4 | Dedupe, history, trip report, TTL |
| `outbox_events` | High (every event) | 4 | Dispatch, history, idempotency, TTL |
| `audit_events` | Medium | 5 | Investigation paths, hash chain |
| `idempotency_keys` | High (every mutation) | 3 | Lookup, lease recovery, TTL |

### 9.1 The `trip_seats` rule

> No third index on `trip_seats` without an ADR.

The claim is the correctness-critical write. Each index multiplies its cost and
its replication volume. If a new query needs another access path, the default
answer is a read model, not a new index on the hot collection.

### 9.2 Monitoring

| Metric | Alert threshold |
|---|---|
| Index size vs collection size | Index > 2× data on `trip_seats` |
| Write latency p99 on `trip_seats` | > 50 ms |
| Unused indexes (`$indexStats` ops = 0 over 7 days) | Review for removal |
| Duplicate-key errors on correctness indexes | Any sustained rate is an incident |
| TTL deletion lag | > 5 minutes |

---

## 10. Replica-set and Atlas considerations

- Indexes replicate to secondaries; a large index build increases replication
  lag. Build during low traffic.
- `majority` write concern waits for index updates on a majority, so index count
  directly affects claim latency.
- Atlas Performance Advisor suggestions are reviewed, not applied blindly; it
  does not know the write-cost budget.
- Covered queries reduce network and document fetch, which matters because the
  API runs in request-scoped Vercel Functions with no connection affinity.

---

## 11. Verification checklist

- [ ] Every pattern in §2 maps to an index that exists in §3.
- [ ] Every unique constraint in §4 has a matching index and an application
      error path for duplicate-key.
- [ ] No TTL is on a business timestamp.
- [ ] `trip_seats` has exactly two indexes.
- [ ] No index exists "just in case"; each has a named access pattern.
- [ ] Index names match those referenced in `DATABASE_DESIGN.md` §10.
- [ ] Partial index filters are immutable.
- [ ] Index builds are scripted and reviewed.
- [ ] `$indexStats` review is scheduled monthly.
