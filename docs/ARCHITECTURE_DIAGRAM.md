# Railway Express — Architecture Diagrams

| Field | Value |
|---|---|
| Version | 0.2 (Draft) |
| Status | For review |
| Companion | SYSTEM_ARCHITECTURE.md |
| Notation | C4-inspired, drawn with Mermaid |

> **0.2 (2026-12-05).** Deployment diagrams show Vercel hosting and scheduled
> jobs instead of a resident worker. Domain and module diagrams are unchanged.
> See ADR-021 – ADR-023.

> Diagrams are explanatory, not a specification. If a diagram and
> `SYSTEM_ARCHITECTURE.md` disagree, the text governs and the diagram is fixed.

---

## 1. System context

Who uses the system and what it depends on.

```mermaid
flowchart TB
    passenger["Passenger / Guest"]
    examiner["Ticket Examiner"]
    support["Support Agent"]
    ops["Operations Staff"]
    finance["Finance / Refund Officer"]
    admin["Administrator"]

    subgraph platform["Railway Express"]
        web["Web Application<br/>Next.js"]
        api["REST API<br/>Express"]
        jobs["Scheduled Jobs"]
        db[("MongoDB<br/>Replica Set")]
    end

    gateway["Payment Gateway"]
    email["Email Provider"]
    sms["SMS Provider"]
    idv["Identity Verification<br/>optional"]
    ledger["Accounting / ERP<br/>optional"]

    passenger --> web
    examiner --> web
    support --> web
    ops --> web
    finance --> web
    admin --> web

    web --> api
    api --> db
    jobs --> db

    api --> gateway
    api --> idv
    jobs --> email
    jobs --> sms
    jobs --> ledger

    gateway -. "webhooks" .-> api
```

**Reading the diagram.** The web application is the only browser-facing surface.
The API is reachable only through the same site; it has no separate public
hostname. Jobs have no ingress at all. Payment is the one external system that
calls back into the platform, and it does so through a signature-verified
webhook.

---

## 2. Container view

```mermaid
flowchart LR
    browser["Browser"]

    subgraph edge["Vercel Edge"]
        proxy["Routing + TLS<br/>rate limits"]
    end

    subgraph app["Application Plane"]
        next["Next.js Web<br/>SSR + client"]
        api["Express API<br/>/api/v1"]
        jobs["Jobs<br/>scheduled functions"]
    end

    subgraph data["Data Plane"]
        mongo[("MongoDB Primary")]
        secondary[("MongoDB Secondaries")]
        redis[("Redis<br/>optional")]
    end

    subgraph external["External Services"]
        gw["Payment Gateway"]
        mail["Email"]
        sms["SMS"]
    end

    browser --> proxy
    proxy -->|"/"| next
    proxy -->|"/api"| api
    next -->|"same-site fetch"| api
    api --> mongo
    api -. "reference + reporting reads" .-> secondary
    jobs --> mongo
    api -. "rate limit, cache" .-> redis
    jobs -. "leases" .-> mongo
    api --> gw
    gw -. "signed webhook" .-> api
    jobs --> mail
    jobs --> sms
```

**Key point.** The browser sees one site. `/api` is first-party, so there is no
CORS and the session cookie stays `SameSite=Lax`. The API and jobs are separate
Vercel deployments, not separate backend services.

---

## 3. Backend module map

A modular monolith: one backend application, hard internal boundaries.

```mermaid
flowchart TB
    subgraph api["Express API process"]
        identity["Identity & Access"]
        network["Network & Timetable"]
        inventory["Inventory & Seating"]
        pricing["Pricing"]
        booking["Booking"]
        payments["Payments"]
        ticketing["Ticketing"]
        refunds["Cancellation & Refunds"]
        notifications["Notifications"]
        reporting["Administration & Reporting"]
        audit["Audit"]
        platform["Platform / Shared Kernel"]
    end

    booking --> inventory
    booking --> pricing
    booking --> payments
    refunds --> booking
    refunds --> payments
    ticketing --> booking
    ticketing --> inventory
    inventory --> network
    reporting -. "read models" .-> audit
    notifications -. "events" .-> platform
    audit -. "events" .-> platform

    platform --> identity
```

**Dependency rules.**

