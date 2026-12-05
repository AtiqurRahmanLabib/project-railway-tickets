# Railway Express — Requirements Specification

| Field | Value |
|---|---|
| Version | 0.1 (Draft) |
| Status | For review |
| Scope | MVP + identified future requirements |
| Excludes | Database design, API design, implementation detail |

---

## 1. How to read this document

### 1.1 Requirement IDs

| Prefix | Meaning |
|---|---|
| `STK-` | Stakeholder |
| `FR-<MOD>-nn` | Functional requirement, module `<MOD>` |
| `NFR-<CAT>-nn` | Non-functional requirement |
| `BR-<DOM>-nn` | Business rule |
| `CON-nn` | Constraint |
| `ASM-nn` | Assumption in force (unconfirmed) |
| `OUT-nn` | Explicitly out of scope |
| `Q-nn` | Open question (see OPEN_QUESTIONS.md) |

### 1.2 Priority legend

| Code | Meaning |
|---|---|
| **P0** | MVP mandatory. MVP cannot ship without it. |
| **P1** | MVP desirable. First candidate for descoping. |
| **P2** | Post-MVP, release 2. |
| **P3** | Future / unscheduled. |

Requirements are written as "The system shall…". Wording does not imply a
particular UI, technology or data model.

---

## 2. Stakeholders

| ID | Stakeholder | Interest | Influence | Engagement |
|---|---|---|---|---|
| STK-01 | Passenger (individual traveller) | Fast search, fair price, guaranteed seat, easy refund | High | Usability testing, support feedback |
| STK-02 | Co-passengers / guardians | Correct names, ages, seats together | Medium | Booking flow review |
| STK-03 | Operator management (business owner) | Revenue, occupancy, brand trust | High | Sponsor, scope approval |
| STK-04 | Operations & scheduling | Accurate timetables, controllable changes | High | Timetable data ownership |
| STK-05 | Revenue / pricing | Fare integrity, no leakage, promotions | High | Fare policy approval |
| STK-06 | Station booking staff | Counter sales, assisted bookings | Medium | Counter workflow validation |
| STK-07 | Ticket examiners / conductors | Fast, offline-tolerant verification | High | Field pilot of verification |
| STK-08 | Customer support | Full booking context, ability to fix | High | Back-office requirements |
| STK-09 | Finance & accounts | Correct refunds, reconciliation, audit | High | Refund approval policy |
| STK-10 | Legal / compliance / audit | Consumer rights, privacy, retention | High | Policy sign-off |
| STK-11 | IT operations & security | Deployability, monitoring, security | Medium | NFR targets |
| STK-12 | Payment provider | Correct integration, low dispute rate | Medium | Contractual, technical |
| STK-13 | Notification providers | Deliverability, cost control | Low | Integration |
| STK-14 | Transport regulator | Licensing, reporting, accessibility | Medium | Compliance review |
| STK-15 | Product & engineering team | Clear, testable requirements | High | This document |
| STK-16 | Accessibility advocates | Inclusive booking and ticketing | Medium | Accessibility review |
| STK-17 | Marketing | Campaigns, conversion tracking | Low | Promotion requirements |
| STK-18 | Third-party resellers / OTAs | API access to inventory | Low (future) | Deferred, OUT-03 |

---

## 3. Functional requirements

### 3.1 Accounts and access (`ACC`)

| ID | Requirement | Pri |
|---|---|---|
| FR-ACC-01 | Register with email or mobile number and verify ownership via OTP or verification link. | P0 |
| FR-ACC-02 | Authenticate, maintain a session, log out, and reset a forgotten password securely. | P0 |
| FR-ACC-03 | Enforce role-based authorisation on every protected action, server-side. | P0 |
| FR-ACC-04 | Maintain a passenger profile: full name, date of birth or age, gender, contact details, optional ID document. | P0 |
| FR-ACC-05 | Store reusable co-passenger records for faster repeat booking. | P1 |
| FR-ACC-06 | Allow guest checkout without creating an account, retaining the booking against a verified contact. | P1 |
| FR-ACC-07 | Require multi-factor authentication for administrative and staff accounts. | P0 |
| FR-ACC-08 | Apply rate limiting, account lockout and password strength policy. | P0 |
| FR-ACC-09 | Support federated/social sign-in. | P3 |
| FR-ACC-10 | Allow a passenger to export or request deletion of their personal data. | P2 |

