# P-21 — Policy and legal pages

| Field | Value |
|---|---|
| Screen ID | P-21 |
| Route | `/legal/terms`, `/legal/privacy`, `/legal/cancellation` |
| Route group | `(public)` |
| Actors | Guest, Passenger |
| Priority / status | P0 · Supporting (content blocked by Q-03, Q-56, Q-41) |
| Journeys | J1–J5 |
| Traces | NFR-PRV-06, FR-CAN-03, Q-56, Q-41 |
| Depends on | P-06, P-13 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design the policy and legal content surfaces: terms of carriage, privacy notice,
and the cancellation/refund policy. These are reading surfaces, not marketing
pages. Each must show the policy version and effective date, be linkable at
section level, and be printable. **Do not write or invent legal text or refund
slabs** — Q-03, Q-41 and Q-56 are open; the design must accept approved content.

Deliver: desktop and mobile; default, versioned, superseded-version notice,
print and content-unavailable states.

## Purpose

Give passengers the terms that govern their booking in a readable, citable form.

## Layout

- Public shell; 720px reading column.
- H1, version badge, effective date, last-updated date.
- Table of contents on desktop (sticky), collapsible on mobile.
- Sections with anchor links and heading hierarchy.
- Cancellation page includes the policy table structure: time before departure,
  charge, refund — with values supplied by policy, not design.
- Footer: related policies, contact, print.

## Components

| Component | Notes |
|---|---|
| Version badge | Draft/active/superseded |
| Effective date | Explicit, station timezone if relevant |
| Anchor headings | Deep-linkable |
| Policy table | Real table, responsive reflow |
| Print stylesheet | Removes navigation |

## Data rules

- Show the version that applies to the passenger’s booking when linked from
  P-06 or P-13; otherwise show the current active version.
- If content is unavailable, say so and provide support; never show placeholder
  legal claims.
- Do not translate or paraphrase approved legal text.
- Do not display a refund timetable that policy has not approved.
- Currency and jurisdiction statements come from configuration.

## Interactions

1. TOC links jump to sections and update the URL fragment.
2. “Back to booking” returns to the referring screen.
3. Print produces a clean, dated document.
4. A superseded version shows a banner linking to the current version.

## States

| State | Treatment |
|---|---|
| Default | Active version |
| Versioned | Specific version + effective date |
| Superseded | Banner + link to current |
| Content unavailable | Explanation + support |
| Print | Clean layout |
| Long document | TOC and back-to-top |

## Accessibility

- One H1; sections use H2/H3 in order.
- TOC is a list of in-page links with visible focus.
- Policy tables have captions and header scope; reflow to definition lists on
  mobile without losing row association.
- Reading width and line height support dyslexia-friendly reading.
- Works at 200% zoom.
- Language is declared; approved translations set `lang`.

## Copy

- H1: “Terms of carriage” / “Privacy notice” / “Cancellation and refunds”
- Meta: “Version {x} · Effective {date}”
- Superseded: “A newer version of this policy applies.”
- Unavailable: “This policy isn’t available right now. Contact support.”

## Open decisions

**Q-41 refund slabs — blocks the cancellation table values.** Q-03 jurisdiction
and language; Q-56 privacy regime; Q-60 licensing.

## Designer checklist

- [ ] No invented legal or refund content.
- [ ] Version and effective date are visible.
- [ ] Booking-linked policies show the applicable version.
- [ ] Tables reflow accessibly.
- [ ] Print and superseded states designed.
