# P-07 — Payment return and pending

| Field | Value |
|---|---|
| Screen ID | P-07 |
| Route | `/book/[holdId]/payment/return` |
| Route group | `(public)` |
| Actors | Passenger |
| Priority / status | P0 · MVP P0 |
| Journeys | J2 |
| Traces | FR-PAY-04/05/07, BR-PAY-03/05/07, US-0803, US-0804, Q-67 |
| Depends on | P-06, P-08 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the payment-return screen. The passenger has come back from a hosted
gateway. The only trustworthy statement is the server’s verified payment status.
The screen must show a neutral “checking” state, then one of: confirmed, pending,
failed, cancelled, or verification unavailable — and must always say whether the
hold is still active and whether money was taken.

Deliver: checking, confirmed, pending, failed, cancelled, timed-out and
verification-unavailable states, desktop and mobile.

## Purpose

Resolve the payment outcome honestly and route the passenger to confirmation,
retry, or support without duplicate charges.

## Layout

- Minimal checkout chrome; no stepper pressure, no marketing.
- Centred 560px panel with status icon, heading, one-line explanation, and a
  details block.
- Details block always includes: PNR (if confirmed), amount, payment status,
  hold status, and next step.
- Primary action varies by state:
  - Confirmed → `View booking`
  - Pending → `Check again` (with last checked time)
  - Failed → `Try payment again`
  - Cancelled → `Return to review`
  - Unavailable → `Check again` + support link

## Components

| Component | Notes |
|---|---|
| Status panel | Icon + word + explanation, not colour alone |
| Verification timestamp | “Checked at {time}” |
| Amount summary | Server value, currency |
| Hold status | Active until {time} / Released / Consumed |
| Support reference | PNR or payment reference, never internal IDs |
| Progress indicator | Indeterminate only while checking |

## Data rules

- Never read success from URL query parameters, redirect status or client state.
- Poll or re-check the payment status endpoint; stop after a bounded period and
  offer manual re-check.
- If the server says pending, do not say “confirmed” and do not issue a ticket
  claim.
- If the gateway webhook has not arrived, show `Verification pending` with an
  explanation that the booking is not yet confirmed.
- Q-67 grace: if payment may still complete after hold expiry, state the
  configuration-driven grace only when the server reports it. Do not invent a
  window.

## Interactions

1. On mount, show `Checking payment…` and call the status endpoint.
2. `Check again` re-queries; rate-limit feedback is explained.
3. Confirmed routes to P-08 automatically only after the server confirms; allow
   manual navigation.
4. Failed allows retry only if the hold is still active; otherwise offer a fresh
   search.
5. Pending explains that an email/SMS will follow and that the booking is not yet
   confirmed.

## States

| State | Treatment |
|---|---|
| Checking | Neutral spinner/progress, `Do not close this page` omitted; safe to leave |
| Confirmed | Green check, PNR, `View booking` |
| Pending | Clock icon, what is happening, `Check again`, hold status |
| Failed | Red x, “No money was taken” only if server confirms; retry |
| Cancelled by user | Neutral, return to review, hold status |
| Timed out | Explain, re-check, support |
| Verification unavailable | Explain dependency failure, do not guess, support |

## Accessibility

- Status change announced assertively once, not repeatedly on poll.
- Focus moves to the status heading after verification.
- Progress indicator has an accessible name and busy state.
- No auto-redirect without a visible countdown and a way to cancel.
- Colour plus icon plus text for every status.

## Copy

- Checking: “Checking your payment…”
- Confirmed: “Booking confirmed. Your reference is {PNR}.”
- Pending: “We’re waiting for the payment provider to confirm. Your booking is
  not confirmed yet.”
- Failed: “Payment failed. {Money statement}.”
- Unavailable: “We can’t confirm the payment right now. Don’t pay again yet.”

## Open decisions

Q-27 gateway; Q-33 refund timeline; Q-67 grace period; Q-64 sandbox.

## Designer checklist

- [ ] No success state derived from the redirect.
- [ ] Every state states money and hold status.
- [ ] Pending is not styled as success or failure.
- [ ] Polling has a stop condition and manual re-check.
- [ ] No internal IDs or gateway payloads shown.
