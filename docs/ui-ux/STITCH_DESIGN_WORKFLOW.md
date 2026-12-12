# Railway Express — Google Stitch Design Workflow

| Field | Value |
|---|---|
| Version | 0.1 (Draft for approval) |
| Status | Proposed workflow — screen 01 ready, screens 02–39 not generated |
| Owner | Product + Design |
| Tool | Google Stitch (web UI generation) |
| Scope | Public, account, staff and admin web surfaces |
| Sources | `AGENTS.md`, `docs/PROJECT_OVERVIEW.md`, `docs/MVP_SCOPE.md`, `docs/REQUIREMENTS.md`, `docs/USER_ROLES.md`, `docs/BUSINESS_RULES.md`, `docs/BOOKING_LIFECYCLE.md`, `docs/SYSTEM_ARCHITECTURE.md`, `docs/TECH_STACK.md`, `docs/API_SPECIFICATION.md`, `docs/API_AUTHORIZATION.md`, `docs/OPEN_QUESTIONS.md`, `docs/DEFINITION_OF_READY.md`, `docs/DEFINITION_OF_DONE.md` |
| Related | `DESIGN_DIRECTION.md`, `DESIGN_SYSTEM.md`, `SCREEN_INVENTORY.md`, `design-prompts/` (detailed content briefs) |
| Prompt folder | `stitch-prompts/` |

> **Approval note.** This workflow is design-only. It authorises one Stitch prompt
> at a time. It does not authorise application code, dependency installation,
> contract changes or new product scope. No screen is "approved" until the
> reviewer accepts its Stitch result and the open decisions it exposes are
> recorded.

---

## 1. Purpose

Produce a consistent, reviewable website design for Railway Express using Google
Stitch, one screen at a time, in dependency order. Each prompt must:

- follow the approved requirements, roles, business rules and journeys;
- use the same visual language and components as the approved screens before it;
- show layout, content, interactions, states, responsive behaviour and
  accessibility expectations;
- never invent a feature, fee, refund slab, role, currency or legal promise.

The existing `design-prompts/` files remain the detailed content briefs. The
`stitch-prompts/` files are the shorter, visual, copy-paste-ready instructions
for Stitch. Where they differ, the detailed brief and the approved documents win.

---

## 2. Documentation analysis

### 2.1 Product and journeys

Railway Express is a commercial rail booking and validation layer. It sells a
seat, proves a ticket, moves money and answers a passenger at a platform. The MVP
is the smallest coherent loop in which a passenger can search, reserve, pay,
receive a ticket, have it verified, and cancel for a correct refund while an
operator publishes the timetable and fares.

| Journey | Actor | Design consequence |
|---|---|---|
| J1 Find a train | Guest / Passenger | Search and results must be honest, fast and readable on a phone |
| J2 Reserve and pay | Passenger | Linear checkout, visible hold expiry, no lost data, no fake success |
| J3 Receive the ticket | Passenger | Ticket is a formal document with a scannable, single-use code |
| J4 Verify at boarding | Examiner | Phone-sized, one-handed, high contrast, manual fallback |
| J5 Cancel and be refunded | Passenger | Exact charge and refund before commitment; no invented slabs |
| J6 Publish timetable and fares | Operations / Admin | Versioned, immutable published data, reasons and audit |
| J7 Resolve a problem | Support / Admin | Masked PII by default, traceable actions, one-view diagnosis |

### 2.2 Actors and surfaces

Confirmed MVP roles: Guest (R-01), Passenger (R-02), Ticket Examiner (R-04),
Support Agent (R-06), Refund Officer (R-07, may be merged), Operations Manager
(R-08), Administrator (R-10). Future/not MVP: Group Organizer (R-03), Station
Booking Clerk (R-05), Pricing Manager (R-09), Auditor (R-11), Super Administrator
(R-12).

The application has four route groups, and the design must respect their
different densities:

