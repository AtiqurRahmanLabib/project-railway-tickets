# P-19 — Profile and sessions

| Field | Value |
|---|---|
| Screen ID | P-19 |
| Route | `/account/profile` |
| Route group | `(account)` |
| Actors | Passenger |
| Priority / status | P0 · MVP P0 |
| Journeys | J2, J7 |
| Traces | FR-ACC-04, NFR-PRV-01/03, US-0202, US-0204 |
| Depends on | P-10, P-15 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the passenger profile screen with two jobs: correct personal details, and
control account access (sessions, sign-out, deletion request). Deletion is an
anonymisation request, not immediate erasure of financial records. The screen
must be calm about privacy, not alarming, and must never expose credential or
internal identifiers.

Deliver: desktop and mobile; default, editing, validation error, saved, deletion
requested, deletion blocked and session-list states.

## Purpose

Let the passenger keep their data accurate and understand/control their account.

## Layout

- Account shell, secondary nav: Bookings, **Profile**, Saved travellers (P1).
- Section 1 — Personal details: full name, email (with verification state),
  phone, preferred contact; `Edit` toggles an inline form.
- Section 2 — Security: password change link, active sessions list (device,
  approximate location if provided, last active), `Sign out other sessions`.
- Section 3 — Privacy: `Request account deletion`, explanation of what is
  anonymised and what is retained for financial/legal obligations.
- Section 4 — Accessibility/communication preferences only if approved; do not
  invent marketing preferences.

## Components

| Component | Notes |
|---|---|
| Definition list | Read mode for details |
| Inline edit form | Save/cancel, data preserved on error |
| Verification badge | Verified / Unverified with resend link |
| Session row | Device, last active, current marker, revoke |
| Danger zone | Deletion request with confirmation |

## Data rules

- `accountId` is never displayed.
- Email/phone changes may require re-verification; state that before saving.
- Deletion creates an anonymisation request (Q-50); do not promise immediate
  erasure and do not delete financial records.
- If deletion is blocked by an active booking, explain and link to it.
- Sessions list shows only the owner’s sessions.
- Do not show full IP addresses or precise location unless approved.

## Interactions

1. `Edit` expands the form; `Cancel` restores read mode without saving.
2. Saving validates and preserves input on error.
3. Changing email/phone triggers P-17 and marks the contact unverified until
   confirmed.
4. `Sign out other sessions` confirms, then refreshes the list.
5. `Request account deletion` opens an alert dialog explaining scope; on confirm,
   shows the request state and reference.

## States

| State | Treatment |
|---|---|
| Read mode | Definition list |
| Editing | Form with save/cancel |
| Validation error | Inline + summary, data preserved |
| Saved | Confirmation toast or inline status |
| Deletion requested | Status panel, reference, what happens next |
| Deletion blocked | Reason + link to blocking booking |
| Session revoked | List refreshes, confirmation |
| Unverified contact | Badge + resend |

## Accessibility

- Sections use headings and landmarks.
- Edit/save/cancel are real buttons with clear names.
- Session list is a list or table with headers.
- Deletion dialog traps focus and restores it.
- Status messages announced.
- Works at 320px and 200% zoom.

## Copy

- H1: “Profile”
- Deletion: “Request account deletion”
- Explanation: “We’ll anonymise your personal details. Booking and payment
  records are kept where the law requires.”
- Blocked: “You have an active booking. Cancel or complete it before requesting
  deletion.”
- Sessions: “Signed in on {device} · last active {time}”

## Open decisions

Q-50 retention/anonymisation scope; Q-56 privacy law; Q-15 guest accounts;
Q-58 device scope.

## Designer checklist

- [ ] No credential or internal ID exposed.
- [ ] Deletion is a request, not instant erasure.
- [ ] Blocked-by-booking state designed.
- [ ] Contact change triggers re-verification.
- [ ] Session list and revoke flow designed.
