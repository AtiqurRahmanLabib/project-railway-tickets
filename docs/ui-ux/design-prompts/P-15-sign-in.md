# P-15 — Sign in

| Field | Value |
|---|---|
| Screen ID | P-15 |
| Route | `/sign-in` |
| Route group | `(public)` |
| Actors | Passenger, Staff (first factor) |
| Priority / status | P0 · MVP P0 |
| Journeys | J2, J7 |
| Traces | FR-ACC-02, NFR-SEC-04/05, US-0202, US-0206 |
| Depends on | P-16, P-17, P-18, S-00 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the sign-in screen for passengers and staff. It is one screen with two
outcomes: a passenger session, or a staff session that must continue to MFA
(S-00). It must not reveal whether an email belongs to a staff account, must
preserve the return path, and must explain lockout and rate limiting calmly.

Deliver: desktop and mobile; default, validation error, invalid credentials,
locked account, rate-limited, unverified account and session-expired return
states.

## Purpose

Authenticate a user and return them to the exact step they were attempting.

## Layout

- Centred 420px panel on `canvas`; public shell header only.
- H1 “Sign in”, one-line supporting text.
- Email, password with show/hide, `Sign in`.
- Secondary: `Forgot password?`, `Create an account`.
- If a return path exists, a quiet note: “You’ll return to {context} after
  signing in.”
- No social sign-in (P3, not MVP).

## Components

| Component | Notes |
|---|---|
| Input | Email autocomplete, password manager support |
| Password reveal | Accessible toggle, does not change value |
| Submit | Busy state, no double submit |
| Alert | Generic invalid-credentials message |
| Return-path notice | Contextual, never a raw URL |

## Data rules

- Invalid email and invalid password produce the same message.
- Do not disclose whether an account exists, is staff, or is locked beyond the
  approved lockout message.
- Staff sign-in proceeds to TOTP challenge; the UI must not reveal role before
  the second factor.
- Unverified accounts are allowed to sign in but cannot hold or pay; state this
  after authentication, not as a credential error.
- Return path is validated server-side; never redirect to an external URL.

## Interactions

1. Enter submits.
2. Success returns to the preserved path or the role’s home.
3. Failure shows one alert and keeps the email.
4. `Forgot password?` opens P-18.
5. `Create an account` opens P-16.
6. Rate limiting shows a wait time if provided; no countdown panic.

## States

| State | Treatment |
|---|---|
| Default | Empty fields |
| Submitting | Busy, disabled |
| Invalid credentials | Generic alert, email preserved |
| Locked | Explain lockout and recovery path |
| Rate limited | Explain wait, no repeated attempts |
| Unverified | Signed in with a verification reminder banner |
| Session expired | Explain why, return path preserved |
| Staff | Continue to TOTP, no role disclosure |

## Accessibility

- Visible labels; `autocomplete="email"` and `current-password`.
- Error alert announced and focused.
- Password reveal button has an accessible name and pressed state.
- Focus order follows the visual order.
- 44px targets; works at 320px.
- No CAPTCHA unless approved; if added, it must be accessible.

## Copy

- H1: “Sign in”
- Sub: “Access your bookings and tickets.”
- Invalid: “Email or password is incorrect.”
- Locked: “This account is temporarily locked. Try again in {time} or reset your
  password.”
- Unverified: “Verify your email or phone to finish booking.”

## Open decisions

Q-15 guest checkout; Q-56 privacy; Q-58 browser scope.

## Designer checklist

- [ ] Generic credential failure; no account enumeration.
- [ ] Return path preserved and shown in human terms.
- [ ] Staff path to MFA designed without role disclosure.
- [ ] Lockout and rate-limit states designed.
- [ ] Unverified-account state designed.