| Route group | Audience | Design posture |
|---|---|---|
| `(public)` | Guests and passengers | Calm, editorial, search-led |
| `(account)` | Authenticated passengers | Quiet archive, status and next action |
| `(staff)` | Ticket examiners | Gate instrument, large targets, minimal chrome |
| `(admin)` | Operations, support, finance, admin | Operations desk, table-first, dense but ordered |

### 2.3 Non-negotiable UI rules

1. The API is authoritative. The UI never calculates price, availability, refund,
   authorization or policy.
2. No raw card data, internal IDs, hashes or gateway payloads.
3. Masked PII is the default; unmasking is explicit, permissioned and audited.
4. Status always uses text plus an icon or shape, never colour alone.
5. Unknown enum values render a neutral "Status unavailable" fallback.
6. Every form has labels, help, inline errors and an error summary.
7. Recoverable errors preserve entered data.
8. Every async result is announced; verification outcomes are assertive.
9. WCAG 2.1 AA, keyboard completion, 44×44px targets (48×48px for examiner).
10. No invented feature, role, value, currency or legal text.

### 2.4 Closed state vocabularies

Use these names exactly; do not invent friendly synonyms.

| Domain | States |
|---|---|
| Hold | Active, Expired, Released, Consumed |
| Booking | Draft, Awaiting payment, Confirmed, Cancelled, Expired, Completed |
| Payment | Initiated, Pending, Authorised, Captured, Failed, Cancelled, Partially refunded, Refunded, Disputed |
| Ticket | Issued, Used, Cancelled, Refunded, Revoked, Expired |
| Refund | Requested, Approved, Rejected, Submitted, Completed, Failed, Reversed |
| Verification | Valid, Already used, Cancelled, Refunded, Revoked, Wrong trip, Wrong date, Not yet valid, Too late, Unknown |

### 2.5 Open decisions that constrain design

Q-61 leaves the brand open, so Quiet Rail is a proposal. Q-41 (refund slabs) and
Q-88 (policy storage) block final cancellation values and the policy editor.
Q-33/Q-43/Q-44/Q-29 affect refund promises and approvals. Q-27 blocks the
payment handoff. Q-15 defers guest checkout. Q-17 leaves party size and
concessions configurable. Q-22/Q-67 affect hold and grace copy. Q-78 blocks seat
attributes. Q-87 blocks examiner trip assignment. Q-35/Q-36 leave offline
verification manual. Q-03/Q-82/Q-26 block currency and tax display. Q-56/Q-57
block legal copy. Q-89 blocks job-history surfaces. Q-47 may narrow the role set.

The workflow never fills these gaps. A prompt may design the structure and must
show a labelled placeholder or omit the control.

---

## 3. Visual direction for Stitch

**Quiet Rail** — public-service clarity with the precision of a printed
timetable and the calm of a well-run station.

- Warm paper canvas, deep ink text, signal teal, amber, red and green used only
  for their documented meanings.
- Strong horizontal rules, aligned times, station codes, tabular numerals.
- Archivo headings, Public Sans body, IBM Plex Mono for data.
- Sharp-ish geometry: 4px controls, 8px surfaces, 999px only for status pills.
- No gradients, glassmorphism, nostalgia, stock train photography, oversized
  metric cards or generic SaaS dashboard styling.
- Passenger screens are low-density; examiner screens are large; admin screens
  are table-first.

Full tokens are in `DESIGN_SYSTEM.md`.

---

## 4. Stitch project setup

Create one Stitch project for the product. Keep every screen in the same project
so the model can reuse the visual language.

| Setting | Value |
|---|---|
| Project name | `Railway Express — Web` |
| Platform | Web |
| Primary frame | Desktop 1440×1024 |
| Secondary frame | Mobile 390×844 |
| Theme mode | Light only (no dark mode in MVP) |
| Primary colour | `#0B5B55` |
| Secondary/accent | `#F2B544` (warning fill only) |
| Background | `#F7F3EA` |
| Surface | `#FFFFFF` |
| Text | `#0E2430` |
| Muted text | `#48616B` |
| Border | `#D8D0C3` |
| Heading font | Archivo |
| Body font | Public Sans |
| Data font | IBM Plex Mono |
| Corner radius | 4px controls, 8px panels |

