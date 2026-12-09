# Railway Express — Design Prompt Index

| Field | Value |
|---|---|
| Version | 0.1 (Draft for approval) |
| Status | Proposed index — no implementation authorised |
| Owner | Product + Design |
| Covers | 39 prompts: 21 passenger, 3 staff, 14 admin, 1 future gap |
| Sources | `SCREEN_INVENTORY.md`, `DESIGN_DIRECTION.md`, `DESIGN_SYSTEM.md`, `docs/PRODUCT_BACKLOG.md`, `docs/API_SPECIFICATION.md`, `docs/API_AUTHORIZATION.md` |
| Prompt folder | `design-prompts/` |

> **Approval note.** These prompts are the design input, not an approved UI
> implementation. Running them produces design artefacts for review. Do not
> build application code until the design package and the listed open decisions
> are approved.

---

## 1. How to use this index

1. Read `DESIGN_DIRECTION.md` and `DESIGN_SYSTEM.md` first.
2. Pick a screen prompt from the tables below.
3. Paste the **global preamble** (§2) and the whole prompt file into the design
   tool in one request.
4. Review the output against the prompt’s **Designer checklist**.
5. Record any decision the prompt marks as blocked; do not let the tool invent a
   value.
6. Update the screen’s status in `SCREEN_INVENTORY.md` only after review.

Each prompt is self-contained. It states purpose, layout, components, data
rules, interactions, states, accessibility, copy and open decisions.

---

## 2. Global preamble (include with every prompt)

```
You are designing a screen for Railway Express, a real commercial rail ticket
system. Follow these rules without exception:

- Visual direction: Quiet Rail. Warm paper canvas, deep ink text, signal teal
  for action, amber for time pressure, red for failure, green for verified.
  Editorial, timetable-like, precise. No gradients, glassmorphism, nostalgia,
  or generic SaaS dashboard styling.
- Typography: Archivo headings, Public Sans body, IBM Plex Mono for times,
  fares, PNRs, versions and identifiers. Tabular numerals.
- Accessibility: WCAG 2.1 AA. Visible focus, keyboard completion, 44x44px
  targets (48x48px on examiner screens), labels and error summaries, live
  regions for async results, no colour-only meaning, reduced motion honoured.
- The API is authoritative. Never calculate price, availability, refund,
  authorization or policy in the UI. Display server values and explain server
  outcomes.
- Do not invent features, roles, fees, refund slabs, currencies, legal text or
  service promises. If a value is undecided, show a labelled placeholder and
  list it as an open decision.
- Use the approved status vocabulary exactly. Unknown enum values render a
  neutral "Status unavailable" fallback, never a crash or invented label.
- Design every applicable state: loading, empty, error, forbidden, not found,
  partial, offline/degraded, unknown enum, and the states named in the prompt.
- Deliver desktop (1280), tablet (768) and mobile (360), plus a component and
  state inventory and an accessibility note.
```

---

## 3. Passenger and public prompts

