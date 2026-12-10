# 14 — Design & Build Prompt Playbook

**Project:** Railway Ticket Booking System
**Status:** Working document · 2026-12-06
**Purpose:** a copy-paste sequence of prompts for designing and building the application with OpenCode, one approved step at a time.
**Sources:** [`01`](01-problem-discovery.md) · [`02`](02-requirements.md) · [`03`](03-use-cases-business-rules.md) · [`04-AC`](04-acceptance-criteria.md) · [`04-UI`](04-ui-ux-wireframes.md) · [`05`](05-system-architecture.md) · [`06`](06-database-design.md) · [`06-no-holds`](06-mongodb-no-holds.md) · [`07-API`](07-api-contracts.md) · [`07-tech-stack`](07-tech-stack.md) · [`10`](10-product-backlog.md) · [`11`](11-sprint-plan.md) · [`12`](12-execution-timeline.md) · [`13`](13-requirements-traceability.md)

> This file adds no requirements. Every prompt points back to the approved documents and repeats their constraints rather than redefining them.

---

## 1. How to use this playbook

1. Run **one step per session**. Do not paste the next prompt until the current step is reviewed and approved.
2. Use the agent named for the step:
   - **planner** for design and planning prompts (D-series)
   - **developer** for build prompts (S-series)
   - **tester** for verification prompts (V-series)
   - **reviewer** for a read-only pass before merging or closing a sprint
3. Prepend the wrapper in §1.1 to every prompt unless the prompt already contains it.
4. Treat each step's **Gate** as a hard stop. If the gate fails, stop and report — do not continue to the next step.
5. The application is **not scaffolded**. Nothing in §4 may run until you explicitly approve scaffolding and choose a package manager.

### 1.1 Standard prompt wrapper

Paste this above the step prompt:

```text
You are working in the Railway Ticket Booking System repository.

Before doing anything:
1. Read AGENTS.md.
2. Read the documents named in this step.
3. Inspect git status and the files you intend to touch.

Rules:
- Follow the approved stack in docs/07-tech-stack.md exactly. Do not add,
  substitute, or upgrade a library without my approval.
- Do not invent requirements, fields, statuses, endpoints, or business rules.
  If something is missing or contradictory, stop and ask.
- Do not change approved decisions as part of this step.
- Do not commit, push, or tag.
- Keep scope to this step only.

When finished, report: files changed, commands run with results, manual checks
performed, what you could not verify, and any open decision.
```

### 1.2 Agent routing

| Phase | Steps | Agent | Why |
|---|---|---|---|
| Design | D1–D7 | `planner` | Read-only planning, writes only `docs/` |
| Build | S0–S10 | `developer` | One approved task at a time |
| Verification | V1–V4 | `tester` | Manual QA, no production edits |
| Review | After each build step | `reviewer` | Read-only findings with line references |

### 1.3 Prompt hygiene

- Name the step ID (`D3`, `S7`, …) so scope is unambiguous.
- List the exact docs to read; do not rely on the agent finding them.
- State what is **out of scope** as clearly as what is in scope.
- Require evidence, not claims: commands run, results observed, screens checked.
- End every prompt with the stop conditions for that step.

---

## 2. Gate zero — decisions required before design starts

Do not start D2–D7 for an area that depends on an unresolved decision. Ask for a decision instead; the agent must not guess.

| Decision | Blocks | Needed answer |
|---|---|---|
| `G-07` | S7 IPN handling | What happens when a valid IPN arrives for a `failed` or `abandoned` booking? |
| `G-13` | S7 mismatch path | Is a payment `mismatch` refunded, held, or left unresolved? |
| `O-02` | S8 refund queue | Refund SLA shown to passengers and admins |
| `O-03` | S8 cleanup | Retention period for `awaiting_payment` and `failed` bookings |
| `O-04` | D5, S4 | Exact seat count or banded availability in search results |
| `OD-04` | S3, S9 | What happens to inventory when an operator is deactivated |
| `Q-01` | S5 | Is a purchaser phone number required? |
| `UX-Q2` | S5 | How are duplicate travellers in one booking handled? |
| Missing `09` | D7 | Approve deriving security design from NFRs and AC §8, or write the document first |
| Package manager | S0 | npm, pnpm, or yarn |
| Branch strategy | S0 | Continue on `main` or use feature branches |

