# A-05 — Audit trail

| Field | Value |
|---|---|
| Screen ID | A-05 |
| Route | `/admin/audit` |
| Route group | `(admin)` |
| Actors | Administrator; staff see own actions |
| Priority / status | P0 · MVP P0 |
| Journeys | J7 |
| Traces | FR-ADM-09, FR-AUD-01/02, BR-AUD-01, BR-ADM-06, US-1204 |
| Depends on | A-03, A-04 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the audit trail: an append-only, searchable, tamper-evident record of
privileged and financial actions. Every row shows actor, action, resource, reason,
time and correlation id. The UI offers no edit or delete. An integrity check
reports chain state. Staff see their own actions; administrators see the wider
scope permitted.

Deliver: desktop and mobile; list, filters, detail, integrity-check running/ok/
failed, empty and permission-denied states.

## Purpose

Prove what happened, who did it, and why — without allowing alteration.

## Layout

- Admin shell; H1 “Audit trail”.
- Filter bar: actor, action, resource type/id, date range, correlation id.
- Table: time, actor, action, resource, reason, correlation id, `View`.
- Detail drawer: full event, before/after redacted diff, related events.
- `Run integrity check` in the header; result banner with timestamp and range.
- Export only if permissioned and audited; do not invent export.

## Components

| Component | Notes |
|---|---|
| Audit table | Sticky header, monospace IDs |
| Filter bar | Explicit apply/reset |
| Diff viewer | Redacted before/after |
| Integrity banner | Chain OK / broken at {record} |
| Correlation link | Groups events from one request |

## Data rules

- Records are append-only; no edit/delete controls exist at all.
- Before/after values are redacted per field-level authorization.
- Do not show secrets, card data or full PII.
- Correlation id links related events but is not an internal database id.
- Integrity check reports the chain state; do not simulate a pass.
- Staff scope is enforced server-side; the UI does not fetch the global list then
  filter.

## Interactions

1. Filters apply on submit; URL reflects them.
2. `View` opens the detail drawer.
3. `Run integrity check` shows progress, then result with checked range.
4. Correlation id filters to related events.
5. Row selection does not offer bulk delete; none exists.

## States

| State | Treatment |
|---|---|
| Loading | Table skeleton |
| List | Events |
| Empty | “No events match these filters.” |
| Detail | Full event + diff |
| Integrity running | Progress |
| Integrity OK | Check + timestamp |
| Integrity failed | Alert naming the break point, support escalation |
| Permission denied | Explanation, no data |

## Accessibility

- Table has caption, headers and scope.
- Monospace IDs are selectable and copyable.
- Diff uses text labels (“before”/“after”), not colour alone.
- Integrity result announced.
- Drawer traps focus and restores it.
- Works at 360px as stacked event cards.

## Copy

- H1: “Audit trail”
- Empty: “No events match these filters.”
- Integrity OK: “Audit chain verified to {time}.”
- Integrity failed: “The audit chain could not be verified. Contact the security
  lead.”
- Immutable note: “Audit records cannot be edited or deleted.”

## Open decisions

Q-50 retention; Q-56 privacy; Q-47 auditor role (R-11 future). Do not add an
auditor console.

## Designer checklist

- [ ] No edit/delete affordance anywhere.
- [ ] Redaction applied to before/after.
- [ ] Filters include actor, action, resource, date.
- [ ] Integrity check states designed, including failure.
- [ ] Staff see only their permitted scope.
