# Railway Express — Dependency Map

| Field | Value |
|---|---|
| Version | 0.1 (Proposed) |
| Status | For review |
| Validation | 0 errors, 0 warnings in the current plan |
| Scope | Epic ordering, story prerequisites, decision gates and external inputs |

> **Rule.** A task is never scheduled before its prerequisites. Where a
> prerequisite is a decision rather than code, it is registered as a gate and
> the dependent story is marked conditional in the sprint plan.

## 1. Dependency classes

| Class | Meaning | Handling |
|---|---|---|
| Hard prerequisite | A story cannot be built without another story | Dependency column; earlier sprint or ordered first within a sprint |
| Decision gate | A business or technical choice is missing | DG-nn with owner and deadline; blocked story is conditional |
| External input | A contract, credential, cluster or provider is not in the repo | DEP-nn register with lead time |
| Interface contract | Two modules share a schema or event | Contract package is the source of truth; change is versioned |
| Soft dependency | Useful but not blocking | Not recorded as a blocker; reviewed at planning |

## 2. Epic dependency graph

```mermaid
graph TD
  E02 --> E01
  E03 --> E01
  E03 --> E02
  E04 --> E03
  E05 --> E03
  E05 --> E04
  E06 --> E05
  E07 --> E06
  E07 --> E08
  E08 --> E01
  E08 --> E02
  E08 --> E07
  E09 --> E07
  E09 --> E11
  E10 --> E08
  E10 --> E09
  E11 --> E01
  E12 --> E02
  E12 --> E09
  E12 --> E10
  E13 --> E01
  E14 --> E05
  E14 --> E06
  E14 --> E08
  E14 --> E10
  E15 --> E01
  E16 --> E14
  E16 --> E15
```

Reading: `E-06 --> E-05` means E-06 depends on E-05. The graph is acyclic by
construction and is re-checked by the planning build.

## 3. Story prerequisites

Every story with a dependency is listed. "OK" means the prerequisite is
allocated to an earlier sprint, or earlier in the same sprint order.

