# Railway Express — User Roles and Permissions

| Field | Value |
|---|---|
| Version | 0.1 (Draft) |
| Status | For review |
| Related | REQUIREMENTS.md, MVP_SCOPE.md |

---

## 1. Role model

The system uses **role-based access control**: permissions are granted to roles,
and roles are assigned to accounts. A person may hold more than one role, but
financial approval rights are deliberately separated (see §5).

Three role families exist:

1. **Customer roles** — act on their own bookings.
2. **Operational roles** — act on behalf of the operator.
3. **System actors** — non-human integrations with narrowly scoped access.

## 2. Role catalogue

| ID | Role | Family | In MVP | Summary |
|---|---|---|---|---|
| R-01 | Guest | Customer | Yes | Unauthenticated visitor who can search |
| R-02 | Passenger | Customer | Yes | Registered traveller managing their own bookings |
| R-03 | Group Organizer | Customer | No | Books and manages bookings for a group |
| R-04 | Ticket Examiner | Operational | Yes | Verifies tickets on board or at gates |
| R-05 | Station Booking Clerk | Operational | No | Sells and services tickets at a counter |
| R-06 | Support Agent | Operational | Yes | Diagnoses and resolves booking and payment issues |
| R-07 | Refund Officer | Operational | Yes (may be merged) | Approves and processes exception refunds |
| R-08 | Operations Manager | Operational | Yes | Owns timetables, trips and disruptions |
| R-09 | Pricing Manager | Operational | No | Owns fare rules and promotions |
| R-10 | Administrator | Operational | Yes | Manages users, roles and system configuration |
| R-11 | Auditor | Governance | No | Read-only access to logs, reports and records |
| R-12 | Super Administrator | Governance | No | Highest privilege; assigns roles, owns break-glass |
| S-01 | Payment Gateway | System | Yes | Reports payment and refund outcomes |
| S-02 | Notification Provider | System | Yes | Delivers email and SMS |
| S-03 | Identity Verification Service | System | TBD | Validates identity documents |
| S-04 | Accounting System | System | TBD | Receives revenue and refund postings |
| S-05 | Scanner Client | System | Yes | Sends ticket scans from staff devices |

## 3. Role definitions

### R-01 Guest
- **Goal:** decide whether to travel without committing to an account.
- **Can:** search trips, view routes, schedules, fares and availability.
- **Cannot:** hold seats, pay, retrieve bookings, cancel, or view any personal data.
- **Constraint:** guest checkout, if enabled, still requires a verified contact and
  produces a claimable booking (Q-15).

### R-02 Passenger
- **Goal:** plan, buy, hold and, if needed, cancel travel.
- **Can:** manage their profile, book and pay, hold and present tickets, view
  booking history, cancel eligible bookings, track refunds, download invoices.
- **Cannot:** see other passengers' data, change fares, override policy, verify
  their own ticket as used.
- **Constraint:** can act only on bookings they own or that are shared with them.

### R-03 Group Organizer (future)
- **Goal:** book many passengers under one arrangement.
- **Can:** everything a passenger can, plus bulk passenger entry and group
  management above the standard limit.
- **Cannot:** bypass fare or refund policy.
- **Note:** requires a group-booking policy that does not yet exist (Q-17, FR-BOOK-13).

### R-04 Ticket Examiner
- **Goal:** confirm quickly and confidently that a traveller may board or remain on board.
- **Can:** verify a ticket by scan or PNR, view the minimum passenger and trip
  details needed to confirm entitlement, mark a ticket as validated, record an
  exception, view the manifest for their assigned trip.
- **Cannot:** sell tickets, issue refunds, change bookings, view payment details,
  see full contact or identity data beyond what verification requires.
- **Constraint:** must operate on a phone-sized device, possibly with poor
  connectivity, and must be able to fall back to manual lookup.

### R-05 Station Booking Clerk (future)
- **Goal:** serve walk-up passengers.
- **Can:** create bookings on behalf of a passenger, take payment, cancel and
  initiate refunds within policy, reprint tickets.
- **Cannot:** approve refunds above threshold, change fares, manage users.
- **Note:** counter sales introduce cash handling and shift reconciliation that
  are not modelled in MVP (Q-06).

### R-06 Support Agent
- **Goal:** resolve a passenger's problem in one contact.
- **Can:** search bookings by PNR, email or phone, view booking and ticket status
  with sensitive fields masked, resend tickets, cancel within policy, initiate a
  refund request, add an internal case note.
- **Cannot:** approve refunds above threshold, change fares, alter seat inventory
  outside defined tools, view full card data (which is never stored).
- **Constraint:** every action is audited and attributed.

