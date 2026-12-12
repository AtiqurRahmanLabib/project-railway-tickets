# Railway Express — Design System

| Field | Value |
|---|---|
| Version | 0.2 (Draft for approval — Stitch-ready) |
| Status | Proposed specification — no implementation |
| Owner | Design + Frontend |
| Basis | `DESIGN_DIRECTION.md`, `TECH_STACK.md` §3, `SYSTEM_ARCHITECTURE.md` §5, `REQUIREMENTS.md` §4.7 |
| Implementation target | Tailwind CSS + shadcn/ui on Radix primitives |
| Design generation | Google Stitch, one screen at a time — see `STITCH_DESIGN_WORKFLOW.md` |
| Accessibility target | WCAG 2.1 AA |

> This is a design specification, not application code. It defines tokens,
> components and behaviour for later implementation. Do not build components
> from this document until the design package is approved.

---

## 1. System principles

1. **Tokens before components.** Colour, type, spacing and state are defined once
   and reused everywhere.
2. **Semantic names, not colour names.** Components use `action.primary`, not
   `teal-700`.
3. **One component, one job.** A trip row is not a card, a table row and a
   summary panel at the same time.
4. **States are designed, not patched.** Every interactive component defines
   default, hover, focus, active, disabled, loading, error and success where
   applicable.
5. **Density is a surface decision.** Passenger components are comfortable;
   admin components are compact; examiner components are large.
6. **Nothing communicates by colour alone.** Status always includes text and an
   icon or shape.
7. **The API is authoritative.** Components display server values; they do not
   compute policy.

---

## 2. Foundations

### 2.1 Colour primitives

| Token | Hex | Use |
|---|---|---|
| `ink.950` | `#0E2430` | Primary text, headings, strong rules |
| `ink.800` | `#1F3A46` | Secondary headings, icon default |
| `ink.600` | `#48616B` | Body secondary text, metadata |
| `ink.400` | `#7A8D94` | Disabled text, placeholder, decorative rule |
| `paper.50` | `#F7F3EA` | Default page canvas |
| `paper.100` | `#EFE8DB` | Subtle surface, table header, selected row |
| `white` | `#FFFFFF` | Cards, inputs, tables, ticket surface |
| `teal.700` | `#0B5B55` | Primary action, selected state, focus |
| `teal.800` | `#08443F` | Primary action hover/pressed |
| `teal.100` | `#D9EDE8` | Selected background, info surface |
| `amber.500` | `#F2B544` | Time-pressure fill, hold warning |
| `amber.700` | `#8A5A00` | Warning text/icon on light surfaces |
| `red.700` | `#B3261E` | Error text, destructive action |
| `red.100` | `#FBE4E1` | Error surface |
| `green.700` | `#276749` | Success text, verified state |
| `green.100` | `#E0F0E4` | Success surface |
| `border.200` | `#D8D0C3` | Default border and divider |
| `border.400` | `#A89F90` | Strong border, input border |

> All text/background pairs must be verified with a contrast checker. Amber is
> a fill colour; use `ink.950` or `amber.700` on light surfaces, never white on
> `amber.500`.

### 2.2 Semantic colour aliases

| Alias | Value | Use |
|---|---|---|
| `canvas` | `paper.50` | Page background |
| `surface` | `white` | Cards, forms, tables |
| `surface.subtle` | `paper.100` | Table headers, quiet panels |
| `text.primary` | `ink.950` | Main text |
| `text.secondary` | `ink.600` | Supporting text |
| `text.inverse` | `white` | Text on dark action surfaces |
| `text.disabled` | `ink.400` | Disabled labels |
| `border.default` | `border.200` | Dividers, card borders |
| `border.strong` | `border.400` | Inputs, focus-adjacent rules |
| `action.primary` | `teal.700` | Primary button, links |
| `action.primary.hover` | `teal.800` | Hover/pressed |
| `action.secondary` | `white` + `border.strong` | Secondary button |
| `action.danger` | `red.700` | Destructive action |
| `state.success` | `green.700` | Confirmed, valid, completed |
| `state.success.bg` | `green.100` | Success banner |
| `state.warning` | `amber.700` | Hold expiry, caution text |
| `state.warning.bg` | `amber.500` | Time-pressure banner fill |
| `state.error` | `red.700` | Error text and icon |
| `state.error.bg` | `red.100` | Error banner |
| `state.info.bg` | `teal.100` | Informational banner |
| `focus.ring` | `teal.700` | Focus ring, paired with white outer ring |