| ID | Screen | Route | Priority | Status | Prompt | Depends on |
|---|---|---|---|---|---|---|
| P-01 | Home and trip search | `/` | P0 | MVP P0 | [`P-01-home-search.md`](design-prompts/P-01-home-search.md) | P-02, P-15, P-16 |
| P-02 | Search results and filters | `/search` | P0 | MVP P0 | [`P-02-search-results.md`](design-prompts/P-02-search-results.md) | P-01, P-03 |
| P-03 | Trip, class and fare selection | `/trips/[tripId]` | P0 | MVP P0 | [`P-03-trip-fare-selection.md`](design-prompts/P-03-trip-fare-selection.md) | P-02, P-04, P-05 |
| P-04 | Seat selection | `/trips/[tripId]/seats` | P1 | MVP P1 | [`P-04-seat-selection.md`](design-prompts/P-04-seat-selection.md) | P-03, P-05 |
| P-05 | Passenger details | `/book/[holdId]/passengers` | P0 | MVP P0 | [`P-05-passenger-details.md`](design-prompts/P-05-passenger-details.md) | P-03/P-04, P-06 |
| P-06 | Review and payment handoff | `/book/[holdId]/review` | P0 | MVP P0 | [`P-06-review-payment.md`](design-prompts/P-06-review-payment.md) | P-05, P-07 |
| P-07 | Payment return and pending | `/book/[holdId]/payment/return` | P0 | MVP P0 | [`P-07-payment-return.md`](design-prompts/P-07-payment-return.md) | P-06, P-08 |
| P-08 | Booking confirmation | `/bookings/[bookingId]/confirmation` | P0 | MVP P0 | [`P-08-booking-confirmation.md`](design-prompts/P-08-booking-confirmation.md) | P-07, P-11, P-12 |
| P-09 | Booking lookup | `/lookup` | P0 | MVP P0 | [`P-09-booking-lookup.md`](design-prompts/P-09-booking-lookup.md) | P-11, P-15 |
| P-10 | My bookings | `/account/bookings` | P0 | MVP P0 | [`P-10-my-bookings.md`](design-prompts/P-10-my-bookings.md) | P-11, P-15 |
| P-11 | Booking detail | `/account/bookings/[bookingId]` | P0 | MVP P0 | [`P-11-booking-detail.md`](design-prompts/P-11-booking-detail.md) | P-10, P-12, P-13, P-14 |
| P-12 | Ticket view and download | `/account/bookings/[bookingId]/tickets/[ticketId]` | P0 | MVP P0 | [`P-12-ticket-view.md`](design-prompts/P-12-ticket-view.md) | P-11 |
| P-13 | Cancellation quote and confirmation | `/account/bookings/[bookingId]/cancel` | P0 | **Blocked — Q-41, Q-88** | [`P-13-cancellation-quote.md`](design-prompts/P-13-cancellation-quote.md) | P-11, P-14 |
| P-14 | Refund status | `/account/bookings/[bookingId]/refund` | P0 | **Blocked — Q-33, Q-41** | [`P-14-refund-status.md`](design-prompts/P-14-refund-status.md) | P-13, P-11 |
| P-15 | Sign in | `/sign-in` | P0 | MVP P0 | [`P-15-sign-in.md`](design-prompts/P-15-sign-in.md) | P-16, P-17, P-18, S-00 |
| P-16 | Register | `/register` | P0 | MVP P0 | [`P-16-register.md`](design-prompts/P-16-register.md) | P-17, P-15 |
| P-17 | Verify contact | `/verify` | P0 | MVP P0 | [`P-17-verify-contact.md`](design-prompts/P-17-verify-contact.md) | P-16, P-15 |
| P-18 | Password reset | `/forgot-password`, `/reset-password` | P0 | MVP P0 | [`P-18-password-reset.md`](design-prompts/P-18-password-reset.md) | P-15 |
| P-19 | Profile and sessions | `/account/profile` | P0 | MVP P0 | [`P-19-profile-sessions.md`](design-prompts/P-19-profile-sessions.md) | P-10, P-15 |
| P-20 | Saved travellers | `/account/travellers` | P1 | MVP P1 | [`P-20-saved-travellers.md`](design-prompts/P-20-saved-travellers.md) | P-19, P-05 |
| P-21 | Policy and legal pages | `/legal/*` | P0 | Supporting — blocked content | [`P-21-policy-legal.md`](design-prompts/P-21-policy-legal.md) | P-06, P-13 |

---

## 4. Staff prompts

| ID | Screen | Route | Priority | Status | Prompt | Depends on |
|---|---|---|---|---|---|---|
| S-00 | Staff sign-in, MFA and step-up | `/sign-in`, `/mfa`, dialog | P0 | MVP P0 | [`S-00-staff-auth.md`](design-prompts/S-00-staff-auth.md) | P-15, S-01 |
| S-01 | Ticket verification | `/staff/verify` | P0 | MVP P0 | [`S-01-ticket-verification.md`](design-prompts/S-01-ticket-verification.md) | S-00 |
| S-02 | Trip manifest | `/staff/trips/[tripId]/manifest` | P0 | **Blocked — Q-87** | [`S-02-trip-manifest.md`](design-prompts/S-02-trip-manifest.md) | S-01, A-03 |

---

## 5. Administrator prompts

