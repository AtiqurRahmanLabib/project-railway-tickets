# P-05 — Passenger details

| Field | Value |
|---|---|
| Screen ID | P-05 |
| Route | `/book/[holdId]/passengers` |
| Route group | `(public)` |
| Actors | Passenger |
| Priority / status | P0 · MVP P0 |
| Journeys | J2 |
| Traces | FR-BOOK-01/02/03/04/08, FR-ACC-05, BR-BOOK-03/04/09/10/14/15/16, US-0701, US-0705 |
| Depends on | P-03/P-04, P-06, P-20 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the passenger-details step of a linear checkout. A hold is active and the
clock is running. The passenger enters one set of details per traveller, applies
saved travellers if available, and must never lose entered data on a recoverable
error. The screen must show the hold expiry from the server and explain what
happens if it lapses.

Deliver: desktop and mobile, with 1 and 6 passengers, validation errors, saved
traveller applied, hold expiring, hold expired and session-expired states.

## Purpose

Collect the minimum accurate traveller data required by BR-BOOK, attach a
reachable contact, and prepare an idempotent booking creation.

## Layout

### Desktop

- Checkout stepper: Trip → Seats (if used) → **Passengers** → Review → Payment.
- Hold banner above the form: “Seats held until {server time}” with a quiet
  countdown.
- Main column: one passenger card per traveller, numbered `Passenger 1…n`.
  - Full name, age/date of birth per policy, gender if required, ID type and
    number if required, concession category if approved.
  - `Use saved traveller` control at the top of each card.
  - `Same as contact` is **not** offered; the contact is separate.
- Contact section: email and phone, with verification state.
- Sidebar: trip summary, party size, itemised total, `Continue to review`.
- Remove/clear actions are explicit and confirm loss of that passenger’s data.

### Mobile

- Stepper compresses to `Step 3 of 6`.
- Sticky hold banner under the header.
- Passenger cards stack; one card expanded at a time is allowed but all data must
  remain in the DOM for validation.
- `Add passenger` and `Remove` are full-width secondary actions.

## Components

| Component | Notes |
|---|---|
| Stepper | Current step, completed steps, hold expiry |
| Hold banner | Server expiry, thresholds, no per-second announcement |
| Passenger card | Fieldset with legend `Passenger 1` |
| Saved traveller picker | Combobox/dialog; masks ID as `••••1234` |
| ID field | Write-only; never re-displayed in full |
| Contact block | Email + phone, verification badges |
| Total panel | Server values, itemised |
| Error summary | Top of form, links to fields |

## Data and validation

- Passenger count is fixed by the hold; the UI cannot add beyond it without a
  new hold.
- Validate presence, age bounds, ID format and duplicate travellers server-side.
  Client validation is a convenience only.
- Maximum party size comes from configuration (Q-17); do not hard-code 6 in copy.
- Saved travellers return only masked ID (`idLast4`); never request or display
  the full number again.
- A saved traveller referenced by an active booking cannot be deleted here; show
  the reason.
- Contact must be reachable; unverified contact blocks payment, not data entry.
- Preserve all fields after 422, 409, network failure and session expiry.

## Interactions

1. `Use saved traveller` fills the card; fields remain editable.
2. Editing a saved traveller's details affects this booking only unless an
   explicit `Update saved traveller` action is approved; do not silently mutate
   the saved record.
3. `Add passenger` is disabled at the hold’s passenger count with an explanation.
4. `Continue` creates the booking idempotently and moves to P-06.
5. Double submission is prevented; a retry after network failure reuses the same
   idempotency key.
6. If the hold expires while editing, show a blocking but recoverable panel:
   seats released, entered data preserved locally for copy, fresh search offered.

## States

| State | Treatment |
|---|---|
| Loading | Skeleton cards and summary |
| Empty (first passenger) | One card, contact empty |
| Saved traveller applied | Card filled, masked ID, `Using saved traveller` label |
| Validation error | Error summary + inline, focus to summary |
| Duplicate traveller | Inline error on the duplicate card |
| Hold warning | Amber banner with remaining time and `Continue now` |
| Hold expired | Seats released panel, data preserved, restart search |
| Session expired | Sign-in with return to this hold; data preserved |
| Booking creation failed | Retry with same key; no duplicate booking |

## Accessibility

- Each passenger card is a fieldset with a legend that includes the number.
- Error summary receives focus and links to each field.
- Hold countdown uses `role="timer"` with announcements only at defined
  thresholds; it is not a live region updating every second.
- Required fields marked in the label text, not by asterisk alone.
- Autocomplete tokens on name, email, phone and date of birth.
- Touch targets 44×44px; inputs 44px tall.

## Copy

- H1: “Passenger details”
- Hold: “Seats held until {time}. After that they are released.”
- CTA: “Continue to review”
- Expired: “Your hold expired and the seats were released. Nothing has been
  charged. Your passenger details are still here so you can copy them.”
- Duplicate: “This traveller is already on this booking.”

## Open decisions

Q-16/Q-38 identity verification; Q-17 age bounds and party size; Q-19 concession
eligibility; Q-22 hold duration. Do not invent ID requirements or child pricing.

## Designer checklist

- [ ] Hold state is server-driven and visible at every breakpoint.
- [ ] No data loss on 422, network error or session expiry.
- [ ] Saved traveller never exposes a full ID number.
- [ ] Error summary and inline errors both designed.
- [ ] Expired-hold recovery is explicit, not a silent redirect.
