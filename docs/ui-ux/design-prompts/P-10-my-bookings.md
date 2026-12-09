# P-10 — My bookings

| Field | Value |
|---|---|
| Screen ID | P-10 |
| Route | `/account/bookings` |
| Route group | `(account)` |
| Actors | Passenger |
| Priority / status | P0 · MVP P0 |
| Journeys | J2, J5 |
| Traces | FR-BOOK-10, NFR-UX-01/04, US-0704 |
| Depends on | P-11, P-13, P-15 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the signed-in passenger’s booking list. It is a chronological list of
journeys, not a social feed or a dashboard. Each row must show trip, date, status
and one valid next action. The list is cursor-paginated and filterable by status.

Deliver: desktop and mobile, plus loading, empty, error, filtered-empty and
long-list states.

## Purpose

Help a passenger find, resume, view or cancel a trip in one scan.

## Layout

### Desktop

- Account shell with secondary navigation: Bookings (active), Profile,
  Saved travellers (P1).
- Page header: “My bookings”, result count, status filter, `Book a trip`.
- List of rows in a single surface with hairline separators.
- Row columns: journey (origin → destination), date and departure time, PNR,
  status badge, next action.
- Upcoming and past groups, with past collapsed behind a disclosure.

### Mobile

- Rows become stacked blocks: route and date first, status and action last.
- Status filter becomes a select or sheet.
- `Load more` at the end; no infinite scroll that loses position.

## Components

| Component | Notes |
|---|---|
| Booking row | Link to P-11, status badge, one action |
| Status badge | Approved vocabulary only |
| Filter | Status multi-select or single select |
| Pagination | Cursor `Load more` |
| Empty state | One next action |
| Skeleton | Three to five rows |

## Data rules

- Only owned bookings are returned; the UI does not filter ownership.
- Status labels use the approved booking states; unknown values render
  `Status unavailable`.
- The next action must be valid for the state:
  - Awaiting payment → `Resume payment` (only while hold/grace is valid)
  - Confirmed → `View ticket`
  - Cancelled → `View refund`
  - Expired → `Book again`
  - Completed → `View booking`
- Do not show a cancel action where the cut-off has passed; the API is
  authoritative and the control is hidden or disabled with a reason.
- Do not show counts that the API does not provide.

## Interactions

1. Row click opens P-11.
2. Status filter updates the query and URL.
3. `Load more` appends without duplicating.
4. Browser back restores filters and scroll.
5. Cancel action is not placed in the list; cancellation starts in P-11/P-13.

## States

| State | Treatment |
|---|---|
| Loading | Skeleton rows |
| Empty | “No bookings yet.” + `Search trips` |
| Filtered empty | “No {status} bookings.” + `Clear filter` |
| Error | Retry, filters preserved |
| Partial | Some rows show unknown status; labelled |
| Long list | Cursor pagination, stable order |

## Accessibility

- List is a list of links, not a table of clickable divs.
- Status badge text is read with the row, not as a separate unlabeled colour.
- Filter has a visible label and announces result count changes.
- Focus returns to the triggering row after back navigation.
- Target size 44px; row link covers the title, not the whole row if it contains
  another action.

## Copy

- H1: “My bookings”
- Empty: “You haven’t booked a trip yet.”
- CTA: “Search trips”
- Filtered empty: “No bookings with this status.”
- Unknown status: “Status unavailable”

## Open decisions

Q-15 guest checkout (no guest list); Q-24 partial cancellation (not offered).

## Designer checklist

- [ ] Every row has exactly one valid next action.
- [ ] Past and upcoming are distinguishable without colour alone.
- [ ] Filter, empty, error and long-list states designed.
- [ ] No cancel action after cut-off.
- [ ] PNR is visible and copyable where space allows.