| Story | Sprint | Depends on | Prerequisite sprint | Check |
|---|---|---|---|---|
| US-0102 | SP-0 | US-0101 (SP-0) | — | OK |
| US-0103 | SP-0 | US-0101 (SP-0) | — | OK |
| US-0104 | SP-0 | US-0101 (SP-0) | — | OK |
| US-0105 | SP-0 | US-0101 (SP-0), US-0103 (SP-0) | — | OK |
| US-0201 | SP-1 | US-0105 (SP-0) | — | OK |
| US-0202 | SP-1 | US-0201 (SP-1) | — | OK |
| US-0203 | SP-1 | US-0202 (SP-1) | — | OK |
| US-0204 | SP-1 | US-0202 (SP-1) | — | OK |
| US-0205 | SP-1 | US-0204 (SP-1) | — | OK |
| US-0206 | SP-1 | US-0202 (SP-1) | — | OK |
| US-0207 | SP-1 | US-0105 (SP-0) | — | OK |
| US-0301 | SP-2 | US-0207 (SP-1), US-0104 (SP-0) | — | OK |
| US-0302 | SP-2 | US-0301 (SP-2) | — | OK |
| US-0303 | SP-2 | US-0301 (SP-2) | — | OK |
| US-0304 | SP-2 | US-0303 (SP-2) | — | OK |
| US-0305 | SP-2 | US-0304 (SP-2) | — | OK |
| US-0306 | SP-3 | US-0305 (SP-2), US-0105 (SP-0) | — | OK |
| US-0307 | SP-3 | US-0306 (SP-3), US-0302 (SP-2) | — | OK |
| US-0308 | SP-4 | US-0301 (SP-2), US-0302 (SP-2), US-0303 (SP-2), US-0304 (SP-2), US-0305 (SP-2), US-0306 (SP-3), US-0307 (SP-3), US-1301 (SP-0), US-1302 (SP-0) | — | OK |
| US-0309 | Unscheduled | US-0307 (SP-3) | — | OK |
| US-0401 | SP-3 | US-0303 (SP-2), US-0207 (SP-1) | — | OK |
| US-0402 | SP-3 | US-0401 (SP-3) | — | OK |
| US-0403 | SP-3 | US-0401 (SP-3), US-0402 (SP-3), US-1301 (SP-0) | — | OK |
| US-0404 | SP-6 | US-0402 (SP-3), US-0601 (SP-5) | — | OK |
| US-0501 | SP-2 | US-0301 (SP-2), US-1302 (SP-0) | — | OK |
| US-0502 | SP-4 | US-0306 (SP-3), US-0307 (SP-3), US-0402 (SP-3) | — | OK |
| US-0503 | SP-4 | US-0502 (SP-4), US-1301 (SP-0), US-1302 (SP-0) | — | OK |
| US-0504 | SP-4 | US-0307 (SP-3) | — | OK |
| US-0505 | SP-4 | US-0504 (SP-4), US-0307 (SP-3) | — | OK |
| US-0601 | SP-5 | US-0504 (SP-4), US-0207 (SP-1), US-0104 (SP-0) | — | OK |
| US-0602 | SP-5 | US-0601 (SP-5) | — | OK |
| US-0603 | SP-5 | US-0601 (SP-5) | — | OK |
| US-0604 | SP-5 | US-0601 (SP-5), US-0504 (SP-4) | — | OK |
| US-0605 | SP-5 | US-0601 (SP-5) | — | OK |
| US-0701 | SP-5 | US-0601 (SP-5), US-0602 (SP-5), US-0402 (SP-3), US-0204 (SP-1) | — | OK |
| US-0702 | SP-8 | US-0701 (SP-5), US-0803 (SP-7), US-0901 (SP-7) | — | OK |
| US-0703 | SP-5 | US-0701 (SP-5) | — | OK |
| US-0704 | SP-6 | US-0703 (SP-5), US-1302 (SP-0) | — | OK |
| US-0705 | SP-6 | US-0701 (SP-5), US-0601 (SP-5), US-0802 (SP-6), US-1301 (SP-0), US-1302 (SP-0) | — | OK |
| US-0706 | SP-7 | US-0705 (SP-6) | — | OK |
| US-0801 | SP-6 | US-0105 (SP-0) | — | OK |
| US-0802 | SP-6 | US-0801 (SP-6), US-0701 (SP-5) | — | OK |
| US-0803 | SP-7 | US-0801 (SP-6), US-0802 (SP-6) | — | OK |
| US-0804 | SP-7 | US-0803 (SP-7), US-0603 (SP-5) | — | OK |
| US-0805 | SP-9 | US-0803 (SP-7), US-1003 (SP-9) | — | OK |
| US-0806 | SP-8 | US-0803 (SP-7), US-0902 (SP-8) | — | OK |
| US-0901 | SP-7 | US-0701 (SP-5) | — | OK |
| US-0902 | SP-8 | US-0901 (SP-7), US-1101 (SP-6), US-1102 (SP-8) | — | OK |
| US-0903 | SP-7 | US-0901 (SP-7), US-0207 (SP-1) | — | OK |
| US-0904 | SP-7 | US-0903 (SP-7), US-1301 (SP-0), US-1302 (SP-0) | — | OK |
| US-0905 | Unscheduled | US-0903 (SP-7), US-1202 (SP-9) | — | OK |
| US-0906 | Unscheduled | US-0901 (SP-7), US-0902 (SP-8) | — | OK |
| US-1001 | SP-9 | US-0702 (SP-8), US-0401 (SP-3), US-1203 (SP-10) | — | OK |
| US-1002 | SP-10 | US-1001 (SP-9), US-1003 (SP-9), US-0702 (SP-8) | — | OK |
| US-1003 | SP-9 | US-0801 (SP-6), US-1001 (SP-9) | — | OK |
| US-1004 | SP-9 | US-1003 (SP-9), US-1102 (SP-8) | — | OK |
| US-1005 | SP-10 | US-1003 (SP-9), US-1204 (SP-8) | — | OK |
| US-1101 | SP-6 | US-0104 (SP-0), US-0105 (SP-0) | — | OK |
| US-1102 | SP-8 | US-1101 (SP-6) | — | OK |
| US-1103 | SP-8 | US-1101 (SP-6) | — | OK |
| US-1104 | SP-8 | US-1102 (SP-8), US-1103 (SP-8) | — | OK |
| US-1201 | SP-9 | US-0703 (SP-5), US-0902 (SP-8), US-1204 (SP-8), US-1301 (SP-0) | — | OK |
| US-1202 | SP-9 | US-0206 (SP-1), US-0207 (SP-1), US-1204 (SP-8) | — | OK |
| US-1203 | SP-10 | US-0103 (SP-0), US-1204 (SP-8) | — | OK |
| US-1204 | SP-8 | US-0104 (SP-0), US-0207 (SP-1) | — | OK |
| US-1205 | SP-11 | US-0702 (SP-8), US-1003 (SP-9), US-1204 (SP-8) | — | OK |
| US-1301 | SP-0 | US-0101 (SP-0) | — | OK |
| US-1302 | SP-0 | US-0102 (SP-0), US-0105 (SP-0) | — | OK |
| US-1303 | SP-1 | US-1302 (SP-0), US-0202 (SP-1) | — | OK |
| US-1401 | SP-11 | US-0705 (SP-6), US-0803 (SP-7), US-0904 (SP-7), US-1004 (SP-9) | — | OK |
| US-1402 | SP-10 | US-0207 (SP-1), US-0803 (SP-7), US-0903 (SP-7), US-1201 (SP-9) | — | OK |
| US-1403 | SP-11 | US-0502 (SP-4), US-0601 (SP-5), US-1501 (SP-1) | — | OK |
| US-1404 | SP-10 | US-1301 (SP-0), US-0503 (SP-4), US-0705 (SP-6), US-0904 (SP-7), US-1201 (SP-9) | — | OK |
| US-1405 | SP-11 | US-1401 (SP-11), US-1402 (SP-10), US-1403 (SP-11), US-1404 (SP-10), US-1501 (SP-1) | — | OK |
| US-1501 | SP-1 | US-0103 (SP-0) | — | OK |
| US-1502 | SP-2 | US-0102 (SP-0), US-1501 (SP-1) | — | OK |
| US-1503 | SP-4 | US-1501 (SP-1) | — | OK |
| US-1504 | SP-4 | US-0105 (SP-0), US-1501 (SP-1) | — | OK |
| US-1602 | SP-11 | US-1504 (SP-4), US-1201 (SP-9) | — | OK |
| US-1603 | SP-11 | US-1405 (SP-11) | — | OK |

