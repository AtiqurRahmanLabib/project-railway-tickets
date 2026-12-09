# A-08 — Station registry

| Field | Value |
|---|---|
| Screen ID | A-08 |
| Route | `/admin/network/stations` |
| Route group | `(admin)` |
| Actors | Operations, Administrator |
| Priority / status | P0 · MVP P0 |
| Journeys | J6 |
| Traces | FR-RT-01, FR-ADM-01, BR-ADM-02, US-0301, US-0308 |
| Depends on | A-05 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the station registry: list, create, edit and deactivate stations. Station
code is unique, normalised and immutable once referenced. Timezone and
accessibility attributes are required per policy. Every create, update and
deactivation is audited with a reason.

Deliver: desktop and mobile; list, filters, create, edit, validation errors,
code-immutable, in-use deactivation, success and permission-denied states.

## Purpose

Maintain the governed set of real, timezone-aware stops every trip references.

## Layout

- Admin shell, Network section; breadcrumb `Network / Stations`.
- Header: “Stations”, `New station`.
- Filters: search by code/name/city, status, country.
- Table: code, name, city, country, timezone, accessibility attributes, status,
  updated, actions.
- Create/edit page or large drawer:
  - Code (immutable after first reference), name, city, country, timezone,
    coordinates, accessibility attributes.
  - Status and effective date.
  - Reason for change (required on create/update/deactivate per audit rule).
- Deactivate confirmation explains existing references.

## Components

| Component | Notes |
|---|---|
| Station table | Sticky header, cursor pagination |
| Code field | Monospace, uppercase normalisation |
| Timezone select | IANA zone list, searchable |
| Attribute checkboxes | Only approved attributes |
| Reason field | Required, shown in audit |
| Deactivate dialog | Impact summary |

## Data rules

- Code is unique and normalised; once referenced it cannot be edited.
- Timezone is required; do not default to the browser timezone.
- Accessibility attributes come from the approved list; do not invent amenities.
- Deactivation is soft; a station in use cannot be hard-deleted.
- Public lookup data must remain consistent after edits.
- Every mutation requires a reason and is audited.

## Interactions

1. `New station` opens an empty form.
2. `Edit` opens the station; code is disabled with an explanation if referenced.
3. Save validates inline and preserves input.
4. `Deactivate` confirms with an impact list; success returns to the list.
5. Filters and pagination persist in the URL.

## States

| State | Treatment |
|---|---|
| Loading | Table skeleton |
| List | Rows |
| Empty | “No stations yet.” + `New station` |
| Filtered empty | Clear filters |
| Create/edit | Form |
| Validation error | Inline + summary |
| Code immutable | Disabled field + explanation |
| In use | Deactivation blocked with references |
| Success | Row updated + audit reference |

## Accessibility

- Table caption and headers; row actions labelled with the station code.
- Form fields have visible labels; timezone select is keyboard operable.
- Code immutable state is explained, not just greyed.
- Dialog traps focus.
- Works at 360px as labelled cards.
- No colour-only status.

## Copy

- H1: “Stations”
- New: “New station”
- Code help: “Unique code, for example `LDN-KGX`. It can’t change once a trip uses
  it.”
- In use: “This station is referenced by {n} trips and can’t be deactivated.”
- Reason: “Why is this change being made?”

## Open decisions

Q-78 accessibility attributes; Q-03 country/locale; Q-77 network shape. Do not
invent attribute lists.

## Designer checklist

- [ ] Code immutability designed.
- [ ] Timezone required, never defaulted silently.
- [ ] Deactivation impact and in-use block designed.
- [ ] Every mutation has a reason.
- [ ] List/filter/empty states designed.