### 2.3 Typography

| Role | Family | Size / line-height | Weight | Use |
|---|---|---|---|---|
| Display 1 | Archivo | 48 / 52 | 700 | Public landing statement |
| Display 2 | Archivo | 38 / 44 | 700 | Page hero, confirmation |
| Heading 1 | Archivo | 30 / 36 | 700 | Page title |
| Heading 2 | Archivo | 24 / 30 | 600 | Section title |
| Heading 3 | Archivo | 20 / 26 | 600 | Card or dialog title |
| Body large | Public Sans | 18 / 28 | 400 | Lead paragraph |
| Body | Public Sans | 16 / 24 | 400 | Default body |
| Body small | Public Sans | 14 / 20 | 400 | Secondary/admin metadata |
| Label | Public Sans | 14 / 20 | 600 | Form labels, buttons |
| Caption | Public Sans | 12 / 16 | 500 | Overline, helper |
| Data | IBM Plex Mono | 16 / 24 | 400 | Times, fares, PNR, versions |
| Data small | IBM Plex Mono | 14 / 20 | 400 | Table identifiers, audit IDs |
| Data large | IBM Plex Mono | 24 / 30 | 500 | PNR, seat, amount emphasis |

Rules:

- Use tabular numerals for all times, money and counts.
- Do not use monospace for prose.
- Do not use all-caps for long labels; reserve uppercase for short overlines
  with letter-spacing.
- Minimum body size is 16px on passenger screens. 14px is for secondary admin
  metadata only.
- Support text zoom to 200% without loss of content or function.

### 2.4 Spacing scale

| Token | px | Typical use |
|---|---:|---|
| `space.0` | 0 | Reset |
| `space.1` | 4 | Icon/text gap |
| `space.2` | 8 | Tight pair |
| `space.3` | 12 | Input padding, compact row |
| `space.4` | 16 | Default gap, mobile margin |
| `space.5` | 20 | Comfortable gap |
| `space.6` | 24 | Card padding, tablet margin |
| `space.8` | 32 | Section gap |
| `space.10` | 40 | Desktop margin |
| `space.12` | 48 | Large section gap |
| `space.16` | 64 | Hero spacing |
| `space.20` | 80 | Landing section |

### 2.5 Radius, border and elevation

| Token | Value | Use |
|---|---|---|
| `radius.sm` | 4px | Inputs, buttons, badges |
| `radius.md` | 8px | Cards, dialogs, ticket surfaces |
| `radius.lg` | 12px | Large panels only |
| `radius.full` | 999px | Status pills, avatars |
| `border.hairline` | 1px solid `border.default` | Dividers, cards |
| `border.strong` | 1px solid `border.strong` | Inputs, focus-adjacent |
| `shadow.overlay` | 0 12px 32px rgb(14 36 48 / 18%) | Dialogs, popovers |
| `shadow.none` | none | Default cards; prefer borders |

Do not use heavy drop shadows on tables, cards or buttons.

### 2.6 Motion

| Token | Value | Use |
|---|---|---|
| `motion.fast` | 120ms | Hover, focus, small state change |
| `motion.base` | 180ms | Expand/collapse, dialog |
| `motion.slow` | 240ms | Page-level transition, rarely |
| `easing.standard` | cubic-bezier(0.2, 0, 0, 1) | Default |
| `easing.exit` | cubic-bezier(0.4, 0, 1, 1) | Dismissal |

Rules: no bounce, no parallax, no auto-playing motion. Honour
`prefers-reduced-motion`.

### 2.7 Breakpoints and grid

