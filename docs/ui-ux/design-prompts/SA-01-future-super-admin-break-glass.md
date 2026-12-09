# SA-01 — Future Super Administrator break-glass (gap brief)

| Field | Value |
|---|---|
| Screen ID | SA-01 |
| Route | Not defined |
| Route group | Not approved |
| Actors | Super Administrator (R-12) — **not in MVP** |
| Priority / status | Not in MVP · **Future — no approved requirement** |
| Journeys | None approved |
| Traces | `USER_ROLES.md` R-12 (future), SOD-03 |
| Depends on | Nothing in MVP |
| Design system | Reference only |

## Status: this is not a screen design

`docs/USER_ROLES.md` states that R-12 Super Administrator is **future and not
part of MVP**. `docs/API_AUTHORIZATION.md` §2.3 does not grant R-12 any MVP
permission. No functional requirement, user story, endpoint or acceptance
criterion defines a super-administrator surface. `OPEN_QUESTIONS.md` Q-47 also
leaves the operator’s real role structure unresolved.

This document is therefore a **discovery brief**, not a design. It must not be
used to add scope, routes, permissions or UI to the MVP.

## What would need to be decided before design

1. Whether R-12 exists at launch at all, and what problem it solves that R-10
   Administrator cannot.
2. The legal/regulatory basis for break-glass access and the approvals required.
3. Whether access is time-bound, request-based, dual-control, or all three.
4. What R-12 may see and do that R-10 may not — field-level, not just route-level.
5. How SOD-03 (last super-admin / self-approval) is enforced.
6. Audit requirements: who reviews break-glass sessions, how often, and what is
   retained.
7. Recovery and revocation: what happens if the super-admin is unavailable or
   compromised.

## If it is later approved, the design questions would be

- **Entry:** a separate, unlisted route or a gated action inside A-03? No public
  discovery.
- **Elevation:** request → reason → second approver → step-up → time-boxed
  session, with a visible countdown and automatic drop.
- **Scope:** explicit resource/field matrix, never “all access” by default.
- **Evidence:** every action recorded in A-05 with a break-glass correlation id
  and a review queue.
- **Exit:** immediate revoke, session termination, and a confirmation that
  elevated scope ended.
- **Failure:** if an approver is unavailable, the request does not fail open.

## Explicit non-goals for this package

- Do not add a `/admin/break-glass` route.
- Do not add an R-12 role to A-03.
- Do not grant any permission in `API_AUTHORIZATION.md`.
- Do not create UI that implies break-glass exists.
- Do not use this brief to justify “super admin” controls in any MVP screen.

## Recommendation

Defer until R-12 is approved through a change request, with an ADR covering
privilege model, dual control, audit review and revocation. At that point, run a
new design task with the approved requirements.

## Traceability

| Claim | Source |
|---|---|
| R-12 is future / not MVP | `docs/USER_ROLES.md` role catalogue |
| No R-12 permissions in MVP | `docs/API_AUTHORIZATION.md` §2.3 |
| Role structure unresolved | `docs/OPEN_QUESTIONS.md` Q-47 |
| Audit requirements | `docs/REQUIREMENTS.md` FR-AUD-01/02, `US-1204` |
