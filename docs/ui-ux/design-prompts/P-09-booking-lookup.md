# P-09 — Booking lookup

| Field | Value |
|---|---|
| Screen ID | P-09 |
| Route | `/lookup` |
| Route group | `(public)` |
| Actors | Guest, Passenger |
| Priority / status | P0 · MVP P0 |
| Journeys | J2, J7 |
| Traces | FR-BOOK-10, BR-BOOK-06, NFR-SEC-04, US-0703 |
| Depends on | P-11, P-15 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design a booking lookup screen for a passenger who is not signed in or is on
another device. It requires PNR **and** a matching contact (email or phone).
Wrong contact and unknown PNR must produce the same generic failure. The screen
must be resistant to enumeration and explain rate limiting calmly.

Deliver: default, validation error, generic failure, rate-limited and loading
states, desktop and mobile.

## Purpose

Let an unauthenticated passenger reach their booking without exposing whether a
PNR exists.

## Layout

- Single centred panel, 480px max, on `canvas`.
- H1, one-line explanation of what is needed.
- Fields: `Booking reference (PNR)` and `Email or phone used for the booking`.
- Primary `Find booking`; secondary `Sign in instead`.
- Short privacy note: why contact is required.
- No list of recent bookings for guests.

## Components

| Component | Notes |
|---|---|
| PNR input | Monospace, uppercase normalisation, no masking |
| Contact input | One field accepting email or phone |
| Submit | Disabled only while in flight |
| Alert | Generic failure, identical for both causes |
| Support link | For passengers who cannot match their contact |

## Data rules

- Submit both values; the server decides.
- Never reveal whether the PNR exists, whether the contact matches, or which
  field was wrong.
- On success, return a limited projection and a scoped session/link to P-11.
- Do not cache lookup results in the URL or local storage.
- Do not pre-fill contact values from another account.

## Interactions

1. Enter submits from either field.
2. Failure shows one alert: “We couldn’t find a booking with those details.”
3. Repeated failures trigger a rate-limit message with a wait time if provided.
4. Success navigates to the permitted booking view.
5. `Sign in instead` preserves the PNR if entered but not the contact.

## States

| State | Treatment |
|---|---|
| Default | Empty fields |
| Validation error | “Enter your booking reference and the contact used.” |
| Not found / mismatch | Identical generic message, no field highlight |
| Rate limited | Explain and state when to try again |
| Loading | Button busy, fields read-only |
| Success | Navigate; no intermediate confirmation |
| Service error | Retry, no claim about the booking |

## Accessibility

- Both fields have visible labels and appropriate `autocomplete` tokens.
- Error alert receives focus and is announced.
- Generic failure is not associated with a single field.
- PNR input uses `inputmode="text"` and `autocapitalize="characters"` where
  supported.
- 44px targets; works at 320px.

## Copy

- H1: “Find your booking”
- Help: “Enter your booking reference and the email or phone you used.”
- Failure: “We couldn’t find a booking with those details. Check and try again.”
- Rate limited: “Too many attempts. Try again in {time}.”
- Privacy: “We ask for your contact to protect your booking.”

## Open decisions

Q-21 cut-off (irrelevant to lookup but affects actions after success); Q-56
privacy copy.

## Designer checklist

- [ ] Failure is identical for unknown PNR and wrong contact.
- [ ] No enumeration signal in copy, timing hints or field errors.
- [ ] Rate-limited state designed.
- [ ] No personal data cached.
- [ ] Contact field does not reveal whether it is email or phone format.
