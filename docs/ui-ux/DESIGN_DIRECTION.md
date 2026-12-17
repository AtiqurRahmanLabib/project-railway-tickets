# Railway Express — Design Direction

| Field | Value |
|---|---|
| Version | 0.1 (Draft for approval) |
| Status | Proposed — not an approved brand |
| Owner | Product + Design |
| Applies to | Passenger, account, staff and admin surfaces |
| Sources | `docs/PROJECT_OVERVIEW.md`, `docs/REQUIREMENTS.md`, `docs/MVP_SCOPE.md`, `docs/USER_ROLES.md`, `docs/BUSINESS_RULES.md`, `docs/SYSTEM_ARCHITECTURE.md`, `docs/TECH_STACK.md`, `docs/OPEN_QUESTIONS.md` |
| Related | `DESIGN_SYSTEM.md`, `SCREEN_INVENTORY.md`, `DESIGN_PROMPT_INDEX.md` |

> **Approval note.** `OPEN_QUESTIONS.md` Q-61 records that no brand or design
> system exists. This document therefore proposes a visual direction. It is not
> an approved identity. Do not treat the palette, typography or tone as final
> until the Product Owner and Designer approve it.
>
> **Approved exception (2026-12-18).** The P-01 home page hero uses a
> hero-only cinematic composition; see §4.7. The rest of this document remains
> proposed and the exception does not approve Quiet Rail as a whole.

---

## 1. Design mandate

Railway Express is not a generic SaaS product. It sells a seat, proves a ticket,
moves money and answers a passenger at a platform door. The interface must make
four things feel true at all times:

1. **The timetable is trustworthy.** Times, stations, day offsets and fares are
   exact, never rounded casually or hidden behind vague labels.
2. **The seat is real.** Availability is honest, a hold is visible and temporary,
   and a confirmed booking is unambiguous.
3. **Money is safe.** The total is itemised, the payment state is explicit, and
   the passenger always knows whether they have been charged.
4. **Verification is decisive.** An examiner can reach a clear yes/no outcome in
   seconds, with text and not colour alone.

The visual direction exists to serve those truths, not to decorate them.

---

## 2. Direction: **Quiet Rail**

**One line:** Public-service clarity with the precision of a printed timetable
and the calm of a well-run station.

Quiet Rail is a light, editorial, information-first direction. It borrows from
railway wayfinding and timetable typography — strong horizontal rules, station
codes, aligned times, restrained colour — and removes the nostalgia. There are
no steam trains, sepia tickets, decorative gradients or faux-leather textures.

### 2.1 Personality

| Trait | What it looks like | What it refuses |
|---|---|---|
| **Dependable** | Consistent layout, exact data, predictable controls | Surprise navigation, moving targets |
| **Calm** | Warm paper background, generous space, quiet borders | Alarm-red everywhere, urgency theatre |
| **Precise** | Tabular numbers, mono codes, station-local times | Rounded “about 2 hours” claims |
| **Human** | Plain language, clear recovery, large touch targets | Jargon, blame, dead ends |
| **Quietly modern** | Crisp type, subtle motion, confident spacing | Trend-chasing glassmorphism or purple gradients |

### 2.2 Design idea

> **A ticket is a document, a timetable is a grid, and a station is a sequence.**

- Passenger pages feel like a well-designed travel document: calm, legible,
  trustworthy.
- Search results feel like a timetable: scannable rows, aligned times, honest
  availability.
- Staff verification feels like a gate instrument: high contrast, large type,
  one dominant result.
- Admin pages feel like an operations desk: dense but ordered, with identifiers,
  versions and audit context always visible.

---

## 3. Design principles

### DP-01 — Wayfinding before decoration

Every screen answers three questions in order: *Where am I? What can I do here?
What happens next?* Hierarchy comes from type, spacing and rules, not from
competing cards.

### DP-02 — Data is the interface

Times, fares, PNRs, seat labels, versions and statuses are the primary visual
material. Use tabular numerals, monospace for identifiers, and alignment that
lets the eye compare values down a column.

