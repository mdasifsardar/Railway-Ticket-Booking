# 11 — Sprint Plan

**Project:** Railway Ticket Booking System
**Status:** Planning · 2026-12-06
**Role:** Agile Delivery Planner
**Backlog:** [`10-product-backlog.md`](10-product-backlog.md)
**Sources:** [`02`](02-requirements.md) · [`03`](03-use-cases-business-rules.md) · [`04-AC`](04-acceptance-criteria.md) · [`07-API`](07-api-contracts.md)

**Scope:** sprint composition, goals, dependencies, deliverables, and testing. No code and no new requirements.

---

## 1. Sprint model

| Item | Planning assumption |
|---|---|
| Team | One developer, part-time (see `A-P-01`) |
| Sprint length | 2 weeks nominal, except a flexible setup window |
| Velocity | 18–21 story points per sprint, upper band |
| Estimation | 1 point ≈ 2–3 focused hours |
| Testing | Manual, per `07-tech-stack`; no automated suite exists |
| Calendar | **No fixed dates.** Sprint numbers are relative sequence units |

**Rule:** a story is not placed in a sprint until every dependency listed in `10-product-backlog.md` is merged or explicitly stubbed with an approved contract. **Exception:** a dependency inside the same sprint is allowed only when its prerequisite task is ordered earlier in that sprint and the API contract is frozen before the dependent task starts. The notable same-sprint chains are analysed in `13` §8.2.

### 1.1 Sprint overview

| Sprint | Name | Points | Stories | Milestone |
|---|---|---|---|---|
| S0 | Walking Skeleton | 21 | EP-01 all + US-08-01 | M1 |
| S1 | Identity | 20 | EP-02 all | M2 |
| S2 | Inventory Core | 16 | US-03-01/02/03 | M3 (partial) |
| S3 | Operator Experience | 18 | US-03-04/05, US-04-02/03 | M3 |
| S4 | Public Discovery | 18 | US-04-01/04, US-08-02 | M4 |
| S5 | Booking Intent | 21 | US-05-01/02/03 | M5 |
| S6 | Payment Start & Admin Users | 21 | US-05-04, US-06-01, US-07-01 | M6 |
| S7 | Verified Confirmation | 21 | US-06-02/03 | M7 |
| S8 | Confirmation UX & Oversight | 21 | US-06-04/05, US-07-02/03 | M8 |
| S9 | Back Office & Hardening | 16 | US-07-04, US-08-03, US-09-01 | M9 |
| S10 | Release Candidate | 13 + buffer | US-08-04, US-09-02/03 | M10 |

**Total planned:** 206 points across 11 sprints, plus a 1–2 sprint defect buffer that is **not** pre-filled with new scope.

---

## 2. Sprint details

### Sprint 0 — Walking Skeleton

**Goal:** a deployed, diagnosable skeleton with the database, validation pattern, and same-origin proxy in place.
**Stories:** `US-01-01…05` (16 pts), `US-08-01` (5 pts) = **21 pts**.
**Key tasks:** `T-01-01-*`, `T-01-02-*`, `T-01-03-*`, `T-01-04-*`, `T-01-05-*`, `T-08-01-*`.

| Dependency | Status required |
|---|---|
| Atlas cluster and Vercel accounts | Provisioned before sprint start |
| GitHub repository | Existing (`main`) |
| Canonical stack | Frozen by `07-tech-stack.md` |

**Deliverables:** Next.js and Express apps; CI; preview URL; pooled Atlas connection; `$jsonSchema` validators for every collection; indexes; error envelope; request IDs; logs; `/api/health`; `/api/*` proxy; validation helper.

**Definition of Done:** preview serves both apps; health reports DB; an invalid document is rejected; CI blocks a type error; no secret is committed; a simple 422 and 500 render the standard envelope.

**Testing:** health up/down; missing-config startup failure; invalid vs valid document; error envelope for 400/401/404/422/500; proxy cookie survives; log contains no secret.

**Exit risk:** account provisioning and first-time Atlas/Vercel setup. If Atlas is delayed, the sprint is blocked — do **not** substitute another database.

---

### Sprint 1 — Identity