If a Stitch control is unavailable, state the value in the prompt text and keep
it consistent manually. Do not let the tool substitute a different font or
palette silently.

### 4.1 Frame naming

Use `{ID} — {Screen} — {viewport} — {state}`:

```
P-01 Home Search — Desktop — Default
P-01 Home Search — Mobile — Default
P-01 Home Search — Desktop — Autocomplete
P-01 Home Search — Desktop — Validation
P-01 Home Search — Desktop — Loading
```

### 4.2 Export policy

Screenshots and share links are review artefacts. Do not export code from Stitch
into the repository. Do not treat a Stitch-generated component as the
implementation; it is a visual reference for the approved design system.

---

## 5. Screen inventory and sequence

There are 39 inventory entries: 21 passenger/public, 3 staff, 14 admin, and 1
future super-admin gap. Thirty-eight are designable screens; SA-01 is a gap brief
and must not be generated as a screen.

The sequence below is the **design order**, not a release order. It follows
shared-pattern dependencies so each prompt can reuse approved components.

| # | ID | Screen | Phase | Depends on (design) | Status |
|---:|---|---|---|---|---|
| 01 | P-01 | Home and trip search + public shell | 1 | — | **Ready — first prompt** |
| 02 | P-02 | Search results and filters | 1 | 01 | Planned |
| 03 | P-03 | Trip, class and fare selection | 1 | 02 | Planned |
| 04 | P-15 | Sign in | 2 | 01 | Planned |
| 05 | P-16 | Register | 2 | 04 | Planned |
| 06 | P-17 | Verify contact | 2 | 05 | Planned |
| 07 | P-18 | Password reset | 2 | 04 | Planned |
| 08 | P-05 | Passenger details | 2 | 03 | Planned |
| 09 | P-06 | Review and payment handoff | 2 | 08 | Planned |
| 10 | P-07 | Payment return and pending | 2 | 09 | Planned |
| 11 | P-08 | Booking confirmation | 2 | 10 | Planned |
| 12 | P-09 | Booking lookup | 3 | 04, 14 | Planned |
| 13 | P-10 | My bookings | 3 | 14 | Planned |
| 14 | P-11 | Booking detail | 3 | 13, 15 | Planned |
| 15 | P-12 | Ticket view and download | 3 | 14 | Planned |
| 16 | P-19 | Profile and sessions | 3 | 13 | Planned |
| 17 | P-13 | Cancellation quote and confirmation | 4 | 14 | **Blocked — Q-41, Q-88** |
| 18 | P-14 | Refund status | 4 | 17 | **Blocked — Q-33, Q-41** |
| 19 | P-21 | Policy and legal pages | 4 | 09, 17 | Supporting — content blocked |
| 20 | S-00 | Staff sign-in, MFA and step-up | 5 | 04 | Planned |
| 21 | S-01 | Ticket verification | 5 | 20 | Planned |
| 22 | S-02 | Trip manifest | 5 | 21 | **Blocked — Q-87** |
| 23 | A-08 | Station registry | 6 | — | Planned |
| 24 | A-09 | Train and coach-type registry | 6 | 23 | Planned |
| 25 | A-10 | Route and route-version editor | 6 | 23 | Planned |
| 26 | A-11 | Schedule and trip generation | 6 | 24, 25 | Planned |
| 27 | A-12 | Trip detail, composition and disruption | 6 | 26 | Planned |
| 28 | A-13 | Fare version editor | 6 | 27 | Planned |
| 29 | A-05 | Audit trail | 7 | 23–28 | Planned |
| 30 | A-03 | User and role administration | 7 | 29 | Planned |
| 31 | A-04 | Operational configuration | 7 | 29 | Planned |
| 32 | A-02 | Support console | 7 | 14, 15, 29 | Planned |
| 33 | A-07 | Reports and exports | 7 | 32 | Planned |
| 34 | A-01 | Admin dashboard | 7 | 32, 29, 33 | Planned |
| 35 | A-06 | Refund operations | 7 | 18, 29 | **Blocked — Q-41, Q-44, Q-29** |
| 36 | A-14 | Cancellation and refund policy editor | 7 | 28, 29 | **Blocked — Q-41, Q-88** |
| 37 | P-04 | Seat selection | 8 | 03, 08 | P1 — later pass |
| 38 | P-20 | Saved travellers | 8 | 16 | P1 — later pass |
| 39 | SA-01 | Future Super Administrator break-glass | 9 | — | Gap — not designed |

