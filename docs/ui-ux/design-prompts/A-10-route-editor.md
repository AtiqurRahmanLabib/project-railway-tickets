# A-10 — Route and route-version editor

| Field | Value |
|---|---|
| Screen ID | A-10 |
| Route | `/admin/network/routes` |
| Route group | `(admin)` |
| Actors | Operations, Administrator |
| Priority / status | P0 · MVP P0 |
| Journeys | J6 |
| Traces | FR-RT-02/03/04, BR-ROUTE-01/02/03/04/05, BR-TIME-01, US-0303, US-0304 |
| Depends on | A-08 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the route and route-version editor. Routes are ordered stops with
cumulative distance, scheduled offset and day offset. Versions move draft →
published → retired; a published version is immutable. Publication is blocked on
inconsistent data and must report **every** validation failure, not only the
first. Direction and variant are explicit.

Deliver: desktop and mobile; route list, draft editor, validation report,
publication confirmation, published (read-only), retired and conflict states.

## Purpose

Let operations change the network without rewriting what was already sold.

## Layout

- Admin shell, Network; breadcrumb `Network / Routes`.
- Route list: code, name, direction, variant, active version, status, updated.
- Route detail:
  - Version selector (draft/published/retired) with effective dates.
  - Ordered stop list: station code/name, arrival, departure, scheduled offset,
    day offset, cumulative distance, restricted-stop flag.
  - `Add stop`, reorder controls, `Remove`.
  - Validation panel: list of all errors with links to the offending stop.
  - `Publish` primary on draft; `Duplicate to draft` on published.
- Published view is read-only with a clear “Published versions cannot be edited”
  banner and a link to the draft.

## Components

| Component | Notes |
|---|---|
| Version badge | Draft / Published / Retired |
| Stop row | Times, offsets, distance, restriction |
| Validation panel | All failures, each linked |
| Publish dialog | Reason, effective date, summary |
| Immutable banner | Explains the rule |

## Data rules

- Stops are ordered; offsets must be monotonic and day offsets explicit.
- Duplicate stations, missing termini and non-monotonic offsets are rejected.
- A sellable segment requires start strictly before end.
- Restricted stops cannot be sold as origin or destination.
- Publishing requires a reason and is audited.
- Published versions are immutable; changes create a new draft.
- Do not compute distances or times from station data; values are entered or
  returned by the API.

## Interactions

1. `Add stop` inserts after the selected stop and opens station autocomplete.
2. Reorder uses accessible move up/down buttons; drag may be added but not
   required.
3. `Validate` lists every failure; `Publish` is disabled until the list is empty.
4. `Publish` confirms the version, effective date and reason.
5. Editing a published route offers `Duplicate to draft` only.

## States

| State | Treatment |
|---|---|
| Loading | Stop skeleton |
| Draft | Editable |
| Validation errors | Full list, linked |
| Publish ready | Confirmation |
| Published | Read-only + duplicate |
| Retired | Read-only + history |
| Concurrent edit | Conflict notice, reload |
| Permission denied | Read-only/no access |

## Accessibility

- Stop list is an ordered list or table with headers.
- Move controls have names including the station.
- Validation errors are links that focus the field.
- Time and offset values use tabular numerals.
- Works at 360px with stacked stop cards.
- No drag-only interaction.

## Copy

- H1: “Routes”
- Immutable: “Published versions can’t be edited. Create a draft to make changes.”
- Validation: “{n} problems must be fixed before publishing.”
- Publish: “Publish version {n}?”
- Restriction: “Not sellable as origin or destination.”

## Open decisions

Q-77 maximum route stops; Q-03 timezone display. Do not invent stop limits.

## Designer checklist

- [ ] All validation failures are listed.
- [ ] Published versions are visibly immutable.
- [ ] Day offsets and restrictions are explicit.
- [ ] Reordering is keyboard operable.
- [ ] Publish requires a reason and effective date.
