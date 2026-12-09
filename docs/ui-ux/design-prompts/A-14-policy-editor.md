# A-14 — Cancellation and refund policy editor

| Field | Value |
|---|---|
| Screen ID | A-14 |
| Route | `/admin/policies` |
| Route group | `(admin)` |
| Actors | Administrator |
| Priority / status | P0 · **Blocked — Q-41 (slabs), Q-88 (storage model)** |
| Journeys | J5, J6 |
| Traces | FR-ADM-03, FR-CAN-03, BR-CAN-03, BR-ADM-05, US-1001, US-1203 |
| Depends on | A-13, A-05 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the versioned cancellation and refund policy editor. **Q-41 (slabs) and
Q-88 (storage model) are open**, so design the structure — versions, time bands,
charge and refund rules, effective dates, preview, activation — without inventing
percentages, fees or legal wording. Published versions are immutable.

Deliver: desktop and mobile; policy list, draft editor with time bands, preview,
validation, overlap conflict, activation and read-only published states.

## Purpose

Let the operator publish the cancellation terms passengers see, safely and
traceably.

## Layout

- Admin shell; H1 “Cancellation and refund policy”.
- Policy list: name, version, effective dates, status, last updated.
- Detail:
  - Version selector (draft/published/retired/superseded).
  - Time-band table: “from {time before departure} to {time before departure}”,
    charge rule, refund rule. Rows are ordered and non-overlapping.
  - Rule editor: percentage or fixed amount selector; the value is an input, not
    a design decision.
  - Refund destination and timeline fields only if approved by Q-43/Q-33.
  - Preview: sample booking at several departure offsets, showing the resulting
    quote as the server computes it.
  - `Publish` with reason and effective date.
- Published view is read-only with `Duplicate to draft`.

## Components

| Component | Notes |
|---|---|
| Time-band table | Ordered rows, no gaps/overlaps |
| Rule editor | Percentage/fixed, currency-aware |
| Preview | Offsets + computed charge/refund |
| Version badge | Draft/Published/Retired |
| Validation panel | All errors |
| Publish dialog | Reason + effective date |

## Data rules

- **Do not prefill or invent slab values.** The editor accepts approved values.
- Bands must be ordered, non-overlapping and cover the defined period.
- Charge + refund must reconcile to the paid amount for a sample booking.
- Preview uses the server quote; no browser calculation.
- Published versions are immutable.
- Effective dates are prospective; existing bookings keep the version that
  applied when they were confirmed, unless policy explicitly says otherwise.
- Storage model follows Q-88; the UI must not assume a schema.

## Interactions

1. `New policy version` starts a draft.
2. `Add time band` inserts a row; overlap is rejected inline.
3. `Preview` runs several offsets and shows the result.
4. `Publish` validates all bands, requires a reason, and shows the effective date.
5. Editing a published policy offers `Duplicate to draft`.

## States

| State | Treatment |
|---|---|
| Loading | Table skeleton |
| Draft | Editable |
| Preview | Sample quotes |
| Validation | All errors listed |
| Overlap/gap | Blocking |
| Published | Read-only |
| Publish success | Version + audit reference |
| Permission denied | Read-only/no access |

## Accessibility

- Time-band table has caption/headers; each input labelled with its band.
- Preview results are a table with offsets and amounts.
- Validation errors linked to rows.
- Dialog traps focus.
- Works at 360px as stacked bands.
- No colour-only status.

## Copy

- H1: “Cancellation and refund policy”
- Draft: “Draft version”
- Publish: “Publish this policy from {date}?”
- Immutable: “Published policies can’t be edited. Duplicate to a draft.”
- Preview: “Example charges at different times before departure”

## Open decisions

**Q-41 slabs and Q-88 storage model block final values and structure.** Q-33
timeline; Q-43 destination; Q-44 approval.

## Designer checklist

- [ ] No invented slab values or legal text.
- [ ] Bands ordered, non-overlapping, complete.
- [ ] Preview is server-computed.
- [ ] Published versions immutable.
- [ ] Blocking decisions stated on the screen brief.