### 5.1 Phase intent

| Phase | Screens | Intent |
|---|---|---|
| 1 | P-01–P-03 | Establish the public shell, timetable language and search-to-selection path |
| 2 | P-15–P-08 | Establish identity, checkout, payment truth and confirmation |
| 3 | P-09–P-19 | Establish the account archive, booking detail and ticket document |
| 4 | P-13–P-21 | Establish cancellation, refund tracking and policy reading surfaces |
| 5 | S-00–S-02 | Establish the staff gate instrument, distinct from passenger density |
| 6 | A-08–A-13 | Establish the admin shell, tables, versioning and publication |
| 7 | A-05–A-14 | Establish audit, roles, config, support, reports, dashboard and refund ops |
| 8 | P-04, P-20 | Add P1 surfaces without changing the established patterns |
| 9 | SA-01 | Record the future gap; no screen design |

### 5.2 Why this order

- P-01 first because it defines the public header, footer, type scale, search
  panel and button treatment reused everywhere.
- Checkout follows the real journey, but sign-in and registration come first so
  the authenticated states are designed before they are referenced.
- Account and ticket come after confirmation because they reuse its document
  language.
- Cancellation and refund come after booking detail so the quote has a real
  context.
- Staff comes after passenger surfaces to make the density contrast deliberate.
- Admin starts with stations because it establishes the admin shell, table
  pattern, reason field and version badge with the simplest entity.
- Audit precedes roles and configuration because it supplies the evidence
  pattern those screens link to.
- P1 screens come last so the P0 journey is coherent before optional surfaces
  are added.

---

## 6. Consistency protocol

Stitch drifts when each prompt is self-contained and undated. This protocol
prevents that.

### 6.1 Canonical global style block

Include this block, or the current approved revision of it, in every prompt.

```text
GLOBAL STYLE — QUIET RAIL
- Real commercial rail booking service; calm, editorial, public-service clarity.
- Light theme only. Warm paper background #F7F3EA; white surfaces #FFFFFF.
- Text #0E2430; secondary text #48616B; borders #D8D0C3.
- Primary action and focus #0B5B55; hover #08443F.
- Amber #F2B544 only for time pressure/warning fill with dark text.
- Red #B3261E only for errors, invalid tickets and destructive actions.
- Green #276749 only for verified, confirmed or completed states.
- Headings: Archivo, bold, sturdy transit-signage feel.
- Body/UI: Public Sans, 16px minimum on passenger screens.
- Data, times, fares, PNRs, versions: IBM Plex Mono with tabular numerals.
- Geometry: 4px controls, 8px panels, 999px only for status pills.
- Hairline borders, generous whitespace, strong horizontal rules, no heavy shadows.
- No gradients, glassmorphism, decorative blobs, stock photography, sepia, steam
  trains, oversized metric cards or generic SaaS dashboard styling.
- WCAG 2.1 AA: visible focus, keyboard reachable, 44x44px targets, no colour-only
  meaning, labels and error text.
- The API is authoritative: never show a computed price, availability, refund or
  permission decision.
```

### 6.2 Previous-design recap

Every prompt after 01 starts with a short recap of what is already approved:

```text
PREVIOUSLY APPROVED
- Public shell: [header height, wordmark treatment, nav links, footer]
- Type scale: [H1/H2/body/label/data sizes actually used]
- Search panel: [border, radius, padding, field anatomy, button size]
- Reused components: [station combobox, date input, primary button, alert]
- Locked deviations: [anything the reviewer accepted]
```

