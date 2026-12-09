# A-01 — Admin dashboard

| Field | Value |
|---|---|
| Screen ID | A-01 |
| Route | `/admin` |
| Route group | `(admin)` |
| Actors | Support, Refund Officer, Operations, Administrator |
| Priority / status | P1 · MVP P1 (first descope candidate) |
| Journeys | J6, J7 |
| Traces | FR-ADM-07, NFR-UX-02, US-1205 |
| Depends on | A-02, A-05, A-07 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design an operations landing screen for staff, not a vanity metrics dashboard.
It answers: what needs attention now, what changed, and where do I go next? Every
number must state its freshness and link to the filtered list that produced it.
If the API does not provide a metric, do not invent it.

Deliver: desktop and mobile (read-only summary), plus loading, empty, partial and
error states.

## Purpose

Route staff to the work that matters today with trustworthy, fresh numbers.

## Layout

- Admin shell; page header with environment badge and date.
- “Needs attention” row: failed refunds, refunds awaiting action, trips today
  with exceptions, unverified/at-risk items — only if the API provides them.
- Today at a glance: departures, passengers booked, seats sold, refunds ageing.
  Each card shows `Updated {time}` and a link to the underlying report/list.
- Quick actions filtered by permission: `Search booking`, `Verify ticket`,
  `Publish timetable`, `View refunds`.
- Recent audit events (own scope) with links.
- No sparkline or chart unless the data and time range are defined.

## Components

| Component | Notes |
|---|---|
| Attention card | Count, severity, link |
| Metric card | Value, label, freshness, link |
| Quick actions | Permission-filtered |
| Recent activity | Audit rows, scoped |
| Empty state | “Nothing needs attention” |

## Data rules

- Each metric states `as of` time and source.
- Do not aggregate client-side across paginated data.
- Hide cards the role cannot access; do not show disabled metrics that leak scope.
- If a source is unavailable, show `Unavailable` for that card, not zero.
- Refund counts depend on Q-41/Q-44 for definitions; label them carefully.

## Interactions

1. Cards link to the filtered list/report.
2. Quick actions respect permissions; unauthorized actions are absent, not
   disabled with a hint about hidden features.
3. Refresh updates all cards and timestamps.
4. Audit rows open A-05 filtered to the event.

## States

| State | Treatment |
|---|---|
| Loading | Card skeletons with fixed heights |
| Ready | Cards + activity |
| Empty | “Nothing needs attention today.” |
| Partial | Per-card unavailable labels |
| Error | Per-card retry, page still usable |
| Permission-limited | Only permitted cards render |

## Accessibility

- Cards are a list of links with headings; no clickable divs.
- Numbers have text labels and units.
- Freshness is text, not a colour dot.
- Charts, if any, have a table alternative; none are required for MVP.
- Landmarks and heading order are correct.
- Works at 360px.

## Copy

- H1: “Operations overview”
- Attention: “Needs attention”
- Freshness: “Updated {time}”
- Empty: “Nothing needs attention today.”
- Unavailable: “Data unavailable”

## Open decisions

Q-29/Q-44 refund thresholds; Q-41 slabs; Q-47 roles; Q-52 reporting freshness
targets.

## Designer checklist

- [ ] Every metric has a source and freshness.
- [ ] Unavailable is distinct from zero.
- [ ] Cards link to the underlying list.
- [ ] No invented charts or targets.
- [ ] Permission-filtered actions.
