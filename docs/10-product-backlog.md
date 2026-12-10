# 10 — Product Backlog

**Project:** Railway Ticket Booking System
**Status:** Planning · 2026-12-06
**Role:** Senior Technical Project Manager
**Sources:** [`01`](01-problem-discovery.md) · [`02`](02-requirements.md) · [`03`](03-use-cases-business-rules.md) · [`04-AC`](04-acceptance-criteria.md) · [`04-UI`](04-ui-ux-wireframes.md) · [`05-ARCH`](05-system-architecture.md) · [`06-DB`](06-database-design.md) · [`06-NO-HOLDS`](06-mongodb-no-holds.md) · [`07-API`](07-api-contracts.md) · [`07-STACK`](07-tech-stack.md)

**Scope:** epics, stories, tasks, estimates, priorities, dependencies. No code, no requirement changes, no architecture changes.

---

## 1. Input reconciliation

| Brief expects | Actual file(s) | Status |
|---|---|---|
| `05-ui-ux-wireframes.md` | [`04-ui-ux-wireframes.md`](04-ui-ux-wireframes.md) | Present; hold/countdown states superseded |
| `06-system-architecture.md` | [`05-system-architecture.md`](05-system-architecture.md) | Present; aligned with the canonical stack |
| `07-database-design.md` | [`06-database-design.md`](06-database-design.md) + [`06-mongodb-no-holds.md`](06-mongodb-no-holds.md) | Present; no-holds record wins |
| `08-api-contracts.md` | [`07-api-contracts.md`](07-api-contracts.md) | Present |
| `09-security-failure-scenarios.md` | **None** | **Missing input** |
| `07-tech-stack.md` | [`07-tech-stack.md`](07-tech-stack.md) | Present, canonical |

> ⚠️ **Gap I-01:** no security/failure-scenario document exists. Stories `US-08-*` trace to `NFR-SEC-*`, `NFR-REL-*`, `NFR-AVAIL-*`, AC §8, and the API error catalogue. Create or waive the document before the first `US-08` work in Sprint 4.

---

## 2. Planning conventions

### 2.1 Identifiers

| Level | Format | Example |
|---|---|---|
| Epic | `EP-nn` | `EP-06` |
| Story | `US-nn-nn` | `US-06-03` |
| Task | `T-nn-nn-nn` | `T-06-03-02` |
| Subtask | `ST-nn-nn-nn-x` | `ST-06-03-02-a` |
| Assumption | `A-P-nn` | `A-P-01` |
| Decision needed | `D-P-nn` | `D-P-01` |

### 2.2 Estimation

- **Story points:** Fibonacci `1, 2, 3, 5, 8, 13`. One point ≈ 2–3 focused hours, including self-review and manual verification.
- **Task effort:** hours, indicative, not an accounting total.
- **Sprint capacity assumption:** one developer, part-time 20–25 h/week, 2-week sprints, velocity **18–21 points**. Not a commitment.
- **No fixed calendar dates** are assigned anywhere. See [`12-execution-timeline.md`](12-execution-timeline.md).

### 2.3 Priority

`P0` must ship · `P1` should ship · `P2` optional. MoSCoW mapping is in §6.

### 2.4 Global Definition of Done

A task is done only when:

1. It compiles and typechecks under the canonical stack.
2. Its hand-written validators cover the boundary cases in the linked AC.
3. The error envelope and HTTP status match `07-api-contracts.md`.
4. A manual check is recorded (curl/REST client or UI walkthrough), because no test framework exists.
5. No secret, password, card field, or full provider payload is logged.
6. The change is committed in one concern-sized commit and the contract docs are updated if behaviour changed.

### 2.5 Planning assumptions

| ID | Assumption |
|---|---|
| A-P-01 | One developer, part-time; no team-size or deadline commitment exists in the brief. |
| A-P-02 | Two-week sprints, velocity 18–21 points; relative only. |
| A-P-03 | MongoDB Atlas, Vercel, and SSLCommerz **sandbox** accounts are available by Sprint 6. |
| A-P-04 | Manual verification replaces Vitest/Supertest/Playwright, per `07-tech-stack`. |
| A-P-05 | No new libraries are introduced; stack is frozen by `07-tech-stack`. |
| A-P-06 | No-hold model (`D-03`) is authoritative; UI countdown work is rework, not new scope. |
| A-P-07 | `paid_no_seats` refunds are a manual ledger, not an automated provider refund. |
| A-P-08 | English-only, BDT, Asia/Dhaka, single country. |

---

## 3. Epic index

| Epic | Name | Objective | Business value | Related requirements | Stories | Pts | Sprints |
|---|---|---|---|---|---|---|---|
| EP-01 | Platform Foundation | Runnable, deployed skeleton with DB, config, errors, CI | Makes every later story deployable and diagnosable | NFR-MAINT-01/05, NFR-SEC-06, NFR-AVAIL-04, NFR-REL-01 | 5 | 16 | S0 |
| EP-02 | Identity & Access | Registration, login, sessions, RBAC, ownership | Only the right role reaches the right data | FR-AUTH-01…08, NFR-SEC-02…05, NFR-SEC-08 | 5 | 20 | S1 |
| EP-03 | Stations & Inventory | Station and schedule authoring, occupancy, deactivation | Operators can publish and manage capacity | FR-STN-01…06, FR-SCH-01…09 | 5 | 29 | S2–S3 |
| EP-04 | Discovery | Public search, detail, availability, routes/trains | Passengers can find a bookable train without an account | FR-SRCH-01…06, NFR-PERF-01, NFR-USE-01/05 | 4 | 18 | S3–S4 |
| EP-05 | Booking Intent | Create `awaiting_payment` bookings and passenger history | Captures demand without holding seats | FR-BOOK-01…10, FR-DASH-01…05, FR-SEAT-01…06 | 4 | 26 | S5–S6 |
| EP-06 | Payments & Confirmation | SSLCommerz session, IPN, atomic allocation, tickets, refund ledger | The paid-to-seated guarantee; the core business loop | FR-PAY-01…08, FR-TKT-01…05, NFR-REL-01…07, NFR-SEC-07 | 5 | 40 | S6–S8 |
| EP-07 | Admin Operations | User control, oversight, refund queue, back office | Abuse can be stopped; money obligations are visible | FR-ADM-01…09, FR-ADM-08*, FR-PAY-09/10* | 4 | 29 | S6, S8–S9 |
| EP-08 | Security & Reliability | Validation, rate limits, origin checks, failure recovery, manual QA | Prevents avoidable money and data failures | NFR-SEC-01…10, NFR-REL-*, NFR-AVAIL-* | 4 | 20 | S0, S4, S9–S10 |
| EP-09 | Release | Seed data, production deployment, runbook, audit | Turns a working build into a demonstrable release | NFR-MAINT-01, NFR-AVAIL-01, NFR-USE-03 | 3 | 11 | S9–S10 |

