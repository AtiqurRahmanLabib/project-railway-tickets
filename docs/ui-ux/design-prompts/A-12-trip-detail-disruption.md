# A-12 — Trip detail, composition and disruption

| Field | Value |
|---|---|
| Screen ID | A-12 |
| Route | `/admin/trips/[tripId]` |
| Route group | `(admin)` |
| Actors | Operations, Administrator |
| Priority / status | P0 · MVP P0 |
| Journeys | J6 |
| Traces | FR-SCH-04/06, FR-ADM-01/02, BR-TIME-04, BR-TRIP-05, BR-ADM-08, US-0307, US-0308, US-0309 |
| Depends on | A-11, A-09 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the trip detail and disruption screen. It shows one dated trip, its coach
composition and materialised seats, and lets operations move it through
scheduled → boarding → departed → delayed → cancelled → completed. Only valid
transitions are offered. Status is evaluable per stop. Cancellation requires an
impact list before commit. Every transition is audited.

Deliver: desktop and mobile; trip summary, composition, seat materialisation,
status transition, delay, cancellation impact, cancelled read-only and error
states.

## Purpose

Keep the operational state accurate for staff and passengers, and protect sold
trips from destructive edits.

## Layout

- Admin shell; breadcrumb `Trips / {train} / {date}`.
- Header: train, date, direction, current status badge, `Change status`.
- Tabs: Overview · Composition · Seats · Manifest · Audit.
- Overview: route line with per-stop scheduled/actual times and per-stop status.
- Composition: coaches in order, coach type, class, seat count; `Add coach`,
  `Remove coach` blocked when allocated.
- Seats: materialisation summary (created/skipped/failed) and per-coach counts.
- Manifest: link to the staff manifest if permitted.
- Status dialog: valid next states only; delay needs a new time and reason;
  cancellation shows the impact list (bookings, passengers, refunds) before
  commit.

## Components

| Component | Notes |
|---|---|
| Status badge | Scheduled/Boarding/Departed/Delayed/Cancelled/Completed |
| Route line | Per-stop status and times |
| Coach list | Order, class, seats |
| Impact list | Bookings/passengers affected |
| Reason field | Required for disruption |
| Audit reference | After commit |

## Data rules

- Valid transitions come from the API; do not invent a transition graph.
- Per-stop status is shown separately from trip status.
- Removing a coach with an allocation is refused.
- Cancellation requires an impact list; do not commit without showing it.
- Delay updates do not rewrite the scheduled timetable; show scheduled vs actual.
- Every transition is audited with actor, reason, before/after.

## Interactions

1. `Change status` opens a dialog with only valid next states.
2. `Delayed` asks for the affected stops and new expected times.
3. `Cancelled` loads the impact list; confirm requires a reason and, if
   privileged, step-up.
4. `Add coach` appends; `Remove coach` is blocked with the allocation count.
5. Success refreshes the header and shows the audit reference.

## States

| State | Treatment |
|---|---|
| Loading | Skeleton tabs |
| Scheduled | Editable composition |
| Boarding/departed | Operational, limited edits |
| Delayed | Scheduled vs actual times |
| Cancelled | Read-only banner + impact |
| Completed | Read-only |
| Invalid transition | Not offered; explanation if forced |
| Materialisation partial | Created/skipped/failed counts |
| Permission denied | Read-only/no access |

## Accessibility

- Tabs use arrow-key navigation and reflect state in the URL.
- Status is text + icon.
- Impact list is a real table with counts.
- Dialog traps focus; destructive confirm is explicit.
- Works at 360px with stacked tabs.
- Per-stop times use tabular numerals.

## Copy

- H1: “{train} · {date} · {direction}”
- Status: “Change status”
- Cancellation: “Cancelling this trip affects {n} bookings. Review before
  confirming.”
- Delay: “New expected time”
- Coach: “This coach has {n} allocated seats and can’t be removed.”

## Open decisions

Q-87 examiner assignment (manifest link); Q-89 job records (materialisation);
Q-21 cut-off effects on cancellation.

## Designer checklist

- [ ] Only valid transitions offered.
- [ ] Per-stop status shown.
- [ ] Cancellation impact list is mandatory.
- [ ] Coach removal blocked when allocated.
- [ ] Scheduled vs actual times distinguished.