### DP-03 — One strong signal at a time

A screen may have one primary action. Teal is for action. Amber is for a
time-sensitive warning. Red is reserved for failure or destructive action.
Green is reserved for a verified or completed state.

### DP-04 — Show the consequence before the commitment

Before payment, cancellation or a privileged change, show the exact amount,
scope, timing or effect. No surprise charges, no hidden reversals.

### DP-05 — The server owns the truth

The UI may hide impossible actions, but it never calculates a price, availability
count, refund or authorization decision. It displays server values and explains
server outcomes.

### DP-06 — Preserve the passenger’s work

A recoverable error must not clear entered traveller details. A session expiry
must return the user to the same step. A hold expiry must explain what was lost
and offer a clear restart.

### DP-07 — Staff speed is an accessibility requirement

The examiner flow is designed for one hand, bright sunlight, gloves, noise and
intermittent connectivity. It must work in three actions or fewer after capture.

### DP-08 — Density is a design choice, not an accident

Passenger screens are low-density and calm. Admin screens are higher-density and
table-led. Do not force one density onto both.

### DP-09 — Never rely on colour alone

Every status has a label, an icon or a shape, and a text description. This is
both an accessibility rule and a real-world legibility rule.

### DP-10 — No invented policy

If a value, slab, fee, legal statement or role is undecided, show a labelled
placeholder or omit the control. Do not invent a number to make the screen look
finished.

---

## 4. Visual language

### 4.1 Composition

- **12-column grid** on desktop, 8-column on tablet, 4-column on mobile.
- **Max content width:** 1200px for public pages, 1440px for admin tables.
- **Generous outer margins:** 16px mobile, 24px tablet, 40px desktop.
- **Horizontal rules** separate sections, like a timetable. Use 1px hairlines,
  not heavy cards everywhere.
- **Sharp-ish geometry:** 4px controls, 8px surfaces, 999px only for status
  pills. Avoid overly rounded “friendly app” shapes.
- **Whitespace is information.** Group related values tightly; separate
  decisions generously.

### 4.2 Colour strategy

The palette is built from three material ideas: **paper**, **ink** and **signal**.

- **Paper** is the default surface: warm, low-glare, comfortable for long reading.
- **Ink** is the text and structural rule colour: deep blue-black, not pure black.
- **Signal teal** is the primary action and selected state.
- **Signal amber** is time pressure, hold expiry and caution. It is never the
  only indicator of an error.
- **Signal red** is failure, invalid ticket, destructive action.
- **Signal green** is verified, confirmed, completed.

Exact tokens are in `DESIGN_SYSTEM.md`. The direction requires that all text
pairs pass WCAG 2.1 AA contrast, and that amber is used as a fill with dark ink
text rather than white text on amber.

### 4.3 Typography

- **Display and headings:** Archivo (or an approved equivalent with a sturdy,
  transit-signage feel).
- **Body and UI:** Public Sans (or an approved equivalent with excellent
  legibility at small sizes).
- **Codes, times, fares and identifiers:** IBM Plex Mono (or an approved
  tabular monospace).
- **Numbers:** tabular numerals everywhere a value is compared or aligned.
- **Minimum body size:** 16px on passenger screens; 14px is allowed only for
  secondary admin metadata, never for critical values.

Typography should feel like a modern station sign, not a newspaper replica.

### 4.4 Iconography and illustration

- One icon set only; Lucide is the default because it pairs with shadcn/ui.
- 1.5px stroke, 20px or 24px optical size. Icons never carry meaning alone.
- Illustration is limited to route-line diagrams, station sequences and empty
  state line art. No stock photography of trains or travellers in transactional
  flows.
- The route line is the signature motif: a thin horizontal line with station
  dots, day offsets and direction. Use it for trip progress, not decoration.

### 4.5 Motion

- Motion confirms a state change; it does not perform.
- 120–180ms, ease-out, no bounce.
- No parallax, auto-playing carousels or animated backgrounds.
- Respect `prefers-reduced-motion`; replace movement with an instant state
  change and a live-region announcement.
