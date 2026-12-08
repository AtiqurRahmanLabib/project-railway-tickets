# Railway Express — Definition of Done

| Field | Value |
|---|---|
| Version | 0.1 (Proposed) |
| Applies to | Story, feature, epic and MVP release |
| Owner | Tech lead, with product owner for acceptance |
| Status | For review |

## 1. Done is binary

An item is Done when the evidence exists, not when the code is merged. The
checklist is cumulative: a story must satisfy the story level, and its feature
and epic must satisfy their levels before the milestone can close.

## 2. Story level

### 2.1 Implementation and review

- [ ] The change is reviewed by someone other than the author.
- [ ] The implementation follows the approved contract, error format and authorization policy.
- [ ] No secret, credential or production personal data appears in code, logs or fixtures.
- [ ] The change is deployable independently and does not rely on a manual production step.

### 2.2 Tests

- [ ] Unit tests cover the domain rule and its boundaries.
- [ ] Integration tests run against a real replica set where persistence or transactions are involved.
- [ ] Contract tests validate request and response against the generated schema.
- [ ] Permission tests cover owner, non-owner, staff scope and unauthenticated access.
- [ ] Failure and replay tests cover the story's error paths.
- [ ] Concurrency tests exist for any seat or money mutation.
- [ ] The relevant E2E journey still passes.

### 2.3 Behaviour

- [ ] Every acceptance criterion is demonstrated or evidenced.
- [ ] Error responses use the approved problem envelope and existing codes.
- [ ] Idempotency, retry and duplicate-submission behaviour is proven where applicable.
- [ ] Audit records are written for privileged or financial actions.
- [ ] Masking and minimum-necessary data rules are applied.

### 2.4 Experience

- [ ] Keyboard and screen-reader checks pass for the changed screens.
- [ ] Loading, empty, error and success states are present.
- [ ] The screen is usable at the smallest supported width and on a staff phone.
- [ ] Copy states what happened and what to do next.

### 2.5 Operability

- [ ] Logs, metrics and traces identify the new behaviour without logging personal data.
- [ ] Alerts or dashboards are updated where the story changes a failure mode.
- [ ] A runbook entry exists or the story records "no operational change".
- [ ] Migration and rollback are rehearsed where the data shape changed.

### 2.6 Documentation and acceptance

- [ ] OpenAPI and the generated client are regenerated and committed.
- [ ] ADRs, diagrams and data dictionary are updated where a decision or shape changed.
- [ ] The product owner has seen the increment against the acceptance criteria.
- [ ] No open severity-1 or severity-2 defect is attributable to the story.

## 3. Feature level

- [ ] All child stories are Done.
- [ ] The feature acceptance criteria in EPICS.md are evidenced.
- [ ] Integration across the feature's stories works on staging.
- [ ] The feature has at least one regression test that survives refactoring.
- [ ] Documentation for operators or support is updated where the feature is visible to them.

## 4. Epic level

- [ ] All features are Done or explicitly descoped with approval.
- [ ] The epic acceptance criteria are evidenced.
- [ ] Cross-epic interfaces (contracts, events, auth principal) are stable and versioned.
- [ ] Non-functional checks relevant to the epic are recorded: performance, security, accessibility.
- [ ] The epic retrospective has produced at least one process change with an owner.

## 5. MVP release level

Aligned to MVP_SCOPE.md §8:

- [ ] All P0 requirements are implemented and demonstrated.
- [ ] Every P1 requirement is implemented or formally descoped and recorded.
- [ ] J1–J7 pass end to end against staging with a sandbox gateway.
- [ ] Zero known double-allocation defects.
- [ ] Accessibility audit completed against WCAG 2.1 AA.
- [ ] Security review covers access control, payment handling and ticket forgery.
- [ ] Cancellation and refund policies are published and match system behaviour.
- [ ] Operational runbook exists for failed payments, stuck bookings and refund exceptions.
- [ ] Audit trail is verified for all privileged actions.
- [ ] Backup restore has been rehearsed.
- [ ] The descope register and known-gaps register are accepted by the product owner.

## 6. Evidence

| Claim | Minimum evidence |
|---|---|
| Works | Demonstrated journey or API trace with correlation id |
| Correct under failure | Failure-injection or replay test result |
| Secure | Permission test plus review note for the trust boundary |
| Accessible | Automated result plus manual keyboard/screen-reader note |
| Performant | Measured p95 against a stated profile |
| Auditable | Sample audit record with actor, action, reason and time |
| Deployable | Staging deployment and smoke result |

## 7. Defect threshold

- Severity-1 (double allocation, wrong money, false ticket validation, data loss): release stops.
- Severity-2 (broken journey, inaccessible critical step, audit gap): must be fixed before the milestone closes.
- Severity-3 (cosmetic or workaround exists): may ship with a recorded owner and date.
- Severity-4 (nice to have): backlog.

## 8. What Done does not mean

- Done does not mean "the demo worked once".
- Done does not mean "the tests pass" if the tests do not cover the invariant.
- Done does not mean the story can be reopened silently; reopening is a status
  change with a reason and a new acceptance decision.
- Done does not authorise production release; release is a separate go/no-go.
