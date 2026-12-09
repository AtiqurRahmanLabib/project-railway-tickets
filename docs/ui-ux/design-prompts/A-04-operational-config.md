# A-04 — Operational configuration

| Field | Value |
|---|---|
| Screen ID | A-04 |
| Route | `/admin/config` |
| Route group | `(admin)` |
| Actors | Administrator |
| Priority / status | P0 · MVP P0 |
| Journeys | J6, J7 |
| Traces | FR-ADM-06, BR-ADM-05, US-1203 |
| Depends on | A-05, A-13 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design versioned operational configuration: hold duration, booking limits,
cut-off, booking horizon, grace and similar values. Each change creates a new
version with an effective date, applies prospectively, and never alters confirmed
bookings. Values are range-validated with field errors and audited with before and
after values. Do not invent units or limits.

Deliver: desktop and mobile; list of settings, edit draft, validation error,
effective-date conflict, activation, rollback and audit states.

## Purpose

Let operations respond to demand without a deployment, safely and traceably.

## Layout

- Admin shell; H1 “Operational configuration”.
- Grouped settings: Holds, Booking, Payments, Search, Notifications.
- Each group lists key, current value, unit, effective date, version, `Edit`.
- Edit panel: current value, new value, effective from, reason, preview of impact.
- Sidebar: version history with diff and actor.
- `Activate` primary; `Cancel` secondary.

## Components

| Component | Notes |
|---|---|
| Setting row | Key, value, unit, effective date, version |
| Edit form | New value, effective date, reason |
| Impact preview | Plain-language summary of who/what is affected |
| Version history | Before/after, actor, time |
| Validation | Range, unit, dependency conflicts |

## Data rules

- Values and ranges come from the API; the UI does not hard-code limits.
- Applicability is prospective; confirmed bookings keep their original terms.
- Overlapping effective dates for the same key are refused.
- A change that would affect an in-flight hold must state so, or be blocked, per
  policy.
- Hold duration shown here is the same value used by P-05/P-06; do not display a
  second source.
- Cache invalidation timing is stated as “effective from” not “immediately” unless
  the API confirms it.

## Interactions

1. `Edit` opens the current version with a new-value field.
2. Save validates and shows a diff before activation.
3. `Activate` requires a reason and step-up if the change is privileged.
4. Success shows the new version and its effective date.
5. `Rollback` creates a new version; it never edits history.

## States

| State | Treatment |
|---|---|
| Loading | Setting skeletons |
| List | Current values |
| Edit | Draft form |
| Validation error | Field-level + range shown |
| Effective conflict | Blocking explanation |
| Activating | Busy, no double submit |
| Active | New version shown |
| Rollback | New version with reason |
| Permission denied | Read-only or no access |

## Accessibility

- Settings are a table/definition list with headers.
- Units are part of the accessible label, not a separate visual suffix only.
- Diff is text, not colour-only.
- Effective date input supports typed entry.
- Dialogs trap focus.
- Works at 360px.

## Copy

- H1: “Operational configuration”
- Edit: “New value”
- Impact: “This applies to new holds from {date}. Confirmed bookings are not
  changed.”
- Conflict: “Another version is already effective on this date.”
- Rollback: “Restore {value} as a new version.”

## Open decisions

Q-22 hold duration; Q-21 cut-off; Q-67 grace; Q-17 limits; Q-89 job records.
Values are configuration, not design decisions.

## Designer checklist

- [ ] No hard-coded limits or units.
- [ ] Prospective effect and confirmed-booking protection stated.
- [ ] Version history and diff designed.
- [ ] Overlap conflict handled.
- [ ] Reason and audit reference shown.