`*` `FR-ADM-08`, `FR-PAY-09`, `FR-PAY-10` are referenced by `06-no-holds` but absent from `02-requirements.md` — gap **G-02** in the AC document.

**Total: 39 stories, 206 story points.**

---

## 4. Epics, stories, and tasks

### EP-01 — Platform Foundation

**Epic ID:** EP-01
**Objective:** Produce a runnable frontend and backend, a connected Atlas database with validators, consistent errors and logs, and a CI/preview pipeline with same-origin `/api` proxying.
**Business value:** Every later increment is deployable and debuggable; cookie auth works in previews from day one.
**Related requirements:** `NFR-MAINT-01/05`, `NFR-SEC-06`, `NFR-AVAIL-04`, `NFR-REL-01`, `NFR-SCALE-02/03`.
**Exit criteria:** a preview URL serves both apps, `/api/health` reports the DB, an invalid document is rejected by `$jsonSchema`, and CI blocks a type error.

| Story | Epic | As a… I want… so that… | Priority | UC | AC refs | Depends | Pts |
|---|---|---|---|---|---|---|---|
| US-01-01 | EP-01 | As a developer, I want runnable Next.js and Express skeletons, so that feature work starts from a stable typed structure. | P0 | — | AC-G-01, NFR-MAINT-03 | — | 3 |
| US-01-02 | EP-01 | As a developer, I want environment-based configuration and a documented `.env.example`, so that secrets never enter the repo. | P0 | — | AC-G-08, NFR-SEC-06 | US-01-01 | 2 |
| US-01-03 | EP-01 | As a developer, I want a pooled Atlas connection with `$jsonSchema` validators, so that every collection enforces the approved shape. | P0 | — | AC-S02-13, NFR-REL-01 | US-01-02 | 5 |
| US-01-04 | EP-01 | As a developer, I want a standard error envelope, request IDs, logs, and a health endpoint, so that failures are diagnosable without leaking internals. | P0 | — | AC-G-08, AC-F-01 | US-01-01 | 3 |
| US-01-05 | EP-01 | As a developer, I want CI and Vercel previews with `/api/*` proxied, so that cookie auth works on every preview. | P0 | — | AC-G-10, NFR-SCALE-02 | US-01-01, US-01-02 | 3 |

**Story DoD:** all linked AC pass manually; the preview URL is recorded; no secret appears in client bundles or logs.

| Task | Parent | Description | Expected output | Depends | Effort | DoD |
|---|---|---|---|---|---|---|
| T-01-01-01 | US-01-01 | Scaffold Next.js, TypeScript, Tailwind, shadcn/ui | App boots with a placeholder route | — | 4h | Dev server starts; typecheck passes |
| T-01-01-02 | US-01-01 | Scaffold Express with TypeScript build and dev scripts | `/api/health` placeholder responds | — | 4h | Build and dev scripts work |
| T-01-01-03 | US-01-01 | Add lint/format config and folder conventions | One shared style configuration | T-01-01-01, T-01-01-02 | 2h | Lint passes in both apps |
| T-01-02-01 | US-01-02 | Document every variable in `.env.example` | Complete variable list with safe placeholders | T-01-01-02 | 3h | No real secret committed |
| T-01-02-02 | US-01-02 | Add fail-fast config loader | Startup fails with a clear message on a missing required variable | T-01-02-01 | 3h | Missing-var and valid-var cases checked |
| T-01-03-01 | US-01-03 | Create Atlas cluster, DB user, network access, pooled client | Reusable connection module | T-01-02-02 | 4h | Health ping succeeds from local and preview |
| T-01-03-02 | US-01-03 | Apply `$jsonSchema` validators to every collection defined in `06-database-design` | Validators in the target database | T-01-03-01 | 5h | Invalid document rejected; valid document accepted |
| T-01-03-03 | US-01-03 | Create indexes from `06-database-design` §5 | Index script and applied indexes | T-01-03-01 | 3h | Unique and compound indexes verified |
| T-01-04-01 | US-01-04 | Implement request ID and error-envelope middleware | Every error matches `{ error: { code, message, requestId } }` | T-01-01-02 | 3h | 400/401/403/404/409/422/500 shapes checked |
| T-01-04-02 | US-01-04 | Add structured console logging | One line per request with route, status, duration, requestId | T-01-04-01 | 2h | No password, cookie, or card field logged |
| T-01-04-03 | US-01-04 | Build `/api/health` with DB ping | Healthy and degraded responses | T-01-03-01 | 3h | Reports DB reachability accurately |
| T-01-05-01 | US-01-05 | Add GitHub Actions typecheck and lint | CI status on every push | T-01-01-03 | 3h | A deliberate type error blocks the run |
| T-01-05-02 | US-01-05 | Create Vercel projects and preview environments | Preview URL per branch | T-01-02-01 | 3h | Both apps deploy |
| T-01-05-03 | US-01-05 | Configure `/api/*` rewrite and verify cookie against the proxy | Same-origin API from the browser | T-01-05-02 | 2h | Session cookie survives a proxied request |

---

### EP-02 — Identity & Access

**Epic ID:** EP-02
**Objective:** Integrate better-auth for registration, login, logout, and sessions; add custom RBAC, active-account checks, and ownership scoping; seed the admin.
**Business value:** Prevents account takeover, self-elevation, and cross-tenant reads — the prerequisites for taking money.
**Related requirements:** `FR-AUTH-01…08`, `NFR-SEC-02…05`, `NFR-SEC-08`, `BR-AUTH-*`, `BR-AUTHZ-*`.
**Exit criteria:** passenger, operator, and admin can enter only their own workspace; a deactivated cookie fails immediately; no admin can be registered.

| Story | Epic | As a… I want… so that… | Priority | UC | AC refs | Depends | Pts |
|---|---|---|---|---|---|---|---|
| US-02-01 | EP-02 | As a visitor, I want to register as a passenger, so that I can start booking immediately. | P0 | UC-P-01 | AC-P01-01…08 | US-01-03 | 5 |
| US-02-02 | EP-02 | As a registered user, I want to log in and out, so that I can access my workspace securely. | P0 | UC-P-02 | AC-P02-01…07 | US-02-01 | 3 |
| US-02-03 | EP-02 | As a platform owner, I want server-side role and ownership checks, so that no user reaches another party's data. | P0 | UC-A-01, UC-O-03 | AC-G-02…04, AC-P07-05, AC-O03-02 | US-02-02 | 5 |
| US-02-04 | EP-02 | As a platform owner, I want a seeded admin and admin-only role promotion, so that privileged access cannot be self-granted. | P0 | UC-A-01, UC-A-04 | AC-P01-04, AC-P02-05, AC-A01-10, AC-A04-05/06 | US-02-01 | 2 |
| US-02-05 | EP-02 | As a visitor, I want clear login and registration screens, so that I enter the right workspace without dead ends. | P0 | UC-P-01, UC-P-02 | AC-P01-01, AC-P02-01/04, AC-P09-03 | US-02-01, US-01-05 | 5 |