**Prompt for any gate:**

```text
List every open decision that blocks this step, from docs/13 §7 and AGENTS.md §8.
For each, state the exact question, the documents involved, and the consequence
of choosing each option. Do not recommend silently; present the options and
wait for my decision.
```

---

## 3. Design phase (D1–D7)

> Design prompts produce or confirm documentation only. They must not write application code, scaffold projects, or install packages.

### D1 — Design brief and scope lock

**Agent:** planner
**Read:** `AGENTS.md`, `docs/01`, `docs/02`, `docs/10` §5–6, `docs/13` §7

```text
Produce a one-page design brief for the Railway Ticket Booking System.

Include: users and roles, the end-to-end booking loop, what is in the MVP, what
is explicitly out of scope, the five most important invariants, and the open
decisions that affect design.

Cite the document and section for every claim. Do not add new scope. Do not
write code. Flag anything the documents contradict instead of choosing a side.
```

**Output:** brief in chat or a new section in `docs/14` if I ask for it.
**Gate:** every claim traceable; no unresolved scope invented.

---

### D2 — Architecture confirmation

**Agent:** planner
**Read:** `docs/05`, `docs/07-tech-stack`, `docs/07-API`, `docs/13` §7

```text
Audit the system architecture against the canonical stack.

Confirm: Next.js frontend and Express backend as separate Vercel deployments,
same-origin /api/* proxy for better-auth cookies, MongoDB Atlas with the official
Node driver, hand-written validators, and SSLCommerz sandbox.

Check docs/05 §3-§15 for drift from docs/06 and docs/07: diagrams, collection
names, status names, indexes, auth flow, payment flow, deployment, and risks.
Report any remaining mismatch with an exact section reference. Do not rewrite
the architecture in this step; produce a short correction plan.
```

**Output:** gap list plus correction plan.
**Gate:** architecture matches `07-tech-stack`; any drift identified, not silently changed.

---

### D3 — Data model and allocation design

**Agent:** planner
**Read:** `docs/06-database-design`, `docs/06-mongodb-no-holds`, `docs/13` §7

```text
Explain the approved data model as an implementation plan.

For each collection: purpose, key fields, indexes, and the $jsonSchema rules
that matter for security or money. Then walk the atomic seat allocation step by
step: the query, the $expr guard, the unique (scheduleId, seatNumber) index, and
why seatsSold can never exceed seatsTotal.

Call out the transaction boundary for confirmation and every place idempotency
is enforced (providerTxnId, validated payment per booking, refund row).

List contradictions or gaps you find. Do not write code or change the schema.
```

**Output:** implementation-ready model notes.
**Gate:** every invariant has an enforcement mechanism; no new fields invented.

---

### D4 — API surface freeze

**Agent:** planner
**Read:** `docs/07-API`, `docs/03`, `docs/04-AC`, `docs/13`

```text
Build the API freeze sheet for the MVP.

For each endpoint: method, path, auth requirement, ownership rule, request
fields, response shape, status codes, and the acceptance criteria it satisfies.

Group by area (auth, stations, schedules, search, bookings, payments, admin).
Mark any endpoint whose behaviour depends on an open decision, and mark the
cancellation endpoint as deferred/501.

Do not add endpoints. Do not write code.
```

**Output:** freeze sheet suitable for implementation.
**Gate:** endpoint count matches `07-API`; no invented endpoint; open-decision endpoints flagged.

---

### D5 — UX flows and visual direction

**Agent:** planner
**Read:** `docs/04-UI`, `docs/01`, `docs/04-AC`, `docs/07-tech-stack`

```text
Load the frontend-design skill before answering.

Define the visual direction for the product: a calm, trustworthy public booking
experience and a dense, legible operator/admin back office. Propose typography,
colour roles, spacing scale, radius, elevation, and the shadcn/ui primitives to
use for each pattern.

Then map the primary flows: search → schedule → checkout → payment → confirmation,
and operator schedule management, and admin refund handling.

Constraints: mobile-first at 360px, Bangladesh/BDT/Asia/Dhaka context, no
countdown or hold language anywhere, accessible focus states, and no component
library beyond shadcn/ui. Do not write application code.
```