### 3.2 Train search (`SRCH`)

| ID | Requirement | Pri |
|---|---|---|
| FR-SRCH-01 | Search bookable trips by origin station, destination station and travel date. | P0 |
| FR-SRCH-02 | Return only trips that serve the origin before the destination on the same trip. | P0 |
| FR-SRCH-03 | Show per-result: train number and name, departure and arrival station and time (with day offset), duration, classes, fares and availability. | P0 |
| FR-SRCH-04 | Filter by departure time window, arrival time window, class and maximum fare. | P0 |
| FR-SRCH-05 | Sort by departure time, duration, fare and availability. | P1 |
| FR-SRCH-06 | Resolve station input via autocomplete on code, name and city. | P0 |
| FR-SRCH-07 | Suggest nearby or alternative stations when no direct service exists. | P1 |
| FR-SRCH-08 | Return connecting itineraries with one change. | P2 |
| FR-SRCH-09 | Support return-trip search in a single flow. | P2 |
| FR-SRCH-10 | Support multi-city itineraries. | P3 |
| FR-SRCH-11 | Guarantee that displayed availability is revalidated authoritatively at booking time. | P0 |
| FR-SRCH-12 | Support flexible-date search across a date range. | P3 |

### 3.3 Stations, routes and network (`RT`)

| ID | Requirement | Pri |
|---|---|---|
| FR-RT-01 | Maintain stations with unique code, name, city, coordinates, timezone and accessibility attributes. | P0 |
| FR-RT-02 | Maintain routes as ordered station sequences with cumulative distance and scheduled offsets. | P0 |
| FR-RT-03 | Validate route integrity: no duplicate stations, strictly increasing offsets, consistent distances, origin and terminus defined. | P0 |
| FR-RT-04 | Support multiple route variants per train, including direction (up/down). | P1 |
| FR-RT-05 | Support boarding and alighting at intermediate stations with segment-based pricing and inventory. | P0 |
| FR-RT-06 | Correctly represent overnight and multi-day journeys using day offsets, not ambiguous clock times. | P0 |
| FR-RT-07 | Mark stations or route sections as suspended with an effective period. | P2 |
| FR-RT-08 | Present a network or route map view. | P3 |
| FR-RT-09 | Import and export timetable data in a defined bulk format. | P2 |

### 3.4 Schedules and trips (`SCH`)

| ID | Requirement | Pri |
|---|---|---|
| FR-SCH-01 | Define recurring schedules: train, route, days of operation, and validity window. | P0 |
| FR-SCH-02 | Generate dated bookable trips from schedules for a configurable booking horizon. | P0 |
| FR-SCH-03 | Apply exceptions: extra trips, cancelled trips, diverted routes and temporary timetable changes. | P2 |
| FR-SCH-04 | Track trip status through a lifecycle (scheduled, boarding, departed, delayed, cancelled, completed). | P1 |
| FR-SCH-05 | Surface delay and status updates to affected passengers. | P2 |
| FR-SCH-06 | Define coach composition per trip: classes, coach count and seat counts. | P0 |
| FR-SCH-07 | Prevent a train from being scheduled on two overlapping trips. | P1 |
| FR-SCH-08 | Record platform and boarding point information per trip and station. | P2 |
| FR-SCH-09 | Support boarding-point change and chart preparation workflows. | P3 |

### 3.5 Seat inventory and reservation (`SEAT`)