**Story DoD:** every auth AC passes with a manual cookie replay; no recovery or verification link exists.

| Task | Parent | Description | Expected output | Depends | Effort | DoD |
|---|---|---|---|---|---|---|
| T-02-01-01 | US-02-01 | Configure better-auth with the Mongo adapter; disable verification and reset | Mounted `/api/auth/*` handler | T-01-03-01 | 4h | Sign-up and sign-in work end to end |
| T-02-01-02 | US-02-01 | Whitelist sign-up roles to passenger/operator | Admin registration rejected | T-02-01-01 | 3h | `role: admin` returns 422 |
| T-02-01-03 | US-02-01 | Handle duplicate email, password, and name boundaries | Field-level 409/422 responses | T-02-01-01 | 3h | Boundary cases from AC-P01-05/06 pass |
| T-02-01-04 | US-02-01 | Set cookie flags and trusted origins | httpOnly, Secure, SameSite=Lax cookie | T-02-01-01 | 2h | Cookie attributes verified in the browser |
| T-02-02-01 | US-02-02 | Implement sign-in, sign-out, and get-session | Working session routes | T-02-01-01 | 3h | Logout clears the cookie |
| T-02-02-02 | US-02-02 | Return one generic 401 for bad credentials | No account enumeration | T-02-02-01 | 2h | Wrong password and unknown email match |
| T-02-02-03 | US-02-02 | Verify logout and deactivation revoke old cookies | Old cookie rejected | T-02-02-01, US-02-03 | 3h | Replay returns 401 |
| T-02-03-01 | US-02-03 | Implement `authenticate` using `auth.api.getSession` | `req.user` on protected routes | T-02-02-01 | 3h | No cookie returns 401 |
| T-02-03-02 | US-02-03 | Implement `requireActive` and `requireRole` | Active and role gates | T-02-03-01 | 3h | Deactivated cookie returns 401 |
| T-02-03-03 | US-02-03 | Implement ownership helpers with admin bypass | Passenger-booking and operator-schedule scopes | T-02-03-02 | 4h | Cross-owner access returns 404 |
| T-02-03-04 | US-02-03 | Map auth failures to the error catalogue | Consistent 401/403/404 responses | T-02-03-03 | 2h | AC-G-04 passes |
| T-02-04-01 | US-02-04 | Write an idempotent admin seed script | One seeded admin | T-01-03-01 | 3h | Rerun creates no duplicate |
| T-02-04-02 | US-02-04 | Block self-elevation and keep registration passenger-only | No self-service role change | T-02-03-02 | 3h | `role: "operator"`/`"admin"` on sign-up returns 422; no route changes your own role |
| T-02-05-01 | US-02-05 | Build the `/sign-in` screen with generic errors | Sign-in form | T-02-02-01, US-01-01 | 3h | AC-P02-02 passes in UI |
| T-02-05-02 | US-02-05 | Build the `/sign-up` screen, passenger only | Register form | T-02-01-02, US-01-01 | 4h | AC-P01-02 passes: no role choice |
| T-02-05-03 | US-02-05 | Add role-aware navigation and return-to-intended-route | Correct post-login destination | T-02-05-01 | 3h | Deep link survives login |
| T-02-05-04 | US-02-05 | Remove recovery/verification links and add honest copy | No dead-end promises | T-02-05-01, T-02-05-02 | 2h | No such link exists |

### EP-03 — Stations & Inventory

**Epic ID:** EP-03
**Objective:** Enable operators to create stations, publish dated schedules with a fixed 100-seat capacity, view occupancy, and deactivate sales without invalidating sold tickets.
**Business value:** This is the supply side; without it there is nothing to search or sell.
**Related requirements:** `FR-STN-01…06`, `FR-SCH-01…09`, `BR-SRCH-03…05`, `BR-AUTHZ-02`.
**Exit criteria:** an operator can create a route and schedule, see occupancy, and deactivate it; another operator cannot see or edit it; capacity is always 100.

| Story | Epic | As a… I want… so that… | Priority | UC | AC refs | Depends | Pts |
|---|---|---|---|---|---|---|---|
| US-03-01 | EP-03 | As an operator, I want to create and edit stations, so that schedules reference real places. | P0 | — (G-01) | AC-STN-01…07 | US-02-03 | 5 |
| US-03-02 | EP-03 | As an operator, I want to publish a schedule with route, times, and fare, so that passengers can book it. | P0 | UC-O-01 | AC-O01-01…09 | US-03-01 | 8 |
| US-03-03 | EP-03 | As an operator, I want occupancy for my schedules, so that I know how full each train is. | P1 | UC-O-02 | AC-O02-01…05 | US-03-02 | 3 |
| US-03-04 | EP-03 | As an operator, I want to deactivate my schedule, so that I can stop new sales while sold tickets stay valid. | P0 | UC-O-03, UC-A-02 | AC-O03-01…06, AC-A02-01…05 | US-03-02 | 5 |
| US-03-05 | EP-03 | As an operator, I want a dashboard to manage inventory, so that I can operate without API calls. | P0 | UC-O-01…03 | AC-O01-01, AC-O02-01, AC-O03-01/03 | US-03-03, US-03-04, US-02-05 | 8 |

**Story DoD:** validation and ownership cases pass manually; the schedule list shows exact `seatsSold` and `seatsAvailable`; no client can set capacity.

| Task | Parent | Description | Expected output | Depends | Effort | DoD |
|---|---|---|---|---|---|---|
| T-03-01-01 | US-03-01 | Station repository and uniqueness check | Create, read, update operations | T-01-03-02 | 2h | Code uniqueness is case-safe |
| T-03-01-02 | US-03-01 | Station create/edit API with immutable code | Working endpoints | T-02-03-02 | 5h | Duplicate code 409; bad code 422 |
| T-03-01-03 | US-03-01 | Public station list/detail and active filter | Public read API | T-03-01-01 | 3h | Works without a session |
| T-03-01-04 | US-03-01 | Block deactivation when an active future schedule references the station | Guarded update | T-03-02-01 | 2h | In-use station returns 409 |
| T-03-02-01 | US-03-02 | Schedule create API with forced `seatsTotal = 100`, `seatsSold = 0` | Created schedule | T-03-01-02 | 6h | Client-supplied capacity ignored |
| T-03-02-02 | US-03-02 | Cross-field validation: future departure, arrival after departure, fare, distinct active stations | 422/409 responses | T-03-02-01 | 5h | AC-O01-02…04 pass |
| T-03-02-03 | US-03-02 | Edit API with immutable stations and `seatsSold`; departed guard | Safe update | T-03-02-01 | 5h | Departed schedule returns 409 |
| T-03-02-04 | US-03-02 | Fare snapshot semantics | Booking-time fare preserved after edit | T-03-02-01 | 4h | Later edit does not change a booking |
| T-03-03-01 | US-03-03 | Operator schedule query with occupancy and booking count | List API | T-03-02-01 | 5h | Only confirmed seats counted |
| T-03-03-02 | US-03-03 | Date filters and pagination | Bounded list | T-03-03-01 | 3h | `from > to` returns 422 |
| T-03-04-01 | US-03-04 | Status toggle API scoped to owner or admin | Toggle endpoint | T-03-02-01 | 3h | Cross-operator returns 404 |
| T-03-04-02 | US-03-04 | Admin all-schedules list with operator summary | Admin list API | T-03-04-01 | 4h | Filters work |
| T-03-04-03 | US-03-04 | Enforce deactivation semantics | Hidden from search; tickets valid | T-03-02-01 | 3h | AC-O03-01 passes |
| T-03-04-04 | US-03-04 | Write audit rows for admin schedule changes | Audit records | T-01-03-02 | 2h | Actor and target recorded |
| T-03-05-01 | US-03-05 | Operator dashboard list and empty state | Schedule cards | T-03-03-01 | 5h | Occupancy matches API |
| T-03-05-02 | US-03-05 | Create/edit schedule form with field errors | Working form | T-03-02-01, US-02-05 | 7h | AC-O01-02…07 visible in UI |
| T-03-05-03 | US-03-05 | Deactivate confirmation dialog | Explicit consequence copy | T-03-04-01 | 4h | Sold tickets remain valid after confirm |