**Validation result.** The planning build found no cycles and no story
scheduled before a prerequisite. It fails if an ID is unknown, a story is
scheduled twice, or a same-sprint dependency is ordered later.

## 4. Sprint boundary prerequisites

These are the cross-sprint hand-offs that must be true before a sprint starts.

| Sprint | Must already be true | Source |
|---|---|---|
| SP-0 | No cross-sprint code prerequisite | Product backlog |
| SP-1 | US-0105 (SP-0), US-1302 (SP-0), US-0103 (SP-0) | Product backlog |
| SP-2 | US-0207 (SP-1), US-0104 (SP-0), US-1302 (SP-0), US-0102 (SP-0), US-1501 (SP-1) | Product backlog |
| SP-3 | US-0305 (SP-2), US-0105 (SP-0), US-0302 (SP-2), US-0303 (SP-2), US-0207 (SP-1), US-1301 (SP-0) | Product backlog |
| SP-4 | US-0301 (SP-2), US-0302 (SP-2), US-0303 (SP-2), US-0304 (SP-2), US-0305 (SP-2), US-0306 (SP-3), US-0307 (SP-3), US-1301 (SP-0), US-1302 (SP-0), US-0402 (SP-3), US-1501 (SP-1), US-0105 (SP-0) | Product backlog |
| SP-5 | US-0504 (SP-4), US-0207 (SP-1), US-0104 (SP-0), US-0402 (SP-3), US-0204 (SP-1) | Product backlog |
| SP-6 | US-0105 (SP-0), US-0701 (SP-5), US-0402 (SP-3), US-0601 (SP-5), US-0104 (SP-0), US-0703 (SP-5), US-1302 (SP-0), US-1301 (SP-0) | Product backlog |
| SP-7 | US-0801 (SP-6), US-0802 (SP-6), US-0603 (SP-5), US-0701 (SP-5), US-0207 (SP-1), US-1301 (SP-0), US-1302 (SP-0), US-0705 (SP-6) | Product backlog |
| SP-8 | US-1101 (SP-6), US-0901 (SP-7), US-0701 (SP-5), US-0803 (SP-7), US-0104 (SP-0), US-0207 (SP-1) | Product backlog |
| SP-9 | US-0801 (SP-6), US-0702 (SP-8), US-0401 (SP-3), US-1203 (SP-10), US-1102 (SP-8), US-0803 (SP-7), US-0703 (SP-5), US-0902 (SP-8), US-1204 (SP-8), US-1301 (SP-0), US-0206 (SP-1), US-0207 (SP-1) | Product backlog |
| SP-10 | US-1001 (SP-9), US-1003 (SP-9), US-0702 (SP-8), US-1204 (SP-8), US-0103 (SP-0), US-0207 (SP-1), US-0803 (SP-7), US-0903 (SP-7), US-1201 (SP-9), US-1301 (SP-0), US-0503 (SP-4), US-0705 (SP-6), US-0904 (SP-7) | Product backlog |
| SP-11 | US-0705 (SP-6), US-0803 (SP-7), US-0904 (SP-7), US-1004 (SP-9), US-0502 (SP-4), US-0601 (SP-5), US-1501 (SP-1), US-1402 (SP-10), US-1404 (SP-10), US-0702 (SP-8), US-1003 (SP-9), US-1204 (SP-8), US-1504 (SP-4), US-1201 (SP-9) | Product backlog |