| ID | Requirement | Pri |
|---|---|---|
| FR-SEAT-01 | Maintain sellable inventory per trip, class, coach and seat. | P0 |
| FR-SEAT-02 | Compute availability as inventory minus active holds minus confirmed allocations, per segment. | P0 |
| FR-SEAT-03 | Place a temporary hold on selected seats during checkout with a configurable expiry. | P0 |
| FR-SEAT-04 | Allocate seats atomically so that no seat is ever confirmed twice for the same trip and overlapping segment. | P0 |
| FR-SEAT-05 | Release holds automatically on expiry, payment failure or abandonment. | P0 |
| FR-SEAT-06 | Auto-assign seats when the passenger does not choose specific seats. | P0 |
| FR-SEAT-07 | Allow the passenger to choose specific seats from a seat map where the class supports it. | P1 |
| FR-SEAT-08 | Model seat attributes: window/aisle, lower/middle/upper, and category-restricted seats. | P2 |
| FR-SEAT-09 | Attempt to seat passengers of one booking together, and state clearly when it cannot. | P1 |
| FR-SEAT-10 | Support waitlist and reservation-against-cancellation behaviour. | P3 |
| FR-SEAT-11 | Support quota partitioning of inventory by passenger category. | P3 |
| FR-SEAT-12 | Allow authorised staff to reallocate or block a seat with a recorded reason. | P2 |
| FR-SEAT-13 | Resell a vacated segment of a seat when the original passenger alights earlier. | P2 |

### 3.6 Booking and passengers (`BOOK`)

| ID | Requirement | Pri |
|---|---|---|
| FR-BOOK-01 | Create a booking from a selected trip, class and passenger count. | P0 |
| FR-BOOK-02 | Capture per-passenger details and associate each passenger with a seat. | P0 |
| FR-BOOK-03 | Validate passenger data: age bounds, required ID format, no duplicate passenger on the same booking. | P0 |
| FR-BOOK-04 | Capture contact details used for ticket delivery and service messages. | P0 |
| FR-BOOK-05 | Present a booking summary with a full, itemised fare breakdown before payment. | P0 |
| FR-BOOK-06 | Enforce an explicit booking state machine (draft, pending payment, confirmed, cancelled, expired, refunded). | P0 |
| FR-BOOK-07 | Make booking submission idempotent so a retry cannot create a duplicate booking or duplicate charge. | P0 |
| FR-BOOK-08 | Enforce a configurable maximum number of passengers per booking. | P0 |
| FR-BOOK-09 | Generate a unique, non-reusable PNR for every confirmed booking. | P0 |
| FR-BOOK-10 | Allow a passenger to retrieve booking history and booking detail by PNR plus verified contact. | P0 |
| FR-BOOK-11 | Prevent booking after a configurable cut-off before departure. | P0 |
| FR-BOOK-12 | Modify an existing booking (date, class, passengers) with fare difference handling. | P3 |
| FR-BOOK-13 | Support group and bulk bookings above the standard passenger limit. | P3 |
| FR-BOOK-14 | Offer alternative trips or waitlist when the requested class is unavailable. | P3 |
| FR-BOOK-15 | Retain an abandoned booking long enough for the passenger to resume, without holding seats indefinitely. | P1 |

### 3.7 Fares and pricing (`FARE`)

| ID | Requirement | Pri |
|---|---|---|
| FR-FARE-01 | Maintain fare rules by route segment, class and passenger category. | P0 |
| FR-FARE-02 | Calculate the journey fare including taxes, fees and defined rounding rules. | P0 |
| FR-FARE-03 | Bind every fare to a version with an effective date range. | P0 |
| FR-FARE-04 | Quote a fare that remains valid for at least the duration of the seat hold. | P1 |
| FR-FARE-05 | Apply passenger concessions (child, senior, accessibility) where configured. | P1 |
| FR-FARE-06 | Distinguish refundable and non-refundable fare types. | P1 |
| FR-FARE-07 | Apply promotional codes with usage limits and validity windows. | P2 |
| FR-FARE-08 | Support demand-based or time-based fare variation. | P3 |
| FR-FARE-09 | Display fares tax-inclusive or tax-exclusive consistently per configured policy. | P0 |

### 3.8 Payments (`PAY`)

