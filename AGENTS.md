# Railway Express Ticket Booking System — Agent Instructions

This file is the permanent operating contract for all work in this repository.
It applies to every contributor, human or AI, and to every task regardless of
size.

**Never silently change approved requirements or architecture.**

---

## Development Workflow

These rules are mandatory and apply in order. Do not skip, merge, or reorder
steps. A task is not complete until every applicable step has been evidenced.

1. **Understand the task before making changes.**
   Restate the goal, scope, and expected outcome in your own words. If any part
   of the request is ambiguous or conflicts with approved documentation, stop and
   ask instead of guessing.

2. **Read the relevant requirements, business rules, and architecture documents.**
   Start with the documents that govern the task. Depending on the work, this
   includes `docs/REQUIREMENTS.md`, `docs/BUSINESS_RULES.md`,
   `docs/SYSTEM_ARCHITECTURE.md`, `docs/DOMAIN_MODEL.md`,
   `docs/API_SPECIFICATION.md`, `docs/API_AUTHORIZATION.md`,
   `docs/API_ERROR_FORMAT.md`, `docs/DATABASE_DESIGN.md`,
   `docs/TECH_STACK.md`, `docs/MVP_SCOPE.md`, and the relevant
   Definition of Ready (`docs/DEFINITION_OF_READY.md`) and Definition of Done
   (`docs/DEFINITION_OF_DONE.md`) criteria.

3. **Analyze dependencies and affected files.**
   Identify every file, package, contract, schema, index, test, and document the
   change touches or could affect. State module boundaries, cross-module
   dependencies, migration needs, and required regeneration (for example, the
   OpenAPI contract and generated client). Do not assume a change is local.

4. **Prepare an implementation plan.**
   Write a concrete, ordered plan for the task: files to create or modify,
   approach, test strategy, documentation updates, and verification steps. Keep
   the plan small enough to review and execute as one task.

5. **Explain risks and assumptions.**
   Call out correctness, security, concurrency, money, seat-inventory, privacy,
   performance, migration, and operational risks. State every assumption
   explicitly, including anything inferred from incomplete documentation.

6. **Wait for approval before implementation.**
   Steps 1–5 are investigation and planning only. Do not create, edit, or delete
   implementation files, run migrations, or install dependencies until the
   approver explicitly approves the plan. Silence, partial feedback, or approval
   of a different task is not approval. If the plan changes materially after
   approval, stop and request approval again.

7. **Implement one approved task at a time.**
   Make only the changes covered by the approved plan. Do not bundle unrelated
   fixes, refactors, features, or "while I was there" changes. If new work is
   discovered, report it and wait for a separate approval.

8. **Write and run the relevant tests.**
   Add or update tests at the appropriate level: unit, integration against a
   real MongoDB replica set, API contract, permission, concurrency, failure and
   replay, end-to-end, load, or accessibility. Run the tests and record the
   actual result. Failing or unrun tests must be reported, never implied to pass.

9. **Review the code for bugs, security, and maintainability.**
   Check for correctness, boundary and error-path handling, authorization and
   data-scope enforcement, secret and PII leakage, injection, replay and
   idempotency issues, concurrency and transaction safety, accessibility, and
   adherence to the established module and layering boundaries. Prefer boring,
   readable code over clever code.

10. **Update related documentation and project status.**
    Update affected documents, contracts, diagrams, ADRs, runbooks, and status
    records (for example `docs/TASK_BREAKDOWN.md`, `docs/PRODUCT_BACKLOG.md`, or
    the current sprint/status record) so they match the implemented reality.
    Never leave documentation describing behaviour that no longer exists.

11. **Report completed work, incomplete work, and blockers.**
    At the end of every task, report:
    - what was completed, with affected files and verification evidence;
    - what remains incomplete, and why;
    - any blockers, open questions, assumptions, or follow-up work.
    Do not claim completion without evidence.

### Change control

- Approved requirements, contracts, business rules, architecture, and
  `docs/` decisions are authoritative. They may be changed only through an
  explicit, approved change request.
- If implementation reveals that an approved requirement or architectural
  decision is wrong or unworkable, stop. Explain the conflict, propose the
  smallest viable change, record the decision (including an ADR where the
  architecture is affected), and wait for approval before proceeding.
- Do not silently "fix" documentation to match unapproved code, and do not
  silently change code to match an unapproved interpretation.
- Approval applies only to the specific task and plan described. A new task,
  a materially different approach, or an expanded scope requires a new approval.

### Relationship to project documents

This workflow is the operating layer; the documents in `docs/` remain the source
of truth for requirements, domain rules, architecture, contracts, and definition
of done. Where this file and an approved document conflict, stop and escalate
rather than choosing silently.