**Output:** visual direction plus flow map.
**Gate:** every screen in `04-UI` is reachable; no hold language; stack-compliant components only.

---

### D6 — Screen and component specifications

**Agent:** planner
**Read:** `docs/04-UI`, `docs/04-AC`, `docs/07-API`

```text
Turn the wireframes into build-ready screen specs.

For each screen: route, purpose, data required, actions, empty/loading/error
states, permission rules, and the acceptance criteria it proves. List the shared
components with their props and states.

Mark screens that depend on an open decision (exact vs banded availability,
duplicate travellers, purchaser phone).

Do not write application code.
```

**Output:** screen spec table per route.
**Gate:** no screen invents data; states cover failure paths.

---

### D7 — Security and failure design

**Agent:** planner
**Read:** `docs/02` NFRs, `docs/04-AC` §8, `docs/07-API` error table, `AGENTS.md` §8

```text
docs/09-security-failure-scenarios.md does not exist; this is recorded as gap
I-01. Do not create it without approval.

Instead, derive a security and failure-design checklist from the NFRs,
acceptance criteria §8, and the API error contract. Cover authentication and
session invalidation, authorisation and ownership, input validation, rate
limits, origin checks, secrets handling, payment callback verification,
database and provider outages, and partial-write prevention.

For each item: threat, control, where it is enforced, and the acceptance
criterion that proves it. End by asking whether to formalise this as docs/09.
```

**Output:** derived checklist plus an explicit approval question.
**Gate:** no invented security requirement; document decision recorded.

---

## 4. Build phase (S0–S10)

> **Do not start S0 until the user approves scaffolding and names a package manager.** Every build prompt assumes one sprint, not one story, unless stated otherwise.

### S0 — Walking Skeleton

**Agent:** developer
**Read:** `docs/11` §Sprint 0, `docs/10` EP-01 and `US-08-01`, `docs/05`, `docs/06`, `docs/07-API` health/error envelope, `docs/07-tech-stack` §5–6

```text
Implement Sprint 0 only: US-01-01 through US-01-05 and US-08-01.

Before coding, confirm the package manager and ask me to approve scaffolding.

Deliver: Next.js + TypeScript frontend, Express + TypeScript backend, pooled
Atlas connection, $jsonSchema validators for every collection in
docs/06-database-design, indexes, standard error envelope, request IDs, logs,
/api/health, /api/* proxy, and hand-written validation helpers.

Do not implement auth, stations, schedules, bookings, or payments. Do not add a
library outside the approved stack. Do not commit.

Verify: health reports DB status; invalid documents are rejected; 400/401/404/
422/500 use the envelope; proxy cookie survives; logs contain no secret.
```

**Gate:** deployed preview serves both apps; CI blocks a type error; no secret committed.

---

### S1 — Identity

**Agent:** developer
**Read:** `docs/11` §Sprint 1, `docs/10` EP-02, `docs/07-API` auth routes, `docs/04-AC` AC-P01/AC-P02

```text
Implement Sprint 1 only: US-02-01 through US-02-05.

Mount better-auth with cookie sessions. Add passenger-only registration,
login, logout, session lookup, generic credential errors, RBAC middleware,
ownership helpers, active-account checks, a seeded admin, and admin-only role
promotion. Build the `/sign-in` and `/sign-up` screens with role-aware
navigation.

Do not add password recovery, email verification, or JWT. Do not commit.

Verify manually: duplicate email, case normalisation, 7/8-character password,
admin sign-up rejected, wrong password vs unknown email, logout replay,
deactivation replay with an old cookie, deep-link return after login.
```

**Gate:** AC-P01/AC-P02 pass; a deactivated cookie returns 401; no recovery flow exists.

---

### S2 — Inventory Core

**Agent:** developer
**Read:** `docs/11` §Sprint 2, `docs/10` EP-03 `US-03-01…03`, `docs/06`, `docs/07-API` stations/schedules

