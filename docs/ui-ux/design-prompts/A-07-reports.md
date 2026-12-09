# A-07 — Reports and exports

| Field | Value |
|---|---|
| Screen ID | A-07 |
| Route | `/admin/reports` |
| Route group | `(admin)` |
| Actors | Refund Officer, Operations, Administrator |
| Priority / status | P1 · MVP P1 (first descope candidate) |
| Journeys | J6, J7 |
| Traces | FR-RPT-01/02/03, FR-ADM-07/08, BR-INV-10, US-1205 |
| Depends on | A-01, A-06 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the reporting surface for daily sales, occupancy and refund ageing. Every
report states its date range, timezone, definition and freshness. Occupancy is
derived from allocations, not cached counters. CSV export is permissioned and
audited. Do not invent targets, benchmarks or charts that the data cannot support.

Deliver: desktop and mobile; report list, daily sales, occupancy, refund ageing,
loading, empty, partial, stale and export-denied states.

## Purpose

Let operations run the service on evidence rather than guesswork.

## Layout

- Admin shell; H1 “Reports”.
- Report selector as tabs or a left list: Daily sales, Occupancy, Refund ageing.
- Filter bar: date range, trip/route, class, channel; `Run`.
- Result header: range, timezone, `Data as of {time}`, definition note.
- Daily sales: table by trip, class, channel; totals.
- Occupancy: table by trip/class with seats sold, capacity, percentage; derived.
- Refund ageing: buckets with counts and amounts, overdue highlighted in text.
- `Export CSV` in the header, only with permission.

## Components

| Component | Notes |
|---|---|
| Report tabs | Keyboard operable, URL state |
| Filter bar | Explicit apply/reset |
| Data table | Caption, headers, totals row |
| Freshness note | “Data as of” |
| Definition link | Explains occupancy/refund ageing |
| Export button | Permissioned, audit notice |

## Data rules

- All values are server-aggregated; no client-side totals across pages.
- Occupancy derives from allocations (BR-INV-10), not cached counters.
- State the timezone used for the date range; do not mix station-local and UTC
  silently.
- Refund ageing buckets depend on Q-33/Q-41; label the definition and mark it
  pending where unresolved.
- Export includes the same filters and states its generation time.
- No fabricated comparison periods or targets.

## Interactions

1. Selecting a report updates the URL and filters.
2. `Run` re-queries; loading keeps the filter values.
3. `Export CSV` starts a download and shows an audited confirmation.
4. Row drill-down opens the filtered list (bookings/trips/refunds) where the API
   supports it.
5. Definition link opens a short explanation panel, not a new marketing page.

## States

| State | Treatment |
|---|---|
| Loading | Table skeleton |
| Ready | Table + totals + freshness |
| Empty range | “No data for this range.” |
| Partial | Some dimensions unavailable; labelled |
| Stale | “Data as of {time}” with caution |
| Export denied | Permission explanation |
| Export running | Progress, no duplicate |
| Error | Retry, filters preserved |

## Accessibility

- Tables have captions and scoped headers; totals row is labelled.
- Tabs use arrow-key navigation.
- Percentage is text, not a colour bar alone.
- Export status announced.
- Works at 360px with horizontal scroll only as a last resort; otherwise stack
  key columns.
- Charts, if added later, require a table alternative; none are required now.

## Copy

- H1: “Reports”
- Freshness: “Data as of {time} ({timezone})”
- Occupancy definition: “Seats sold divided by seats made available for the
  selected segment.”
- Empty: “No data for this range.”
- Export: “Export CSV”

## Open decisions

Q-33/Q-41 refund ageing definition; Q-52 freshness targets; Q-47 report access.

## Designer checklist

- [ ] Every report states range, timezone and freshness.
- [ ] Occupancy is defined and allocation-based.
- [ ] No invented targets or comparison periods.
- [ ] Export is permissioned and audited.
- [ ] Empty, partial and stale states designed.