| Name | Width | Columns | Gutter | Margin |
|---|---:|---:|---:|---:|
| `xs` | 360–479 | 4 | 16px | 16px |
| `sm` | 480–767 | 4 | 16px | 16px |
| `md` | 768–1023 | 8 | 24px | 24px |
| `lg` | 1024–1279 | 12 | 24px | 32px |
| `xl` | 1280–1439 | 12 | 24px | 40px |
| `2xl` | 1440+ | 12 | 24px | 40px |

Public content max-width: 1200px. Admin table max-width: 1440px. Examiner
content max-width: 560px, centered.

### 2.8 Iconography

- Lucide, 1.5px stroke, 20px default, 24px for primary actions, 32px for result
  icons.
- Icons are paired with text except in icon-only buttons, which require an
  accessible name and a tooltip.
- Status icons: check-circle (success), alert-triangle (warning), x-circle
  (error), clock (pending), ticket (ticket), scan-line (verification).

### 2.9 Z-index

| Layer | Value |
|---|---:|
| Base | 0 |
| Sticky table header | 10 |
| Dropdown/popover | 20 |
| Sticky action bar | 30 |
| Modal backdrop | 40 |
| Modal | 50 |
| Toast | 60 |

---

## 3. Layout shells

### 3.1 Public shell `(public)`

- Header: wordmark, primary search link, “My bookings”, “Sign in”.
- No mega-menu. No promotional banner in MVP.
- Main: 12-column grid, 1200px max.
- Footer: legal links, accessibility statement, contact route, language/currency
  display if configured.
- Mobile: sticky search summary after a search is submitted; no sticky ads.

### 3.2 Account shell `(account)`

- Header: wordmark, “Book a trip”, “My bookings”, profile menu.
- Secondary navigation: Bookings, Profile, Saved travellers (P1), Sign out.
- Main: 960px reading width for booking detail; 1200px for lists.
- Persistent session-expiry recovery: return to the same route after sign-in.

### 3.3 Staff shell `(staff)`

- Minimal header: role, assigned trip (if known), connection status, sign out.
- Main: 560px max, full-width touch controls.
- No marketing, no secondary navigation, no dense tables.
- Persistent bottom action area for scan/manual entry where appropriate.

### 3.4 Admin shell `(admin)`

- Left navigation: Dashboard, Support, Bookings, Refunds, Reports, Network,
  Trips, Fares, Policies, Users, Configuration, Audit.
- Top bar: environment badge, current role, step-up status, sign out.
- Main: fluid table area, 1440px max, sticky filters and table header.
- Navigation items are permission-filtered by the server-provided permission list,
  but the server remains authoritative.
- Environment badge is mandatory outside production (`LOCAL`, `STAGING`,
  `PREVIEW`).

---

## 4. Components

### 4.1 Actions

| Component | Variants | States | Rules |
|---|---|---|---|
| Button | primary, secondary, ghost, danger, link | default, hover, focus, active, disabled, loading | One primary button per view. Loading keeps width and label context. |
| Icon button | default, ghost, danger | default, hover, focus, disabled | Accessible name required. 44px minimum target. |
| Button group | horizontal, segmented | default, selected | Used for filters, not primary navigation. |

### 4.2 Form controls

| Component | Anatomy | States | Rules |
|---|---|---|---|
| Input | label, help, input, error | default, focus, filled, disabled, read-only, error, success | 44px height; autocomplete tokens; never placeholder-only labels. |
| Textarea | label, help, counter, error | default, focus, error | Counter only where a real limit exists. |
| Select | label, trigger, listbox, error | default, open, selected, disabled, error | Keyboard operable; native select allowed on mobile. |
| Combobox / station autocomplete | label, input, listbox, status | idle, typing, loading, results, no results, error | Start at two characters; announce result count; arrow keys and Enter. |
| Date picker | label, input, calendar, error | default, open, selected, disabled dates, error | Allow typed date; show ISO format and station-local interpretation. |
| Checkbox | box, label, help, error | unchecked, checked, indeterminate, focus, disabled, error | 44px target; label click toggles. |
| Radio group | fieldset, legend, options, error | selected, focus, disabled, error | Native radio semantics. |
| Toggle | track, thumb, label | off, on, focus, disabled | Only for immediate settings, never for form submission. |
| File upload | drop zone, file list, progress, error | idle, drag, uploading, success, error | Admin imports only; size/type limits stated. |

