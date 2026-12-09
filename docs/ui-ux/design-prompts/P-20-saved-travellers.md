# P-20 — Saved travellers

| Field | Value |
|---|---|
| Screen ID | P-20 |
| Route | `/account/travellers` |
| Route group | `(account)` |
| Actors | Passenger |
| Priority / status | P1 · MVP P1 (first descope candidate) |
| Journeys | J2 |
| Traces | FR-ACC-05, NFR-PRV-01, US-0205 |
| Depends on | P-19, P-05 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design saved-traveller management: list, add, edit, delete. The ID number is
write-only; only a keyed hash and last four are stored and returned. A traveller
referenced by an active booking cannot be deleted. This is a convenience
surface, so it must stay simple and never become a second identity store.

Deliver: desktop and mobile; empty, list, add, edit, validation error,
delete-blocked and delete-confirm states.

## Purpose

Let a returning passenger reuse co-passenger details accurately.

## Layout

- Account shell, secondary nav: Bookings, Profile, **Saved travellers**.
- Header with `Add traveller`.
- List rows: full name, relationship/type if defined, masked ID (`••••1234`),
  date of birth if stored, `Edit` and `Delete`.
- Empty state explains the benefit and offers `Add traveller`.
- Add/edit uses a dialog or dedicated panel, not an inline expanding table row.

## Components

| Component | Notes |
|---|---|
| Traveller row | Name, masked ID, actions |
| Add/edit form | Name, DOB, ID type/number, category if approved |
| Masked field | Consistent `••••1234` |
| Delete dialog | Explains impact and blocks when referenced |
| Empty state | One action |

## Data rules

- `idNumber` is accepted on write only; never returned or re-displayed.
- Editing without re-entering the ID keeps the stored hash; state this clearly.
- A traveller referenced by an active booking cannot be deleted; show which
  booking blocks it if the API allows.
- Another account’s traveller returns 404, not 403.
- Do not infer relationship types or concession eligibility.
- Party-size limits from Q-17 do not apply to the saved list itself, only to a
  booking.

## Interactions

1. `Add traveller` opens an empty form.
2. `Edit` opens prefilled fields except the ID number, which shows
   “Leave blank to keep the current ID”.
3. Save validates; errors preserve input.
4. `Delete` confirms; if blocked, the dialog explains and links to the booking.
5. Successful changes return to the list with a status message.

## States

| State | Treatment |
|---|---|
| Empty | Benefit + add |
| List | Rows with masked IDs |
| Add/edit | Form |
| Validation error | Inline, preserved |
| Delete confirm | Dialog with impact |
| Delete blocked | Reason + booking link |
| Loading | Skeleton rows |
| Error | Retry, list preserved |

## Accessibility

- List is a real list; each row’s actions are labelled with the traveller name.
- Dialog traps focus, ESC cancels, focus returns.
- Masked values are read as “ending in 1234”, not as bullets.
- Required fields marked in labels.
- 44px targets.

## Copy

- H1: “Saved travellers”
- Empty: “Save co-passenger details to book faster next time.”
- ID help: “We store only the last four digits.”
- Delete blocked: “This traveller is on an active booking and can’t be deleted.”
- Edit ID: “Leave blank to keep the current ID number.”

## Open decisions

Q-16/Q-38 ID requirements; Q-17 age bounds and categories; Q-19 concessions;
Q-50 retention.

## Designer checklist

- [ ] ID is never displayed in full.
- [ ] Delete-blocked state designed.
- [ ] Edit-without-ID behaviour is explicit.
- [ ] No invented relationship or concession fields.
- [ ] Empty, error and loading states designed.
