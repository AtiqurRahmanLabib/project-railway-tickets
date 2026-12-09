# S-00 — Staff sign-in, MFA and step-up

| Field | Value |
|---|---|
| Screen ID | S-00 |
| Route | `/sign-in`, `/mfa`, step-up dialog |
| Route group | `(public)` then `(staff)` / `(admin)` |
| Actors | Ticket Examiner, Support, Refund Officer, Operations, Administrator |
| Priority / status | P0 · MVP P0 |
| Journeys | J2, J7 |
| Traces | FR-ACC-07, BR-ADM-02, SOD-01, US-0206, API_AUTHORIZATION §5 |
| Depends on | P-15, S-01, A-03 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the staff authentication surfaces: TOTP enrolment, TOTP challenge, and
the step-up dialog used before privileged actions. Staff cannot operate without
an enrolled factor. Step-up is required within five minutes for refund decisions
and role grants. The experience must be fast on a phone at a station, and must
not reveal a role before the second factor succeeds.

Deliver: enrolment, challenge, recovery-code, step-up dialog, expired step-up,
failed attempt and locked states, at 360px and desktop.

## Purpose

Protect privileged actions with a second factor and recent proof of presence.

## Layout

### Enrolment

- Full-screen, minimal chrome.
- H1 “Set up two-factor authentication”.
- QR code plus a manual secret fallback.
- Code input to confirm.
- Recovery codes shown once, downloadable/printable, with an explicit
  “I’ve saved these codes” confirmation.

### Challenge

- 420px panel; code input; `Verify`.
- `Use a recovery code` secondary link.
- No role name, no admin navigation.

### Step-up dialog

- Modal over the current screen, preserving context.
- Title: “Confirm it’s you”.
- Explanation of the action being authorised and its consequence.
- Code input, `Confirm`, `Cancel`.
- Shows remaining validity (“Confirmed 3 minutes ago”) on return.

## Components

| Component | Notes |
|---|---|
| QR block | Accessible text alternative with manual secret |
| Code input | One-time-code autocomplete |
| Recovery code | Single-use, hashed server-side |
| Step-up dialog | Reason field if the action requires one |
| Session indicator | “Step-up active until {time}” |

## Data rules

- No staff route renders without an enrolled factor.
- Step-up validity is server-provided; the UI does not assume five minutes.
- Every attempt is audited; the UI does not show audit data here.
- Failed attempts are rate limited; do not reveal whether the code or the account
  was wrong.
- Recovery codes are shown once and never retrievable again.
- Do not display the user’s role until MFA succeeds if that would leak scope.

## Interactions

1. First factor succeeds → challenge, return path preserved.
2. Invalid code keeps the input and shows a generic error.
3. Recovery code path accepts a code and then requires a new factor setup if
   appropriate.
4. Eligible privileged action triggers step-up in place; on success the action
   continues without losing form data.
5. Cancel returns to the screen with the action unperformed and data intact.
6. Expired step-up re-prompts without discarding the pending action.

## States

| State | Treatment |
|---|---|
| Enrolment required | QR + confirm |
| Challenge | Code entry |
| Recovery | Code entry + warning |
| Step-up required | Modal with action context |
| Step-up active | Quiet indicator, no re-prompt |
| Expired | Re-prompt, action preserved |
| Invalid | Generic error, retry |
| Locked | Explain and support path |
| Offline | Explain that step-up needs connectivity |

## Accessibility

- QR has a manual secret and instructions for screen readers.
- Code input labelled and paste-friendly.
- Dialog traps focus, ESC cancels, focus returns to the trigger.
- Error announced once.
- 48px targets for staff actions.
- Works at 360px with large text.

## Copy

- H1: “Set up two-factor authentication”
- Challenge: “Enter the 6-digit code from your authenticator app.”
- Step-up: “Confirm it’s you to {action}.”
- Expired: “Your confirmation expired. Confirm again to continue.”
- Recovery: “Each recovery code works once. Store them securely.”

## Open decisions

Q-47 which staff roles exist; Q-58 staff devices. Do not invent biometric or
hardware-token support.

## Designer checklist

- [ ] Enrolment, challenge, recovery and step-up all designed.
- [ ] Step-up preserves the pending action and form data.
- [ ] No role disclosure before MFA.
- [ ] Offline step-up limitation stated.
- [ ] 48px targets at 360px.