### 4.3 Feedback

| Component | Use | Rules |
|---|---|---|
| Inline alert | Contextual info/warning/error | Not dismissible if it contains a required next step. |
| Error summary | Top of form after submit | Links to each field; focus moves to it. |
| Field error | Directly below field | Text plus icon; `aria-describedby`. |
| Toast | Non-blocking confirmation | Auto-dismiss after 5s; never used for errors that need action. |
| Full-page state | Empty, error, unavailable | Includes a clear next action; no dead ends. |
| Skeleton | Loading content | Match final layout; no endless shimmer. |
| Progress indicator | Import, trip generation, payment verification | Determinate where possible; state the current step. |
| Status badge | Booking, payment, ticket, refund | Text + icon/shape; no colour-only meaning. |
| Hold timer | Checkout | Server expiry; quiet; warning at thresholds; no per-second live announcements. |

### 4.4 Data display

| Component | Use | Rules |
|---|---|---|
| Timetable row | Search results | Train, departure/arrival with day offset, duration, classes, fare, availability. Align times in a column. |
| Trip summary | Checkout, booking detail | Origin → destination, date, train, class, passengers. |
| Fare breakdown | Review, confirmation, cancellation quote | Base, taxes, fees, concessions, discounts, total. Every line sums. |
| Money value | Everywhere | Server value, ISO currency, tabular numerals. |
| Time value | Everywhere | Station-local time + day offset; timezone label in detail views. |
| Seat label | Seat map, ticket | Coach + seat, e.g. `C1 / 2A`; monospace. |
| PNR | Booking surfaces | Monospace, large, copyable; never truncate without a copy action. |
| Ticket card | Account and confirmation | Passenger, trip, seat, status, QR, download. |
| Timeline | Refund and booking history | Ordered events with timestamp, actor and status. |
| Data table | Admin | Sticky header, sortable where defined, row actions, pagination. |
| Definition list | Detail panels | Label/value pairs; masked values use a consistent pattern. |
| Empty state | Lists and searches | Explain why empty and what to try next. |

### 4.5 Navigation

| Component | Use | Rules |
|---|---|---|
| Tabs | Admin sections, booking detail | Keyboard arrow navigation; URL reflects active tab. |
| Breadcrumb | Admin hierarchy | Shows entity and parent; last item is current. |
| Pagination | Cursor lists | “Previous / Next” with result count; no numbered pages unless offset is approved. |
| Stepper | Checkout | Shows current step, completed steps, and hold expiry. Not clickable backwards if it would discard data without confirmation. |
| Skip link | All shells | First focusable element; targets main content. |

### 4.6 Overlays

| Component | Use | Rules |
|---|---|---|
| Dialog | Focused task, confirmation | Traps focus, ESC closes, restores focus. Not used for the main booking flow. |
| Alert dialog | Destructive or privileged action | Requires explicit action; reason field where audit requires it. |
| Popover | Filters, help, menus | Dismiss on outside click and ESC. |
| Sheet / drawer | Mobile filters, admin detail | Full-height on mobile; focus trapped. |
| Command palette | Admin quick search (optional) | Not required for MVP; do not design as a dependency. |

### 4.7 Domain components

| Component | Purpose | Required states |
|---|---|---|
| Search form | Origin, destination, date, passengers | default, autocomplete loading, validation error, submitted |
| Trip result | One bookable trip | available, limited, unavailable, selected |
| Class/fare selector | Class and fare option | available, unavailable, selected, sold out |
| Seat map | Optional seat choice (P1) | available, held (not visible as identity), occupied, blocked, selected, inaccessible |
| Passenger form | Per-passenger details | default, validation error, saved traveller applied, ID masked |
| Payment handoff panel | Explain hosted payment | ready, redirecting, returned, pending, failed, retry |
| Ticket | Proof of entitlement | issued, used, cancelled, refunded, revoked, expired |
| Verification result | Examiner verdict | valid, already used, cancelled, refunded, revoked, wrong trip, wrong date, not yet valid, too late, unknown |
| Audit event row | Privileged action evidence | actor, action, resource, reason, timestamp, correlation |
| Version badge | Fare/policy/config/route versions | draft, active, retired, superseded |
| Masked field | PII protection | masked, reveal requested, revealed, reveal denied |
| Reason field | Privileged action | required, validation error, helper text |