| ID | Screen | Route | Priority | Status | Prompt | Depends on |
|---|---|---|---|---|---|---|
| A-01 | Admin dashboard | `/admin` | P1 | MVP P1 | [`A-01-admin-dashboard.md`](design-prompts/A-01-admin-dashboard.md) | A-02, A-05, A-07 |
| A-02 | Support console | `/admin/support` | P0 | MVP P0 | [`A-02-support-console.md`](design-prompts/A-02-support-console.md) | A-05, P-11, P-12 |
| A-03 | User and role administration | `/admin/users` | P0 | MVP P0 | [`A-03-user-role-admin.md`](design-prompts/A-03-user-role-admin.md) | S-00, A-05 |
| A-04 | Operational configuration | `/admin/config` | P0 | MVP P0 | [`A-04-operational-config.md`](design-prompts/A-04-operational-config.md) | A-05 |
| A-05 | Audit trail | `/admin/audit` | P0 | MVP P0 | [`A-05-audit-trail.md`](design-prompts/A-05-audit-trail.md) | A-03, A-04 |
| A-06 | Refund operations | `/admin/refunds` | P1 | **Blocked — Q-41, Q-44, Q-29** | [`A-06-refund-operations.md`](design-prompts/A-06-refund-operations.md) | A-05, P-14 |
| A-07 | Reports and exports | `/admin/reports` | P1 | MVP P1 | [`A-07-reports.md`](design-prompts/A-07-reports.md) | A-01, A-06 |
| A-08 | Station registry | `/admin/network/stations` | P0 | MVP P0 | [`A-08-station-registry.md`](design-prompts/A-08-station-registry.md) | A-05 |
| A-09 | Train and coach-type registry | `/admin/network/trains` | P0 | MVP P0 | [`A-09-train-registry.md`](design-prompts/A-09-train-registry.md) | A-08 |
| A-10 | Route and route-version editor | `/admin/network/routes` | P0 | MVP P0 | [`A-10-route-editor.md`](design-prompts/A-10-route-editor.md) | A-08 |
| A-11 | Schedule and trip generation | `/admin/network/schedules` | P0 | MVP P0 | [`A-11-schedule-trip-generation.md`](design-prompts/A-11-schedule-trip-generation.md) | A-09, A-10 |
| A-12 | Trip detail, composition and disruption | `/admin/trips/[tripId]` | P0 | MVP P0 | [`A-12-trip-detail-disruption.md`](design-prompts/A-12-trip-detail-disruption.md) | A-11, A-09 |
| A-13 | Fare version editor | `/admin/fares` | P0 | MVP P0 | [`A-13-fare-version-editor.md`](design-prompts/A-13-fare-version-editor.md) | A-10, A-11, A-12 |
| A-14 | Cancellation and refund policy editor | `/admin/policies` | P0 | **Blocked — Q-41, Q-88** | [`A-14-policy-editor.md`](design-prompts/A-14-policy-editor.md) | A-13, A-05 |

---

## 6. Future gap prompt

| ID | Item | Status | Prompt |
|---|---|---|---|
| SA-01 | Super Administrator break-glass | **Future — not MVP; discovery brief only** | [`SA-01-future-super-admin-break-glass.md`](design-prompts/SA-01-future-super-admin-break-glass.md) |

> **Do not run SA-01 as a screen design.** It exists to record why the screen is
> absent and what must be decided before it could be approved.

---

## 7. Recommended design order

Design in dependency order so shared patterns settle before variants.

### Wave 0 — Foundations

`DESIGN_DIRECTION.md`, `DESIGN_SYSTEM.md`, the four shells, and the global
preamble. No screen prompt should run before the shells are agreed.

### Wave 1 — Identity and entry

P-15 → P-16 → P-17 → P-18 → P-19 (→ P-20 later) → S-00.

### Wave 2 — Search and selection

P-01 → P-02 → P-03 → P-04 (P1).

### Wave 3 — Booking and payment

P-05 → P-06 → P-07 → P-08 → P-09.

### Wave 4 — Account and ticket

P-10 → P-11 → P-12.

### Wave 5 — Cancellation and refund

P-13 → P-14 → P-21 → A-14 → A-06 (blocked; structural only).

### Wave 6 — Staff

S-01 → S-02 (blocked; conditional).

### Wave 7 — Network and timetable

A-08 → A-09 → A-10 → A-11 → A-12 → A-13.

### Wave 8 — Administration

A-02 → A-03 → A-04 → A-05 → A-01 → A-07.

### Wave 9 — Gap record

SA-01 (review only; no design output).

---

## 8. Dependency map

