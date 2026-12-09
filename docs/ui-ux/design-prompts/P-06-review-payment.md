# P-06 — Review and payment handoff

| Field | Value |
|---|---|
| Screen ID | P-06 |
| Route | `/book/[holdId]/review` |
| Route group | `(public)` |
| Actors | Passenger |
| Priority / status | P0 · MVP P0 |
| Journeys | J2 |
| Traces | FR-BOOK-05/07, FR-PAY-01/02/03, FR-FARE-03, BR-FARE-03, BR-BOOK-16, US-0705, US-0802 |
| Depends on | P-05, P-07 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the review and payment-handoff step. This is the moment of commitment:
the passenger must see exactly what they are buying, the full itemised total, the
cancellation terms that apply, and a clear explanation that payment happens on a
hosted gateway. The screen must never imply that payment succeeded before the
server verifies it.

Deliver: desktop and mobile, plus loading, quote-expired, terms-unavailable,
hold-expiring, hold-expired and gateway-unavailable states.

## Purpose

Confirm the booking contents and hand the passenger to the payment provider with
an idempotent payment initiation.

## Layout

### Desktop

- Stepper: Trip → Seats → Passengers → **Review** → Payment.
- Hold banner with server expiry.
- Main:
  - Trip summary with route line, date, train, class and passengers.
  - Passenger list with masked identifiers and edit links back to P-05.
  - Fare breakdown table: base fare per passenger, concessions, taxes, fees,
    discounts, total. Every line comes from the quote.
  - Cancellation terms for this fare, as returned by policy, with a link to the
    full policy page.
  - Consent/acceptance checkbox where required by policy, with the exact
    statement.
- Sidebar: total due, `Pay {amount}`, accepted payment methods from config, and
  a short “You will be redirected to our payment provider” note.

### Mobile

- Summary sections stack; fare breakdown is a definition list, not a squeezed
  table.
- Sticky bottom action with total and `Pay {amount}`.
- Terms expand in place; the checkbox remains visible.

## Components

| Component | Notes |
|---|---|
| Fare breakdown | Itemised, sums exactly to total |
| Policy summary | Server-provided terms; no invented fees |
| Consent checkbox | Only if legally required; links to statement |
| Pay button | Primary, shows amount and currency |
| Gateway handoff panel | Provider name only if configured |
| Hold banner | Persistent, warning thresholds |

## Data rules

- The total is the server quote for this hold. The client never recomputes it.
- If the quote expired or the fare version changed, block payment and show a
  re-quote action with the new total; never charge the old displayed amount.
- Show the applicable cancellation policy version reference; if unavailable,
  disable payment and explain.
- Payment methods come from configuration (Q-27). Do not mock card fields.
- No card number, CVV or expiry is ever collected on this screen.

## Interactions

1. `Edit` beside a passenger returns to P-05 with data intact.
2. `Pay` initiates payment, disables the button, and shows
   `Redirecting to {provider}…`.
3. If initiation fails, the passenger stays here with a retry and no charge.
4. If the hold expires during handoff, the return screen explains the state; this
   screen must not promise a seat.
5. Consent is required only where policy defines it; the checkbox is not
   pre-checked.

## States

| State | Treatment |
|---|---|
| Loading | Skeleton summary and total |
| Ready | Full summary, pay enabled |
| Quote expired | Blocking alert, `Refresh price`, old total struck through |
| Terms unavailable | Payment disabled with reason and support link |
| Hold warning | Amber banner, `Pay now` emphasised |
| Hold expired | Seats released, return to search, no payment initiated |
| Gateway unavailable | Alert, retry, no charge; state persists |
| Redirecting | Busy state, no double submit |

## Accessibility

- Fare breakdown is a real table on desktop with caption and row headers; a
  definition list on mobile with the same values.
- The pay button’s accessible name includes the amount.
- Consent checkbox has a programmatic label and links to the statement.
- Hold timer announced at thresholds only.
- Focus order follows the reading order; sticky footer does not trap focus.
- Errors are announced and focus moves to the alert.

## Copy

- H1: “Review and pay”
- Total label: “Total due”
- CTA: “Pay {amount}”
- Handoff: “You’ll continue to {provider} to pay securely. Railway Express does
  not store your card details.”
- Quote expired: “The price changed while you were reviewing. Review the new
  total before paying.”
- Hold expired: “Your seats were released before payment started. Nothing has
  been charged.”

## Open decisions

Q-26 tax display; Q-27 gateway and methods; Q-33 refund timeline; Q-41
cancellation slabs; Q-43 refund destination; Q-67 payment-in-flight grace.

## Designer checklist

- [ ] Total is itemised and server-provided.
- [ ] Cancellation terms come from policy, not invented copy.
- [ ] No card fields on this screen.
- [ ] Quote-expired and hold-expired states block payment.
- [ ] Handoff explains the redirect before it happens.