---

## 5. Patterns

### 5.1 Page header

- Overline (optional), H1, one-line description, primary action on the right.
- Admin: include entity ID, version, status and last-updated metadata.
- Mobile: primary action moves below the title or becomes a sticky bottom action.

### 5.2 Forms

1. Label above input; help text below label, error below input.
2. Required fields marked in the label, not only with an asterisk.
3. Validate on blur and on submit; do not validate every keystroke.
4. On submit failure, move focus to the error summary.
5. Preserve all valid input after a recoverable error.
6. Disable submit only while a request is in flight; show a progress label.
7. Never clear a form on network failure.
8. For privileged actions, require a reason and show it in the confirmation.

### 5.3 Search and results

- Search form is always visible on the results page, collapsed on mobile.
- Availability in results is labelled **advisory**; the authoritative check
  happens at hold.
- Empty results suggest nearby stations or an alternative date only where the
  API supports it; do not fabricate alternatives.
- Filters use explicit apply/reset on mobile; desktop may apply immediately.
- Show active filter chips and a result count.
- Preserve search state in the URL.

### 5.4 Booking funnel

Steps: **Trip → Seats (optional) → Passengers → Review → Payment → Confirmed**.

- The hold expiry is visible from the moment a hold exists.
- Warn at defined thresholds (for example 2 minutes and 30 seconds), but use
  server-provided expiry.
- The review step shows the full itemised total and the exact cancellation terms
  available for this fare.
- Payment handoff explains that the passenger is leaving Railway Express for the
  gateway; on return, the UI verifies status and never trusts the redirect alone.
- The funnel is linear; browser back preserves data or warns before discarding.
- If the hold expires, the screen explains that seats were released and offers a
  fresh search; it does not silently restart.

### 5.5 Payment return

- Show a neutral “Checking payment” state while the server verifies.
- Never show “Payment successful” from redirect parameters.
- Outcomes: confirmed, pending, failed, cancelled, verification unavailable.
- Pending explains what happens next and whether the hold is still active.
- Failed states state clearly whether money was taken.
- No card data is displayed, logged or requested by the platform.

### 5.6 Verification

- Primary control: scan. Secondary: manual PNR.
- Result is a full-width panel with icon, verdict word, one-line reason and the
  minimum passenger/trip data.
- Valid marks the ticket used; a second scan shows **Already used** with the first
  scan time and location.
- Invalid outcomes are successful verifications, not generic errors. Do not show
  a red “Something went wrong” page for a cancelled ticket.
- The outcome list is closed: valid, already used, cancelled, refunded, revoked,
  wrong trip, wrong date, not yet valid, too late, unknown.
- Network failure explains the manual fallback and does not fail open.

### 5.7 Admin CRUD and versioning

- List → detail → edit draft → review → publish/activate.
- Published versions are visibly immutable; editing creates a new draft.
- Every mutation shows the effective date and scope.
- Destructive or privileged actions require a reason; high-risk actions require
  step-up authentication.
- After a successful mutation, show the new version and the audit reference.
- Tables show status, version, effective date and owner where relevant.
- Empty and error states must preserve filters.

### 5.8 Masking and unmasking

- Default: masked. Use `••••1234` for ID last four and consistent masks for
  email/phone.
- Unmasking is an explicit action with a reason where policy requires it.
- Revealed values disappear on navigation or after a short timeout.
- The UI never implies that a masked value is absent; show the mask.
- Only the minimum fields needed for the task are shown.

### 5.9 Status vocabulary

Use the approved state names, not invented synonyms.

