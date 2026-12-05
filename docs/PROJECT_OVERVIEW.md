# Railway Express — Project Overview

| Field | Value |
|---|---|
| Document | Project Overview |
| Version | 0.1 (Draft — discovery) |
| Status | For review |
| Owner | Product Owner (TBD) |
| Last updated | 2026-12-02 |
| Related | REQUIREMENTS.md, USER_ROLES.md, MVP_SCOPE.md, OPEN_QUESTIONS.md |

> **Draft notice.** This document describes an *intended* system. Items marked
> *(provisional)* are working assumptions, not agreed decisions. Every unresolved
> item is tracked in `OPEN_QUESTIONS.md`.

---

## 1. Purpose of this document

Give every stakeholder one shared, plain-language description of what Railway
Express is, who it serves, what it owns, and where its responsibilities stop —
before any technical design begins.

## 2. What the product is

Railway Express is a railway ticket booking and validation platform. It lets a
traveller find a train between two stations on a date, see routes, schedules and
fares, reserve seats, pay, receive a verifiable ticket, and cancel with a refund
where the fare rules allow. It gives railway staff the tools to publish
timetables and fares, manage inventory, verify tickets at boarding, handle
exceptions, and report on sales.

It is **not** the railway itself. The system does not operate trains, control
signalling, or staff stations. It is the commercial and validation layer around
a rail service.

## 3. Problem statement

Proposed framing *(provisional — confirm in Q-01, Q-02)*:

- Passengers cannot reliably discover, compare and reserve seats across the
  network without queueing or phoning.
- Manual or semi-manual seat allocation causes double-booking, lost revenue and
  disputes at boarding.
- Refunds and cancellations are slow, inconsistently applied and hard to audit.
- Ticket validation at boarding is informal, so fraud and fare evasion are hard
  to prove.
- Management lacks a trustworthy view of occupancy, revenue and refunds.

## 4. Business goals

| ID | Goal | Measure (proposed, TBD) |
|---|---|---|
| BG-1 | Let passengers self-serve end-to-end | ≥ X% of bookings completed online |
| BG-2 | Eliminate double-booked seats | 0 confirmed double allocations per period |
| BG-3 | Reduce refund turnaround | Refund initiated ≤ N hours after cancellation |
| BG-4 | Make boarding validation trustworthy | ≥ X% of boardings scanned/verified |
| BG-5 | Produce an auditable financial trail | 100% of money movements traceable |
| BG-6 | Reduce counter/phone load | X% reduction in assisted bookings |

> Numeric targets are intentionally blank until Q-52 and Q-63 are answered.

## 5. Scope at a glance

**Core (MVP):** search → availability → seat hold → passenger details → payment →
ticket issuance → ticket verification → cancellation → refund → administration of
network, schedules, inventory, fares and users.

**Deliberately deferred:** waitlists, dynamic pricing, loyalty, multi-operator
marketplace, mobile native apps, agent/OTA APIs, offline verification, ancillary
sales.

See `MVP_SCOPE.md` for the full split.

## 6. System context

### 6.1 Human actors

| Actor | Relationship to system |
|---|---|
| Guest visitor | Searches without an account |
| Registered passenger | Books, pays, cancels, holds tickets |
| Ticket examiner / conductor | Verifies tickets on board or at gates |
| Support agent | Resolves booking and refund issues |
| Operations / scheduling staff | Publishes and maintains timetables |
| Pricing / revenue staff | Maintains fares and policies |
| Finance / refund officer | Approves and reconciles refunds |
| Administrator | Manages users, roles, configuration |
| Auditor | Read-only access to logs and reports |

### 6.2 External systems

| System | Direction | Purpose | Status |
|---|---|---|---|
| Payment gateway | Out/in | Authorise, capture, refund | Provider TBD (Q-27) |
| Email / SMS provider | Out | Ticket and status notifications | TBD |
| Identity / ID verification | Out | Validate passenger identity documents | Optional (Q-16) |
| Accounting / ERP | Out | Revenue and refund posting | TBD |
| Scanner / gate hardware | In | Ticket scans at stations | TBD (Q-34, Q-35) |
| Mapping / geocoding | Out | Station search, nearby stations | Optional |

### 6.3 Context diagram

```
                        ┌──────────────────────────────┐
   Passenger ──────────▶│                              │◀────────── Administrator
   (web / mobile web)   │      RAILWAY EXPRESS         │            (admin console)
                        │      PLATFORM                │
   Ticket examiner ────▶│                              │◀────────── Support / Finance
   (staff device)       │                              │            (back office)
                        └───────┬──────────┬───────────┘
                                │          │
              ┌─────────────────┘          └──────────────────┐
              ▼                                               ▼
      Payment gateway                          Notification / ID / Accounting
      (authorise, capture, refund)             (email, SMS, verification, ledger)
```

## 7. System boundary

### 7.1 Inside the boundary (the system is responsible for)

