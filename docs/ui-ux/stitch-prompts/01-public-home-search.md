# Stitch Prompt 01 — P-01 Home and trip search

| Field | Value |
|---|---|
| Prompt | 01 of 39 |
| Screen ID | P-01 |
| Route | `/` |
| Route group | `(public)` |
| Actors | Guest, Passenger |
| Journey | J1 |
| Priority | P0 · MVP |
| Status | **Ready to run — first prompt only** |
| Detailed brief | `../design-prompts/P-01-home-search.md` |
| Design system | `../DESIGN_SYSTEM.md` |
| Workflow | `../STITCH_DESIGN_WORKFLOW.md` |

> Run this prompt first. It establishes the public shell, type scale, search
> panel, button treatment and route-line motif reused by every later screen.
> Do not run any other screen prompt yet.

---

## 1. Copy-paste prompt

```text
Design the public home page and trip search screen for "Railway Express", a real commercial train ticket booking service. This is screen P-01, the first screen of the customer journey. Design the UI only; do not write application code.

GOAL
A calm, trustworthy, editorial page where the trip search is the hero. It should feel like a modern railway timetable and a well-designed travel document, not a SaaS landing page or a marketing site.

FRAMES
- Desktop web: 1440 x 1024.
- Mobile web: 390 x 844.
- Both frames show the same screen and the same components, adapted — not two different designs.

VISUAL LANGUAGE — QUIET RAIL
- Light theme only. Warm paper page background #F7F3EA. White surfaces #FFFFFF.
- Primary text #0E2430. Secondary text #48616B. Hairline borders #D8D0C3.
- Primary action and focus #0B5B55; hover #08443F.
- Amber #F2B544 is reserved for time pressure or warning fills, with dark text.
- Red #B3261E is reserved for errors and destructive actions.
- Green #276749 is reserved for verified, confirmed or completed states.
- Headings: Archivo, bold, sturdy modern transit-signage feel. Use sentence case.
- Body and UI: Public Sans, 16px minimum, comfortable line height.
- Station codes, dates, times and references: IBM Plex Mono with tabular numerals.
- Geometry: 4px radius on inputs and buttons, 8px on panels, 999px only for status pills. Use hairline borders, not heavy shadows.
- Composition: 12-column desktop grid, maximum content width 1200px, 40px outer margins. Mobile: 4 columns, 16px margins.
- Generous whitespace and strong horizontal rules, like a printed timetable.
- No gradients, glassmorphism, decorative blobs, stock photography, sepia, steam trains, vintage ticket textures, oversized metric cards or generic SaaS dashboard styling.

PUBLIC SHELL — HEADER
- 72px tall on desktop, 64px on mobile, with a 1px bottom border.
- Left: wordmark "Railway Express" in Archivo, with a small abstract route-line mark — a thin horizontal line with three station dots. Keep it typographic and restrained, not illustrative.
- Right: two text links only, "My bookings" and "Sign in". No mega-menu, no promotional banner, no search icon, no cart, no language switcher.
- The header should feel like a station sign: quiet, confident, uncluttered.

MAIN — HOME AND TRIP SEARCH
- H1: "Where do you want to go?"
- Supporting line below: "Search scheduled services, compare fares and reserve a seat."
- Search panel: one white surface with a 1px border, 8px radius and 24px padding. It is the visual centre of the page.
- Desktop row, left to right:
  1. "From" field: an uppercase overline label "FROM" above the value, an empty input with helper text "Station name, city or code", and a small station icon.
  2. A circular swap button between From and To, 44x44px, outlined, with two opposing arrows.
  3. "To" field: same anatomy, label "TO", helper text "Station name, city or code".
  4. "Date" field: label "DATE", value "12 Dec 2026" in IBM Plex Mono, a small calendar icon.
  5. "Passengers" field: label "PASSENGERS", value "1 passenger", a chevron.
  6. Primary button "Search trips" in teal, 48px tall, white text, with a right arrow icon.
- Use visible labels, not placeholder-only labels. The helper text sits below the input value, not inside it as the only label.
- Below the panel, a quiet help line: "Search by station name, city or code."
- Below the help line, a slim route-line motif spanning the content width: a 1px horizontal rule with three labelled station dots — "Central (CEN)", a midpoint dot, "Riverside (RIV)" — and a small caption "Sample route". Keep it low-contrast and clearly decorative. It must not look like a live trip result or imply availability.
- Do not add marketing sections, testimonials, feature grids, pricing cards, promotional banners, fake trip results, "popular routes", trust badges or app-download prompts. The search is the hero.

FOOTER
- 1px top border, generous padding, small text.
- Left: "Railway Express".
- Right: text links "Terms", "Privacy", "Cancellation policy", "Accessibility", "Contact".
- One factual line: "Times are shown in each station's local time."
- No newsletter signup, social icons or legal claims beyond these links.

CONTENT RULES
- Use sentence case, plain language and verb-led buttons.
- No currency, prices, fare claims, discounts or "from" prices on this screen.
- No passenger data.
- Sample station names are neutral placeholders only: Central (CEN) and Riverside (RIV). Do not use real cities, countries or currencies.
- Do not invent service promises, journey times or availability.

RESPONSIVE
- Mobile stacks the search fields full width in this order: From, swap, To, Date, Passengers, Search.
- The swap button becomes a full-width or centred 44px control between From and To.
- All touch targets at least 44x44px. Inputs at least 44px tall.
- The primary button is full width on mobile, 48px tall.
- No horizontal scrolling at 320px. The route-line motif may simplify to two station dots on mobile.
- The header remains one line; the wordmark may shorten visually but must stay readable.

ACCESSIBILITY
- WCAG 2.1 AA contrast for all text and controls.
- Visible focus ring on every interactive element: 2px teal ring with a 2px white outer ring.
- Real labels for every field. The station inputs are comboboxes with an accessible name.
- The swap button has the accessible name "Swap origin and destination".
- Do not rely on colour alone for validation or state.
- Body and input text at least 16px.
- The route-line motif is decorative and hidden from assistive technology, or has a text alternative only if it conveys meaning; here it does not.

OUTPUT
- One desktop frame and one mobile frame of the default screen.
- Consistent spacing, type scale, colours and component shapes across both frames.
- No code, no annotations covering the UI, no perspective device mockups, no dark mode.
- Keep the page calm: the search, the type and the route line should carry the design.
```