| ID | Requirement | Pri |
|---|---|---|
| FR-PAY-01 | Create a payment for a booking through a supported payment gateway. | P0 |
| FR-PAY-02 | Determine the payable amount server-side from the authoritative booking, never from client input. | P0 |
| FR-PAY-03 | Redirect or hand off to the gateway's hosted payment surface. | P0 |
| FR-PAY-04 | Verify payment outcome through signed gateway notification and authoritative status lookup. | P0 |
| FR-PAY-05 | Handle success, failure, timeout, pending and duplicate-notification outcomes without double-processing. | P0 |
| FR-PAY-06 | Confirm the booking only after verified successful payment. | P0 |
| FR-PAY-07 | Release held seats and expire the booking automatically when payment does not succeed within the hold window. | P0 |
| FR-PAY-08 | Support card and at least one local payment method appropriate to the market. | P0 |
| FR-PAY-09 | Issue a receipt or invoice for every successful payment. | P1 |
| FR-PAY-10 | Support additional methods such as wallets, bank transfer or UPI where the market requires. | P1 |
| FR-PAY-11 | Produce a reconciliation report matching gateway settlements to bookings. | P2 |
| FR-PAY-12 | Support chargeback and dispute tracking. | P2 |
| FR-PAY-13 | Allow tokenised saved payment methods. | P2 |
| FR-PAY-14 | Support partial payment, pay-later or instalments. | P3 |

### 3.9 Ticket issuance and verification (`TKT`)

| ID | Requirement | Pri |
|---|---|---|
| FR-TKT-01 | Issue one ticket per passenger per booking on confirmed payment, with a unique ticket identifier. | P0 |
| FR-TKT-02 | Deliver the ticket to the passenger by email, SMS link and account view, and allow PDF download. | P0 |
| FR-TKT-03 | Embed a machine-readable code carrying a signed, tamper-evident ticket reference. | P0 |
| FR-TKT-04 | Provide a verification lookup by ticket identifier, PNR, or scanned code, returning trip, date, coach, seat, passenger name and validity status. | P0 |
| FR-TKT-05 | Record a ticket as used when validated, and flag any subsequent validation attempt for the same trip. | P0 |
| FR-TKT-06 | Log every verification attempt with actor, device, timestamp and outcome. | P0 |
| FR-TKT-07 | Support verification when connectivity is intermittent or absent, using a pre-synchronised manifest or offline-verifiable code. | P2 |
| FR-TKT-08 | Support manual verification fallback using PNR and passenger identification when the code cannot be read. | P0 |
| FR-TKT-09 | Reissue or reprint a ticket without creating a second entitlement. | P1 |
| FR-TKT-10 | Provide a documented procedure and audit trail for invalid, forged or duplicated tickets. | P1 |
| FR-TKT-11 | Integrate with station gate scanning hardware. | P3 |
| FR-TKT-12 | Support ticket transfer or passenger name change. | P3 |

### 3.10 Cancellation (`CAN`)

| ID | Requirement | Pri |
|---|---|---|
| FR-CAN-01 | Allow the booking owner to cancel a confirmed booking from their account or via PNR lookup. | P0 |
| FR-CAN-02 | Evaluate the applicable cancellation policy by fare type and time remaining before departure. | P0 |
| FR-CAN-03 | Show the cancellation charge and expected refund before the passenger confirms. | P0 |
| FR-CAN-04 | Cancel an entire booking. | P0 |
| FR-CAN-05 | Cancel selected passengers within a booking. | P1 |
| FR-CAN-06 | Release the cancelled seats back to availability immediately. | P0 |
| FR-CAN-07 | Refuse cancellation after the configured cut-off and explain why. | P0 |
| FR-CAN-08 | Issue a cancellation confirmation with reference and refund status. | P0 |
| FR-CAN-09 | Support operator-initiated cancellation of a trip, triggering passenger notification and full refund eligibility. | P2 |
| FR-CAN-10 | Allow authorised staff to cancel on a passenger's behalf, with reason and audit. | P2 |
| FR-CAN-11 | Apply a defined no-show policy. | P2 |

### 3.11 Refunds (`REF`)