| Allowed | Forbidden |
|---|---|
| Booking → Inventory, Pricing, Payments | Inventory → Booking |
| Refunds → Booking, Payments | Booking → Ticketing |
| Ticketing → Booking, Inventory | Any module → another's database |
| Inventory → Network (reference data) | Domain → framework or driver |

---

## 4. Frontend route groups

```mermaid
flowchart TB
    root["Next.js App"]

    pub["(public)<br/>search, trip, seat, checkout"]
    acct["(account)<br/>bookings, tickets, refunds"]
    staff["(staff)<br/>scan, manifest, verify"]
    admin["(admin)<br/>timetable, fares, users, reports"]

    root --> pub
    root --> acct
    root --> staff
    root --> admin

    pub -. "guest allowed" .-> pubapi["Public API"]
    acct -. "passenger auth" .-> acctapi["Passenger API"]
    staff -. "staff auth + MFA" .-> staffapi["Staff API"]
    admin -. "admin auth + MFA + step-up" .-> adminapi["Admin API"]
```

**Why one app.** Shared design system, one deployment, one cookie domain. The
route groups are the seam along which the app can be split later.

---

## 5. Deployment topology

```mermaid
flowchart TB
    subgraph internet["Internet"]
        users["Users"]
        pgw["Payment Gateway"]
    end

    subgraph vercel["Vercel (one site)"]
        edge["Edge routing<br/>TLS, firewall"]
        next["Next.js Web"]
        api["Express API<br/>Vercel Function"]
        cron["Schedules<br/>1-minute jobs"]
    end

    subgraph atlas["MongoDB Atlas (same region)"]
        mongoPrimary[("Primary")]
        mongoSecondary[("Secondaries")]
    end

    subgraph observability["Observability"]
        logs["Log Store"]
        metrics["Metrics"]
        traces["Tracing"]
    end

    users --> edge
    edge -->|"/"| next
    edge -->|"/api"| api
    next -->|"SSR fetch"| api
    api --> mongoPrimary
    api --> mongoSecondary
    cron --> mongoPrimary
    api --> pgw
    pgw -. "webhook" .-> edge
    next --> logs
    api --> logs
    cron --> logs
    api --> metrics
    api --> traces
```

**Constraints this diagram encodes.** There is no private network between Vercel
and Atlas; traffic is TLS over the public internet, region-pinned. There is no
resident worker; the schedule invokes functions. Web and API are separate
deployments that share one public site (ADR-022, ADR-023).

---

## 6. Booking and payment — happy path

```mermaid
sequenceDiagram
    autonumber
    actor P as Passenger
    participant W as Next.js Web
    participant A as Express API
    participant I as Inventory
    participant Pr as Pricing
    participant Pay as Payments
    participant G as Gateway
    participant B as Booking
    participant T as Ticketing

    P->>W: Search NGT to SMV on 14 Mar
    W->>A: GET /trips?origin&destination&date
    A-->>W: trips with fares and availability
    W-->>P: Results

    P->>W: Select trip, class, 2 passengers
    W->>A: POST /holds
    A->>I: Place hold atomic
    I-->>A: Hold active until 09:52
    A-->>W: Hold id and expiry

    P->>W: Enter traveller details
    W->>A: POST /bookings
    A->>B: Create draft booking
    A->>Pr: Quote fare
    Pr-->>A: Quote 2,000 valid to hold expiry
    A-->>W: Booking awaiting payment

    W->>A: POST /payments with idempotency key
    A->>Pay: Create payment intent
    Pay->>G: Create intent for 2,000
    G-->>Pay: Redirect token
    Pay-->>A: Payment pending
    A-->>W: Redirect instruction
    W-->>P: Gateway hosted page

    P->>G: Pay
    G-->>P: Redirect back
    G-->>A: Webhook payment captured
    A->>Pay: Verify signature and status
    Pay->>G: Authoritative status lookup
    G-->>Pay: Captured

    A->>I: Convert hold to allocation
    I-->>A: Allocated
    A->>B: Confirm booking
    A->>T: Issue tickets
    T-->>A: Ticket credentials
    A-->>G: 200 OK
    A->>A: Enqueue confirmation notification
    P->>W: View booking
    W->>A: GET /bookings/{pnr}
    A-->>W: Confirmed with tickets
```