## 5. Critical path

```
US-0101 → US-0104 → US-0301 → US-0303 → US-0306 → US-0307 → US-0504
  → US-0601 → US-0701 → US-0801 → US-0802 → US-0803 → US-0702
  → US-0901 → US-0903 → US-1001 → US-1003 → US-1004 → US-1401 → US-1405
```

| Link | Why it is fragile | Early warning |
|---|---|---|
| US-0303 route versions | Every trip, fare and sale depends on route identity | Validation failures repeatedly deferred |
| US-0307 seat materialisation | Document count and index behaviour are load-sensitive | Materialisation slower than the sprint budget |
| US-0601 atomic hold | The invariant cannot be retrofitted | Any partial hold observed in testing |
| US-0801 gateway adapter | Blocked by an external decision (Q-27) | DG-01 not closed by end of SP-4 |
| US-0803 webhook | Replay and signature errors are silent until money is wrong | Replay suite not green by end of SP-7 |
| US-0702 confirmation | Spans payment, booking and tickets | Failure-injection tests postponed |
| US-1003 refund | Uniqueness and arithmetic are audited forever | Duplicate-refund test not written |
| US-1401 E2E | Depends on every money-path story | E2E starts only in the last sprint |

## 6. Decision gates

| Gate | Decision | Blocks | Deadline | Owner |
|---|---|---|---|---|
| DG-01 | Payment gateway, methods, sandbox, signature scheme (Q-27) | US-0801–0805, US-0702 | End SP-4 | Product + Finance |
| DG-02 | Refund slabs, thresholds, policy storage (Q-41, Q-88) | US-1001–1005 | End SP-7 | Finance + Legal |
| DG-03 | Domain, DNS, Vercel plan, Atlas region/tier (Q-72, Q-73) | US-1501, US-1502 | End SP-0 | Product + Ops |
| DG-04 | Examiner trip assignment (Q-87) | US-0905 | End SP-8 | Operations |
| DG-05 | Durable job records (Q-89) | US-0306 status, imports/exports | End SP-2 | Architecture |
| DG-06 | Limits, hold duration, cut-off, tax display (Q-17, Q-22, Q-21, Q-26) | US-0601, US-0701, US-0402 | End SP-4 | Product |

## 7. External dependency register