- The hold countdown does not animate every second. It updates quietly and
  announces only at defined thresholds.

### 4.6 Imagery and texture

- Warm paper surface, fine rules, no gradients as decoration.
- A subtle dotted or ruled texture may appear in empty states and ticket
  surfaces; it must never reduce text contrast.
- No dark mode in MVP. If dark mode is later approved, it is a designed token
  set, not an automatic inversion.

### 4.7 Approved exception — P-01 home hero (2026-12-18)

On 2026-12-18 the Product Owner approved a **hero-only** exception to Quiet
Rail for the P-01 home page (`/`), matching the supplied reference composition:

- A dark, full-bleed cinematic photo stage using the existing
  `register-hero.jpg` asset, with ink overlays and a rounded carriage-window
  frame.
- Centred white headline and supporting copy over the photograph, with a small
  row of generic payment/trust chips and two checks.
- An overlapping white booking panel with a green search CTA, generic
  labels/methods and no unapproved country, provider or card-brand claims.
- A deep-green (`green.700`) three-promise band beneath the hero, containing
  illustrative ticket-stub and payment visuals that are hidden from assistive
  technology; the headings and paragraphs carry the actual information.

This exception applies **only** to the P-01 home hero. It does not approve Quiet
Rail as a whole, dark mode on other surfaces, stock photography in transactional
flows, marketing sections elsewhere or unapproved copy. The rest of the public
funnel and all other screens continue to follow the Quiet Rail proposal.

---

## 5. Surface directions

### 5.1 Public passenger surfaces — “the travel document”

- Warm paper background, dark ink text.
- Search is the hero, but it is a practical form, not a marketing splash.
- **Exception:** the P-01 home hero follows the approved cinematic composition
  in §4.7; the reservation funnel below it stays Quiet Rail.
- Results are timetable rows with strong time alignment and clear fare/availability.
- The booking funnel is linear, quiet and explicit. One decision per step.
- Ticket surfaces feel like a formal travel document: PNR, passenger, trip, seat,
  QR, and a clear validity statement.

### 5.2 Account surfaces — “the quiet archive”

- Lower visual energy than search.
- Bookings read as a chronological list of journeys, not a social feed.
- Status and next action are visible in every row.
- Refund and cancellation screens are calm and factual, never alarming.
- Personal data is shown only when needed; masking is normal, not an error.

### 5.3 Examiner surface — “the gate instrument”

- High contrast, large type, minimal chrome.
- The scan control is the dominant element; manual PNR entry is always reachable.
- The result is a full-width verdict with an icon, a word and a one-line reason.
- Valid, already used, cancelled, refunded, revoked, wrong trip, wrong date,
  not yet valid, too late and unknown must be visually distinct by label and
  icon, not colour alone.
- The screen works at 360px width and with one hand.

### 5.4 Admin surfaces — “the operations desk”

- Denser layout, table-first, sticky headers, clear filters.
- Identifiers, versions, effective dates and audit reasons are always visible.
- Destructive or privileged actions open a confirmation dialog that requires a
  reason and, where applicable, step-up authentication.
- Versioned resources show draft/published/retired state and never imply that a
  published version is editable.
- Sensitive fields are masked by default; unmasking is an explicit, audited
  action.

---

## 6. Content direction

### 6.1 Voice

- **Calm:** “Your hold expires in 4 minutes. Continue to payment to keep these seats.”
- **Specific:** “Card declined. No money was taken. Try another payment method.”
- **Actionable:** “This booking is past the cancellation cut-off. You can still
  view the ticket or contact support.”
- **Honest:** “Availability is checked again when you continue.”

### 6.2 Rules

- Use “booking reference (PNR)” on first mention, then “booking reference”.
- Always show station-local time with a day offset when the arrival is on a
  later day.
- Always show the currency code or symbol from configuration; never assume one.
- Money is shown with two minor-unit digits unless the configured currency
  requires otherwise.
- Status labels come from the approved state sets. Do not invent friendly
  synonyms that imply a different state.