| ID | Requirement | Pri |
|---|---|---|
| FR-REF-01 | Create a refund record for every cancellation that carries a refundable amount. | P0 |
| FR-REF-02 | Refund to the original payment instrument by default. | P0 |
| FR-REF-03 | Expose refund status and expected completion time to the passenger and support. | P0 |
| FR-REF-04 | Prevent duplicate refunds for the same cancellation. | P0 |
| FR-REF-05 | Submit refunds to the gateway and reconcile their final state. | P0 |
| FR-REF-06 | Route refunds above a configured threshold, or outside policy, to manual approval. | P2 |
| FR-REF-07 | Provide a refund ledger view for finance. | P1 |
| FR-REF-08 | Support refund as account credit or wallet balance. | P3 |
| FR-REF-09 | Support goodwill compensation independent of cancellation. | P3 |

### 3.12 Administration (`ADM`)

| ID | Requirement | Pri |
|---|---|---|
| FR-ADM-01 | Manage stations, routes, schedules and trips through the back office. | P0 |
| FR-ADM-02 | Manage trains and coach composition. | P0 |
| FR-ADM-03 | Manage fare rules, cancellation policy and refund policy versions. | P0 |
| FR-ADM-04 | Create, deactivate and assign roles to user accounts. | P0 |
| FR-ADM-05 | Search and inspect any booking, with sensitive fields masked by default. | P0 |
| FR-ADM-06 | Configure operational settings: hold duration, passenger limits, booking cut-off, booking horizon. | P0 |
| FR-ADM-07 | View an operations dashboard of sales, occupancy, cancellations and refunds. | P1 |
| FR-ADM-08 | Export reports as CSV or equivalent. | P1 |
| FR-ADM-09 | View the audit trail of privileged actions. | P1 |
| FR-ADM-10 | Approve or reject exception refunds and price overrides. | P2 |
| FR-ADM-11 | Manage notification templates and channel settings. | P2 |
| FR-ADM-12 | Import bulk timetable and fare data. | P2 |
| FR-ADM-13 | Receive operational alerts for failed payments, stuck bookings and inventory anomalies. | P2 |

### 3.13 Notifications (`NTF`)

| ID | Requirement | Pri |
|---|---|---|
| FR-NTF-01 | Notify the passenger on booking confirmation with ticket details. | P0 |
| FR-NTF-02 | Notify on cancellation, refund initiation and refund completion. | P0 |
| FR-NTF-03 | Notify on payment failure with a clear next step. | P1 |
| FR-NTF-04 | Notify on schedule change, delay or trip cancellation. | P2 |
| FR-NTF-05 | Send a pre-departure reminder. | P2 |
| FR-NTF-06 | Honour channel preferences and opt-out where legally permitted. | P2 |
| FR-NTF-07 | Track delivery status and retry failed notifications. | P1 |

### 3.14 Audit, compliance and reporting (`AUD`, `RPT`)

| ID | Requirement | Pri |
|---|---|---|
| FR-AUD-01 | Record an immutable audit entry for privileged and financial actions. | P0 |
| FR-AUD-02 | Make audit records tamper-evident and retained per policy. | P1 |
| FR-AUD-03 | Log access to personal data. | P2 |
| FR-AUD-04 | Enforce configured data retention and deletion schedules. | P2 |
| FR-RPT-01 | Report daily sales by trip, class and channel. | P1 |
| FR-RPT-02 | Report occupancy per trip. | P1 |
| FR-RPT-03 | Report cancellations and refunds with ageing. | P1 |
| FR-RPT-04 | Report revenue by route and class over time. | P2 |
| FR-RPT-05 | Provide a data feed for external business intelligence. | P3 |

---

## 4. Non-functional requirements

> All numeric targets are placeholders pending Q-52, Q-53, Q-54, Q-55, Q-62.
> "Proposed" values must be ratified before they become acceptance criteria.

### 4.1 Performance

| ID | Requirement | Proposed target |
|---|---|---|
| NFR-PERF-01 | Search results return within acceptable latency at p95. | ≤ 1.5 s |
| NFR-PERF-02 | Availability check and hold placement complete quickly. | ≤ 1 s |
| NFR-PERF-03 | Payment confirmation to ticket issuance is fast. | ≤ 5 s |
| NFR-PERF-04 | Ticket verification responds quickly on a staff device. | ≤ 1 s |
| NFR-PERF-05 | Initial page load is acceptable on mid-range mobile over 4G. | ≤ 3 s |