```text
Implement Sprint 2 only: US-03-01, US-03-02, US-03-03.

Add station create/edit with immutable code and unique constraint, public
station read, schedule create/edit, forced seatsTotal = 100, fare and time
validation, occupancy list, and date filters.

Enforce operator ownership on writes. Ignore any client-supplied capacity.
Confirmed seats, not awaiting_payment bookings, drive occupancy.

Do not build operator UI yet. Do not commit.

Verify: station code boundaries, duplicate code, in-use deactivation,
arrival <= departure, past departure, fare 0/1, origin = destination, capacity
injection, cross-operator 404.
```

**Gate:** AC-STN and AC-O01 pass; client capacity ignored.

---

### S3 — Operator Experience

**Agent:** developer
**Read:** `docs/11` §Sprint 3, `docs/10` `US-03-04/05`, `US-04-02/03`, `docs/04-UI`, `docs/07-API`

```text
Implement Sprint 3 only: US-03-04, US-03-05, US-04-02, US-04-03.

Build the schedule status toggle, admin all-schedules read, operator dashboard,
create/edit form, deactivate dialog, schedule detail, availability endpoint with
advisory: true, and routes/trains read endpoints.

Keep the API ahead of the UI within this sprint. Availability copy must never
imply a hold. Do not commit.

Verify: deactivate/reactivate, idempotence, departed edit rejection, operator B
access, availability at 0/1/100, sold-out display, route/train aggregation.
```

**Gate:** AC-O03 and AC-A02 read paths pass; deactivation hides future sales but keeps confirmed tickets.

---

### S4 — Public Discovery

**Agent:** developer
**Read:** `docs/11` §Sprint 4, `docs/10` `US-04-01/04`, `US-08-02`, `docs/04-UI`, `docs/07-API`

```text
Implement Sprint 4 only: US-04-01, US-04-04, US-08-02.

Build public search (origin, destination, Dhaka-day date boundaries, exact pair
filter, sorting, sold-out flag), the search UI with results and empty/loading/
error states, the policy page, rate limits, origin checks, and security headers.

A visitor must never need a session. No countdown or hold language. Reuse the
shared availability helper from S3; do not duplicate it.

Do not commit.

Verify: origin = destination, past date, today's past departures, 00:00 and
23:59 Dhaka, empty result, sold out, invalid ObjectId, 429 on auth and search,
foreign origin, 360px layout.
```

**Gate:** AC-P03 passes; sold-out rows visible but disabled.

---

### S5 — Booking Intent

**Agent:** developer
**Read:** `docs/11` §Sprint 5, `docs/10` EP-05, `docs/06-mongodb-no-holds`, `docs/07-API` bookings

```text
Implement Sprint 5 only: US-05-01, US-05-02, US-05-03.

Create bookings as awaiting_payment with a unique reference and fare snapshot.
Validate traveller count, age, and quantity. Re-check availability as advisory
only. Reuse the S4 rate-limit guard. Add booking list/detail with ownership,
the checkout screen, and the final-sale notice.

Hard invariant: creating a booking must not change seatsSold and must not create
a ticket. Do not add seat holds, expiry sweeps, or countdowns. Do not commit.

Verify: traveller count mismatch, age 0/1/120/121, quantity 0/1/100/101,
insufficient seats, inactive/departed schedule, cross-passenger access,
concurrent creation on the last seat, duplicate reference.
```

**Gate:** AC-P05/AC-P08 pass; `seatsSold` unchanged after creation; no ticket exists.

---

### S6 — Payment Start and Admin Users

**Agent:** developer
**Read:** `docs/11` §Sprint 6, `docs/10` `US-05-04`, `US-06-01`, `US-07-01`, `docs/07-API` payments/admin

```text
Implement Sprint 6 only: US-05-04, US-06-01, US-07-01.

Build the passenger bookings dashboard, SSLCommerz sandbox session creation with
the server-derived amount, BOOKING_NOT_PAYABLE and duplicate guards, provider
outage mapping, admin user list/detail/status, audit rows, and live-session
invalidation on deactivation.

Never accept a client-supplied amount. Never handle or log card data. An admin
must not deactivate self or another admin. Do not commit.

Verify: client amount ignored, confirmed booking 409, duplicate validated
payment 409, provider down 502 with retry, admin/self guard, idempotent status
toggle, audit row, old-cookie replay.
```

**Gate:** AC-P06-01…09 except confirmation and AC-A01 pass; no card field exists in the app.

---

### S7 — Verified Confirmation (highest risk)