---

### EP-04 — Discovery

**Epic ID:** EP-04
**Objective:** Deliver a fast, public, mobile-first search over exact origin→destination pairs on a Dhaka date, with honest advisory availability and clear sold-out and empty states.
**Business value:** The top of the funnel; it converts a visitor into a booking without requiring an account.
**Related requirements:** `FR-SRCH-01…06`, `NFR-PERF-01`, `NFR-USE-01/02/05`, `BR-SRCH-01…05`.
**Exit criteria:** a visitor finds the correct trains, sees sold-out rows disabled, and never sees a hold promise.

| Story | Epic | As a… I want… so that… | Priority | UC | AC refs | Depends | Pts |
|---|---|---|---|---|---|---|---|
| US-04-01 | EP-04 | As a visitor, I want to search by origin, destination, and date, so that I can find a bookable train. | P0 | UC-P-03 | AC-P03-01…12 | US-03-02, US-04-02 | 5 |
| US-04-02 | EP-04 | As a visitor, I want schedule details and current availability, so that I can judge whether to book. | P0 | UC-P-03 | AC-P03-03, AC-P03-05 | US-03-02 | 3 |
| US-04-03 | EP-04 | As a visitor, I want to browse routes and train names, so that I can discover what exists. | P1 | UC-P-03 | AC-G-01, API §6 | US-03-02 | 2 |
| US-04-04 | EP-04 | As a visitor, I want a fast mobile search with clear states, so that I can decide without confusion. | P0 | UC-P-03, UC-P-04 | AC-P03-02…11, AC-P04-06 | US-04-01, US-03-01, US-02-05 | 8 |

**Story DoD:** search returns only exact active future matches; sold-out rows are visible but disabled; no countdown exists.

| Task | Parent | Description | Expected output | Depends | Effort | DoD |
|---|---|---|---|---|---|---|
| T-04-01-01 | US-04-01 | Query exact pair, active, future, Dhaka-day range | Search query | T-03-02-01 | 5h | Today/past boundaries pass |
| T-04-01-02 | US-04-01 | Compute `seatsAvailable` and `isSoldOut` through the shared availability helper built in S3 | Availability fields | T-04-02-02 | 3h | 0 and 100 boundaries correct |
| T-04-01-03 | US-04-01 | Sort by departure, paginate, validate inputs | Ordered bounded response | T-04-01-01 | 4h | Origin = destination returns 422 |
| T-04-02-01 | US-04-02 | Schedule detail with station expansion | Detail API | T-03-02-01 | 3h | 404 for unknown id |
| T-04-02-02 | US-04-02 | Shared availability helper and endpoint with `advisory: true` | Availability API | T-03-02-01 | 3h | No hold language; helper reusable by search |
| T-04-03-01 | US-04-03 | Routes aggregation endpoint | Route list | T-03-02-01 | 3h | Upcoming count accurate |
| T-04-03-02 | US-04-03 | Trains aggregation endpoint | Train list | T-03-02-01 | 3h | Name search works |
| T-04-04-01 | US-04-04 | Home search form with station pickers and date validation | Search form | T-03-01-03, US-02-05 | 6h | Empty/past date blocked inline |
| T-04-04-02 | US-04-04 | Results list with fare, duration, seats, sold-out state | Results screen | T-04-01-01 | 6h | Sorted and disabled correctly |
| T-04-04-03 | US-04-04 | Loading, empty, error states; retain inputs | State catalogue | T-04-04-02 | 4h | Inputs survive an empty result |
| T-04-04-04 | US-04-04 | Policy page and "confirmed after payment" wording | Policy and availability copy | T-04-04-02 | 4h | No hold/countdown text anywhere |

---

### EP-05 — Booking Intent

**Epic ID:** EP-05
**Objective:** Create `awaiting_payment` bookings with traveller details and an exact total, expose passenger history, and make clear that no seat is held.
**Business value:** Captures a payable intent and the data needed to issue tickets, without the expiry machinery.
**Related requirements:** `FR-BOOK-01…10`, `FR-DASH-01…05`, `FR-SEAT-01…06`, `D-03`.
**Exit criteria:** a booking is created and visible, `seatsSold` is unchanged, and no ticket exists before validated payment.

| Story | Epic | As a… I want… so that… | Priority | UC | AC refs | Depends | Pts |
|---|---|---|---|---|---|---|---|
| US-05-01 | EP-05 | As a passenger, I want to create a booking with traveller details, so that I can buy for myself or others. | P0 | UC-P-05 | AC-P05-01…13, AC-S01-02 | US-04-01, US-02-03 | 8 |
| US-05-02 | EP-05 | As a passenger, I want to list and open my bookings, so that I can track and retrieve them. | P0 | UC-P-08 | AC-P08-01…08 | US-05-01 | 5 |
| US-05-03 | EP-05 | As a passenger, I want a checkout screen for quantity and travellers, so that I can review the total and final-sale terms. | P0 | UC-P-04, UC-P-05 | AC-P04-01…08, AC-P05-04/05 | US-04-04, US-02-05 | 8 |
| US-05-04 | EP-05 | As a passenger, I want a bookings dashboard with status and filters, so that I can find upcoming or past trips. | P0 | UC-P-08 | AC-P08-01…08, AC-P07-04 | US-05-02, US-05-03 | 5 |

**Story DoD:** booking creation leaves `seatsSold` unchanged; traveller count equals quantity; another passenger gets 404.

