# A-11 — Schedule and trip generation

| Field | Value |
|---|---|
| Screen ID | A-11 |
| Route | `/admin/network/schedules` |
| Route group | `(admin)` |
| Actors | Operations, Administrator |
| Priority / status | P0 · MVP P0 |
| Journeys | J6 |
| Traces | FR-SCH-01/02/07, BR-TRIP-01/02/03/04/06, BR-ADM-05, US-0305, US-0306 |
| Depends on | A-09, A-10 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design schedule management and trip generation. A schedule binds one train, one
route version and one direction, with days of operation and a validity window.
Generation is idempotent for the configured booking horizon, supports a dry run
that lists what would be created, and never rewrites sold trips. Job status uses
a durable record once Q-89 is resolved.

Deliver: desktop and mobile; schedule list, create/edit, overlap refusal,
generation dry-run, generation progress, generated result, partial failure and
empty states.

## Purpose

Publish the timetable and materialise dated trips safely.

## Layout

- Admin shell, Network; breadcrumb `Network / Schedules`.
- Schedule list: train, route version, direction, days, validity, next trip,
  status.
- Create/edit form: train, route version (published only), direction, days of
  operation, validity from/to, departure time at origin.
- Generation panel:
  - Horizon from configuration, read-only with a link to A-04.
  - `Preview generation` (dry run) → count and list of trips to create/skip.
  - `Generate trips` primary after preview.
  - Progress: created, skipped, failed counts; per-trip errors.
- Overlap warning: an overlapping schedule for the same train is refused.

## Components

| Component | Notes |
|---|---|
| Days-of-operation picker | Checkbox group, accessible |
| Validity range | Typed dates, timezone stated |
| Dry-run table | Would create / already exists / conflict |
| Progress panel | Determinate where possible |
| Job record | Only if Q-89 resolved; otherwise show operation result |

## Data rules

- Only published route versions can be selected.
- Trip identity is train + service date + direction; re-running creates no
  duplicates.
- Horizon is read from configuration; do not hard-code days.
- Generation never changes sold trips.
- Dry run is required before commit unless the API allows direct generation with
  an explicit warning.
- Partial failures list each trip and the reason; no silent success.

## Interactions

1. `New schedule` opens the form.
2. Saving validates days/validity and overlap.
3. `Preview generation` shows the dry-run list.
4. `Generate trips` runs idempotently and shows progress.
5. Re-running shows all trips as skipped, not duplicated.
6. Schedule edits are audited and do not rewrite existing trips.

## States

| State | Treatment |
|---|---|
| Loading | List skeleton |
| Empty | “No schedules yet.” |
| Form | Create/edit |
| Overlap | Blocking error naming the conflict |
| Dry run | Table of outcomes |
| Generating | Progress with counts |
| Complete | Created/skipped/failed summary |
| Partial failure | Per-trip errors + retry |
| Permission denied | Read-only/no access |

## Accessibility

- Day checkboxes have labels and a group legend.
- Progress uses `role="progressbar"` with a text status.
- Dry-run table has headers and a caption.
- Errors are summarised and linked.
- Works at 360px.
- No colour-only status.

## Copy

- H1: “Schedules”
- Overlap: “This train already has an overlapping schedule from {date}.”
- Preview: “Review what will be created before generating.”
- Re-run: “No new trips. {n} already exist.”
- Failures: “{n} trips couldn’t be generated. Review the reasons.”

## Open decisions

**Q-89 job record model**; Q-52 scale; Q-21 horizon. Do not invent a job-history
feature.

## Designer checklist

- [ ] Dry run precedes commit.
- [ ] Idempotent re-run is visible.
- [ ] Overlap refusal designed.
- [ ] Partial failures are itemised.
- [ ] Horizon is configuration, not hard-coded.
