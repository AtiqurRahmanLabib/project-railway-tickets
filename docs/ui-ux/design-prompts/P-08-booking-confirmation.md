# P-08 — Booking confirmation

| Field | Value |
|---|---|
| Screen ID | P-08 |
| Route | `/bookings/[bookingId]/confirmation` |
| Route group | `(public)` |
| Actors | Passenger |
| Priority / status | P0 · MVP P0 |
| Journeys | J2, J3 |
| Traces | FR-BOOK-09, FR-TKT-01, FR-TKT-02, BR-BOOK-11/13, US-0702, US-0902 |
| Depends on | P-07, P-11, P-12 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the confirmation screen for a booking that the server has confirmed. It
must feel like receiving a travel document: PNR, trip, passengers, seats, total
paid, ticket delivery status and next steps. It must also handle the real
asynchronous gap where tickets are queued but not yet delivered.

Deliver: desktop and mobile, plus ticket-pending, delivery-failed and
partial-ticket states.

## Purpose

Give the passenger unambiguous proof of purchase and a clear path to their
tickets, without inventing a second confirmation.

## Layout

- Confirmation banner: check icon, “Booking confirmed”, PNR in large monospace,
  copy button.
- Trip card: route line, date, departure/arrival with day offset, train, class.
- Passenger and seat list: name, seat label (`C1 / 2A`), ticket status.
- Payment summary: amount paid, method brand + last4 only, payment reference.
- Ticket delivery panel: in-app, email, SMS status per channel with timestamps.
- Actions: `View booking`, `Download tickets`, `Add to calendar` only if
  approved; do not invent calendar support.
- Secondary: “Need to change or cancel?” linking to P-11/P-13 with policy-aware
  copy.

## Components

| Component | Notes |
|---|---|
| PNR block | Large, monospace, copyable, never truncated |
| Ticket list | One row per passenger/ticket |
| Delivery status | Sent / Pending / Failed with retry where allowed |
| Payment summary | No card data beyond brand + last4 |
| Print stylesheet | Ticket and confirmation printable |

## Data rules

- Show only after server confirmation. If the page is opened before confirmation,
  show P-07’s pending state instead.
- PNR is generated once and never reassigned; do not display a provisional PNR.
- Ticket status may be `Issued`, `Pending` or `Failed`; do not show a QR code
  before issuance.
- Amount paid is the captured amount, not the quoted amount, if they differ.
- Never show internal booking IDs, account IDs or gateway payloads.

## Interactions

1. Copy PNR writes to clipboard and announces success.
2. `View booking` opens P-11.
3. `Download tickets` downloads the PDF per ticket; disabled until issued.
4. Delivery retry is available only where the API permits and is rate limited.
5. Printing produces a clean document without navigation.

## States

| State | Treatment |
|---|---|
| Confirmed, tickets issued | Full confirmation with QR access |
| Confirmed, tickets pending | “Tickets are being issued” with expected channel |
| Delivery failed | Explain which channel failed and offer retry |
| Partial tickets | Show which passengers have tickets; do not imply all are ready |
| Booking not confirmed | Redirect to P-07 pending, not a fake success |
| Print | Print-optimised layout |

## Accessibility

- Confirmation heading receives focus on load and is announced.
- PNR copy button has an accessible name and confirmation message.
- Ticket list is a real list/table with passenger and seat headers.
- QR codes have a text alternative containing the ticket reference, not the full
  signed code.
- Print layout retains text, not only images.

## Copy

- H1: “Booking confirmed”
- PNR label: “Booking reference (PNR)”
- Tickets pending: “Your tickets are being issued. They’ll appear here and in
  your account.”
- Delivery failed: “We couldn’t send your ticket by {channel}. Your booking is
  still confirmed.”

## Open decisions

Q-27 gateway; Q-33 refund timeline; Q-56 legal copy; Q-16 ID at boarding.

## Designer checklist

- [ ] Confirmation only after server verification.
- [ ] PNR is prominent, copyable and never provisional.
- [ ] Ticket-pending and delivery-failed states are designed.
- [ ] No card data beyond brand + last4.
- [ ] Print stylesheet specified.