### 4.2 Scalability and capacity

| ID | Requirement |
|---|---|
| NFR-SCL-01 | Sustain peak concurrent booking sessions without degradation beyond targets. |
| NFR-SCL-02 | Scale horizontally for stateless components; inventory remains strongly consistent. |
| NFR-SCL-03 | Support the configured booking horizon of dated trips without performance loss. |
| NFR-SCL-04 | Handle seasonal peaks several times average load. |

### 4.3 Availability and resilience

| ID | Requirement |
|---|---|
| NFR-AVL-01 | Booking and payment paths meet a defined uptime target (proposed 99.9% monthly). |
| NFR-AVL-02 | Search may degrade gracefully (cached results, read-only) without blocking active checkouts. |
| NFR-AVL-03 | Planned maintenance is announced and scheduled outside peak booking windows. |
| NFR-AVL-04 | Defined RPO and RTO for booking, payment and ticket data. |
| NFR-AVL-05 | No single point of failure in the booking path. |

### 4.4 Data integrity and correctness

| ID | Requirement |
|---|---|
| NFR-DAT-01 | A seat shall never be confirmed to two passengers for overlapping segments. |
| NFR-DAT-02 | Financial state changes are transactional and idempotent. |
| NFR-DAT-03 | Every money movement is traceable to a booking, passenger and actor. |
| NFR-DAT-04 | Inventory counts reconcile exactly with confirmed bookings and active holds. |
| NFR-DAT-05 | Ticket verification must fail closed on ambiguity, never validate a doubtful ticket as valid. |

### 4.5 Security

| ID | Requirement |
|---|---|
| NFR-SEC-01 | All traffic over TLS; encryption at rest for personal and financial data. |
| NFR-SEC-02 | No storage of raw card data; payment tokenisation delegated to the gateway. |
| NFR-SEC-03 | Authorisation enforced server-side on every request, not only in the UI. |
| NFR-SEC-04 | Protection against the OWASP Top 10, including injection, broken access control and SSRF. |
| NFR-SEC-05 | Rate limiting and bot mitigation on search, booking and verification endpoints. |
| NFR-SEC-06 | Secrets managed outside source control with rotation. |
| NFR-SEC-07 | Dependency and vulnerability scanning in the delivery pipeline. |
| NFR-SEC-08 | Signed, expiring ticket codes that cannot be forged or reused. |

### 4.6 Privacy and compliance

| ID | Requirement |
|---|---|
| NFR-PRV-01 | Collect only the personal data needed for booking, ticketing and legal obligations. |
| NFR-PRV-02 | Obtain and record consent where required. |
| NFR-PRV-03 | Honour data subject access, correction and deletion requests subject to legal retention. |
| NFR-PRV-04 | Define and enforce retention periods for bookings, tickets, payments and logs. |
| NFR-PRV-05 | Produce tax-compliant invoices per jurisdiction. |
| NFR-PRV-06 | Publish accessible terms, cancellation policy and privacy notice. |

### 4.7 Usability and accessibility

| ID | Requirement |
|---|---|
| NFR-UX-01 | Complete a booking from search to payment in a short, linear flow. |
| NFR-UX-02 | Meet WCAG 2.1 AA for all passenger-facing and staff-facing screens. |
| NFR-UX-03 | Be fully operable by keyboard and screen reader. |
| NFR-UX-04 | Error messages state what went wrong and what to do next. |
| NFR-UX-05 | Never lose entered passenger data on a recoverable error. |
| NFR-UX-06 | Display all times unambiguously with station and day offset. |

### 4.8 Compatibility and localisation

| ID | Requirement |
|---|---|
| NFR-CMP-01 | Support current versions of major mobile and desktop browsers. |
| NFR-CMP-02 | Be responsive from small phone to desktop widths. |
| NFR-CMP-03 | Support local language and currency, with numbers, dates and names formatted correctly. |
| NFR-CMP-04 | Display times in the station's local timezone while storing them unambiguously. |

