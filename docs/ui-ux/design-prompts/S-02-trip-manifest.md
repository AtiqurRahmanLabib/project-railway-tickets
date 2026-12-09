# S-02 — Trip manifest

| Field | Value |
|---|---|
| Screen ID | S-02 |
| Route | `/staff/trips/[tripId]/manifest` |
| Route group | `(staff)` |
| Actors | Ticket Examiner |
| Priority / status | P0 · **Blocked — Q-87 (trip assignment)** |
| Journeys | J4 |
| Traces | FR-TKT-04, NFR-SEC-03, US-0905 |
| Depends on | S-01, A-03 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the examiner’s trip manifest. **This screen is blocked**: Q-87 does not
define how an examiner is assigned to a trip, so the entry point and assignment
model cannot be finalised. Produce a conditional design that assumes the API
returns the examiner’s assigned trip, and clearly marks the assignment decision
as unresolved.

Deliver: desktop and mobile; loading, manifest, empty, unassigned (403),
permission-denied, offline and long-manifest states.

## Purpose

Let an assigned examiner see expected passengers for their trip, check who should
be on board, and investigate exceptions without exposing unnecessary PII.

## Layout

- Staff shell with trip context in the header.
- Trip summary: service date, train, direction, origin/departure time.
- Manifest table: passenger name, coach/seat, boarding station, ticket status,
  verification status.
- Filters: coach, status, unverified only.
- Row action: `Verify` opens S-01 with the PNR prefilled.
- No payment data, no contact details, no full ID.

## Components

| Component | Notes |
|---|---|
| Trip header | Date, train, direction |
| Manifest table | Sticky header, compact but legible |
| Status cell | Ticket status + verification status |
| Filter | Coach and status |
| Empty state | No passengers or no assignment |
| Refresh | Last updated time |

## Data rules

- Only an examiner assigned to the trip can read it; an unassigned trip returns
  403, not 404 (US-0905).
- The manifest excludes payment data and unnecessary PII.
- Verification status reflects server scans; do not infer from ticket state.
- Do not show passengers from another trip or segment outside the assignment.
- Offline: show the last loaded manifest with “Last updated {time}” and a clear
  caution; do not present it as live.
- If assignment is unresolved, the screen must not invent a trip picker based on
  all trips.

## Interactions

1. Entry is from the examiner’s assigned trip; no free trip search unless approved.
2. `Verify` opens S-01 with the PNR; returning refreshes the row.
3. Filters update the table and URL.
4. `Refresh` re-queries and updates the timestamp.
5. Unassigned state explains and offers sign-out or support, not a trip list.

## States

| State | Treatment |
|---|---|
| Loading | Table skeleton |
| Manifest | Rows with status |
| Empty — no passengers | “No passengers on this trip.” |
| Unassigned | 403 explanation, no trip enumeration |
| Permission denied | Missing role explanation |
| Offline | Stale banner + last-updated time |
| Long manifest | Virtualised or paginated table, stable scroll |
| Trip cancelled | Banner, read-only manifest |

## Accessibility

- Real table with caption, column headers and scope.
- Filters labelled; result count announced.
- Row action has an accessible name including passenger and seat.
- Sticky header does not obscure focused rows.
- Works at 360px: table reflows to labelled cards without losing headers.
- 48px targets for row actions.

## Copy

- H1: “Manifest · {train} · {date}”
- Empty: “No passengers are booked on this trip.”
- Unassigned: “You’re not assigned to this trip. Ask operations to assign you.”
- Offline: “Showing the last saved manifest from {time}. It may be out of date.”

## Open decisions

**Q-87 trip assignment — blocks entry and scope.** Q-35 verifier role; Q-36
connectivity; Q-16 ID checks.

## Designer checklist

- [ ] Assignment dependency is flagged, not invented.
- [ ] Unassigned 403 state designed without enumeration.
- [ ] No payment or unnecessary PII.
- [ ] Offline staleness is explicit.
- [ ] Table reflows accessibly at 360px.