- Do not promise a refund time that policy has not approved (Q-33).
- Do not display raw card data, internal IDs, gateway payloads or stack traces.

### 6.3 Error pattern

Every error answers: **what happened**, **why**, **what to do next**, and
**whether money or a seat is affected**. Where the server returns a field-level
problem, point to the exact field and preserve the entered data.

---

## 7. Accessibility direction

- WCAG 2.1 AA is the baseline for every passenger and staff screen (FR/NFR-UX-02).
- Keyboard-only completion of search, booking, cancellation, verification and
  admin tasks is required.
- Visible focus ring on every interactive element; never remove it.
- Minimum target size: 44×44px for passenger actions; 48×48px for examiner actions.
- Use semantic headings, landmarks, lists and tables. Do not simulate tables with
  divs.
- Every form has a programmatic label, help text, inline error and an error summary.
- Every asynchronous result is announced through a live region; verification
  results use assertive announcements.
- No colour-only status. No time-limited content without a pause or extension
  path where the content is not a real transaction deadline.
- Reduced motion is honoured.
- The examiner route must remain usable with large text and screen magnification.

---

## 8. What this direction deliberately avoids

- Generic SaaS dashboard aesthetics: purple gradients, glass cards, floating
  blobs, oversized metric cards.
- Nostalgic railway pastiche: sepia, steam trains, ornate tickets, vintage
  signage fonts.
- Dense “data wallpaper” on passenger screens.
- Tiny grey metadata that hides critical fare, time or status information.
- Colour-only availability or verification states.
- Modal dialogs for the main booking flow.
- Auto-advancing carousels, countdown panic, or motion that cannot be reduced.
- Invented refund percentages, fees, currencies or legal copy.

---

## 9. Open decisions that affect the direction

| Decision | Why it matters to design | Current handling |
|---|---|---|
| Q-61 brand/design system | No approved identity exists | This document is a proposal, not a brand |
| Q-03 country, currency, language, tax | Palette/locale copy, payment methods, legal text | Use neutral placeholders; no assumed currency |
| Q-82 single currency | Money formatting and fare displays | One currency per deployment; token supports ISO code |
| Q-27 payment gateway | Payment handoff and return experience | Design a provider-neutral hosted-payment handoff |
| Q-33 refund timeline | Copy promises and refund status | Show “timeline pending policy approval” internally; do not ship invented dates |
| Q-41 refund slabs | Cancellation quote and refund amounts | Design the structure; do not invent values |
| Q-44 refund approval roles/limits | Admin refund controls | Mark approval controls as pending; MVP may merge into Administrator with a recorded gap |
| Q-47 operator roles | Admin navigation and role screens | Design for documented roles; flag unconfirmed staffing |
| Q-15 guest checkout | Whether a guest booking path exists | MVP assumes account required; no guest checkout screens |
| Q-17 max passengers/child rules | Passenger form limits and concession fields | Use configurable limits; no hard-coded child pricing |
| Q-22 hold duration | Countdown and expiry copy | Use server-provided expiry; no hard-coded 10 minutes in UI |
| Q-78 seat attributes | Seat map detail and filtering | Design basic seat labels; mark attributes as pending |
| Q-35/Q-36/Q-87 examiner workflow | Assignment, manifest, offline fallback | Design scan + manual PNR; mark manifest blocked |
| Q-56/Q-57 privacy/accessibility law | Legal copy and accessibility evidence | WCAG 2.1 AA assumed; legal copy pending |
| Q-58 browser/device scope | Responsive breakpoints and testing | Current evergreen browsers; mobile web |

---

## 10. Approval requested

- [ ] Approve **Quiet Rail** as the visual direction, or request a different one.
- [ ] Approve the typography families and font-loading approach.
- [ ] Approve the palette and semantic colour roles.
- [ ] Approve the density split between passenger, examiner and admin surfaces.
- [ ] Confirm the open decisions in §9 that block final screen design.
- [ ] Authorise the next step: run the prompts in `design-prompts/` to produce
      screen designs and a clickable prototype.
