# P-18 — Password reset

| Field | Value |
|---|---|
| Screen ID | P-18 |
| Route | `/forgot-password`, `/reset-password` |
| Route group | `(public)` |
| Actors | Guest, Passenger |
| Priority / status | P0 · MVP P0 |
| Journeys | J2 |
| Traces | FR-ACC-02/08, NFR-SEC-05, US-0203 |
| Depends on | P-15 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the two-step password reset: request a link, then set a new password.
The request step must not reveal whether an account exists. The reset step must
handle expired, already-used and invalid tokens, and must not lock the user out
of an active session unexpectedly.

Deliver: request, sent, reset, success, expired-token, invalid-token,
weak-password and rate-limited states, desktop and mobile.

## Purpose

Restore access safely without account enumeration or token reuse.

## Layout

### Request

- Centred 420px panel.
- H1 “Reset your password”.
- Email field, `Send reset link`.
- Generic confirmation after submit: “If an account exists for this email, we’ve
  sent a reset link.”
- `Back to sign in`.

### Reset

- New password + confirm, static requirements list.
- `Set new password`.
- Token errors shown as a full-panel state with `Request a new link`.

## Components

| Component | Notes |
|---|---|
| Email input | Autocomplete email |
| Password inputs | New-password autocomplete, reveal toggle |
| Generic confirmation | No account disclosure |
| Token state | Expired / used / invalid |
| Success | Sign-in action |

## Data rules

- Always show the same response for known and unknown emails.
- Reset links are single-use and expiring.
- Do not display the email address in full on the reset screen if it was passed
  in a token; use a mask.
- Do not invalidate other sessions silently beyond the approved policy; state
  what happens after reset if the API defines it.
- Weak passwords return field-level errors with the specific rule.

## Interactions

1. Request submit shows the generic confirmation and disables resend briefly.
2. Reset submit validates requirements and sets the password.
3. Success routes to P-15 with the email prefilled.
4. Expired/invalid token offers a new request without losing the email context.
5. Rate limiting states the wait.

## States

| State | Treatment |
|---|---|
| Request default | Email empty |
| Request sent | Generic confirmation |
| Reset default | Password fields |
| Weak password | Requirement-specific inline error |
| Expired token | Explain, request new |
| Used token | Explain, sign in or request new |
| Success | Sign in |
| Rate limited | Wait message |
| Service error | Retry, no account disclosure |

## Accessibility

- Visible labels, `autocomplete="new-password"`.
- Requirements list associated with the password field.
- Errors announced and focused.
- Reveal toggles labelled.
- No time-limited copy that pressures the user.
- 44px targets.

## Copy

- H1: “Reset your password”
- Sent: “If an account exists for that email, we’ve sent a reset link.”
- Weak: “Use at least {n} characters.”
- Expired: “This reset link has expired. Request a new one.”
- Success: “Your password has been changed. Sign in to continue.”

## Open decisions

Q-56 privacy wording; Q-58 browser support. Do not invent password policy
values beyond what the API enforces.

## Designer checklist

- [ ] No account enumeration in request or errors.
- [ ] Expired, used and invalid token states designed.
- [ ] Weak-password guidance is specific.
- [ ] Success returns to sign-in.
- [ ] Session effects stated only if approved.
