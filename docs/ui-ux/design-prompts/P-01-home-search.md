# P-01 — Home and trip search

| Field | Value |
|---|---|
| Screen ID | P-01 |
| Route | `/` |
| Route group | `(public)` |
| Actors | Guest, Passenger |
| Priority / status | P0 · MVP P0 |
| Journeys | J1 |
| Traces | FR-SRCH-01, FR-SRCH-06, NFR-UX-01, NFR-UX-06, US-0501 |
| Depends on | P-02, P-15, P-16 |
| Design system | `../DESIGN_SYSTEM.md` |
| Direction | `../DESIGN_DIRECTION.md` |

## Prompt

Design the public landing and trip-search screen for Railway Express. It is the
first screen of journey J1 and the entry point to booking. The design must feel
like a calm, trustworthy travel document — not a marketing landing page. The
search form is the hero, and every value it collects must survive into P-02.

Deliver: desktop (1280), tablet (768), mobile (360), plus loading, empty,
validation-error, autocomplete-results and service-unavailable states.

## Purpose

Let a passenger state origin, destination, date and party size, then search
without needing to know station codes. Secondary purpose: give a returning
passenger a direct route to sign-in, registration and booking lookup.

## Layout

### Desktop

- Public shell header (wordmark, `My bookings`, `Sign in`).
- Constrained 1200px main. Two-part composition:
  - Left: one-line proposition and a short supporting line (maximum two lines).
  - Right or below: the search panel as a single bordered surface on `surface`.
- Search panel is one horizontal row where width allows:
  `From` combobox · swap control · `To` combobox · `Date` · `Passengers` · `Search`.
- Below the panel: a quiet help row — “Station codes, city names and names are
  accepted” and a link to accessibility information.
- Footer with legal, accessibility statement and contact links.

### Mobile

- Proposition compressed to one heading line plus one supporting line.
- Search fields stack full width in order: From, To, Date, Passengers, Search.
- Swap control sits between From and To as a 44px icon button with visible label
  for screen readers.
- Search button is full width, 48px tall, sticky only if it does not obscure
  content.
- No horizontal scrolling at 320px.

## Components

| Component | Notes |
|---|---|
| Public header | `DESIGN_SYSTEM.md` §3.1 |
| Station combobox | §4.2; begins at two characters |
| Date input | Typed date plus calendar; station-local interpretation stated |
| Passenger count | 1–6 by default; limit comes from configuration (Q-17) |
| Primary button | One per view: `Search trips` |
| Swap button | Icon + accessible name `Swap origin and destination` |
| Inline alert | For validation and service errors |
| Footer | Legal and accessibility links |

## Data and content

- Do not display sample fares, fake “from” prices or unapproved promotions.
- Do not show a currency until one is configured (Q-03, Q-82).
- Date defaults to today in the configured service timezone; do not silently
  shift the date because of the browser timezone.
- Passenger count default is 1 adult.
- If the deployment has no configured service timezone, show a neutral
  “Service dates unavailable” error instead of guessing.

## Interactions

1. Typing two characters in From or To opens the station listbox.
2. Arrow keys move through results, Enter selects, Escape closes; the input
   keeps focus.
3. Selecting the same station in both fields is blocked with an inline error
   on the To field.
4. Swap exchanges the two values and keeps focus on the swap button.
5. `Search trips` validates locally for presence only, then navigates to
   `/search?from=…&to=…&date=…&passengers=…`.
6. Pressing Enter in any field submits the form.
7. If the user is signed in, the header replaces `Sign in` with the profile menu.

## States

| State | Treatment |
|---|---|
| Default | Empty fields, date today, 1 passenger |
| Autocomplete loading | Listbox with “Searching stations…” busy status |
| Autocomplete empty | “No station matches ‘xyz’. Try a city or code.” |
| Validation error | Inline under the field; focus moves to the first invalid field |
| Service unavailable | Alert above the panel: search is unavailable, retry offered |
| Signed in | Profile menu replaces sign-in link |
| Return visit | Do not pre-fill personal data beyond the last search if the user consented to storage; otherwise empty |

## Accessibility

- Search form is a `<form>` with a programmatic label (`Search trips`).
- Combobox follows the ARIA combobox pattern; result count announced.
- No placeholder-only labels.
- Visible focus ring on every control, including swap.
- Skip link to main content is the first focusable element.
- Validation summary optional here because the form is short; if used, focus it.
- Touch targets at least 44×44px.

## Copy

- H1: “Where do you want to go?”
- Supporting: “Search scheduled services, compare fares and reserve a seat.”
- Button: “Search trips”
- Errors: “Choose a departure station.” / “Choose a destination station.” /
  “Departure and destination must be different.”

## Open decisions

Q-03/Q-82 currency and locale; Q-17 party size and child rules; Q-58 browser
scope. Do not invent values.

## Designer checklist

- [ ] Search survives into P-02 via URL.
- [ ] All four states designed at 360px.
- [ ] No invented price, promotion or currency.
- [ ] Keyboard and screen-reader path documented.
- [ ] Contrast verified for every text pair.