### 4.9 Maintainability and operability

| ID | Requirement |
|---|---|
| NFR-MNT-01 | Automated tests cover critical booking, payment, refund and verification paths. |
| NFR-MNT-02 | CI/CD with repeatable deployments and rollback. |
| NFR-MNT-03 | Structured logging, metrics and tracing across the booking path. |
| NFR-MNT-04 | Alerting on failed payments, stuck bookings, inventory anomalies and verification errors. |
| NFR-MNT-05 | Configuration changes (fares, policies, limits) require no code deployment. |
| NFR-MNT-06 | Backups are tested by periodic restore drills. |

---

## 5. Business rules

| ID | Rule | Status |
|---|---|---|
| BR-BOOK-01 | A seat is reserved only after verified successful payment. | Proposed |
| BR-BOOK-02 | Holds expire after a configurable window (proposed 10 minutes). | Proposed (Q-22) |
| BR-BOOK-03 | Maximum passengers per booking is configurable (proposed 6). | Proposed (Q-17) |
| BR-BOOK-04 | Booking closes a configurable interval before departure (proposed 30 minutes). | Proposed (Q-21) |
| BR-BOOK-05 | A passenger may hold only one active ticket for the same trip and overlapping segment. | Proposed |
| BR-BOOK-06 | A PNR is unique, never reused and never reassigned. | Proposed |
| BR-BOOK-07 | The passenger must carry identification matching the ticket when required. | Proposed (Q-16, Q-38) |
| BR-SEAT-01 | A seat may be allocated to at most one booking per trip and overlapping segment. | Firm |
| BR-SEAT-02 | Released or expired seats return to availability immediately. | Firm |
| BR-SEAT-03 | MVP does not permit overbooking. | Proposed (Q-11) |
| BR-FARE-01 | Fare is determined by served segment, class, passenger category and effective fare version. | Proposed |
| BR-FARE-02 | The quoted fare is locked for the duration of the hold. | Proposed |
| BR-FARE-03 | Fare and fee amounts are authoritative on the server and shown itemised to the passenger. | Firm |
| BR-PAY-01 | A booking becomes confirmed only on verified successful payment. | Firm |
| BR-PAY-02 | The gateway's authoritative status, not the browser redirect, determines payment outcome. | Firm |
| BR-PAY-03 | A payment notification is processed at most once. | Firm |
| BR-PAY-04 | No raw card data is stored, logged or transmitted through the platform. | Firm |
| BR-CAN-01 | Cancellation is permitted only before the configured cut-off. | Proposed |
| BR-CAN-02 | Refund amount is computed from fare rules, time before departure and applicable charges. | Proposed |
| BR-CAN-03 | Refund slabs are a business decision and must be published before launch. | Open (Q-41) |
| BR-CAN-04 | Cancelled seats are released immediately and may be resold. | Firm |
| BR-REF-01 | Refunds return to the original payment instrument unless policy states otherwise. | Proposed (Q-43) |
| BR-REF-02 | A refund is issued at most once per cancelled entitlement. | Firm |
| BR-REF-03 | Refund completion timelines are stated to the passenger at cancellation. | Proposed (Q-33) |
| BR-TKT-01 | A ticket is valid only for the booked trip, date, segment, coach and seat. | Firm |
| BR-TKT-02 | A ticket is used once; a second validation for the same trip is flagged, not silently accepted. | Firm |
| BR-TKT-03 | Verification must remain possible through manual PNR lookup when the code cannot be scanned. | Firm |
| BR-TKT-04 | A cancelled or refunded ticket is invalid for travel. | Firm |
| BR-ADM-01 | A published timetable change affecting sold tickets requires passenger notification and a refund or rebooking option. | Firm |
| BR-ADM-02 | Every privileged change requires an actor, timestamp and reason in the audit log. | Firm |
| BR-ADM-03 | Refund approval is separated from refund initiation where policy requires. | Proposed (Q-44) |
| BR-ADM-04 | Fare and policy changes apply only from their effective date and never retroactively to confirmed bookings. | Firm |
| BR-DATA-01 | Personal data is retained only as long as operationally or legally required. | Proposed (Q-50) |
| BR-OPS-01 | Timetable times are stored unambiguously and displayed in station-local time with day offsets. | Firm |