---

## 2. State follow-up prompts

Run these only after the default desktop and mobile frames are accepted (or after
the corrections you request). Keep the same screen and components.

### 2.1 Station autocomplete

```text
Using the same P-01 home and trip search screen, keep the entire page and design system identical. Show the "From" field in an active state with the text "Riv" typed. Open a station autocomplete listbox below it with three results: "Riverside (RIV) — Riverside", "Riverton (RVT) — Riverton", "Riverport (RPT) — Riverport". Highlight the first result with a pale teal background and a visible focus ring. Show a small result count "3 stations" above the list. Do not change the header, footer, route line or any other part of the page.
```

### 2.2 Inline validation

```text
Using the same P-01 home and trip search screen, show the form after a submit attempt with "From" empty. Add an error summary above the search panel with the heading "Check your search" and the message "Choose a departure station." Add an inline error directly below the From field with a red error icon and the text "Choose a departure station." Keep the To, Date and Passengers values unchanged. Do not colour the entire field red and do not use colour alone. Move the visual focus to the error summary.
```

### 2.3 Loading state

```text
Using the same P-01 home and trip search screen, show the primary button in a loading state. Keep the button the same width and height. Replace the label with "Searching…" and add a small white spinner. Disable the button visually with a slightly darker teal, but keep the text readable. Do not change any other part of the page.
```

---

## 3. Review checklist

- [ ] H1 is exactly "Where do you want to go?"
- [ ] Header has only the wordmark, "My bookings" and "Sign in".
- [ ] Search panel has From, swap, To, Date, Passengers and "Search trips".
- [ ] Labels are visible above values; helper text is not the only label.
- [ ] No prices, currency, fake trips, promotions, testimonials or extra sections.
- [ ] Teal is used for the primary action and focus only; amber, red and green are
      not used decoratively.
- [ ] Type scale and tabular numerals are consistent across desktop and mobile.
- [ ] Route-line motif is clearly decorative and labelled "Sample route".
- [ ] Mobile stacks correctly, targets are 44px, and there is no horizontal scroll
      at 320px.
- [ ] Focus ring, labels, contrast and screen-reader names are present.
- [ ] No dark mode, gradients, stock photography or device mockups.
- [ ] The design reads as a timetable/travel document, not a SaaS landing page.

---

## 4. Approval record

Fill this in after the Stitch result is reviewed. The next prompt uses it as the
consistency baseline.

| Field | Value |
|---|---|
| Review date | |
| Stitch link / screenshots | |
| Approved desktop frame | |
| Approved mobile frame | |
| Header height / wordmark treatment | |
| H1 and body type sizes actually used | |
| Search panel border / radius / padding | |
| Field height and label style | |
| Primary button size and icon | |
| Route-line treatment | |
| Approved state frames | |
| Deviations accepted | |
| Corrections made before approval | |
| Open decisions surfaced | |
| Locked patterns for Prompt 02 | |

### 4.1 Recap to carry into Prompt 02

```text
PREVIOUSLY APPROVED — P-01
- Public shell: [fill from the approved frame]
- Type scale: [fill]
- Search panel and field anatomy: [fill]
- Primary button: [fill]
- Route-line motif: [fill]
- Reused components: [fill]
- Locked deviations: [fill]
```