```text
P-15 ─┬─ P-16 ── P-17
      ├─ P-18
      ├─ P-19 ── P-20
      └─ S-00 ── S-01 ── S-02
P-01 ── P-02 ── P-03 ─┬─ P-04
                     └─ P-05 ── P-06 ── P-07 ── P-08
P-09 ── P-11 ─┬─ P-12
              ├─ P-13 ── P-14
              └─ P-10
P-11/P-12 ── A-02
A-08 ── A-09 ── A-11 ── A-12
A-08 ── A-10 ── A-11
A-12 ── A-13 ── A-14
A-05 ── A-01/A-03/A-04/A-06/A-07
```

---

## 9. Shared cross-screen requirements

Every prompt inherits these from `DESIGN_SYSTEM.md`:

| Requirement | Where it appears |
|---|---|
| Server-authoritative money, availability, refund, permission | All screens |
| Approved status vocabulary + unknown enum fallback | P-02, P-08, P-10–P-14, S-01, A-01–A-07, A-12 |
| Masked PII by default; reasoned unmask | P-09, P-19, P-20, A-02, A-03, A-05 |
| No card data beyond brand + last4 | P-06–P-08, P-11, A-02, A-06 |
| Hold expiry from server, announced at thresholds | P-05, P-06, P-13 |
| Error summary, inline errors, preserved input | P-05, P-16, P-18–P-20, A-08–A-14 |
| Reason required + audit reference | A-03–A-06, A-08–A-14 |
| Step-up before privileged action | S-00, A-03, A-06, A-12, A-14 |
| Environment badge outside production | Admin and staff shells |
| Print styles | P-08, P-11, P-12, P-21 |
| 360px, 200% zoom, keyboard completion | All screens |

---

## 10. Missing decisions by screen

| Decision | Blocks | Effect on design |
|---|---|---|
| Q-41 refund slabs | P-13, P-14, A-06, A-14 | Cannot finalise cancellation/refund values |
| Q-88 policy storage model | P-13, A-14 | Cannot finalise policy version structure |
| Q-33 refund timeline | P-14, A-06, A-07 | Cannot promise a settlement window |
| Q-44/Q-29 approver + threshold | A-06, A-14 | Approval controls must be omitted or marked |
| Q-27 payment gateway | P-06, P-07, P-08 | Handoff is provider-neutral |
| Q-43 refund destination | P-13, P-14 | Refund destination copy undecided |
| Q-15 guest checkout | P-09, P-15, P-16 | Account-only path assumed |
| Q-17 party size/age/concession | P-01, P-05, P-20 | Limits and fields must be configurable |
| Q-22 hold duration | P-03, P-05, P-06 | Server expiry only; no hard-coded minutes |
| Q-67 payment grace | P-05, P-07 | Grace stated only if server reports it |
| Q-78 seat attributes | P-04, A-08, A-09 | No invented attributes |
| Q-87 examiner assignment | S-02 | Manifest entry and scope unresolved |
| Q-35/Q-36 verifier/connectivity | S-01, S-02 | Offline fallback stays manual |
| Q-03/Q-82/Q-26 currency/tax | P-06, P-08, A-07, A-13 | No assumed currency or tax display |
| Q-56/Q-57 privacy/law | P-19, P-21, A-02, A-05 | Legal copy and retention pending |
| Q-89 job records | A-11, A-12 | Progress surface must not assume a job history |
| Q-47 operator roles | A-03, A-06, A-07 | Role catalogue may be narrower than documented |
| Q-61 brand/design system | All | Quiet Rail and tokens are proposals |

---

## 11. Review checklist for every prompt output

- [ ] Uses Quiet Rail tokens and does not introduce a new palette or type style.
- [ ] Every screen state listed in the prompt is present.
- [ ] No invented feature, role, value or legal copy.
- [ ] Money, availability and refund values are visibly server-derived.
- [ ] Status uses the approved vocabulary, with an unknown-enum fallback.
- [ ] Keyboard path and focus order are documented.
- [ ] Contrast and touch targets are evidenced.
- [ ] Mobile 360px and 200% zoom are shown.
- [ ] Open decisions are listed in the hand-off, not silently resolved.
- [ ] Blocked screens are labelled as structural designs, not approved scope.

---

## 12. Approval requested

- [ ] Approve the 39-prompt set and the recommended design order.
- [ ] Approve the global preamble as the standard instruction for all prompts.
- [ ] Confirm blocked screens may proceed as structural designs with unresolved
      values marked.
- [ ] Confirm SA-01 remains a gap brief and is not run as a screen design.
- [ ] Authorise Wave 0 and Wave 1 to begin.
- [ ] Name the approver for open decisions in §10.