---

## 6. Constraints

| ID | Constraint | Type |
|---|---|---|
| CON-01 | Greenfield build; no legacy data migration is assumed. | Delivery |
| CON-02 | Must work on mobile web and desktop web; native apps not assumed for MVP. | Technical |
| CON-03 | Payment capability depends on gateway selection and market. | External |
| CON-04 | PCI scope must be minimised via hosted payment surfaces. | Regulatory |
| CON-05 | Invoicing and tax treatment depend on jurisdiction. | Regulatory |
| CON-06 | Currency, language and tax regime are undecided. | Business |
| CON-07 | MVP assumes staff use their own browser-capable devices for verification; no hardware procurement. | Technical |
| CON-08 | Team size, budget and delivery date are not yet defined. | Delivery |
| CON-09 | Deployment region and data residency are undecided. | Regulatory |
| CON-10 | Real-time availability requires strongly consistent inventory; eventual consistency is unacceptable for seats. | Technical |
| CON-11 | SMS and email delivery incur third-party cost and deliverability risk. | External |
| CON-12 | Identity verification is optional and depends on legal requirements. | Regulatory |
| CON-13 | Accessibility obligations depend on jurisdiction and are not yet confirmed. | Regulatory |
| CON-14 | Peak seasonality (holidays, festivals) can multiply load several-fold. | Operational |
| CON-15 | The platform does not operate trains; disruption handling is a dependency, not a capability. | Business |

---

## 7. System boundary summary

| Concern | The system does | The system does not |
|---|---|---|
| Trains | Model services, schedules and trips | Operate, dispatch or maintain trains |
| Seats | Allocate, hold and release inventory | Physically assign berths on board |
| Fares | Calculate and apply policy | Set commercial fare strategy unilaterally |
| Payments | Orchestrate, verify, record | Process cards or hold settlement funds |
| Tickets | Issue, sign, verify, invalidate | Enforce boarding physically |
| Refunds | Decide amount, request, track | Move money or settle bank transfers |
| Notifications | Compose and dispatch requests | Guarantee delivery by third parties |
| Identity | Store declared identity data | Authenticate government identity documents |

---

## 8. Explicitly out of scope

| ID | Excluded | Note |
|---|---|---|
| OUT-01 | Train operations, crew rostering, signalling, safety systems | Different domain |
| OUT-02 | On-board food, luggage or ancillary commerce | Future, if ever |
| OUT-03 | Third-party reseller / OTA APIs | Deferred (STK-18) |
| OUT-04 | Loyalty points and rewards | Future |
| OUT-05 | Physical gate hardware and turnstiles | Deferred |
| OUT-06 | Statutory accounting ledger | Integration only |
| OUT-07 | Native iOS / Android apps | Deferred |
| OUT-08 | Multi-operator marketplace settlement | Deferred (Q-01) |
| OUT-09 | Freight and cargo booking | Out of domain |
| OUT-10 | Real-time GPS train tracking | Future |

---

## 9. Assumptions in force (unconfirmed)

| ID | Assumption | Question |
|---|---|---|
| ASM-01 | A single railway operator owns the inventory. | Q-01 |
| ASM-02 | The project is a real commercial system, not a demo. | Q-02 |
| ASM-03 | One currency and one primary language at launch. | Q-03 |
| ASM-04 | Segment-based inventory is required. | Q-09 |
| ASM-05 | No overbooking or waitlist in MVP. | Q-11 |
| ASM-06 | Seat auto-assignment is acceptable when the passenger does not choose. | Q-12 |
| ASM-07 | Guest checkout is desirable but not mandatory. | Q-15 |
| ASM-08 | Refund to original instrument only. | Q-43 |
| ASM-09 | Manual verification fallback is acceptable for MVP. | Q-36 |
| ASM-10 | System-driven generation of dated trips from schedules is acceptable. | Q-13 |

Every assumption above is a placeholder, not an agreement.