**Note.** The PNR exists only after confirmation. The hold id is not a booking
reference.

---

## 7. Payment webhook and compensation

The hardest sequence: money succeeds but a seat may no longer be available.

```mermaid
sequenceDiagram
    autonumber
    participant G as Gateway
    participant A as Express API
    participant Pay as Payments
    participant I as Inventory
    participant B as Booking
    participant R as Refund Job

    G->>A: POST /webhooks/payments signed event
    A->>Pay: Verify signature
    Pay->>Pay: Persist event idempotently
    Pay->>G: Authoritative status lookup
    G-->>Pay: captured 2,000

    alt hold still active and seats still free
        Pay->>I: Allocate seats
        I-->>Pay: Success
        Pay->>B: Confirm booking
        B-->>Pay: Confirmed
        A-->>G: 200 OK
    else hold expired or seats taken
        Pay->>B: Mark booking expired
        Pay->>Pay: Create full refund request
        Pay-->>R: Enqueue refund
        R->>G: Refund 2,000
        G-->>R: Refunded
        R->>B: Record refund completed
        A-->>G: 200 OK
    end
```

**Rules illustrated.**

- Signature is verified before anything else.
- The event is stored before acknowledgement.
- The outcome is resolved from authoritative status, not from the event body.
- Failure leads to a refund, never to a silent charge.

---

## 8. Ticket verification

```mermaid
sequenceDiagram
    autonumber
    actor E as Examiner
    participant S as Staff Web
    participant A as Express API
    participant T as Ticketing
    participant D as MongoDB

    E->>S: Scan QR
    S->>A: POST /verifications with signed code
    A->>T: Verify ticket
    T->>D: Load ticket and entitlement
    D-->>T: Ticket issued, trip 214, 14 Mar
    T->>T: Check segment, date, state, prior scans

    alt valid and unused
        T->>D: Record scan and mark used
        T-->>A: Valid
        A-->>S: Passenger, coach, seat, validity
    else already used
        T-->>A: AlreadyUsed with first scan details
        A-->>S: Refuse and show evidence
    else cancelled or revoked
        T-->>A: Invalid
        A-->>S: Refuse with reason
    else code unreadable
        E->>S: Enter PNR manually
        S->>A: POST /verifications by PNR
        A->>T: Verify by PNR
        T-->>A: Same outcome path
        A-->>S: Result
    end
```

**Fail-closed.** Unknown, ambiguous or incomplete data returns an invalid
outcome. The examiner always gets an explicit reason.

---

## 9. Cancellation and refund

```mermaid
sequenceDiagram
    autonumber
    actor P as Passenger
    participant W as Web
    participant A as API
    participant C as Cancellation
    participant I as Inventory
    participant R as Refunds
    participant G as Gateway
    participant N as Notifications

    P->>W: Request cancellation
    W->>A: GET /bookings/{pnr}/cancellation-quote
    A->>C: Calculate charge and refund
    C-->>A: Charge 300, refund 2,700
    A-->>W: Quote shown
    P->>W: Confirm cancellation
    W->>A: POST /bookings/{pnr}/cancellations with idempotency key
    A->>C: Confirm cancellation
    C->>I: Release allocations
    I-->>C: Released
    C->>C: Create refund request
    C-->>A: Cancelled with refund pending
    A-->>W: Confirmation
    A->>N: Enqueue cancellation notice

    R->>G: Submit refund 2,700
    alt gateway accepts
        G-->>R: Completed
        R->>C: Mark refund completed
        R->>N: Enqueue refund completed
    else gateway fails
        G-->>R: Failure
        R->>R: Keep owed, schedule retry
        R->>N: Enqueue refund delayed
    end
```

---

## 10. Hold expiry sweep

```mermaid
sequenceDiagram
    autonumber
    participant WK as Scheduled Job
    participant D as MongoDB
    participant I as Inventory
    participant O as Outbox

    loop every minute
        WK->>D: Claim due holds with lease
        D-->>WK: Batch of expired holds
        WK->>I: Expire hold idempotently
        I->>D: Mark hold expired
        I->>O: Write HoldExpired event
        Note over D: Availability ignores expired holds even before sweep
    end
```