The recap is factual, not aspirational. If a previous result was rejected, do not
carry its pattern forward.

### 6.3 Reuse rules

1. Reuse an approved component before inventing a variant.
2. A new variant needs a reason recorded in the approval note.
3. Do not change the header, footer, button shape, field height or type scale
   without an approved design-system change.
4. Admin tables, examiner controls and passenger forms are separate densities;
   do not blend them.
5. If Stitch substitutes a font, colour or radius, correct it before approval.

### 6.4 Drift control

If a result adds an unapproved element:

1. Remove it with a short Stitch edit prompt, or regenerate.
2. Record the correction in the screen's approval note.
3. If the element is actually needed, stop and request a scope/design change.

Never "design around" an invented feature by making it look intentional.

---

## 7. Prompt template

Every Stitch prompt follows this shape. Keep it specific and visual.

```text
SCREEN: [ID] — [name]
ROUTE / SURFACE: [route and shell]
ACTOR / JOURNEY: [role and J-number]
GOAL: [one sentence]
FRAMES: [desktop, mobile, states]

GLOBAL STYLE: [canonical block or approved revision]
PREVIOUSLY APPROVED: [recap]

LAYOUT: [header, main, columns, sidebar, footer]
COMPONENTS: [exact components and anatomy]
CONTENT: [headings, labels, button text, sample values]
INTERACTIONS: [what the user does and what changes]
STATES: [default, loading, empty, error, blocked, etc.]
RESPONSIVE: [stacking, targets, breakpoints]
ACCESSIBILITY: [labels, focus, announcements, contrast]
DO NOT: [scope and style exclusions]
OUTPUT: [frames and consistency requirements]
```

### 7.1 Content whitelist

Use only neutral sample content:

- Stations: `Central (CEN)`, `Riverside (RIV)`, `Northgate (NGT)`,
  `Summervale (SMV)` — clearly sample data, no real geography.
- Dates: `12 Dec 2026` or `14 Mar 2026`, written unambiguously.
- Passengers: `1 passenger`, `2 passengers`; no child or infant categories.
- PNR format: `ABC123` only as a sample, never a real reference.
- Amounts: omit them until a currency is configured; if a layout needs an amount,
  use `{amount}` / `{currency}` placeholders, not a guessed symbol.

### 7.2 State policy

Stitch generates one strong default screen best. Generate states as follow-up
frames using the same screen, not as a new visual language.

Minimum per screen:

| Screen type | Required states |
|---|---|
| Public search | Default, autocomplete, validation, loading, empty results, error |
| Checkout | Default, validation, hold warning, hold expired, submitting |
| Payment return | Checking, confirmed, pending, failed, unavailable |
| Account list | Loading, populated, empty, filtered empty, error |
| Ticket | Issued, used, cancelled, refunded, revoked, offline/stale |
| Staff verification | Idle, verifying, all 10 outcomes, network failure |
| Admin list | Loading, populated, empty, filtered empty, error, permission denied |
| Admin versioned editor | Draft, validation, published read-only, conflict, activation |

A screen is not review-complete with only the happy path.

---

## 8. Approval loop

This is the operating rule for this task.

1. **I provide exactly one prompt.** No batch, no preview of the next screen.
2. **You run it in Stitch** and return screenshots, a share link, or exported
   frames. Include desktop, mobile and the requested states.
3. **I review** against the screen's checklist: documentation trace, layout,
   content, states, accessibility, visual consistency and invented elements.
4. **We correct drift** with a short edit prompt before moving on.
5. **I record the approved result** in the prompt file: date, link/screenshots,
   locked components, deviations, open decisions.
6. **Only then do I write the next prompt**, embedding the approved recap.
7. **If a screen exposes an unresolved policy**, we mark it and continue with a
   structural design only where the missing decision does not change the layout.

Approval of a screen is not approval of the whole design package, and approval of
the package is not approval to implement code.

