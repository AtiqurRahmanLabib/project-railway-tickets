# S-01 — Ticket verification

| Field | Value |
|---|---|
| Screen ID | S-01 |
| Route | `/staff/verify` |
| Route group | `(staff)` |
| Actors | Ticket Examiner |
| Priority / status | P0 · MVP P0 (primary examiner screen) |
| Journeys | J4 |
| Traces | FR-TKT-04/05/06/08, BR-TKT-03, NFR-UX-02/03/04, NFR-PERF-04, US-0903, US-0904 |
| Depends on | S-00, P-12 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the examiner’s verification screen as a **gate instrument**. It is used one
handed, in sunlight, at a noisy door, often on poor connectivity. The scan control
is dominant; manual PNR is always reachable. After capture, the verdict must be
readable at a glance in at most three actions. Use text and icon, never colour
alone.

Deliver: idle, scanning, manual entry, verifying, valid, already used, cancelled,
refunded, revoked, wrong trip, wrong date, not yet valid, too late, unknown,
network-failure and permission-denied states, at 360px and 768px.

## Purpose

Prove or refuse a ticket’s entitlement in seconds, and record the scan exactly
once.

## Layout

- Minimal staff header: examiner name, assigned trip if known, connection status,
  sign out.
- Main 560px column, vertically centred.
- Idle: large `Scan ticket` primary control (48px+), `Enter PNR` secondary.
- Camera view when scanning: full-width, framing guide, torch toggle if
  supported, `Cancel`.
- Manual entry: large PNR input with `Check ticket`.
- Result: full-width verdict panel:
  - Icon, verdict word, one-line reason.
  - Passenger name (minimum needed), seat, coach, class.
  - Trip and date, with a “wrong trip/date” comparison when relevant.
  - First scan time/location for already-used.
  - `Scan next` primary, `Done` secondary.

## Components

| Component | Notes |
|---|---|
| Scan button | 48px+, one hand, high contrast |
| Camera frame | Framing guide, no decorative chrome |
| PNR input | Monospace, uppercase, numeric-friendly |
| Verdict panel | Full width, large type, icon + word |
| Connection status | Online / Offline / Reconnecting |
| Scan audit note | “Scan recorded” confirmation |

## Verification outcomes (closed set)

| Outcome | Visual and copy |
|---|---|
| Valid | Green surface, check, “Valid — allow boarding” |
| Already used | Amber, clock, “Already used at {time} at {location}” |
| Cancelled | Red, x, “Booking cancelled” |
| Refunded | Red, x, “Ticket refunded” |
| Revoked | Red, x, “Ticket revoked” |
| Wrong trip | Red, x, “Wrong trip — this ticket is for {trip}” |
| Wrong date | Red, x, “Wrong date — valid {date}” |
| Not yet valid | Amber, clock, “Not valid yet — valid from {time}” |
| Too late | Amber, clock, “Too late — departure was {time}” |
| Unknown | Neutral, question, “Ticket not recognised — check manually” |

Invalid outcomes are **successful verifications**, not generic errors. Never show
“Something went wrong” for a cancelled ticket.

## Data rules

- Scan and manual PNR produce the same outcomes from the same endpoint.
- Show only the minimum passenger data needed for verification.
- Do not show price, contact details or full ID.
- The server marks the ticket used; the UI must not mark it locally.
- Offline: scanning and PNR entry cannot be verified; explain the manual fallback
  and do not fail open. Do not display a cached “valid”.
- A repeated scan returns `Already used` with the first scan details.

## Interactions

1. `Scan ticket` requests camera permission; denial offers manual PNR.
2. Capture sends the code once; a second send is blocked while in flight.
3. Manual PNR submits on Enter and via `Check ticket`.
4. `Scan next` resets to idle and keeps the camera warm if permitted.
5. Wrong-trip/date results show a comparison, not just a refusal.
6. Any scan is written to audit; show a quiet “Scan recorded” only after the
   server confirms.

## States

| State | Treatment |
|---|---|
| Idle | Scan dominant, manual secondary |
| Camera denied | Explanation + manual entry |
| Scanning | Live preview, cancel |
| Verifying | Busy, no duplicate send |
| Valid | Allow boarding |
| Any invalid outcome | Specific verdict, no generic error |
| Network failure | Explain, offer manual PNR and retry; no false verdict |
| Offline | State clearly that verification is unavailable |
| Rate limited | Explain and wait; do not imply a verdict |
| Permission denied | Explain missing `ticket:verify` role |

## Accessibility

- Verdict announced assertively once.
- 48px minimum targets; large type (≥24px verdict).
- High contrast in sunlight; no low-contrast grey text for critical data.
- Text and icon carry the outcome, not colour.
- Camera view has a non-camera alternative.
- Works at 360px with 200% text zoom.
- No time-limited result that disappears before it can be read.

## Copy

- Idle: “Scan a ticket or enter a PNR.”
- Valid: “Valid — allow boarding.”
- Already used: “Already used at {time} at {location}.”
- Wrong trip: “Wrong trip. This ticket is for {trip}.”
- Offline: “Can’t verify offline. Check the ticket manually and record the PNR.”
- Unknown: “Ticket not recognised. Check the PNR and try again.”

## Open decisions

Q-35 who verifies; Q-36 connectivity; Q-87 trip assignment; Q-40 forged tickets.
Do not invent offline verification.

## Designer checklist

- [ ] All ten outcomes designed with distinct text and icon.
- [ ] Invalid outcomes are not styled as system errors.
- [ ] Three-action completion after capture.
- [ ] Offline behaviour is honest and does not fail open.
- [ ] 360px, one-hand, sunlight legibility verified.
