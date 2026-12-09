# P-03 — Trip, class and fare selection

| Field | Value |
|---|---|
| Screen ID | P-03 |
| Route | `/trips/[tripId]` |
| Route group | `(public)` |
| Actors | Guest, Passenger |
| Priority / status | P0 · MVP P0 |
| Journeys | J1, J2 |
| Traces | FR-SRCH-03, FR-FARE-02, FR-FARE-09, FR-BOOK-01, FR-SEAT-02, US-0502, US-0504 |
| Depends on | P-02, P-04, P-05, P-06, P-15 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the trip detail and class/fare selection screen. The passenger has chosen
a service and must now confirm the exact segment, choose a travel class and fare,
see the authoritative total for the party, and start a hold. This screen must make
the difference between **advisory search availability** and **authoritative
segment availability** unmistakable.

Deliver: desktop and mobile, plus loading, sold-out, partial, hold-failed and
session-expired states.

## Purpose

Confirm trip, segment, class, fare and passenger count before inventory is held.
This is the last screen before a seat is reserved, so every number must be exact.

## Layout

### Desktop

- Two columns: main detail (8 cols) and sticky booking summary (4 cols).
- Main:
  - Route line motif: origin → destination with intermediate stops, times,
    day offsets and station codes.
  - Trip metadata: train, service date, duration, operator.
  - Class selector: one row per class with fare per passenger, availability and
    a `Select` radio.
  - Fare conditions: the fare rules returned for the selected class, including
    changeability and cancellation terms. Do not add terms the API does not
    return.
- Summary: segment, date, passengers, class, itemised total, `Continue`.
  The total shown here is the API quote, not a client calculation.

### Mobile

- Vertical: route line, trip metadata, class cards, fare conditions, sticky
  bottom summary with total and `Continue`.
- Class cards stack; the selected card has a visible check and border change.

## Components

| Component | Notes |
|---|---|
| Route line | Signature motif; station dots, day offsets |
| Class selector | Radio group with fare and availability per option |
| Fare condition list | Definition list from API |
| Availability panel | `Authoritative` label with `asOf` time |
| Sticky summary | Total, passenger count, continue |
| Hold failure alert | Explains contention and offers retry or alternatives |

## Data rules

- Availability comes from the segment-availability endpoint (US-0504) and is
  labelled `Authoritative` with its `asOf` timestamp.
- If the API returns `authoritative=false`, label it `Advisory` and re-check
  before the hold.
- Fares are per passenger and itemised; never multiply in the browser and
  present the result as final.
- If the quote expires, show a re-quote action; never silently change the price.
- Do not show seat numbers here; assignment happens later (P-04 or automatic).

## Interactions

1. Selecting a class updates fare conditions and summary via the quote endpoint.
2. `Continue` places the hold and navigates to P-05 (or P-04 when seat selection
   is enabled).
3. If the hold fails because the last seat was taken, show a specific message,
   keep the selection, and offer `Check again` or `Back to results`.
4. If the session expires, preserve the selection and return after sign-in.
5. Browser back returns to results with filters intact.

## States

| State | Treatment |
|---|---|
| Loading | Skeleton for route line and class rows |
| Available | Class options selectable, summary populated |
| Limited | Availability count/label from API; no colour-only cue |
| Sold out | Class disabled with reason and `Notify me` omitted unless approved |
| Hold in progress | Button shows `Reserving seats…`, disabled |
| Hold failed — contention | Specific conflict message, retry |
| Hold failed — expired session | Sign-in prompt with return path |
| Hold failed — dependency error | Retry and support link; no seat claimed |

## Accessibility

- Class selector is a fieldset with legend `Travel class`.
- Route line has a text alternative listing every stop and time.
- Sticky summary is reachable by keyboard and not a focus trap.
- Price changes are announced politely when the class changes.
- The authoritative/advisory distinction is in text.

## Copy

- H1: “{origin} to {destination}”
- Sub: “{date} · {train} · departs {time}”
- Availability: “{n} seats available at {time}” or “Availability checked at {time}”
- CTA: “Continue to passengers”
- Hold failure: “Those seats were taken while you were choosing. Nothing has
  been charged.”

## Open decisions

Q-17 child/concession pricing; Q-22 hold duration; Q-26 tax display; Q-67 grace.
Do not invent cancellation terms.

## Designer checklist

- [ ] Advisory vs authoritative availability is explicit.
- [ ] Total is server-provided and itemised.
- [ ] Contention failure is designed, not a generic error.
- [ ] Route line has a text equivalent.
- [ ] No seat assignment implied before a hold exists.
