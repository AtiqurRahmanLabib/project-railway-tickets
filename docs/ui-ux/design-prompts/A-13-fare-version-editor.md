# A-13 — Fare version editor

| Field | Value |
|---|---|
| Screen ID | A-13 |
| Route | `/admin/fares` |
| Route group | `(admin)` |
| Actors | Administrator (pricing) |
| Priority / status | P0 · MVP P0 |
| Journeys | J6 |
| Traces | FR-ADM-03, FR-FARE-01/03, BR-ADM-04/05, BR-FARE-02/05, US-0401, US-0403 |
| Depends on | A-10, A-11, A-12 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the fare administration surface. Fare rules are versioned by segment,
class and category. A draft version can be previewed against a real trip and
segment before activation. Activation requires a reason and an authorised role.
Two active versions cannot overlap for the same scope. Every change is audited.

Deliver: desktop and mobile; fare list, draft editor, rule table, preview,
validation errors, overlap conflict, activation and audit states.

## Purpose

Change prices without a deployment or a spreadsheet, with a real preview.

## Layout

- Admin shell; H1 “Fares”.
- Fare list: scope (route/segment), class, category, active version, effective
  dates, status.
- Detail:
  - Version selector (draft/active/retired/superseded).
  - Rule table: segment, class, category, base fare, taxes, fees, rounding.
  - `Add rule`, `Edit rule`, `Remove rule` on draft only.
  - Preview panel: choose a real trip and segment, show the computed fare
    breakdown as returned by the API.
- `Activate` primary; `Duplicate to draft` on active versions.
- Currency comes from configuration; do not assume one.

## Components

| Component | Notes |
|---|---|
| Rule table | Sticky header, inline edit on draft |
| Preview | Trip/segment picker + itemised result |
| Version badge | Draft/Active/Retired/Superseded |
| Overlap warning | Names the conflicting version |
| Activation dialog | Reason + effective date |

## Data rules

- Preview calls the server quote endpoint; do not compute fares in the browser.
- A preview must use a real trip and a sellable segment.
- Active versions cannot overlap for the same scope.
- Activation requires the authorised role and a reason; step-up if privileged.
- Published/active versions are immutable.
- Taxes, fees and rounding are server-defined; do not invent percentages or
  rounding rules (Q-26).
- Currency is configuration (Q-82).

## Interactions

1. `New fare version` starts a draft.
2. Editing rules updates the draft only.
3. `Preview` selects a trip/segment and shows the exact breakdown.
4. `Activate` checks overlap and role, then confirms with a reason.
5. Success shows the active version, effective date and audit reference.
6. Editing an active version offers `Duplicate to draft`.

## States

| State | Treatment |
|---|---|
| Loading | Rule skeleton |
| Draft | Editable |
| Preview running | Busy |
| Preview result | Itemised fare |
| Validation error | Field-level |
| Overlap | Blocking conflict |
| Active | Read-only + duplicate |
| Activation denied | Role/reason explanation |
| Success | Active version + audit |

## Accessibility

- Rule table has caption and headers; inline edit fields are labelled.
- Preview result is a definition list/table with currency in labels.
- Overlap error is announced.
- Dialog traps focus.
- Works at 360px as stacked rules.
- No colour-only status.

## Copy

- H1: “Fares”
- Preview: “Preview against a real trip”
- Activate: “Activate fare version {n}?”
- Overlap: “Version {n} is already active for this scope from {date}.”
- Immutable: “Active fares can’t be edited. Duplicate to a draft.”

## Open decisions

Q-26 tax display and rounding; Q-82 currency; Q-48 who may change fares;
Q-19 concession categories.

## Designer checklist

- [ ] Preview uses a real trip/segment and server values.
- [ ] Active versions immutable.
- [ ] Overlap conflict designed.
- [ ] Activation requires reason and role.
- [ ] No invented tax or rounding rules.