| Task | Parent | Description | Expected output | Depends | Effort | DoD |
|---|---|---|---|---|---|---|
| T-05-01-01 | US-05-01 | Booking create service with reference generation, fare snapshot, total | `awaiting_payment` booking | T-03-02-01, T-02-03-03 | 6h | Reference matches the contract and is unique |
| T-05-01-02 | US-05-01 | Advisory availability check and 409 payload | Seat conflict response | T-04-01-02 | 4h | No booking written on failure |
| T-05-01-03 | US-05-01 | Traveller validation: count, name, age, duplicates left undefined | Field-level 422 | T-08-01-01 | 4h | Count mismatch rejected |
| T-05-01-04 | US-05-01 | Enforce the no-hold invariant and verify concurrent creation | `seatsSold` unchanged | T-05-01-01 | 3h | Concurrent creation both succeed |
| T-05-01-05 | US-05-01 | Subtasks: `ST-05-01-05-a` lock booking shape; `ST-05-01-05-b` snapshot check; `ST-05-01-05-c` duplicate-reference check | Verified invariants | T-05-01-01 | 3h | All three checks recorded |
| T-05-02-01 | US-05-02 | Booking list with ownership scope and admin all | Paginated list | T-05-01-01 | 4h | Passenger sees zero foreign rows |
| T-05-02-02 | US-05-02 | Booking detail with snapshot, tickets, payment summary | Detail API | T-05-01-01 | 4h | Foreign reference returns 404 |
| T-05-02-03 | US-05-02 | Upcoming/past filters and pagination | Filtered list | T-05-02-01 | 4h | Dhaka boundary correct |
| T-05-03-01 | US-05-03 | Quantity stepper with availability max and live total | Quantity control | T-04-04-02 | 5h | 1, max, 0, over-max handled |
| T-05-03-02 | US-05-03 | Dynamic traveller form, one per ticket | Traveller inputs | T-05-03-01 | 6h | Count follows quantity |
| T-05-03-03 | US-05-03 | Final-sale notice and no-hold wording | Pre-payment disclosure | T-05-03-02 | 4h | Visible before submit |
| T-05-03-04 | US-05-03 | Submit to booking API with field-error mapping | Created booking and redirect | T-05-01-01, T-05-03-02 | 5h | 409 refreshes availability |
| T-05-04-01 | US-05-04 | Bookings list with status badges | Dashboard rows | T-05-02-01 | 4h | All statuses render with text and icon |
| T-05-04-02 | US-05-04 | Booking detail and ticket rendering with print stylesheet | Detail screen | T-05-02-02 | 5h | Tickets print cleanly |
| T-05-04-03 | US-05-04 | Empty state and upcoming/past tabs | Navigation states | T-05-04-01 | 3h | Empty state offers search |

### EP-06 — Payments & Confirmation

**Epic ID:** EP-06
**Objective:** Integrate SSLCommerz hosted checkout, verify IPNs server-side, allocate seats atomically, issue tickets, and record every paid-without-seat obligation.
**Business value:** This is the product guarantee: a confirmed booking always has a real seat, and money without a seat is never invisible.
**Related requirements:** `FR-PAY-01…08`, `FR-TKT-01…05`, `NFR-REL-01…07`, `NFR-SEC-07`, `NFR-PERF-04`, `D-04/D-05`.
**Exit criteria:** a sandbox payment confirms once with unique seats and tickets; duplicate and mismatched callbacks change nothing; a full train produces `paid_no_seats` plus a refund row.

| Story | Epic | As a… I want… so that… | Priority | UC | AC refs | Depends | Pts |
|---|---|---|---|---|---|---|---|
| US-06-01 | EP-06 | As a passenger, I want to start a hosted SSLCommerz payment for the exact total, so that I can pay without the app handling card data. | P0 | UC-P-06 | AC-P06-01…09 | US-05-01 | 8 |
| US-06-02 | EP-06 | As the platform, I want to verify provider notifications server-side and idempotently, so that only genuine payments change state. | P0 | UC-S-02 | AC-S02-04…07, AC-S02-12/13 | US-06-01 | 8 |
| US-06-03 | EP-06 | As a passenger, I want seats and tickets allocated atomically on verified payment, so that a confirmed booking always has real seats. | P0 | UC-S-02 | AC-S02-01…03, 08…11, 14; AC-S03-01 | US-06-02, T-01-03-02 | 13 |
| US-06-04 | EP-06 | As a passenger, I want a confirmation screen with tickets and a verifying state, so that I trust the outcome and can retrieve seat numbers. | P0 | UC-P-07 | AC-P07-01…08, AC-P06-08 | US-06-03, US-05-04 | 8 |
| US-06-05 | EP-06 | As an operator, I want unpaid abandoned bookings cleaned up, so that admin views stay accurate without affecting capacity. | P1 | UC-S-01 | AC-S01-01…06 | US-05-01, D-P-03 | 3 |

**Story DoD:** the eight money/seat checks in `07-tech-stack` §5 pass; no success state is reachable without a validated IPN.

| Task | Parent | Description | Expected output | Depends | Effort | DoD |
|---|---|---|---|---|---|---|
| T-06-01-01 | US-06-01 | Configure SSLCommerz sandbox client and credentials | Provider client | T-01-02-02 | 4h | Test credentials resolve |
| T-06-01-02 | US-06-01 | Payment session API with server-derived amount and reference | Gateway session | T-05-01-01 | 6h | Client amount ignored |
| T-06-01-03 | US-06-01 | Guard `BOOKING_NOT_PAYABLE` and one validated payment | 409 responses | T-06-01-02 | 4h | Confirmed and duplicate cases pass |
| T-06-01-04 | US-06-01 | Map provider outage to 502 and keep booking payable | Recoverable failure | T-06-01-02 | 3h | Retry after recovery succeeds |
| T-06-02-01 | US-06-02 | IPN route with form-encoded parsing and acknowledgement | Callback endpoint | T-06-01-02 | 4h | Malformed payload returns 400 |
| T-06-02-02 | US-06-02 | Server-side `val_id`, reference, and amount verification | Validated payment record | T-06-02-01 | 6h | Mismatch and invalid signature do not confirm |
| T-06-02-03 | US-06-02 | Payment state machine `initiated/validated/failed/mismatch` | Consistent payment rows | T-06-02-02 | 4h | Duplicate callback is a no-op |
| T-06-02-04 | US-06-02 | Unknown-reference acknowledgement and safe logging | No phantom booking | T-06-02-01 | 2h | Returns 200 and logs |
| T-06-03-01 | US-06-03 | Confirmation transaction skeleton and conditional status transition | One-time transition | T-06-02-02 | 8h | Duplicate exits early |
| T-06-03-02 | US-06-03 | Atomic `$expr` seat increment and seat-number derivation | Allocated seats | T-06-03-01 | 8h | `seatsSold` never exceeds 100 |
| T-06-03-03 | US-06-03 | Ticket insert with unique `(scheduleId, seatNumber)` | Ticket set | T-06-03-02 | 6h | Duplicate seat insert fails |
| T-06-03-04 | US-06-03 | `paid_no_seats` and one refund obligation row | Visible obligation | T-06-03-02 | 6h | Amount equals payment |
| T-06-03-05 | US-06-03 | Subtasks: `ST-06-03-05-a` last-seat race; `ST-06-03-05-b` duplicate IPN; `ST-06-03-05-c` rollback on ticket failure | Recorded evidence | T-06-03-03, T-06-03-04 | 4h | All three pass twice |
| T-06-04-01 | US-06-04 | Return page with verifying state and polling hook | Verifying screen | T-06-03-01 | 6h | No success without IPN |
| T-06-04-02 | US-06-04 | Confirmation screen with tickets and copyable reference | Confirmation UI | T-06-04-01 | 6h | Reference and seats correct |
| T-06-04-03 | US-06-04 | Paid-no-seats, failed, and unverified states | Honest terminal screens | T-06-04-01 | 4h | Copy matches AC-P07-04 |
| T-06-05-01 | US-06-05 | Cleanup job for old `awaiting_payment` bookings, gated by O-03 | Optional job | T-05-01-01, D-P-03 | 4h | Confirmed rows untouched |
| T-06-05-02 | US-06-05 | Reconciliation scan for paid-without-seat | Admin-visible count | T-06-03-04 | 4h | Count matches refund queue |

