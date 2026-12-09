# P-04 — Seat selection

| Field | Value |
|---|---|
| Screen ID | P-04 |
| Route | `/trips/[tripId]/seats` |
| Route group | `(public)` |
| Actors | Passenger |
| Priority / status | P1 · MVP P1 (first descope candidate) |
| Journeys | J2 |
| Traces | FR-SEAT-07, FR-SEAT-09, BR-SEAT-06, BR-SEAT-07, US-0505, Q-78 |
| Depends on | P-03, P-05 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design an **optional** seat-selection screen for the segment already chosen.
Auto-assignment is the P0 path; this screen exists only where the class supports
seat choice. The design must never expose passenger identity, must respect
accessibility restrictions, and must make clear that seats are held only after
the hold is placed.

Deliver: desktop, tablet, mobile; loading, partial-map, sold-out, seat-taken and
map-unavailable states. Mobile is the primary layout.

## Purpose

Let a passenger choose a specific seat or accept automatic assignment, without
slowing down the booking path.

## Layout

### Desktop

- Left: coach tabs and seat map grid with legend.
- Right: trip summary, selected seats list, `Continue` and `Skip — assign seats
  for me`.
- Seat map shows coach, seat label, class, and availability for the selected
  segment only.

### Mobile

- Coach selector as a horizontal segmented control.
- Seat grid scales to viewport; minimum seat target 44×44px, 8px gaps.
- Bottom sheet summary: selected count vs passenger count, total unchanged,
  `Continue`.
- Legend is always visible above the map, not hidden behind a tooltip.

## Components

| Component | Notes |
|---|---|
| Coach tabs | Segmented control, keyboard arrow support |
| Seat button | Label `Seat 2A, available`; state encoded in name |
| Legend | Available, selected, occupied, blocked, accessible |
| Selected list | Seat labels with remove action |
| Auto-assign link | Secondary action, always available |
| Warning | Explains when chosen seats are not adjacent |

## Data rules

- Seat availability is scoped to the selected segment; never infer from trip-wide
  counts.
- Occupied seats show no passenger data.
- Blocked/restricted seats are not offered to ineligible passengers.
- Accessibility attributes are shown only if Q-78 confirms they are stored and
  honoured. Until then, show a plain map and a note: “Accessible seat attributes
  are not yet available online — contact support.”
- Selection is not a reservation until the hold succeeds.

## Interactions

1. Selecting a seat adds it to the selection; selecting again removes it.
2. Selection cannot exceed the passenger count; the map blocks extra choices
   with an explanation.
3. `Continue` places/updates the hold with the chosen seats.
4. If a chosen seat is taken before the hold, show which seat failed and offer
   the nearest available alternatives returned by the API.
5. `Skip — assign seats for me` proceeds without selection and states that seats
   will be assigned automatically, preferably together.
6. Keyboard: arrow keys move within the grid; Space/Enter toggles.

## States

| State | Treatment |
|---|---|
| Loading | Map skeleton with coach frame |
| Available | Selectable seats |
| Partial | Some coaches unavailable; reason shown |
| Seat taken on submit | Conflict message naming the seat, alternatives offered |
| Map unavailable | Explain and offer auto-assignment |
| No seats in class | Offer another class or auto-assign elsewhere |
| Hold expired | Return to P-03 with an explanation |

## Accessibility

- Seat grid is a real grid with row/column headers or an equivalent labelled
  button list. Do not rely on visual position alone.
- Each seat button has an accessible name including coach, label and state.
- Selection changes announced.
- Colour is not the only state cue: selected seats use a check or ring.
- Works at 200% zoom without horizontal scrolling; if the map cannot reflow,
  provide a labelled list alternative.
- Reduced motion: no seat animation.

## Copy

- H1: “Choose your seats”
- Sub: “Optional — we can assign seats for you.”
- Legend: “Available · Selected · Taken · Not available”
- CTA: “Continue with these seats”
- Secondary: “Assign seats for me”
- Conflict: “Seat 2A was taken. Nothing has been charged. Choose another seat.”

## Open decisions

Q-78 seat attributes; Q-10 berth/coach layouts; Q-77 route size. Do not invent
attributes such as window/aisle unless the API returns them.

## Designer checklist

- [ ] Optional path is obvious; skipping is not punished.
- [ ] No passenger identity on the map.
- [ ] Seat state is conveyed by more than colour.
- [ ] Conflict state names the seat and preserves the rest of the selection.
- [ ] Keyboard and screen-reader grid alternative documented.