- Passenger identity within the platform and access control.
- Train, route, station, schedule and trip data (the timetable of record).
- Seat inventory, holds and allocation.
- Fare calculation and fare policy application.
- Booking lifecycle and booking records.
- Payment orchestration and reconciliation *records*.
- Ticket issuance, ticket identity and ticket verification decisions.
- Cancellation policy evaluation and refund calculation.
- Refund requests and their lifecycle (execution delegated to gateway).
- Notification orchestration (delivery delegated to providers).
- Administrative configuration, audit logging and operational reporting.

### 7.2 Outside the boundary (dependencies, not owned)

- Physical train operation, punctuality and disruption response.
- Signalling, dispatch and safety systems.
- Station infrastructure, gates and staffing.
- Card network processing and settlement (gateway owns).
- Actual delivery of email/SMS.
- Government identity databases.
- Statutory accounting books and tax filing.
- Payroll, HR, procurement.
- Loyalty programme economics (future).

### 7.3 Boundary rules

1. The platform never stores raw card data (see BR-PAY-04).
2. The platform is the authority on *seat allocation*; the gateway is the
   authority on *payment status*.
3. The platform records refunds it has decided; it does not move money itself.
4. Timetable data entering the platform is authoritative once published, and
   changes after sale trigger passenger obligations (BR-ADM-01).

## 8. Domain vocabulary

Ambiguous terms are the most common source of rework in ticketing systems. These
definitions are binding for all project documents.

| Term | Meaning in this project |
|---|---|
| **Station** | A physical stop with a unique code, name and timezone. |
| **Route** | An ordered sequence of stations with cumulative distance and scheduled offsets. |
| **Schedule** | A recurring service definition: train + route + days of operation + validity window. |
| **Trip** | One dated, bookable instance generated from a schedule (e.g. the 07:15 on 14 Mar). |
| **Leg / Segment** | Travel between two consecutive or non-consecutive stations on a trip. |
| **Journey** | What the passenger buys; may span one trip (MVP) or several (future). |
| **Class** | Service tier with its own coach type and fare basis. |
| **Coach** | A physical vehicle with a fixed seat layout. |
| **Seat / Berth** | A uniquely identifiable place within a coach for a trip segment. |
| **Inventory** | The set of sellable seats for a trip, class and segment. |
| **Hold** | A temporary, expiring claim on a seat before payment. |
| **Booking** | A commercial record: passengers, trip, seats, fare, payment, status. |
| **PNR** | The passenger-facing reference that identifies a booking. |
| **Ticket** | The per-passenger, per-seat entitlement derived from a booking. |
| **Fare** | The priced amount for a journey under a fare rule version. |
| **Quota** | A ring-fenced portion of inventory for a passenger category. |
| **Verification** | The act of confirming a ticket is valid for a specific trip and has not been used. |
| **Refund** | A monetary reversal owed to the passenger under cancellation rules. |

## 9. Operating model (provisional)

- One operator owns the trains, inventory and fares *(confirm Q-01)*.
- Sales are direct-to-passenger through web and mobile web *(confirm Q-02, Q-06)*.
- Seat allocation is system-driven with optional passenger seat choice
  *(confirm Q-12)*.
- No overbooking in the first release *(confirm Q-11)*.
- One currency, one primary language at launch *(confirm Q-03)*.

## 10. Constraints and dependencies

Summarised here; full register in `REQUIREMENTS.md` §6.

- Greenfield build, no legacy migration.
- Payment capability is entirely dependent on gateway selection.
- Real-time availability requires a strongly consistent inventory store.
- Ticket verification must remain usable in low-connectivity station environments
  *(confirm Q-36)*.
- Regulatory obligations (tax invoicing, consumer refund rights, privacy) depend
  on jurisdiction *(Q-03, Q-56)*.

## 11. Key risks

| ID | Risk | Impact | Mitigation direction |
|---|---|---|---|
| RK-1 | Seat double-allocation under concurrency | Lost trust, refunds, support load | Atomic allocation, holds, idempotency |
| RK-2 | Payment succeeds but booking fails | Charged passenger, no seat | Compensating flow + auto-refund (Q-25) |
| RK-3 | Refund policy undefined or contested | Legal exposure, disputes | Define slabs with finance/legal (Q-41) |
| RK-4 | Ticket fraud / screenshot reuse | Revenue loss | Single-use verification, signed QR (Q-40) |
| RK-5 | Timetable changes after sales | Mass rebooking | Notification + refund option (BR-ADM-01) |
| RK-6 | Peak load around holidays | Outage at worst moment | Load targets + queueing (Q-52) |
| RK-7 | Scope creep into marketplace features | Delay | Explicit MVP cut line |

## 12. Success measures (TBD)

Search-to-booking conversion, booking completion time, payment failure rate,
double-allocation incidents, refund cycle time, verification rate at boarding,
support contacts per 1,000 bookings, availability against target.

## 13. Related documents

- `REQUIREMENTS.md` — stakeholders, FR/NFR, business rules, constraints, boundary
- `USER_ROLES.md` — role catalogue and permission matrix
- `MVP_SCOPE.md` — MVP definition, journeys, milestones, roadmap
- `OPEN_QUESTIONS.md` — unresolved decisions and current assumptions