| ID | Dependency | Needed by | Owner | Lead time | Status |
|---|---|---|---|---|---|
| DEP-01 | Gateway selection and contract (Q-27) | SP-6 | Product + Finance | 4–6 weeks including legal | Open |
| DEP-02 | Refund slab and approval policy (Q-41) | SP-9 | Finance + Legal | 3–4 weeks | Open |
| DEP-03 | Atlas tier, region and data residency (Q-73) | SP-0 | Architecture + Ops | 1–2 weeks | Open |
| DEP-04 | Domain, DNS and Vercel Pro (Q-72, Q-71) | SP-0 | Product + Ops | 1 week | Open |
| DEP-05 | Cancellation policy storage design (Q-88) | SP-9 | Architecture | 1 week | Open |
| DEP-06 | Durable job record design (Q-89) | SP-2 | Architecture | 1 week | Open |
| DEP-07 | Examiner assignment design (Q-87) | SP-8 | Operations + Architecture | 2 weeks | Open |
| DEP-08 | Email and SMS provider accounts (Q-59) | SP-6 | Ops | 1–2 weeks | Open |
| DEP-09 | Jurisdiction, currency and tax rules (Q-03) | SP-3 | Product + Finance | 2–3 weeks | Open |
| DEP-10 | Privacy, retention and DSAR policy (Q-50) | Launch | Legal | 4 weeks | Open |
| DEP-11 | Sandbox credentials and test cards | SP-5 | Finance | 1 week after DEP-01 | Open |
| DEP-12 | Accessibility reviewer (Q-57) | SP-9 | Product | 2 weeks | Open |
| DEP-13 | Independent security reviewer | SP-9 | Tech Lead | 3 weeks | Open |
| DEP-14 | Real station, route, timetable and fare data | SP-2 | Operations | 2 weeks | Open |
| DEP-15 | Better Auth version pin and compatibility check | SP-1 | Tech Lead | 3 days | Not started |
| DEP-16 | Ticket signing key management and rotation | SP-7 | Security | 1 week | Open |

## 8. Open question to story map

| Question | Stories affected | Effect if unresolved |
|---|---|---|
| Q-17 passenger limit | US-0701, US-0705 | Defaults ship; limit remains provisional |
| Q-21 booking cut-off | US-0701, US-1001 | Threshold configurable; policy value provisional |
| Q-22 hold duration | US-0601, US-0603 | Defaults ship; conversion and blocking trade-off unresolved |
| Q-26 tax display | US-0402, US-0806 | Display and invoice fields provisional |
| Q-27 gateway | US-0801–0805, US-0702 | Money path cannot start |
| Q-34 ticket media | US-0902 | PDF + link assumed; wallet pass not built |
| Q-35 verifier role | US-0904, US-0905 | Examiner scope and device assumptions provisional |
| Q-36 connectivity | US-0904 | Manual fallback ships; offline verification deferred |
| Q-41 refund slabs | US-1001–1005 | Refund arithmetic cannot be accepted |
| Q-44 refund approval | US-1005 | Administrator approval assumption recorded |
| Q-54 RPO/RTO | US-1503 | Restore drill runs without ratified targets |
| Q-57 accessibility standard | US-1404 | WCAG 2.1 AA assumed |
| Q-67 payment-in-flight grace | US-0603, US-0804 | Default grace is provisional |
| Q-72 domain/DNS | US-1501 | Cookie topology unproven |
| Q-73 Atlas region/tier | US-1501, US-1403 | Capacity and residency unproven |
| Q-78 seat attributes | US-0505, US-0604 | Auto-assignment respects accessibility only |
| Q-87 examiner assignment | US-0905 | Manifest cannot ship |
| Q-88 policy storage | US-1001 | Policy versioning cannot ship |
| Q-89 job records | US-0306, imports/exports | 202 status cannot be served |

## 9. Interface contracts

| Interface | Producer | Consumer | Change rule |
|---|---|---|---|
| Zod contracts and OpenAPI | packages/contracts | API, web, generated client | Additive within v1; breaking change requires a new major version |
| Problem envelope and codes | API error module | Web, support, monitoring | New codes are additive; existing code meaning never changes |
| Authenticated principal | Better Auth + auth middleware | Every protected use case | Principal shape changes require a security review |
| Outbox event schema | Domain modules | Jobs and notification adapters | Versioned event type; consumers tolerate unknown fields |
| Payment port | Domain | Gateway adapter | Adapter replaces vendor detail, never domain semantics |
| Ticket signing payload | Ticket module | Verification API and scanner client | Versioned payload; old versions remain verifiable |
| TripSeat allocation interval | Inventory module | Booking, cancellation, reporting | `[fromSeq, toSeq)` is immutable semantics |

## 10. Review

The map is re-validated at every sprint planning. A new dependency is added
only with a target sprint and a check that its prerequisite is earlier. A
dependency discovered mid-sprint is escalated, not absorbed silently.
