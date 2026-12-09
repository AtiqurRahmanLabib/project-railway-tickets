# A-06 — Refund operations

| Field | Value |
|---|---|
| Screen ID | A-06 |
| Route | `/admin/refunds` |
| Route group | `(admin)` |
| Actors | Refund Officer, Administrator |
| Priority / status | P1 · **Blocked — Q-41, Q-44, Q-29** |
| Journeys | J5, J7 |
| Traces | FR-REF-07, FR-PAY-11, BR-REF-07, US-1005 |
| Depends on | A-05, P-14 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the refund operations ledger for staff who must ensure owed money is paid.
It lists requested, submitted, completed, failed and ageing refunds; supports
idempotent retry with a reason; highlights reconciliation gaps where the gateway
completed something the platform has not recorded. Approval routing above a
threshold depends on Q-29/Q-44 and must be marked unresolved.

Deliver: desktop and mobile; ledger, filters, detail, retry, reconciliation
mismatch, approval-required, approval-denied and export states.

## Purpose

Recover failed refunds and prove that every owed refund reaches completion.

## Layout

- Admin shell; H1 “Refunds”.
- Summary row: owed, submitted, failed, ageing beyond threshold — each with
  freshness and a filter link.
- Filters: state, date range, amount range, payment reference, ageing bucket.
- Table: refund reference, booking/PNR, amount, state, requested at, last attempt,
  gateway reference, ageing, actions.
- Detail drawer: payment context, attempts, gateway responses (sanitised), audit,
  `Retry refund`, `Reconcile`.
- Approval panel appears only if a threshold applies; otherwise omit.

## Components

| Component | Notes |
|---|---|
| Ledger table | Sticky header, monospace references |
| Ageing indicator | Text bucket + days, not colour alone |
| Retry dialog | Reason required, idempotent |
| Reconciliation panel | Platform vs gateway state |
| Approval gate | Only if policy defines it |
| Export | Permissioned and audited |

## Data rules

- Amounts are server values; never computed in the browser.
- Retry uses the same refund reference as the gateway idempotency key; a retry
  never creates a second refund.
- Failed refunds remain owed and retryable.
- Gateway payloads are never displayed raw; show a sanitised code and message.
- Reconciliation shows mismatches, not guesses; a manual resolution path must be
  audited.
- Do not display a threshold or approval chain that Q-29/Q-44 has not approved.
- Refund destinations follow Q-43.

## Interactions

1. Filtering updates the ledger and URL.
2. `Retry refund` opens a reason dialog and confirms idempotency.
3. `Reconcile` compares and shows a side-by-side state.
4. If a threshold applies, `Approve` requires step-up and a reason; self-approval
   is blocked (SOD-01).
5. `Export` downloads a permissioned CSV and records the export.

## States

| State | Treatment |
|---|---|
| Loading | Table skeleton |
| Ledger | Rows |
| Empty | “No refunds match these filters.” |
| Failed | Failed state + retry |
| Ageing | Bucket + days, highlighted by text |
| Mismatch | Reconciliation required |
| Approval required | Pending approval, no retry |
| Approval denied | Reason + audit |
| Export denied | Permission explanation |

## Accessibility

- Real table with caption and headers.
- Ageing and state are text; colour is secondary.
- Retry dialog traps focus and preserves row context.
- Amounts have currency in the accessible label.
- Works at 360px as stacked records.
- No icon-only actions.

## Copy

- H1: “Refunds”
- Failed: “Failed — retry available”
- Retry: “Retry refund?”
- Reconciliation: “The provider reports a different state. Reconcile before
  retrying.”
- Approval: “This refund needs approval before submission.”
- Threshold pending: (approval controls hidden, not invented)

## Open decisions

**Q-41 slabs; Q-44 approver roles; Q-29 threshold — all block final controls.**
Q-43 destination; Q-33 timeline.

## Designer checklist

- [ ] No invented threshold or approver.
- [ ] Retry is idempotent and reasoned.
- [ ] Reconciliation mismatch designed.
- [ ] Self-approval blocked where approval exists.
- [ ] Gateway payloads sanitised.