---

### EP-07 — Admin Operations

**Epic ID:** EP-07
**Objective:** Give the platform owner user search and deactivation, all-booking oversight, count/audit views, and a manual refund-obligation queue.
**Business value:** Abuse can be stopped immediately, and money owed to a paid passenger is never buried.
**Related requirements:** `FR-ADM-01…09`, `FR-ADM-08*`, `FR-PAY-09/10*`, `BR-AUTHZ-04…06`, `D-05`.
**Exit criteria:** a non-admin cannot call any admin route; deactivation revokes a live session; every refund obligation is traceable to a completed or rejected resolution with evidence.

| Story | Epic | As a… I want… so that… | Priority | UC | AC refs | Depends | Pts |
|---|---|---|---|---|---|---|---|
| US-07-01 | EP-07 | As an admin, I want to search users and deactivate or reactivate non-admins, so that I can stop abuse immediately. | P0 | UC-A-01 | AC-A01-01…10 | US-02-03 | 8 |
| US-07-02 | EP-07 | As an admin, I want to review all bookings and platform counts, so that I can oversee sales. | P1 | UC-A-03 | AC-A03-01…05, AC-ADM-01/02 | US-07-01 | 5 |
| US-07-03 | EP-07 | As an admin, I want a refund queue with evidence-based resolution, so that paid-without-seat cases are cleared. | P0 | UC-S-03 | AC-S03-01…09 | US-06-03 | 5 |
| US-07-04 | EP-07 | As an admin, I want a back office for users, schedules, bookings, stations, and refunds, so that I can operate without database access. | P0 | UC-A-01…03, UC-S-03 | AC-A01-01, AC-A02-01, AC-A03-01, AC-S03-02 | US-07-02, US-07-03, US-03-05 | 8 |
| US-07-05 | EP-07 | As an admin, I want to promote a passenger to operator or admin, so that staff accounts exist without database access. | P0 | UC-A-04 | AC-A04-01…06 | US-07-01 | 3 |

**Story DoD:** all admin routes return 403 for other roles; deactivation is immediate; refund completion requires a provider reference.

| Task | Parent | Description | Expected output | Depends | Effort | DoD |
|---|---|---|---|---|---|---|
| T-07-01-01 | US-07-01 | User list with search, role/status filters, pagination | Admin list API | T-02-03-02 | 5h | Non-admin receives 403 |
| T-07-01-02 | US-07-01 | User detail with schedule and booking counts | Detail API | T-07-01-01 | 3h | Counts match data |
| T-07-01-03 | US-07-01 | Status toggle with self/admin guards | Deactivate/reactivate | T-07-01-02 | 4h | Target admin or self returns 403 |
| T-07-01-04 | US-07-01 | Audit write and live-session invalidation | Immediate revocation | T-07-01-03, T-02-03-02 | 4h | Old cookie fails |
| T-07-02-01 | US-07-02 | All-bookings list with passenger and schedule summary | Oversight API | T-05-02-01 | 5h | Filters work |
| T-07-02-02 | US-07-02 | Stats endpoint with counts | Overview data | T-07-02-01 | 3h | Counts match queries |
| T-07-02-03 | US-07-02 | Audit-log read endpoint | Append-only view | T-07-01-04 | 4h | Filters work |
| T-07-03-01 | US-07-03 | Refund queue list with status filter | Refund list API | T-06-03-04 | 4h | Non-admin 403 |
| T-07-03-02 | US-07-03 | Resolve endpoint with evidence and state transition | Completed/rejected resolution | T-07-03-01 | 5h | Booking updates only on completion |
| T-07-03-03 | US-07-03 | One-obligation and double-resolution guards | 409 on repeat | T-07-03-02 | 3h | G-06 risk documented |
| T-07-04-01 | US-07-04 | Admin layout, navigation, and role guard | Protected back office | US-02-05 | 4h | Unauthorised redirect |
| T-07-04-02 | US-07-04 | Users list and detail with confirm dialog | User admin screen | T-07-01-03 | 6h | Consequence copy shown |
| T-07-04-03 | US-07-04 | Bookings and overview screens | Oversight UI | T-07-02-02 | 4h | Counts and filters correct |
| T-07-04-04 | US-07-04 | Stations and refund queue screens | Supporting admin UI | T-03-01-03, T-07-03-02 | 6h | Refund evidence captured |
| T-07-05-01 | US-07-05 | Role promotion endpoint with passenger-only and self guards | `PATCH /api/admin/users/{id}/role` | T-07-04-02 | 4h | Non-passenger target returns 422; self returns 403 |
| T-07-05-02 | US-07-05 | Audit the role change and confirm it applies without re-login | Immediate effect + audit row | T-07-05-01, T-07-01-04 | 3h | AC-A04-03 and AC-A04-06 pass |

### EP-08 — Security & Reliability

**Epic ID:** EP-08
**Objective:** Enforce hand-written validation at every boundary, add rate limits and origin checks, define failure recovery for DB/provider outages, and run the manual money-path verification.
**Business value:** Prevents invalid writes, credential abuse, and the two failure classes that would cost money: oversell and paid-without-seat.
**Related requirements:** `NFR-SEC-01…10`, `NFR-REL-01…07`, `NFR-AVAIL-01…04`, `NFR-MAINT-04/07`.
**Exit criteria:** every P0 validation boundary is guarded; limits return 429; a DB or provider outage leaves no partial state; the eight-check manual pass is recorded.