**Agent:** developer
**Read:** `docs/11` §Sprint 7, `docs/10` `US-06-02/03`, `docs/06-database-design` allocation and transaction, `docs/07-API` IPN, `docs/07-tech-stack` §5

```text
Implement Sprint 7 only: US-06-02 and US-06-03.

Build the IPN route with server-side val_id, reference, and amount verification;
the payment state machine; duplicate and unknown-reference handling; the
confirmation transaction; atomic seat increment; unique seat numbering; ticket
issuance; paid_no_seats; and a single manual_pending refund row.

Do not fake confirmation, skip verification, or issue seats outside the atomic
allocation rule. Do not commit.

Run the eight money/seat checks in docs/07-tech-stack §5 twice, including a
last-seat race, duplicate IPN, amount mismatch, invalid signature, rollback
injection, and capacity 99 + 2.

If G-07 or G-13 is unresolved, stop before implementing that branch and ask.
```

**Gate:** `seatsSold` never exceeds 100; duplicate IPN changes nothing; ticket failure rolls back the seat increment.

---

### S8 — Confirmation UX and Oversight

**Agent:** developer
**Read:** `docs/11` §Sprint 8, `docs/10` `US-06-04/05`, `US-07-02/03`, `docs/04-AC` AC-P07/AC-S03

```text
Implement Sprint 8 only: US-06-04, US-07-02, US-07-03, US-06-05.

Build the verifying/polling return page, confirmation and ticket screen,
paid-no-seats/failed/unverified states, admin bookings list, stats, audit read,
refund queue, completion with provider reference, and the optional cleanup job.

Success must be unreachable without a verified IPN. Refund completion requires
evidence, and double resolution returns 409.

If O-03 is unresolved, descope US-06-05 and keep the no-hold invariant; do not
invent a retention period. If O-02 is unresolved, show no SLA promise.

Do not commit.
```

**Gate:** AC-P07/AC-S03 pass; cleanup never touches confirmed bookings.

---

### S9 — Back Office and Hardening

**Agent:** developer
**Read:** `docs/11` §Sprint 9, `docs/10` `US-07-04`, `US-08-03`, `US-09-01`

```text
Implement Sprint 9 only: US-07-04, US-08-03, US-09-01.

Build the admin layout and screens for users, schedules, bookings, stations, and
refunds. Add DB outage handling, provider outage handling, transaction-failure
verification, timezone checks, and deterministic idempotent seed data.

Non-admins must be redirected. Seed data must be clearly separated from
production behaviour. Do not commit.

Verify: admin navigation, deactivation dialog, refund evidence, station admin,
DB stop/start, provider stop/start, aborted transaction, Dhaka day boundary,
seed rerun.
```

**Gate:** AC-A01/A02/A03 UI paths pass; fresh database reaches demo state.

---

### S10 — Release Candidate

**Agent:** developer
**Read:** `docs/11` §Sprint 10, `docs/10` `US-08-04`, `US-09-02`, `US-09-03`, `docs/04-AC` §11

```text
Prepare the release candidate: US-08-04, US-09-02, US-09-03.

Produce the manual verification record, deploy frontend and backend to Vercel
with production Atlas and SSLCommerz sandbox, run a live sandbox payment, and
write the README, runbook, demo script, and final traceability audit.

Do not mark the release ready while G-07 or G-13 is open. Do not commit without
my approval.

Report: deployment URLs, every check run with its result, and any P0 criterion
without evidence.
```

**Gate:** AC §11 met; eight money checks pass on the deployed build; no P0 gap open.

---

## 5. Verification phase (V1–V4)

### V1 — Money and seat verification

**Agent:** tester
**Read:** `docs/07-tech-stack` §5, `docs/04-AC` AC-S02/AC-S03, `docs/06`

```text
Run the eight money/seat checks against the current build and record evidence
for each: setup, steps, expected, actual, Pass/Fail.

Cover the last-seat race, duplicate IPN, amount mismatch, cross-operator access,
cross-passenger booking access, deactivated operator with an old cookie,
sold-out search display, and provider cancellation.

Do not modify production code. Report failures first with exact reproduction
steps and observed state (seatsSold, booking status, payment rows, refund rows).
```