| Domain | Display states |
|---|---|
| Hold | Active, Expired, Released, Consumed |
| Booking | Draft, Awaiting payment, Confirmed, Cancelled, Expired, Completed |
| Payment | Initiated, Pending, Authorised, Captured, Failed, Cancelled, Partially refunded, Refunded, Disputed |
| Ticket | Issued, Used, Cancelled, Refunded, Revoked, Expired |
| Refund | Requested, Approved, Rejected, Submitted, Completed, Failed, Reversed |
| Verification | Valid, Already used, Cancelled, Refunded, Revoked, Wrong trip, Wrong date, Not yet valid, Too late, Unknown |

If the API returns an unknown enum value, render a neutral “Status unavailable”
fallback with the raw code in a disclosure for support, never a crash or a
made-up label.

### 5.10 Tables and lists

- Use real tables for admin data; cards are not tables.
- Sticky header, clear sort indicators, visible row count.
- Row actions are text links or a labelled menu, not mystery icons.
- Bulk selection only where a bulk action is approved. Do not invent bulk actions.
- Cursor pagination for large lists; show “Load more” or previous/next.
- Preserve filters and scroll position on return.

### 5.11 Empty, loading and error

Every data surface defines:

- **Loading:** skeleton matching the final structure, with an accessible busy
  status.
- **Empty:** why it is empty and one next action.
- **Error:** what failed, whether anything was charged or held, and a retry path.
- **Partial:** what is available and what is missing.
- **Offline/intermittent:** explain fallback; never pretend data is current.

### 5.12 Money and time

- Money: server value, currency code, two minor-unit digits unless currency
  policy says otherwise, tabular numerals.
- Time: station-local time with day offset (`+1 day`), timezone named in detail
  views. Never show a bare clock time for an arrival on another day.
- Durations: `2h 15m`, not decimal hours.
- Countdowns: server expiry only; do not derive from the client clock.

### 5.13 Content

- Use sentence case.
- Buttons use verbs: “Continue to payment”, “Cancel booking”, “Verify ticket”.
- Errors do not blame the user.
- Do not use “Oops”, “Uh oh”, “Something went wrong” alone.
- Do not promise refund timing that policy has not approved.
- Explain abbreviations on first use.

---

## 6. Accessibility acceptance

- [ ] All text meets WCAG 2.1 AA contrast.
- [ ] Focus is visible on every interactive element.
- [ ] Keyboard completes every task without a mouse.
- [ ] Headings are hierarchical and landmarks are present.
- [ ] Forms have labels, help text, inline errors and an error summary.
- [ ] Status messages use live regions where appropriate.
- [ ] Verification results use assertive announcements.
- [ ] Tables have captions, headers and scope.
- [ ] Touch targets are at least 44×44px (48×48px on examiner surfaces).
- [ ] Content reflows at 320px width and 200% zoom.
- [ ] No information is conveyed by colour alone.
- [ ] Motion respects `prefers-reduced-motion`.
- [ ] Timeouts and holds provide a clear extension or restart path where policy
      allows; they do not trap the user silently.
- [ ] The examiner flow works with large text and screen magnification.

---

## 7. Governance

- Design tokens are the single source of truth once approved; component code must
  consume tokens, not hard-coded values.
- A new component requires a documented use case, states, accessibility notes and
  an owner.
- A new colour or type style requires a design-system change, not a one-off.
- Unknown API enum values always render a safe fallback.
- Any component that displays money, availability, refunds or verification must
  state that the server is authoritative.
- Screens are not “done” until loading, empty, error, permission-denied and
  unknown-enum states are designed.

---

## 8. Open decisions affecting the system

| Decision | Impact |
|---|---|
| Q-61 brand/design system | Palette, type and tone are proposals |
| Q-03/Q-82 market and currency | Money formatting, payment methods, legal text |
| Q-27 payment gateway | Handoff component and return states |
| Q-33 refund timeline | Status copy and expected completion |
| Q-41 refund slabs | Cancellation quote values and policy editor inputs |
| Q-44 refund approval | Admin refund controls and separation of duties |
| Q-47 operator roles | Admin navigation and permission-filtered surfaces |
| Q-17 passenger limits/concessions | Passenger form fields and validation |
| Q-22 hold duration | Countdown copy and warning thresholds |
| Q-78 seat attributes | Seat map legend, filters and accessibility seats |
| Q-35/Q-36/Q-87 examiner workflow | Assignment, manifest access, offline fallback |
| Q-56/Q-57 privacy/accessibility law | Legal content and evidence requirements |
| Q-58 device/browser scope | Responsive test matrix and support policy |

