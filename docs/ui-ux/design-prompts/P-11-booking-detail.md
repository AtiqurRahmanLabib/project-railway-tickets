# P-11 — Booking detail

| Field | Value |
|---|---|
| Screen ID | P-11 |
| Route | `/account/bookings/[bookingId]` |
| Route group | `(account)` |
| Actors | Passenger |
| Priority / status | P0 · MVP P0 |
| Journeys | J2, J3, J5 |
| Traces | FR-BOOK-10, FR-TKT-02, FR-CAN-01, BR-BOOK-06, US-0704, US-1001 |
| Depends on | P-10, P-12, P-13, P-14 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the booking detail screen. It is the passenger’s authoritative view of one
booking: trip, passengers, seats, tickets, payment, status and permitted actions.
It must make the current state and the next valid action obvious, and it must
never offer an action the server would refuse.

Deliver: desktop and mobile; confirmed, awaiting payment, cancelled, completed,
expired, refund-in-progress and unknown-status states.

## Purpose

Answer “what have I bought, what is my ticket, and what can I do now?” in one
screen.

## Layout

- Header: route, date, status badge, PNR.
- Primary action area, state-dependent:
  - Confirmed → `View tickets`
  - Awaiting payment → `Resume payment` with hold expiry
  - Cancelled → `View refund`
  - Completed → `View tickets`
- Sections in order:
  1. Trip: route line, departure/arrival with day offset, train, class, duration.
  2. Passengers and seats: name, seat label, ticket status.
  3. Tickets: link to P-12, download, delivery channel status.
  4. Payment: amount paid, method brand + last4, payment status, receipt link.
  5. Cancellation: policy summary and `Cancel booking` when eligible.
  6. History: status timeline with timestamps.
- Sidebar on desktop: PNR, total paid, support link.

## Components

| Component | Notes |
|---|---|
| Route line | Text alternative with all stops |
| Status badge | Approved booking states |
| Ticket list | Per passenger, with issued/used states |
| Payment summary | No card data |
| Policy summary | Server-provided; no invented amounts |
| Timeline | Ordered events, actor where relevant |

## Data rules

- The server decides whether cancellation is permitted and what it would cost.
  The UI shows the action only when the API reports eligibility.
- Do not calculate refund amounts here; P-13 shows the quote.
- Ticket status and seat labels are read-only.
- If a ticket is `Used`, show when and where it was scanned, if the API returns
  it.
- Unknown enum values render `Status unavailable` with a raw-code disclosure.

## Interactions

1. `View tickets` opens P-12.
2. `Cancel booking` opens P-13 with the quote request.
3. `Resume payment` returns to P-07/P-06 only while the hold/grace is valid.
4. `Download receipt` downloads the payment receipt if available.
5. `Contact support` opens the support route with the PNR prefilled.
6. Browser back returns to P-10 with filters intact.

## States

| State | Treatment |
|---|---|
| Confirmed | Tickets, seats, actions |
| Awaiting payment | Hold expiry, resume, no ticket claim |
| Cancelled | Refund status link, no ticket actions |
| Completed | Past trip, tickets viewable, no cancel |
| Expired | Explanation and `Book again` |
| Refund in progress | Refund timeline link, no duplicate cancel |
| Unknown status | Neutral fallback, support link, no destructive action |

## Accessibility

- Page has one H1 containing the route and date.
- Status badge text is part of the heading or immediately follows it.
- Timeline is an ordered list.
- Ticket and passenger data use definition lists or tables with headers.
- Primary action is reachable before the long detail sections via skip link or
  logical order.
- Print stylesheet for the booking summary.

## Copy

- H1: “{origin} to {destination}, {date}”
- PNR: “Booking reference”
- Cancel: “Cancel booking”
- Ineligible: “Cancellation is closed for this booking. The departure cut-off
  has passed.”
- Unknown status: “We can’t show the current status. Contact support with your
  booking reference.”

## Open decisions

Q-21 cut-off; Q-24 partial cancellation; Q-33 refund timeline; Q-41 slabs;
Q-43 refund destination.

## Designer checklist

- [ ] Actions match booking state and API eligibility.
- [ ] Ticket, payment and cancellation data are separated.
- [ ] Unknown status is safe and non-destructive.
- [ ] No refund amount computed on this screen.
- [ ] Timeline and print layout specified.
