# A-03 — User and role administration

| Field | Value |
|---|---|
| Screen ID | A-03 |
| Route | `/admin/users` |
| Route group | `(admin)` |
| Actors | Administrator |
| Priority / status | P0 · MVP P0 |
| Journeys | J7 |
| Traces | FR-ADM-04, BR-ADM-02, SOD-01, SOD-03, US-1202, Q-47 |
| Depends on | S-00, A-05 |
| Design system | `../DESIGN_SYSTEM.md` |

## Prompt

Design user and role administration. An administrator grants and revokes scoped
roles with a reason, subject to separation-of-duties checks and step-up. No one
can grant themselves a role. Revocation takes effect on the next authorization
decision. Super Administrator (R-12) is **not in MVP** and must not appear as a
grantable role here.

Deliver: desktop and mobile; user list, user detail, grant role, revoke role,
SOD conflict, self-grant blocked, step-up required, last-admin protection and
audit-confirmation states.

## Purpose

Give staff exactly the access their job needs, with provable, reasoned changes.

## Layout

- Admin shell; H1 “Users and roles”.
- Filters: search by name/email, role, status, operator scope.
- Table: user, masked contact, roles, scope, status, last active, actions.
- User detail drawer/page:
  - Identity summary.
  - Current roles and scopes with `Revoke`.
  - `Grant role` primary action.
  - Recent access changes.
- Grant dialog: role, scope (global/operator if approved), effective date,
  reason, SOD warning, step-up.

## Components

| Component | Notes |
|---|---|
| User table | Sticky header, filters |
| Role badge | Role code + human name |
| Scope selector | Global/operator, only if Q-47 confirms |
| Reason field | Required, shown in confirmation |
| SOD warning | Blocks conflicting grants |
| Step-up gate | Inline before commit |

## Data rules

- Roles are the approved catalogue only; do not offer R-12 or unapproved roles.
- Self-grant is blocked before submission and re-checked server-side.
- SOD-01/SOD-03 conflicts block the grant; explain which conflict.
- The last administrator cannot be removed; explain and block.
- Every change requires a reason and is audited.
- Masked contact by default; unmasking is not part of this screen unless
  permissioned and audited.
- Revocation is immediate on the next decision; do not claim it ends an open
  session unless the API says so.

## Interactions

1. `Grant role` opens a dialog with role, scope, reason.
2. Conflicting role shows an SOD explanation and disables confirm.
3. `Revoke` confirms with a reason; the row updates.
4. Step-up is requested in place if required; the dialog keeps its values.
5. Success shows the change and an audit reference.
6. Self-grant is absent for the current user, not merely disabled.

## States

| State | Treatment |
|---|---|
| Loading | Table skeleton |
| Empty | “No users match these filters.” |
| List | Rows |
| Grant dialog | Role/scope/reason |
| SOD conflict | Blocking explanation |
| Self-grant | Option absent |
| Step-up required | Gate, values preserved |
| Last admin | Blocking explanation |
| Success | Updated row + audit reference |
| Permission denied | Explanation, no user list |

## Accessibility

- Table has caption and column headers.
- Dialogs trap focus, ESC cancels, focus returns.
- Role and scope are not colour-coded alone.
- Reason field has help text explaining the audit.
- Step-up dialog announced.
- 44px targets; works at 360px as labelled cards.

## Copy

- H1: “Users and roles”
- Grant: “Grant role”
- Reason: “Why is this access needed?”
- SOD: “This role conflicts with {role}. Remove the conflict first.”
- Self: (no self-grant control)
- Last admin: “You can’t remove the last administrator.”

## Open decisions

Q-47 which roles exist in the organisation; Q-44 refund officer separation;
Q-29 thresholds. **Do not add Super Administrator.**

## Designer checklist

- [ ] Only approved roles are grantable.
- [ ] Self-grant and SOD conflicts blocked with clear reasons.
- [ ] Last-admin protection designed.
- [ ] Step-up preserves the pending change.
- [ ] No Super Administrator surface.