---

## 9. Stitch theme seed

Use these values when creating the Stitch project. If a control is unavailable,
repeat the value in the prompt and verify the result manually.

| Stitch setting | Value |
|---|---|
| Project | `Railway Express — Web` |
| Platform | Web |
| Mode | Light only |
| Primary | `#0B5B55` |
| Primary hover | `#08443F` |
| Accent / warning | `#F2B544` |
| Background | `#F7F3EA` |
| Surface | `#FFFFFF` |
| Text | `#0E2430` |
| Secondary text | `#48616B` |
| Border | `#D8D0C3` |
| Success | `#276749` |
| Error | `#B3261E` |
| Heading font | Archivo |
| Body font | Public Sans |
| Data font | IBM Plex Mono |
| Control radius | 4px |
| Panel radius | 8px |
| Pill radius | 999px |
| Desktop frame | 1440×1024 |
| Mobile frame | 390×844 |

Do not use Stitch's automatic palette, font pairing or dark-mode variant. A
substituted colour or typeface is a defect to correct before approval.

---

## 10. Stitch component contract

The following components must look and behave the same on every screen. Approve
them once, then reuse them.

| Component | Stitch specification |
|---|---|
| Public header | 72px desktop / 64px mobile, wordmark left, `My bookings` and `Sign in` right, 1px bottom border |
| Account header | Wordmark, `Book a trip`, `My bookings`, profile menu; secondary nav below |
| Staff header | Role, assigned trip, connection status, sign out; no secondary nav |
| Admin shell | Left navigation, top bar with environment badge, role and step-up status |
| Primary button | Teal fill, white label, 4px radius, 48px tall, one per view |
| Secondary button | White fill, 1px `border.strong`, ink label, 44px tall |
| Danger button | `red.700` fill, white label, explicit verb; never icon-only |
| Input | 44px tall, visible label above, help below, error below, 1px border, 4px radius |
| Combobox | Label, input, listbox, result count, keyboard selection, empty and error states |
| Status badge | Pill, text + icon or shape; approved vocabulary only |
| Alert | Icon, title, explanation, next action; not dismissible when action is required |
| Table | Caption, sticky header, scoped headers, row actions, empty and error states |
| Definition list | Label/value pairs, masked values consistent, no mystery icons |
| Dialog | Focus trap, ESC close, focus restore, explicit primary and cancel |
| Ticket | White document surface, PNR in mono, QR with quiet zone, status stamp |
| Timeline | Ordered list, timestamp, actor type, state text, no colour-only progress |
| Route line | Horizontal rule, station dots, codes and day offsets; text alternative |
| Hold timer | Server expiry, quiet display, announcements only at thresholds |

Density by surface:

- Passenger: 16px body, 44px controls, generous spacing.
- Examiner: 18–24px critical text, 48px controls, single dominant action.
- Admin: 14px secondary metadata, 32–36px table rows, sticky header.

---

## 11. Stitch guardrails

1. One screen per prompt. Generate states as follow-up frames of the same screen.
2. Include the canonical global style block from `STITCH_DESIGN_WORKFLOW.md` §6.1.
3. Start every prompt after 01 with the approved previous-design recap.
4. Never ask Stitch to invent a policy, fee, refund slab, currency, role or
   service promise.
5. Never accept a result that adds an unapproved feature, even if it looks good.
6. Never export Stitch code into the repository. The output is a visual reference.
7. If a screen needs a new component, record it here before using it elsewhere.
8. A screen is not complete until its loading, empty, error, permission and
   unknown-enum states are designed where applicable.
9. The API remains authoritative; Stitch output must not imply client-side
   calculation of money, availability, refunds or permissions.
10. Any deviation from these tokens or components requires a recorded design
    decision, not a silent one-off.
