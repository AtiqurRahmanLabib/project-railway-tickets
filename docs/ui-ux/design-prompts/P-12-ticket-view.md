# P-12 — Ticket view and download

| Field | Value |
|---|---|
| Screen ID | P-12 |
| Route | `/account/bookings/[bookingId]/tickets/[ticketId]` |
| Route group | `(account)` |
| Actors | Passenger |
| Priority / status | P0 · MVP P0 |
| Journeys | J3 |
| Traces | FR-TKT-02/03, BR-TKT-05/06, NFR-SEC-08, US-0902 |
| Depends on | P-11, S-01 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design a single ticket as a formal travel document that can be shown on a phone
at a gate. It must be legible in bright light, work offline once loaded where the
browser allows, and never display personal or payment data beyond what boarding
requires.

Deliver: on-screen ticket, full-screen brightness mode, PDF download, print,
used/cancelled/refunded/revoked states, and a ticket-unavailable state.

## Purpose

Prove entitlement at boarding and give the passenger a durable copy.

## Layout

- Ticket surface: white, 8px radius, hairline border, subtle ruled texture only
  if contrast is unaffected.
- Header: operator wordmark, “Ticket”, ticket reference.
- Body:
  - Passenger name (as on booking).
  - Origin → destination with station codes, date, departure time, day offset.
  - Train, coach, seat (`C1 / 2A`), class.
  - PNR.
- QR area: large, high-contrast, quiet zone, with a text fallback code beneath.
- Footer: validity statement (“Valid for the journey shown. Single use.”),
  issue time, and a link to conditions.
- Actions: `Download PDF`, `Show at gate` (full-screen), `Print`.

## Components

| Component | Notes |
|---|---|
| Ticket card | Print and screen variants |
| QR block | Minimum 200px, no logo overlay |
| Full-screen mode | Hides chrome, keeps a close control |
| Status overlay | Used/cancelled/refunded/revoked clearly stamped |
| Download | Disabled if `TICKET_NOT_DOWNLOADABLE` |

## Data rules

- Do not display price, full ID number, contact details or internal IDs.
- The signed verification code is encoded in the QR; show only a short human
  reference beneath it, not the full token.
- A `Used` ticket shows the first scan time and location if returned; it is not
  presented as valid.
- `Revoked` and `Refunded` tickets must be visually and textually distinct from
  `Cancelled`.
- If the ticket is not downloadable, explain why and offer the in-app view.
- Cached ticket data must expire or be refreshable; do not show stale validity
  as current.

## Interactions

1. `Show at gate` enters full-screen with maximum screen brightness where the
   platform permits; a close button remains.
2. `Download PDF` retrieves the server PDF.
3. `Print` uses a print stylesheet that removes navigation and keeps the QR at a
   scannable size.
4. A status change on refresh updates the ticket; no silent polling.
5. Screen capture is not blocked; the code is single-use and server-verified.

## States

| State | Treatment |
|---|---|
| Issued | Full valid ticket |
| Used | Stamp, first scan details, not valid for entry |
| Cancelled | Stamp, reason if available, no QR emphasis |
| Refunded | Stamp, refund reference link |
| Revoked | Stamp, support instruction |
| Expired | Stamp, validity ended |
| Not downloadable | Explain, in-app view, support |
| Offline | Show last loaded ticket with “Last updated {time}” and a caution |

## Accessibility

- Ticket content is real text, not an image.
- QR has a text alternative with the ticket reference; the full code is not read
  aloud.
- Status is conveyed by text, icon and border, not colour alone.
- Full-screen mode traps focus and ESC/close returns focus.
- Text remains legible at 200% zoom; the QR may scale but must stay scannable.
- Print retains contrast in greyscale.

## Copy

- H1: “Your ticket”
- Validity: “Valid for the journey shown. Single use.”
- Used: “This ticket was already used at {time}.”
- Revoked: “This ticket is no longer valid. Contact support.”
- Offline: “Showing the last copy saved on this device. It may be out of date.”

## Open decisions

Q-16 ID at boarding; Q-35/Q-36 verification workflow; Q-40 forged ticket
procedure.

## Designer checklist

- [ ] No price, contact or full ID on the ticket.
- [ ] QR has a scannable size and quiet zone.
- [ ] All terminal ticket states are designed.
- [ ] Full-screen and print variants specified.
- [ ] Offline/stale state is honest.
