# P-14 — Refund status

| Field | Value |
|---|---|
| Screen ID | P-14 |
| Route | `/account/bookings/[bookingId]/refund` |
| Route group | `(account)` |
| Actors | Passenger |
| Priority / status | P0 · **Blocked — Q-33, Q-41** |
| Journeys | J5 |
| Traces | FR-REF-03, BR-REF-03, US-1004 |
| Depends on | P-13, P-11 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the passenger’s refund-tracking screen. It shows the refund amount, the
current refund state, an ordered timeline, and the expected completion window
**only if policy defines one**. Q-33 is unresolved, so the design must not
promise a settlement date.

Deliver: desktop and mobile; requested, approved, submitted, completed, failed,
reversed, pending-timeline and unknown-status states.

## Purpose

Tell the passenger where their money is, without inventing a promise.

## Layout

- Header: booking reference, cancellation date, refund amount, status badge.
- Summary strip: amount, destination (original instrument vs credit only if
  Q-43 confirms), reference.
- Timeline: ordered events — requested → approved → submitted → completed, with
  timestamp and actor type. Failed and reversed branch clearly.
- Expected completion: if policy provides a window, show “Expected by {date}”
  with the policy reference. If not, show “Timeline pending policy approval”
  internally or a neutral “We’ll email you when it completes” — never a guessed
  date.
- Help: what to do if the card is closed or the refund fails.
- Actions: `Back to booking`, `Contact support` with refund reference.

## Components

| Component | Notes |
|---|---|
| Status badge | Approved refund states |
| Timeline | Ordered list, not a progress bar alone |
| Amount | Server value, currency |
| Policy note | Source and version |
| Support reference | Refund reference, not internal IDs |

## Data rules

- Refund states are a closed set; unknown values render `Status unavailable`.
- Never expose gateway payloads, internal IDs or another passenger’s data.
- Show the refund amount from the server; do not recompute from the quote.
- If the refund failed, say whether it will be retried and by whom, without
  promising a date.
- Staff access is permissioned; this screen is owner-only.

## Interactions

1. Timeline expands an event for detail (timestamp, channel) without navigating.
2. `Contact support` prefills the refund reference.
3. Refresh re-queries; no automatic polling after a terminal state.
4. If completed, show completion time and destination (brand + last4 if card).

## States

| State | Treatment |
|---|---|
| Requested | Timeline start, no completion claim |
| Approved | Next step stated |
| Submitted | “Sent to your bank/provider” with no invented SLA |
| Completed | Completion time, destination |
| Failed | Reason category, retry/support path |
| Reversed | Explanation and support |
| Unknown status | Neutral fallback + support |
| No timeline policy | “We’ll notify you when it completes.” |

## Accessibility

- Timeline is an ordered list with each item’s status in text.
- Status changes announced once.
- Amount and reference are readable by screen reader in a logical order.
- No colour-only progress.
- Works at 320px and 200% zoom.

## Copy

- H1: “Refund status”
- Requested: “Your refund request has been received.”
- Submitted: “Your refund has been sent to your payment provider.”
- Completed: “Your refund was completed on {date}.”
- Failed: “We couldn’t complete this refund. We’re reviewing it.”
- No timeline: “We’ll email you as soon as the refund completes.”

## Open decisions

**Q-33 settlement timeline — blocks the expected-date promise.** Q-41 slabs
(amount), Q-43 destination, Q-44 approval.

## Designer checklist

- [ ] No invented completion date or SLA.
- [ ] All refund states including failed and reversed are designed.
- [ ] Amount is server-provided.
- [ ] Unknown status is safe.
- [ ] Support path carries the refund reference.