**Why both read-time expiry and a sweeper.** MongoDB TTL is not precise enough to
promise "released immediately". Availability treats an expired hold as inactive
the moment it expires; the sweeper records and cleans up.

---

## 11. Outbox and event flow

```mermaid
flowchart LR
    subgraph request["Request Path"]
        uc["Use case"]
        tx["MongoDB transaction"]
        st[("State change")]
        ob[("Outbox event")]
    end

    subgraph async["Async Path"]
        wk["Scheduled Job"]
        consumer["Consumer"]
        dlq[("Dead Letter")]
    end

    uc --> tx
    tx --> st
    tx --> ob
    ob --> wk
    wk --> consumer
    consumer -->|"success"| done["Mark complete"]
    consumer -->|"failure with retries exhausted"| dlq
    dlq --> alert["Operator alert"]
```

**Guarantee.** The event exists if and only if the state change committed. Delivery
is at-least-once; consumers are idempotent.

---

## 12. Data ownership map

```mermaid
flowchart TB
    identity["Identity & Access"] --> d1[("accounts, sessions,<br/>roles")]
    network["Network & Timetable"] --> d2[("stations, routes,<br/>schedules, trips,<br/>trip seats")]
    inventory["Inventory & Seating"] --> d3[("occupancy intervals,<br/>holds, blocks")]
    pricing["Pricing"] --> d4[("fare rules, versions,<br/>quotes")]
    booking["Booking"] --> d5[("bookings, items,<br/>travellers")]
    payments["Payments"] --> d6[("payments, events,<br/>reconciliation")]
    ticketing["Ticketing"] --> d7[("tickets, scans")]
    refunds["Cancellation & Refunds"] --> d8[("cancellations,<br/>refunds, policies")]
    reporting["Reporting"] --> d9[("read models,<br/>exports")]
    audit["Audit"] --> d10[("append-only<br/>audit events")]
```

**Rule.** An arrow means ownership, not permission to read. No module reads another
module's store directly.

---

## 13. Scaling evolution

```mermaid
flowchart LR
    s1["Stage 1<br/>One API<br/>Scheduled jobs<br/>Replica set"]
    s2["Stage 2<br/>Scale API horizontally<br/>Secondary reads for<br/>reference and reports"]
    s3["Stage 3<br/>Shard by trip id<br/>if write volume demands"]
    s4["Stage 4<br/>Extract Reporting,<br/>then Notifications,<br/>then Payments"]

    s1 --> s2
    s2 --> s3
    s3 --> s4

    note["Never extract Inventory:<br/>its correctness depends<br/>on staying local"]
    s4 -.-> note
```

---

## 14. Failure and degradation map

```mermaid
flowchart TB
    start["Request"]

    start --> healthy{"Dependencies healthy?"}
    healthy -->|"yes"| normal["Normal processing"]
    healthy -->|"search cache only"| degraded["Serve stale search<br/>with warning"]
    healthy -->|"inventory down"| stop["Stop new checkouts"]
    healthy -->|"gateway down"| pending["Keep booking pending<br/>retry and reconcile"]
    healthy -->|"verification API down"| manual["Manual PNR fallback<br/>fail closed"]

    normal --> ok["Success"]
    degraded --> ok
    stop --> err["Clear 503<br/>no seat sold"]
    pending --> err
    manual --> ok
```

**Principle.** Degrade the experience, never the truth. It is always better to
refuse a sale than to sell a seat twice.

---

## 15. Diagram index

| Diagram | Use it when |
|---|---|
| §1 Context | Explaining the system to a non-technical stakeholder |
| §2 Containers | Discussing deployment and network boundaries |
| §3 Modules | Reviewing a change for boundary violations |
| §4 Frontend | Deciding where a screen belongs |
| §5 Deployment | Planning environments and infrastructure |
| §6 Happy path | Onboarding engineers to the booking flow |
| §7 Compensation | Debugging "paid but no ticket" |
| §8 Verification | Designing the examiner experience |
| §9 Refund | Designing cancellation policy work |
| §10 Expiry | Debugging stuck seats |
| §11 Outbox | Adding a new side effect |
| §12 Ownership | Reviewing a pull request for data coupling |
| §13 Scaling | Planning capacity |
| §14 Degradation | Writing runbooks |
