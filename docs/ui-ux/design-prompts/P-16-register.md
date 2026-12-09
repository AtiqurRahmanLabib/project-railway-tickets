# P-16 — Register

| Field | Value |
|---|---|
| Screen ID | P-16 |
| Route | `/register` |
| Route group | `(public)` |
| Actors | Guest |
| Priority / status | P0 · MVP P0 |
| Journeys | J2 |
| Traces | FR-ACC-01, NFR-SEC-01/05, BR-BOOK-14, US-0201 |
| Depends on | P-17, P-15, P-05 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design passenger registration. It creates an account with a verified contact so
that holds and payments are tied to a controlled identity. The form must show
password requirements up front, return typed field errors, and hand off to
contact verification without losing the booking intent.

Deliver: desktop and mobile; default, validation errors (weak password,
duplicate contact), submitting, success and rate-limited states.

## Purpose

Create a verified passenger account with the minimum data needed for booking.

## Layout

- Centred 480px panel.
- H1 “Create your account”; one line on why an account is needed.
- Fields: full name, email, phone (optional if policy allows), password, confirm
  password, consent checkbox if required.
- Password requirements shown as a static list, not a live strength meter that
  grades before typing.
- Primary `Create account`; secondary `I already have an account`.
- Note: “We’ll send a verification link/code next.”

## Components

| Component | Notes |
|---|---|
| Input | Autocomplete name/email/tel/new-password |
| Password rules | Static checklist; state changes announced |
| Consent | Only if policy requires, unchecked by default |
| Error summary | Top of form |
| Handoff panel | Verify email or phone |

## Data rules

- Duplicate email/phone returns 409 with a field-level message that still avoids
  unnecessary enumeration; follow the API’s approved wording.
- Weak password returns 422 with the specific rule.
- Do not create a second credential store; this is Better Auth-backed.
- Do not pre-check marketing consent.
- Phone is required only if the API requires it; mark optional clearly.

## Interactions

1. Submit validates and creates the account.
2. Success navigates to P-17 with the contact method used.
3. Field errors focus the summary and preserve all input.
4. `I already have an account` returns to P-15 with the email preserved if
   entered.
5. Rate limiting explains the wait.

## States

| State | Treatment |
|---|---|
| Default | Empty |
| Validation error | Summary + inline, data preserved |
| Weak password | Specific requirement highlighted |
| Duplicate contact | Field error with sign-in link |
| Submitting | Busy |
| Success | Verify contact |
| Rate limited | Explanation and wait |
| Consent required | Blocks submit until checked |

## Accessibility

- Each field has a visible label and help text.
- Password rules are a list associated with the password field.
- Error summary receives focus.
- Show/hide password controls are labelled and stateful.
- No cognitive test or puzzle.
- 44px targets.

## Copy

- H1: “Create your account”
- Sub: “You need an account to reserve seats and receive tickets.”
- Password help: “At least {n} characters.” (value from policy)
- Success: “Check your email to verify your account.”
- Duplicate: “An account already uses this email. Sign in instead.”

## Open decisions

Q-15 guest checkout; Q-17 phone requirement; Q-56 consent wording; Q-58 browser
scope. Do not invent password length or consent text.

## Designer checklist

- [ ] Password rules visible before typing.
- [ ] Duplicate, weak-password and rate-limit states designed.
- [ ] Consent is explicit and unchecked.
- [ ] Handoff to verification preserves booking intent.
- [ ] No invented policy text.
