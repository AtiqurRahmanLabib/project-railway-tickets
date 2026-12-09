# P-17 — Verify contact

| Field | Value |
|---|---|
| Screen ID | P-17 |
| Route | `/verify` |
| Route group | `(public)` |
| Actors | Guest, Passenger |
| Priority / status | P0 · MVP P0 |
| Journeys | J2 |
| Traces | FR-ACC-01, BR-BOOK-14, US-0201 |
| Depends on | P-16, P-15, P-05 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the contact-verification screen. The passenger has registered or changed
a contact and must prove control before they can hold seats or pay. Handle link
and code variants, expiry, resend limits and the already-verified state.

Deliver: desktop and mobile; link-entry, code-entry, verifying, expired, invalid,
already-verified, resend-cooldown and rate-limited states.

## Purpose

Confirm the account controls a reachable email or phone, then return the user to
their booking intent.

## Layout

- Centred 420px panel.
- H1 “Verify your email” / “Verify your phone”.
- Explanation naming the masked destination: “We sent a 6-digit code to
  a•••@example.com.”
- Code input (6 digits, one field or segmented, paste-friendly).
- Primary `Verify`; secondary `Resend code` with cooldown; `Change contact`.
- If the link variant is used, the code is prefilled from the URL and verified
  automatically with a visible checking state.

## Components

| Component | Notes |
|---|---|
| Code input | Numeric, autocomplete one-time-code, paste support |
| Masked destination | Consistent mask, never the full value |
| Resend | Cooldown timer, rate-limit aware |
| Alert | Expired, invalid, already used |
| Success panel | Return to booking or account |

## Data rules

- Verification links/codes are single-use and expire.
- Do not reveal the full email/phone.
- Do not auto-resend in a loop.
- If already verified, say so and offer continue; do not show an error.
- Verification does not grant a booking; it only unlocks hold/payment.

## Interactions

1. Entering six digits submits automatically; a manual `Verify` remains for
   accessibility.
2. Invalid code keeps the value for correction and shows an inline error.
3. Expired code offers `Send a new code`.
4. Resend disables for the cooldown and announces when available.
5. Success returns to the preserved booking step or P-10.

## States

| State | Treatment |
|---|---|
| Awaiting code | Code input, masked destination |
| Verifying | Busy, input read-only |
| Invalid | Inline error, value preserved |
| Expired | Explain, resend |
| Already verified | Success, continue |
| Resend cooldown | Disabled with remaining time |
| Rate limited | Explain and wait |
| Link invalid | Explain and offer code entry |

## Accessibility

- Code input has a visible label and `autocomplete="one-time-code"`.
- Errors are announced; focus remains usable.
- Segmented inputs must behave as one field for screen readers, or use a single
  input.
- Cooldown is announced when it ends, not every second.
- 44px targets.

## Copy

- H1: “Verify your email”
- Sub: “Enter the 6-digit code we sent to {masked}.”
- Invalid: “That code isn’t correct. Check it and try again.”
- Expired: “That code has expired. Send a new one.”
- Already: “Your email is already verified.”

## Open decisions

Q-17 whether phone is required; Q-56 privacy copy; Q-58 browser support for
`one-time-code`.

## Designer checklist

- [ ] Link and code variants both handled.
- [ ] Masked destination, never full contact.
- [ ] Expired, invalid, already-verified, cooldown designed.
- [ ] Success returns to the preserved booking step.
- [ ] No auto-resend loop.