| Story | Epic | As a… I want… so that… | Priority | UC | AC refs | Depends | Pts |
|---|---|---|---|---|---|---|---|
| US-08-01 | EP-08 | As a developer, I want hand-written validation guards at every boundary, so that invalid input never reaches a service. | P0 | — | AC-G-05, AC-P01-05, AC-P05-04, AC-O01-03 | US-01-01 | 5 |
| US-08-02 | EP-08 | As a platform owner, I want rate limits, origin checks, headers, and safe logs, so that the MVP resists common abuse. | P1 | — | AC-G-08…10, AC-P02-06, AC-P06-09 | US-02-03 | 5 |
| US-08-03 | EP-08 | As a developer, I want explicit DB and provider failure handling, so that partial or corrupt state is impossible. | P0 | — | AC-F-01…06, AC-G-03 | US-06-03, US-07-01 | 5 |
| US-08-04 | EP-08 | As a QA engineer, I want a repeatable manual verification pass, so that money and seat paths are proven before release. | P0 | — | AC-F-07, all P0 AC | US-06-04, US-07-04 | 5 |

**Story DoD:** recorded evidence per check, including a repeated concurrency run; no P0 AC left unverified.

| Task | Parent | Description | Expected output | Depends | Effort | DoD |
|---|---|---|---|---|---|---|
| T-08-01-01 | US-08-01 | Define the validation helper contract and error mapping | Shared validation pattern | T-01-01-02 | 4h | `ok/value` and `ok/errors` shapes work |
| T-08-01-02 | US-08-01 | Guards for auth, booking, schedule, payment, station, admin | Boundary guards | T-08-01-01 | 6h | Each boundary rejects its edge case |
| T-08-01-03 | US-08-01 | Boundary fixture checks from AC §1.3 | Recorded results | T-08-01-02 | 2h | All fixtures pass |
| T-08-02-01 | US-08-02 | Rate limits per route class | 429 responses | T-02-02-01 | 4h | Thresholds match AC-G-09 |
| T-08-02-02 | US-08-02 | Origin/CSRF checks, security headers, cookie flags | Hardened requests | T-01-05-03 | 4h | Foreign origin rejected |
| T-08-02-03 | US-08-02 | Log redaction and error-leak audit | Safe logs and errors | T-01-04-02 | 4h | No secret or stack trace |
| T-08-03-01 | US-08-03 | DB outage handling and health degradation | Explicit 5xx, no partial write | T-01-04-03 | 3h | Outage drill recorded |
| T-08-03-02 | US-08-03 | Provider outage, retry, and no-partial-write handling | Recoverable payment failure | T-06-01-04 | 4h | Existing bookings intact |
| T-08-03-03 | US-08-03 | Transaction failure and retry verification | Atomic confirmation evidence | T-06-03-05 | 3h | No orphan tickets |
| T-08-03-04 | US-08-03 | Timezone and clock consistency checks | Dhaka/UTC evidence | T-04-01-01 | 2h | Day-boundary search correct |
| T-08-04-01 | US-08-04 | Run the eight money/seat checks twice | Signed checklist | T-08-03-03 | 5h | All eight pass on repeat |
| T-08-04-02 | US-08-04 | Walk the P0 acceptance criteria | Defect list and pass record | T-07-04-04 | 5h | Every P0 has a result |
| T-08-04-03 | US-08-04 | Record evidence and file defects | Traceable QA record | T-08-04-02 | 2h | Build SHA and timestamp recorded |
| T-08-04-04 | US-08-04 | Measure LCP at 360 px on search and results | Performance evidence | T-04-04-02 | 1h | Result recorded against NFR-PERF-03 |
| T-08-04-05 | US-08-04 | Keyboard and contrast pass on the booking loop | Accessibility evidence | T-07-04-04 | 2h | Blocking issues filed |

---

### EP-09 — Release

**Epic ID:** EP-09
**Objective:** Seed deterministic demo data, deploy both apps to Vercel against Atlas and SSLCommerz sandbox, and document the runbook and final traceability.
**Business value:** Converts a working local build into a reproducible, demonstrable release.
**Related requirements:** `NFR-MAINT-01/05`, `NFR-AVAIL-01`, `NFR-USE-03`, `NFR-MAINT-04`.
**Exit criteria:** a fresh environment can be seeded, deployed, and demoed using only the README and runbook; the release gate in AC §11 is met.

| Story | Epic | As a… I want… so that… | Priority | UC | AC refs | Depends | Pts |
|---|---|---|---|---|---|---|---|
| US-09-01 | EP-09 | As a developer, I want deterministic seed data and admin bootstrap, so that demos and manual tests start from a known state. | P1 | — | AC-F-07, AC-P03-01 | US-03-02, US-02-04 | 3 |
| US-09-02 | EP-09 | As a developer, I want a production deployment with Atlas and SSLCommerz sandbox, so that the MVP is publicly demonstrable. | P0 | — | AC-F-01, AC-F-02, AC-S02-01 | US-09-01, US-08-04 | 5 |
| US-09-03 | EP-09 | As a maintainer, I want a runbook and final traceability audit, so that the release is reproducible and defensible. | P1 | — | NFR-MAINT-01, AC §11 | US-09-02 | 3 |

**Story DoD:** deployed smoke test passes; rollback and refund procedures are written; traceability has no orphan story.

| Task | Parent | Description | Expected output | Depends | Effort | DoD |
|---|---|---|---|---|---|---|
| T-09-01-01 | US-09-01 | Seed stations, users, schedules, and bookings | Repeatable seed script | US-03-02 | 4h | Rerun is idempotent |
| T-09-01-02 | US-09-01 | Admin bootstrap and reset instructions | Documented bootstrap | T-02-04-01 | 4h | Fresh DB reaches demo state |
| T-09-02-01 | US-09-02 | Production Atlas database, validators, indexes | Live database | T-01-03-03, T-09-01-01 | 3h | Health check passes |
| T-09-02-02 | US-09-02 | Vercel production envs, proxy, domains | Live frontend/backend | T-01-05-03 | 4h | Cookie auth works in production |
| T-09-02-03 | US-09-02 | SSLCommerz sandbox IPN URL and test payment | Verified sandbox loop | T-06-03-05 | 3h | One confirmed booking and tickets |
| T-09-03-01 | US-09-03 | Runbook: deploy, rollback, refund, incident | Operational document | T-09-02-02 | 4h | A second person could follow it |
| T-09-03-02 | US-09-03 | README, demo script, traceability audit | Release documentation | T-09-02-03 | 4h | No orphan requirement or story |

---

### Critical subtasks (cross-epic)

| Subtask | Parent task | Description | Expected output | Depends | Effort | DoD |
|---|---|---|---|---|---|---|
| ST-05-01-05-a | T-05-01-05 | Verify persisted booking shape matches the validator | Valid booking document | T-05-01-01 | 1h | Invalid shape rejected |
| ST-05-01-05-b | T-05-01-05 | Prove fare is snapshotted after a schedule edit | Unchanged booking total | T-05-01-01 | 1h | AC-P05-10 passes |
| ST-05-01-05-c | T-05-01-05 | Prove reference uniqueness under repeated creates | No duplicate reference | T-05-01-01 | 1h | 1,000-row check passes |
| ST-06-03-05-a | T-06-03-05 | Race two payments for the last seat | One confirmed, one refund | T-06-03-02 | 2h | Repeated twice with same result |
| ST-06-03-05-b | T-06-03-05 | Deliver the same IPN twice | One ticket set | T-06-03-03 | 1h | No duplicate seats |
| ST-06-03-05-c | T-06-03-05 | Abort ticket insert mid-transaction | No seat increment, no tickets | T-06-03-03 | 1h | Rollback verified |

