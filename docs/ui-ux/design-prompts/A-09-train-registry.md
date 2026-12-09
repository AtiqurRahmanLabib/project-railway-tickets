# A-09 — Train and coach-type registry

| Field | Value |
|---|---|
| Screen ID | A-09 |
| Route | `/admin/network/trains` |
| Route group | `(admin)` |
| Actors | Operations, Administrator |
| Priority / status | P0 · MVP P0 |
| Journeys | J6 |
| Traces | FR-ADM-02, FR-SCH-06, BR-SEAT-04, BR-SEAT-09, US-0302, US-0308 |
| Depends on | A-08 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the train and coach-type registry: reusable train definitions, coach types
mapped to exactly one travel class, and seat templates with unique seat labels.
A template referenced by a trip cannot be destructively edited. Invalid layouts
are rejected with field-level errors.

Deliver: desktop and mobile; train list, train detail, coach-type list, seat
template editor, validation errors, referenced-template lock and success states.

## Purpose

Create reusable inventory definitions so trips can be materialised without
re-entry.

## Layout

- Admin shell, Network; breadcrumb `Network / Trains`.
- Tabs or split view: Trains · Coach types · Seat templates.
- Train list: code, name, operator, coach count, status, updated.
- Train detail: metadata, coach composition order, `Add coach type`.
- Coach type: name, travel class (single), seat template, seats count.
- Seat template editor: grid or row/column builder, seat labels, accessible seats
  if approved, validation summary.

## Components

| Component | Notes |
|---|---|
| Train table | Sticky header |
| Coach type card | Class, template, seat count |
| Seat template editor | Grid with row/column labels |
| Validation summary | All errors, not just the first |
| Reference lock | Explains why editing is blocked |

## Data rules

- A coach type maps to exactly one travel class.
- Seat labels are unique within a coach type.
- A template referenced by a trip cannot be destructively edited; create a new
  version/template instead.
- Accessibility seat attributes only if Q-78 confirms they are stored.
- Class names come from the approved set; do not invent classes.
- Deletion is blocked when referenced; deactivation explains impact.

## Interactions

1. `New train` / `New coach type` open forms.
2. Editing a referenced template offers `Duplicate as new version` instead of
   destructive edit.
3. Template validation lists every conflict with a link to the seat.
4. Save returns to the detail with the new version and audit reference.
5. Coach order is reorderable by keyboard-accessible move controls, not drag only.

## States

| State | Treatment |
|---|---|
| Loading | Skeletons |
| Empty | “No trains yet.” |
| List/detail | Data |
| Template editing | Grid |
| Validation error | Summary + seat highlight |
| Referenced lock | Explanation + duplicate action |
| Delete blocked | Reference count |
| Success | New version shown |

## Accessibility

- Seat grid has row/column headers and a labelled list alternative.
- Move controls are buttons with names, not drag-only.
- Errors announced and linked.
- Works at 360px; the editor may switch to a list view.
- No colour-only seat state.

## Copy

- H1: “Trains and coach types”
- Template lock: “This template is used by a trip. Duplicate it to make changes.”
- Class help: “Each coach type belongs to exactly one travel class.”
- Validation: “{n} seat conflicts need fixing.”

## Open decisions

Q-10 seat/berth types and layouts; Q-78 attributes. Do not invent coach layouts.

## Designer checklist

- [ ] One class per coach type enforced in the UI.
- [ ] Unique seat labels validated visibly.
- [ ] Referenced templates locked with a duplicate path.
- [ ] Keyboard-accessible reordering.
- [ ] No invented seat attributes.