**Goal:** every role can enter only its own workspace, and a deactivated account loses access immediately.
**Stories:** `US-02-01…05` = **20 pts**.
**Key tasks:** `T-02-01-*`, `T-02-02-*`, `T-02-03-*`, `T-02-04-*`, `T-02-05-*`.

**Dependencies:** S0 complete, especially DB connection, validators, error envelope, and proxy.

**Deliverables:** better-auth mount; passenger-only registration with operator and admin rejected; login/logout/session; generic credential errors; RBAC and ownership middleware; active-account check; seeded admin; admin-only role promotion; `/sign-in` and `/sign-up` screens; role-aware navigation.

**Definition of Done:** AC-P01 and AC-P02 pass manually; a passenger receives 403 on an admin route; a cross-owner booking request returns 404; an old cookie after deactivation returns 401; no recovery or verification link exists.

**Testing:** duplicate email, case normalisation, 7/8-character password, admin sign-up, wrong password vs unknown email, logout replay, deactivation replay, deep-link return after login.

**Exit risk:** better-auth cookie behaviour behind the proxy. Verify on the preview URL, not only localhost.

---

### Sprint 2 — Inventory Core

**Goal:** stations and 100-seat schedules can be authored and read with correct ownership.
**Stories:** `US-03-01` (5), `US-03-02` (8), `US-03-03` (3) = **16 pts**.
**Key tasks:** `T-03-01-*`, `T-03-02-*`, `T-03-03-*`.

**Dependencies:** S1 RBAC and ownership helpers.

**Deliverables:** station create/edit with immutable code and unique constraint; public station read; schedule create/edit; forced `seatsTotal = 100`; fare and time validation; occupancy list; date filters.

**Definition of Done:** AC-STN and AC-O01 pass; client-supplied capacity is ignored; departed schedule cannot be edited; operator A cannot read operator B's schedule; confirmed seats, not `awaiting_payment`, drive occupancy.

**Testing:** station code boundary, duplicate code, in-use deactivation, arrival ≤ departure, past departure, fare 0/1, origin = destination, capacity injection, cross-operator 404.

**Exit risk:** station deactivation guard depends on schedule reads. Build the guard after the schedule query exists within the sprint.

---

### Sprint 3 — Operator Experience

**Goal:** an operator can manage inventory end to end in the UI, and a visitor can inspect a schedule.
**Stories:** `US-03-04` (5), `US-03-05` (8), `US-04-02` (3), `US-04-03` (2) = **18 pts**.
**Key tasks:** `T-03-04-*`, `T-03-05-*`, `T-04-02-*`, `T-04-03-*`.

**Dependencies:** S2 schedule and station APIs; S1 auth UI.

**Deliverables:** schedule status toggle; admin all-schedules read; operator dashboard; create/edit form; deactivate dialog; schedule detail; availability endpoint with `advisory: true`; routes and trains read endpoints.

**Definition of Done:** AC-O03 and AC-A02 read paths pass; deactivation hides the schedule from future search while confirmed tickets remain valid; cross-operator toggle returns 404; availability copy never implies a hold.

**Testing:** deactivate/reactivate, idempotence, departed edit rejection, operator B access, availability at 0/1/100, sold-out display, route/train aggregation.

**Exit risk:** operator UI and search API both need schedule data. Keep the API ahead of the UI within the sprint.

---

### Sprint 4 — Public Discovery

**Goal:** a visitor can search, understand availability, and reach checkout without an account.
**Stories:** `US-04-01` (5), `US-04-04` (8), `US-08-02` (5) = **18 pts**.
**Key tasks:** `T-04-01-*`, `T-04-04-*`, `T-08-02-*`.

**Dependencies:** S3 schedule detail and S2 schedule data; S0 validation helper.

**Deliverables:** public search API; Dhaka-day boundaries; exact pair filter; sorting; sold-out flag; search UI; results; empty/loading/error states; policy page; rate limits; origin checks; security headers.

**Definition of Done:** AC-P03 passes; a visitor never needs a session; sold-out rows are visible but disabled; no countdown or hold language exists; 429 works on auth and search classes.

**Testing:** origin = destination, past date, today's past departures, 00:00 and 23:59 Dhaka, empty result, sold out, invalid ObjectId, rate limits, foreign origin.