**Gate:** all eight pass, or every failure has a reproduction and a blocking severity.

---

### V2 — Acceptance walkthrough

**Agent:** tester
**Read:** `docs/04-AC`, `docs/11` sprint DoD

```text
Derive a manual scenario list from the P0 acceptance criteria for the sprint
under test. For each: ID, source criterion, preconditions, steps, expected
result, actual result, and Pass/Fail/Blocked.

Report coverage gaps and any criterion that cannot be tested with the current
build. Do not weaken a criterion to match observed behaviour.
```

**Gate:** every P0 criterion for the sprint has a recorded result.

---

### V3 — Traceability sync

**Agent:** planner
**Read:** `docs/13`, `docs/10`, `docs/11`, current code state

```text
Audit traceability after the completed sprint.

For each delivered story, confirm it maps to requirements, use cases,
acceptance criteria, tasks, sprint, and milestone. List orphan stories, untested
criteria, and references that no longer match the implementation.

Propose corrections as a reviewable diff description. Do not rewrite approved
requirements to fit the code.
```

**Gate:** no untraceable delivered work; gaps recorded, not hidden.

---

### V4 — Deployment and runbook

**Agent:** developer
**Read:** `docs/12`, `docs/11` §Sprint 10, `docs/07-tech-stack`

```text
Deploy the release candidate and write the operator runbook.

Include environment variable names (never values), Atlas and Vercel setup,
SSLCommerz sandbox configuration, IPN URL requirements, health verification,
rollback steps, the admin bootstrap procedure, and the manual smoke test.

Confirm no secret is committed and no real card data can reach the app. Do not
commit or push without my approval.
```

**Gate:** a second person could reproduce the deployment from the runbook; rollback documented.

---

## 6. Step index

| Step | Focus | Agent | Depends on |
|---|---|---|---|
| Gate 0 | Open decisions | planner | — |
| D1 | Design brief | planner | Gate 0 |
| D2 | Architecture audit | planner | Gate 0 |
| D3 | Data model | planner | D2 |
| D4 | API freeze | planner | D3 |
| D5 | UX and visual direction | planner | D1, D4 |
| D6 | Screen specs | planner | D5 |
| D7 | Security checklist | planner | Gate 0 |
| S0 | Walking skeleton | developer | D2, D3, D4, approval to scaffold |
| S1 | Identity | developer | S0 |
| S2 | Inventory core | developer | S1 |
| S3 | Operator experience | developer | S2 |
| S4 | Public discovery | developer | S3 |
| S5 | Booking intent | developer | S4 |
| S6 | Payment start and admin users | developer | S5 |
| S7 | Verified confirmation | developer | S6, `G-07`, `G-13` |
| S8 | Confirmation UX and oversight | developer | S7, `O-02`, `O-03` |
| S9 | Back office and hardening | developer | S8 |
| S10 | Release candidate | developer | S9, all P0 |
| V1 | Money and seat checks | tester | S7, S8, S10 |
| V2 | Acceptance walkthrough | tester | each sprint |
| V3 | Traceability sync | planner | each sprint |
| V4 | Deployment and runbook | developer | S10 |

---

## 7. Anti-patterns to reject

| Anti-pattern | Why it breaks this project |
|---|---|
| Adding a validation library "for convenience" | Hand-written validators are an approved decision |
| Adding a seat hold or countdown | The no-hold model is the core design; holds reintroduce the original problem |
| Confirming a booking from the return URL | Success requires a verified IPN, not a browser redirect |
| Trusting a client-supplied amount | The server derives the payable total |
| Issuing tickets outside the transaction | Partial state and overselling |
| Auto-refunding on `paid_no_seats` | Refunds are manual and evidence-based |
| Adding Vitest/Playwright "to be safe" | Automated tests are explicitly removed |
| Editing `docs/01`–`docs/13` to fit the code | Requirements drive code, not the reverse |
| Implementing an unresolved decision | Guessing changes money behaviour |

---

## 8. Progress log template

Record one row per completed step:

| Step | Date | Agent | Result | Evidence | Open decision |
|---|---|---|---|---|---|
| D1 | | planner | | | |
| S0 | | developer | | | |

A step is complete only when its gate is satisfied and its evidence is recorded.
