# P-02 — Search results and filters

| Field | Value |
|---|---|
| Screen ID | P-02 |
| Route | `/search` |
| Route group | `(public)` |
| Actors | Guest, Passenger |
| Priority / status | P0 · MVP P0 |
| Journeys | J1 |
| Traces | FR-SRCH-02/03/04/05/07/11, NFR-UX-01/04/06, NFR-CMP-02, BR-OPS-01, US-0502, US-0503 |
| Depends on | P-01, P-03, P-15, P-16 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the search-results screen as a **timetable**, not a card feed. The
passenger must be able to compare departure, arrival, duration, class, fare and
availability down aligned columns on desktop and in a compact stacked row on
mobile. Availability is advisory and must say so. Filters and sorting must be
fully keyboard operable.

Deliver: desktop, tablet, mobile; loading, empty, no-direct-service, error and
partial-availability states.

## Purpose

Turn a search into a confident comparison of real services, and hand the chosen
trip to P-03 for class/fare confirmation.

## Layout

### Desktop

- Sticky compact search summary at the top, editable inline (From → To, date,
  passengers, `Edit search`).
- Left filter rail (240px): departure window, arrival window, class, maximum
  fare, operator/route if returned by the API, reset.
- Main results column: result count, sort control, then timetable rows.
- Each row: departure time + station code, arrival time + station code with day
  offset, duration, train number, available classes with fare and availability,
  `Select` action.
- Times use tabular numerals and align vertically across rows.

### Mobile

- Search summary collapses to one line with `Edit`.
- `Filters` and `Sort` open full-height sheets with explicit `Apply` and `Reset`.
- Result row becomes a compact block: times on the left, duration/train beneath,
  fare and availability on the right, full-width `Select` at the bottom.
- Active filter chips appear under the summary.

## Components

| Component | Notes |
|---|---|
| Timetable row | `DESIGN_SYSTEM.md` §4.4 |
| Filter group | Checkbox/radio/price range; native semantics |
| Sort select | Departure, duration, fare, availability |
| Availability label | Text plus indicator, never colour alone |
| Day-offset badge | `+1 day` beside arrival when applicable |
| Empty state | Explains why and offers one next action |
| Skeleton | Matches final row geometry |

## Data rules

- Show only what the API returns. Never compute availability, fare or duration
  from client data.
- Label availability **Advisory** with a short explanation: “Final availability
  is confirmed when you select a trip.”
- If the API marks availability unknown, show `Availability unavailable`, not
  `Sold out`.
- If no direct service exists, show the API-provided nearby/alternative station
  suggestion (FR-SRCH-07). Do not fabricate alternatives.
- Preserve all search parameters and filters in the URL.
- Unknown enum values render the neutral fallback from `DESIGN_SYSTEM.md` §5.9.

## Interactions

1. Selecting a row opens P-03 for that trip and the current segment.
2. Changing a filter updates results without losing scroll position where
   possible; on mobile it applies only after `Apply`.
3. `Reset` clears filters but keeps the search.
4. Browser back restores the previous result set and scroll position.
5. A sold-out row remains visible but its `Select` is replaced with
   `View alternatives` only if the API provides them; otherwise disabled with
   an explanation.

## States

| State | Treatment |
|---|---|
| Loading | Six skeleton rows plus busy announcement |
| Results | Count, sort, filters, rows |
| Empty — no direct service | Explanation plus suggested alternatives from API |
| Empty — no service at all | “No services match this search.” Edit search / change date |
| Error | Alert with retry; search summary preserved |
| Partial | Some results show unknown availability; labelled per row |
| Rate limited | Explain and offer retry after a stated interval |

## Accessibility

- Results are a list or table with an accessible name; each row has one clear
  link/button to select.
- Sort and filter controls have labels and announce the new result count.
- Sticky search summary must not trap focus or cover focused content.
- Day offset is conveyed in text, not by colour.
- Keyboard reaches filters, sort, rows and pagination in a logical order.
- At 200% zoom the row reflows without clipping.

## Copy

- H1: “Trips from {origin} to {destination}”
- Sub: “{date} · {n} passengers · times shown at each station”
- Availability: “Available”, “Limited”, “Sold out”, “Availability unavailable”
- Advisory: “Fares and availability are confirmed when you continue.”
- Empty: “No direct service on this date. Try these nearby stations.”

## Open decisions

Q-66 overnight search date semantics; Q-78 seat attributes (not shown here);
Q-52 performance states. Do not invent alternative services.

## Designer checklist

- [ ] All values are server-provided and aligned.
- [ ] Advisory availability is explicit.
- [ ] Empty, error and partial states have next actions.
- [ ] Filters are keyboard and screen-reader usable.
- [ ] Mobile filter sheet has Apply and Reset.
