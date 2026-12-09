# P-13 — Cancellation quote and confirmation

| Field | Value |
|---|---|
| Screen ID | P-13 |
| Route | `/account/bookings/[bookingId]/cancel` |
| Route group | `(account)` |
| Actors | Passenger |
| Priority / status | P0 · **Blocked — Q-41 (refund slabs), Q-88** |
| Journeys | J5 |
| Traces | FR-CAN-01/02/03/07, BR-CAN-02/03/04/05/08, US-1001, US-1002 |
| Depends on | P-11, P-14 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the cancellation quote and confirmation flow. It must show the exact
charge, the exact refund, and the policy version that produced them before the
passenger commits. The quote is advisory until cancellation is confirmed
(BR-CAN-08). **Do not invent refund slabs or percentages** — Q-41 and Q-88 are
open, so design the structure and mark values as policy-driven.

Deliver: desktop and mobile; eligible, ineligible (past cut-off), quote loading,
quote expired, confirmation, success and failure states.

## Purpose

Let a passenger make an informed cancellation decision and complete it exactly
once.

## Layout

- Header: trip summary (route, date, departure time at boarding station, PNR).
- Quote panel:
  - “Amount paid”, “Cancellation charge”, “Refund due” as an itemised table.
  - Policy name and version reference.
  - Quote timestamp and advisory notice.
- Warning: whole-booking cancellation only in MVP (BR-CAN-05). Partial
  cancellation is not offered.
- Confirmation block: irreversible-action notice, reason field only if policy
  requires it, and a checkbox acknowledging the refund terms if legally required.
- Primary: `Confirm cancellation` (danger). Secondary: `Keep booking`.
- After confirmation: receipt with cancellation reference and refund status
  link.

## Components

| Component | Notes |
|---|---|
| Quote table | Every line from the server; sums to paid amount |
| Policy reference | Name + version + effective date |
| Countdown | Time remaining before cut-off, server-based |
| Danger button | Requires explicit confirmation |
| Confirmation dialog | Restates charge and refund, not just “Are you sure?” |
| Receipt panel | Cancellation reference, refund status |

## Data rules

- Quote uses scheduled departure at the boarding station and its timezone.
- Charge and refund are itemised and must sum to the paid amount; if they do not,
  show a data-integrity error and block confirmation.
- Quote is advisory; if it expires or policy changes, re-quote before confirming.
- Never compute the refund in the browser or display a hard-coded slab.
- If the request is after cut-off, refuse with the reason and show alternatives
  (view ticket, contact support). Do not show a disabled confirm button without
  explanation.
- Cancellation applies to the whole booking in MVP; do not offer per-passenger
  selection.

## Interactions

1. Screen requests a quote on load and shows its timestamp.
2. `Confirm cancellation` opens an alert dialog restating the exact amounts.
3. Confirming submits idempotently; the button becomes `Cancelling…`.
4. Success replaces the quote with a receipt and refund status link.
5. Repeated submission returns the same cancellation, not a second refund.
6. `Keep booking` returns to P-11 with no change.

## States

| State | Treatment |
|---|---|
| Quote loading | Skeleton amounts, confirm disabled |
| Eligible | Full itemised quote |
| Ineligible — cut-off | Refusal with reason and next steps |
| Quote expired | Re-quote prompt; no confirmation on stale values |
| Confirming | Busy, no double submit |
| Confirmed | Receipt, refund status |
| Failed — dependency | Explain nothing was cancelled, retry |
| Failed — already cancelled | Show existing cancellation and refund |

## Accessibility

- Amounts are a real table with row headers; refund is emphasised in text.
- The irreversible warning is associated with the confirm button.
- Dialog traps focus, ESC cancels, focus returns to the trigger.
- Countdown announced at thresholds, not every second.
- Danger action is not colour-only; it carries explicit wording.
- Receipt is announced and focused after confirmation.

## Copy

- H1: “Cancel this booking?”
- Quote: “If you cancel now, we’ll charge {amount} and refund {amount}.”
- Advisory: “This quote is based on the policy in effect now. It is confirmed
  only when you cancel.”
- Ineligible: “This booking is past the cancellation cut-off ({time}).”
- Success: “Booking cancelled. Your refund is {status}.”

## Open decisions

**Q-41 refund slabs — blocks final values.** Q-88 policy storage; Q-33 refund
timeline; Q-43 refund destination; Q-21 cut-off; Q-24 partial cancellation.

## Designer checklist

- [ ] No invented refund values anywhere.
- [ ] Quote is itemised and sums to the paid amount.
- [ ] Advisory status and re-quote path are designed.
- [ ] Whole-booking-only rule is stated.
- [ ] Cut-off refusal and already-cancelled states are designed.