**Exit risk:** this is the first public surface. Check mobile at 360 px and the empty state before calling it done.

---

### Sprint 5 — Booking Intent

**Goal:** a passenger can create an `awaiting_payment` booking for themselves or others, with no seat held.
**Stories:** `US-05-01` (8), `US-05-02` (5), `US-05-03` (8) = **21 pts**.
**Key tasks:** `T-05-01-*`, `T-05-02-*`, `T-05-03-*`.

**Dependencies:** S4 search and availability; S1 passenger auth; S0 validators.

**Deliverables:** booking create with unique reference and fare snapshot; advisory availability check; traveller validation; no-hold invariant; booking creation reuses the shared rate-limit guard from S4; booking list/detail with ownership; checkout quantity and traveller form; final-sale notice.

**Definition of Done:** AC-P05 and AC-P08 pass; `seatsSold` is unchanged after creation; no ticket exists; a foreign reference returns 404; a stale availability request returns 409 and refreshes the UI.

**Testing:** traveller count mismatch, age 0/1/120/121, quantity 0/1/100/101, insufficient seats, inactive/departed schedule, cross-passenger access, concurrent creation on the last seat, duplicate reference.

**Exit risk:** the "no hold" explanation is easy to get wrong in UI copy. Verify the text before payment.

---

### Sprint 6 — Payment Start & Admin Users

**Goal:** a payable booking can open a hosted sandbox checkout, and an admin can stop a bad account.
**Stories:** `US-05-04` (5), `US-06-01` (8), `US-07-01` (8) = **21 pts**.
**Key tasks:** `T-05-04-*`, `T-06-01-*`, `T-07-01-*`.

**Dependencies:** S5 booking; SSLCommerz sandbox credentials; S1 RBAC.

**Deliverables:** passenger bookings dashboard and ticket rendering; SSLCommerz session creation with server-derived amount; `BOOKING_NOT_PAYABLE` and duplicate guards; provider-outage mapping; admin user list/detail/status; audit rows; live-session invalidation.

**Definition of Done:** AC-P06-01…09 pass except confirmation; AC-A01 passes; no card field is handled or logged; an admin cannot deactivate self or another admin; a deactivated user's cookie fails immediately.

**Testing:** client-supplied amount ignored, confirmed booking 409, duplicate validated payment 409, provider down 502 and retry, admin/self guard, idempotent status toggle, audit row, old-cookie replay.

**Exit risk:** credentials or IPN URL may not be ready. If blocked, finish `US-05-04` and `US-07-01` and carry `US-06-01` forward; do not fake a payment.

---

### Sprint 7 — Verified Confirmation

**Goal:** a verified payment allocates real seats exactly once, or records a visible refund obligation.
**Stories:** `US-06-02` (8), `US-06-03` (13) = **21 pts**.
**Key tasks:** `T-06-02-*`, `T-06-03-*`.

**Dependencies:** S6 payment session; validators; MongoDB transaction support.

**Deliverables:** IPN route; server-side `val_id`, reference, and amount verification; payment state machine; duplicate and unknown-reference handling; confirmation transaction; atomic seat increment; unique seat numbers; ticket issuance; `paid_no_seats`; refund obligation row.

**Definition of Done:** AC-S02 passes; the eight money/seat checks pass twice; `seatsSold` never exceeds 100; duplicate IPN changes nothing; a full train creates exactly one `manual_pending` refund; a ticket-insert failure rolls back the seat increment.

**Testing:** valid IPN, duplicate, amount mismatch, invalid signature, unknown reference, last-seat race, concurrent duplicate, rollback injection, capacity 99 + 2, ticket count and fare reconciliation.

**Exit risk:** **highest-risk sprint.** It combines the first real provider callback with the only multi-document transaction. Do not compress it; borrow buffer before removing a check.

---

### Sprint 8 — Confirmation UX & Oversight

**Goal:** the paid loop is demoable end to end, and an admin can see bookings and clear refund obligations.
**Stories:** `US-06-04` (8), `US-07-02` (5), `US-07-03` (5), `US-06-05` (3) = **21 pts**.
**Key tasks:** `T-06-04-*`, `T-07-02-*`, `T-07-03-*`, `T-06-05-*`.