---

## 9. Review checklist for every Stitch result

- [ ] The screen matches its inventory ID, route, actor and journey.
- [ ] Every required element from the detailed brief is present.
- [ ] No invented feature, role, fee, refund value, currency or legal promise.
- [ ] The global palette, fonts, radii and component shapes match the approved
      screens.
- [ ] Header, footer and navigation match the established shell.
- [ ] Status uses the closed vocabulary and is not colour-only.
- [ ] Loading, empty, error, permission and blocked states are covered.
- [ ] Keyboard path and focus order are plausible and documented.
- [ ] Contrast and 44px/48px targets are evidenced.
- [ ] Mobile reflows at 360–390px without horizontal scrolling.
- [ ] Content is neutral sample data, not a fabricated market.
- [ ] Open decisions are listed in the approval note.
- [ ] No code was generated into the repository.

---

## 10. Blocked, P1 and future policy

### 10.1 Blocked screens

P-13, P-14, S-02, A-06 and A-14 have named blockers. They may be designed
structurally, with:

- a visible "policy pending" or "assignment pending" note in the design file,
- no invented slab, threshold, settlement date or trip-assignment model,
- a clear list of what must be decided before the screen is buildable.

### 10.2 P1 screens

P-04 and P-20 are designed after the P0 journey. They must reuse the established
patterns and must not force a redesign of P-03 or P-05. If they would, stop and
request a design-system change.

### 10.3 Future super administrator

SA-01 is not a screen design. It records why R-12 is absent, what would need to
be decided, and what must not be added to the MVP. Do not run it as a Stitch
prompt.

### 10.4 Explicitly excluded

Guest checkout, group booking, counter sales, waitlist/RAC, quota inventory,
booking modification, partial cancellation, seat attributes, seat blocking,
ticket transfer, offline verification sync, gate hardware, promotions, template
management, bulk import, exception refund approval, operational alerts, auditor
console and social sign-in. Do not design these.

---

## 11. Risks and assumptions

| Risk | Mitigation |
|---|---|
| Stitch invents content or features | Content whitelist, "do not" list, review checklist |
| Stitch drifts from the palette or type | Theme seed, canonical style block, correction before approval |
| A prompt becomes too large and produces a weak screen | One screen per prompt; states as follow-ups |
| A blocked policy is silently filled in | Explicit placeholder and open-decision note |
| Screens are approved without states | State policy and review checklist |
| Design outruns the API or roles | Trace every screen to an FR/US and role permission |
| P1 screens destabilise the P0 flow | P1 last, reuse-only rule |
| Stitch output is mistaken for implementation | Export policy; visual reference only |

Assumptions:

- Quiet Rail is a proposal because Q-61 confirms no brand exists.
- Account-required checkout is assumed (Q-15).
- One currency, one language and one operator at launch (MVP assumptions).
- Current evergreen browsers and mobile web (Q-58).
- WCAG 2.1 AA is the target; legal accessibility evidence is pending (Q-57).
- The existing `design-prompts/` content remains valid and is the source for each
  Stitch prompt.

---

## 12. Definition of done for a Stitch screen

A screen is design-complete when:

- [ ] Its desktop and mobile default frames are approved.
- [ ] Its required states are generated and reviewed.
- [ ] It uses the approved tokens and components, with deviations recorded.
- [ ] Its content is traceable to an FR/US and contains no invented policy.
- [ ] Its accessibility notes are complete.
- [ ] Its approval note records the Stitch link/screenshots, date, deviations and
      open decisions.
- [ ] The next prompt's recap has been updated from the approved result.

---

## 13. First prompt and next step

The first prompt is:

**`stitch-prompts/01-public-home-search.md`** — P-01 Home and trip search,
including the public shell, desktop and mobile, plus autocomplete, validation and
loading state follow-ups.

Run only this prompt. Return the Stitch result. I will review it, record the
approved patterns, and then write Prompt 02 (P-02 Search results and filters)
using the approved result as the consistency baseline.

No other prompt has been generated.