### R-07 Refund Officer
- **Goal:** ensure refunds are correct, policy-compliant and reconciled.
- **Can:** review refund requests, approve or reject with reason, adjust amounts
  within an authorised limit, view the refund ledger and reconciliation reports.
- **Cannot:** create bookings, change schedules, manage users.
- **Constraint:** separation of duties from Support Agent (BR-ADM-03).
  In MVP this role may be held by the Administrator, provided the separation is
  documented as a known gap.

### R-08 Operations Manager
- **Goal:** keep the published timetable accurate and operable.
- **Can:** manage stations, routes, schedules, trips, coach composition,
  exceptions and trip status; trigger passenger notification on disruption.
- **Cannot:** change fare amounts, approve refunds, manage user accounts.
- **Constraint:** changes affecting sold tickets must follow BR-ADM-01.

### R-09 Pricing Manager (future)
- **Goal:** own commercial pricing.
- **Can:** create and version fare rules, concessions, promotional codes and
  cancellation policy parameters, within an approval workflow.
- **Cannot:** publish a fare without approval where policy requires, or alter
  historical bookings.

### R-10 Administrator
- **Goal:** keep the platform configured and staffed correctly.
- **Can:** manage users, assign roles, configure operational settings and
  notification templates, view dashboards and audit logs, perform all operational
  functions.
- **Cannot:** unilaterally grant Super Administrator, delete audit records, or
  approve their own refund requests.
- **Constraint:** all actions audited; MFA required.

### R-11 Auditor (future)
- **Goal:** independent assurance.
- **Can:** read bookings, payments, refunds, audit logs and reports.
- **Cannot:** change anything.
- **Constraint:** read-only by construction, not by convention.

### R-12 Super Administrator (future)
- **Goal:** ultimate platform authority with accountability.
- **Can:** everything, including role assignment and break-glass access.
- **Constraint:** MFA, time-boxed elevation, mandatory reason, independent alerting
  to the Auditor on every use. Not part of MVP.

## 4. Permission matrix

Legend: **F** = full, **L** = limited/scoped, **R** = read-only, **–** = none.

| Capability | R-01 Guest | R-02 Passenger | R-04 Examiner | R-06 Support | R-07 Refund | R-08 Ops | R-10 Admin |
|---|---|---|---|---|---|---|---|
| Search trips and fares | F | F | R | F | R | F | F |
| View availability | F | F | R | F | – | F | F |
| Hold seats | – | F | – | L | – | – | – |
| Create booking | – | F | – | L | – | – | L |
| Pay for booking | – | F | – | – | – | – | – |
| View own bookings | – | F | – | – | – | – | – |
| View any booking | – | – | L | L | L | L | L |
| View passenger PII | – | Own | L | L (masked) | L | – | L |
| Issue / resend ticket | – | F | – | F | – | – | F |
| Verify ticket | – | – | F | R | – | – | R |
| Mark ticket used | – | – | F | – | – | – | L |
| View trip manifest | – | – | L | L | – | F | F |
| Cancel own booking | – | F | – | – | – | – | – |
| Cancel any booking | – | – | – | L | – | – | L |
| Initiate refund | – | F (own) | – | L | F | – | L |
| Approve refund | – | – | – | – | F | – | L |
| View refund ledger | – | Own | – | L | F | – | F |
| Manage stations/routes | – | – | – | – | – | F | F |
| Manage schedules/trips | – | – | – | – | – | F | F |
| Manage coach composition | – | – | – | – | – | F | F |
| Manage fares/policies | – | – | – | – | – | – | F |
| Manage users and roles | – | – | – | – | – | – | F |
| Configure system settings | – | – | – | – | – | – | F |
| View dashboards | – | – | – | L | L | F | F |
| Export reports | – | Own | – | – | F | F | F |
| View audit log | – | – | – | Own actions | Own actions | Own actions | F |

## 5. Separation-of-duties rules

| ID | Rule | Rationale |
|---|---|---|
| SOD-01 | A person who initiates an exception refund cannot approve it. | Fraud prevention |
| SOD-02 | Fare changes and refund approval are held by different roles where staffing allows. | Financial control |
| SOD-03 | Role assignment requires an Administrator and is recorded; Super Administrator assignment requires two-person approval (future). | Privilege control |
| SOD-04 | Ticket verification cannot be performed by the account that owns the booking. | Self-validation |
| SOD-05 | Auditors hold read-only roles with no operational fallback. | Independence |

## 6. Role-related open questions

- Which roles actually exist in the operator's organisation? (Q-44, Q-47)
- Is counter/agent selling in MVP scope? (Q-06)
- May one person hold both Administrator and Refund Officer in MVP? (Q-44)
- Who performs ticket verification — conductor, gate staff, or both? (Q-35)
- Is there a separate supervisor role for disruption decisions? (Q-47)