## 5. Backlog summary

| Epic | Stories | Points | P0 stories | P1 stories |
|---|---|---|---|---|
| EP-01 Platform Foundation | 5 | 16 | 5 | 0 |
| EP-02 Identity & Access | 5 | 20 | 5 | 0 |
| EP-03 Stations & Inventory | 5 | 29 | 4 | 1 |
| EP-04 Discovery | 4 | 18 | 3 | 1 |
| EP-05 Booking Intent | 4 | 26 | 4 | 0 |
| EP-06 Payments & Confirmation | 5 | 40 | 4 | 1 |
| EP-07 Admin Operations | 4 | 26 | 3 | 1 |
| EP-08 Security & Reliability | 4 | 20 | 3 | 1 |
| EP-09 Release | 3 | 11 | 1 | 2 |
| **Total** | **39** | **206** | **32** | **7** |

## 6. Prioritisation (MoSCoW)

### Must Have — current release

`US-01-01…05`, `US-02-01…05`, `US-03-01/02/04/05`, `US-04-01/02/04`, `US-05-01…04`, `US-06-01…04`, `US-07-01/03/04`, `US-08-01/03/04`, `US-09-02`.

These deliver the paid booking loop, the supply path, and the minimum controls that prevent oversell or hidden money.

### Should Have — current release if velocity allows

`US-03-03` (P1 occupancy), `US-04-03` (P1 browse), `US-06-05` (cleanup, decision-gated), `US-07-02` (P1 oversight), `US-08-02` (hardening), `US-09-01/03` (seed and runbook).

### Could Have — defer without breaking the loop

- Print stylesheet refinement beyond the basic ticket layout.
- Route/train browse pages if search alone is sufficient.
- Admin user detail counts and filters beyond the core list.
- Availability band display (`O-04`) instead of an exact number.
- A second admin approver for refunds (`Q-02`).

### Won't Have — this release

Cancellation execution, automatic refunds, refund policy tiers, email/SMS, verification, password reset, waitlist, per-person caps, seat maps/classes, multi-leg or round trips, analytics, public lookup by reference, operator payouts, multi-currency, mobile apps, social login, i18n.

> **Do not schedule Won't Have items.** `UC-P-09` is tested only as `501`; `UC-S-03` is limited to the manual ledger.

## 7. Dependency graph

```mermaid
flowchart TD
    F[EP-01 Foundation] --> A[EP-02 Auth]
    A --> I[EP-03 Inventory]
    I --> D[EP-04 Discovery]
    D --> B[EP-05 Booking]
    B --> P[EP-06 Payment session]
    P --> V[EP-06 IPN verification]
    V --> C[EP-06 Allocation & tickets]
    C --> T[EP-06 Confirmation UI]
    A --> AD[EP-07 Admin users]
    AD --> AO[EP-07 Oversight]
    C --> R[EP-07 Refund queue]
    AO --> UI[EP-07 Admin UI]
    R --> UI
    T --> QA[EP-08 Manual QA]
    UI --> QA
    QA --> DEP[EP-09 Deployment]
```

**Critical path:** `F → A → I → D → B → P → V → C → T → QA → DEP`.

**Parallel opportunities:** admin user management can start after auth; operator UI can overlap search API work; documentation/runbook can start once the API contract is frozen.

## 8. Planning risks and decisions required

| ID | Risk / decision | Impact | Proposed handling | Owner |
|---|---|---|---|---|
| D-P-01 | `09-security-failure-scenarios.md` is missing | Security stories have no scenario source | Approve derivation from NFRs and AC §8, or write the doc before Sprint 4 | Product owner |
| D-P-02 | `O-02` refund SLA undefined | No target for clearing obligations | Keep queue visible; no SLA claim in UI | Product owner |
| D-P-03 | `O-03` abandoned retention undefined | `US-06-05` cannot be finalised | Default: retain rows, mark `abandoned` after an agreed age; do not delete | Product owner |
| D-P-04 | `OD-04` operator deactivation vs inventory | `US-07-01` cannot promise inventory behaviour | Deactivate account access; leave schedules/tickets untouched until decided | Product owner |
| D-P-05 | `G-07` paid IPN for `failed/abandoned` | Money may be held without a ledger row | Resolve before Sprint 7; otherwise block release | Product owner + payments |
| D-P-06 | `G-13` `mismatch` consequence | Money may be held without a refund obligation | Define mismatch handling before Sprint 7 | Product owner + payments |
| D-P-07 | `G-03` admin-created schedule ownership | Admin inventory has no owner | Require an `operatorId` selector or forbid admin creation | Product owner |
| D-P-08 | SSLCommerz sandbox credentials | Sprint 6 cannot start | Provision by end of Sprint 5; otherwise shift S6–S7 | Developer |
| D-P-09 | Atlas/Vercel accounts and domain | Preview auth and deployment blocked | Provision in Sprint 0 | Developer |
| D-P-10 | No team size or deadline | Timeline is relative only | Use sprint sequence and scenario ranges in `12` | Stakeholder |
| D-P-11 | Document numbering collisions | Links and traceability are ambiguous | Apply the renumbering map in `13` §9 | Maintainer |
| D-P-12 | Manual testing only | Regression risk on money paths | Mandatory eight-check pass each deploy; consider CI test restoration later | Maintainer |

## 9. Duplicate and overlapping work

| Overlap | Tasks | Resolution |
|---|---|---|
| Availability logic | `T-04-01-02`, `T-04-02-02`, `T-05-01-02`, `T-06-03-02` | One shared read helper and one allocation guard; do not fork the formula |
| Schedule authoring | `T-03-02-*`, `T-03-05-*`, `T-07-04-*` | API first; operator and admin UIs share form components |
| User status | `T-07-01-03`, `T-07-04-02` | One toggle endpoint and one dialog component |
| Refund state | `T-06-03-04`, `T-07-03-02`, `T-07-04-04` | Ledger row is the single source; UI reads, never mutates locally |
| Final-sale copy | `T-04-04-04`, `T-05-03-03`, `T-06-04-02` | One shared copy constant |
| Booking status display | `T-05-04-01`, `T-06-04-03` | One status-badge component covering all seven statuses |

## 10. Definition of Ready

A story enters a sprint only when: its AC references exist; cross-sprint dependencies are merged; same-sprint dependencies have an explicit earlier task order and a frozen contract; external credentials exist; the API contract is stable; the test fixture is defined; and no open decision blocks the outcome.

