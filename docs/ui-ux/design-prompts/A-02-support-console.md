# A-02 — Support console

| Field | Value |
|---|---|
| Screen ID | A-02 |
| Route | `/admin/support` |
| Route group | `(admin)` |
| Actors | Support Agent, Administrator |
| Priority / status | P0 · MVP P0 |
| Journeys | J7 |
| Traces | FR-ADM-05, BR-ADM-02, NFR-SEC-04, NFR-PRV-01, US-1201 |
| Depends on | A-05, P-11, P-12 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the support console: find a booking by PNR, email or phone, see a masked
detail view, diagnose payment and ticket state, resend a ticket, and record an
attributable case note. Unmasking is a separate, permissioned, audited action.
The design must make the masked default feel normal, not broken.

Deliver: desktop and mobile; search, results, detail, unmask request/denied,
resend, note added, not-found, rate-limited and permission-denied states.

## Purpose

Resolve a passenger’s problem in one view without exposing unnecessary PII.

## Layout

- Admin shell; H1 “Support console”.
- Search bar: one input accepting PNR, email or phone; `Search`.
- Results: matching bookings with masked contact and status; select one.
- Detail (two columns on desktop):
  - Left: trip, passengers (masked), tickets, payment status, delivery status.
  - Right: actions (`Resend ticket`, `Reissue` if approved, `Add case note`),
    and case timeline.
- Masked fields use `••••1234`/masked email; an `Unmask` action sits beside each
  field, never a global reveal.
- Case notes: author, timestamp, text; append-only.

## Components

| Component | Notes |
|---|---|
| Universal search | PNR/email/phone, rate-limited |
| Result row | PNR, masked contact, trip date, status |
| Masked field | Reveal action with reason |
| Payment panel | Status, amount, brand + last4; no card data |
| Ticket panel | Status, delivery channels, resend |
| Case note composer | Required text, attributed |
| Timeline | Notes and actions, ordered |

## Data rules

- Support sees any booking but PII masked by default.
- Unmasking requires permission and a reason; the reveal is audited and expires.
- Payment and ticket status visible without card data.
- Resend triggers the same entitlement; it does not create a new ticket.
- Internal notes are attributable and audited; they are not visible to passengers.
- Never show internal IDs, hashes or gateway payloads.
- Search is rate limited; do not reveal whether a contact exists.

## Interactions

1. Search returns matches; no match shows a generic empty state.
2. Selecting a booking loads the masked detail.
3. `Unmask` opens a reason dialog; on success the field reveals and starts a
   timeout; on denial, explain the missing permission.
4. `Resend ticket` confirms the channel and shows delivery status.
5. `Add case note` appends and timestamps; it cannot be edited or deleted.
6. `Reissue` appears only with permission and requires a reason.

## States

| State | Treatment |
|---|---|
| Idle | Search only |
| Results | Match list |
| No match | Generic, no enumeration |
| Detail | Masked view |
| Unmask requested | Reason dialog |
| Unmask denied | Permission explanation |
| Resend success | Channel + time |
| Resend failed | Reason + retry |
| Rate limited | Wait message |
| Permission denied | No booking detail leaked |

## Accessibility

- Search has a visible label and described purpose.
- Masked values are read as “ending in 1234”.
- Unmask dialog traps focus and restores it.
- Tables/definition lists have headers.
- Status is text + icon, not colour alone.
- Works at 360px with stacked panels.

## Copy

- H1: “Support console”
- Search help: “Search by PNR, email or phone.”
- No match: “No booking matches those details.”
- Unmask: “Reveal this value? This action is recorded.”
- Note: “Case note”
- Resend: “Resend ticket to {masked contact}”

## Open decisions

Q-40 forged ticket procedure; Q-44 refund permissions; Q-50 retention; Q-56
privacy.

## Designer checklist

- [ ] Masked by default; unmask is explicit and reasoned.
- [ ] No card data or internal IDs.
- [ ] Resend does not imply a new ticket.
- [ ] Case notes are attributable and append-only.
- [ ] No-match avoids enumeration.