**Dependencies:** S7 allocation; S6 admin users; `D-P-03` for cleanup.

**Deliverables:** verifying/polling return page; confirmation and ticket screen; paid-no-seats, failed, unverified states; admin bookings list; stats; audit read; refund queue; completion with provider reference; optional cleanup job.

**Definition of Done:** AC-P07 and AC-S03 pass; success is unreachable without an IPN; refund completion requires evidence; double resolution returns 409; cleanup never touches confirmed bookings.

**Testing:** return URL without IPN, delayed IPN, ticket rendering, paid-no-seats copy, refund complete/reject, double resolve, cleanup idempotence, audit filter.

**Exit risk:** if `O-03` is unresolved, descope `US-06-05` and keep the no-hold invariant; do not invent a retention period.

---

### Sprint 9 — Back Office & Hardening

**Goal:** an admin can operate without database access, and failure modes leave no partial state.
**Stories:** `US-07-04` (8), `US-08-03` (5), `US-09-01` (3) = **16 pts**.
**Key tasks:** `T-07-04-*`, `T-08-03-*`, `T-09-01-*`.

**Dependencies:** S8 admin APIs and confirmation UX; S1 role guard.

**Deliverables:** admin layout and screens for users, schedules, bookings, stations, refunds; DB outage handling; provider outage handling; transaction failure verification; timezone checks; deterministic seed data.

**Definition of Done:** AC-A01/A02/A03 UI paths pass; non-admin is redirected; DB and provider outage drills are recorded; seed rerun is idempotent; a fresh database reaches demo state.

**Testing:** admin navigation, deactivation dialog, refund evidence, station admin, DB stop/start, provider stop/start, aborted transaction, Dhaka day boundary, seed rerun.

**Exit risk:** admin UI is broad. If it overruns, ship users/bookings/refunds and defer stations to the release buffer; the station API already exists.

---

### Sprint 10 — Release Candidate

**Goal:** prove the P0 acceptance criteria, deploy, and leave a runbook that another person could follow.
**Stories:** `US-08-04` (5), `US-09-02` (5), `US-09-03` (3) = **13 pts + buffer**.

**Dependencies:** all P0 stories complete; production Atlas, Vercel, and SSLCommerz sandbox configured.

**Deliverables:** manual verification record; production deployment; live sandbox payment; README; runbook; traceability audit; demo script.

**Definition of Done:** AC §11 release gate is met; all P0 criteria have a recorded result; the deployed smoke test creates a confirmed booking with tickets; rollback is documented; no P0 gap remains open. `G-07` and `G-13` are hard release blockers until resolved.

**Testing:** eight money checks on the deployed build, full P0 smoke, sandbox success/failure/cancel, duplicate IPN, refund queue, admin deactivation, mobile 360 px, print.

**Buffer:** 1–2 sprints, used only for defects found in S10 or unresolved decisions. It is not pre-filled.

---

## 3. Dependency gates

| Sprint | Gate that must be true before starting | If false |
|---|---|---|
| S0 | Atlas, Vercel, GitHub available | Block; do not substitute the database |
| S1 | S0 health, validators, proxy | Block |
| S2 | S1 RBAC and session | Block |
| S3 | S2 schedule API | Delay UI, keep API |
| S4 | S3 schedule reads | Delay search UI, keep API |
| S5 | S4 search semantics; S1 passenger auth | Block |
| S6 | S5 booking; SSLCommerz credentials | Carry `US-06-01`; finish the rest |
| S7 | S6 session; transaction support | Block; do not fake confirmation |
| S8 | S7 allocation; S6 admin users | Delay oversight, keep UI |
| S9 | S8 APIs | Delay admin UI, keep hardening |
| S10 | All P0; production credentials | Release blocked |

## 4. Capacity and review rules

- **80% feature / 20% verification** is assumed inside each sprint; the points already include manual checks.
- Every sprint ends with a **30–60 minute self-review** against its AC references and the global DoD.
- The **eight money/seat checks** run at the end of S7, S8, and S10 — not only at release.
- If velocity is below 16 points for two consecutive sprints, move Should Have stories to the buffer rather than compressing S7.
- If a decision in `10` §8 is unresolved, the dependent story is **not started**; it is not implemented with a guess.
