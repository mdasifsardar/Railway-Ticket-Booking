# Railway Ticket Booking System — Agent Instructions

## 1. Project status

This repository is documentation-first. Sprint 0 scaffolding has started:
`api/` contains a minimal Express + TypeScript server and `web/` contains only
empty `src/` and `public/` directories. No product features, database schema, or
authentication exist yet. Do not initialize a framework, install dependencies, or
create application code unless the user has approved that task.

Planning documents live in `docs/`. The canonical technology stack is
`docs/07-tech-stack.md`.

## 2. Required reading before work

Read the documents relevant to the task before editing anything. At minimum:

| Task area | Read first |
|---|---|
| Product scope or priorities | `docs/01-problem-discovery.md`, `docs/10-product-backlog.md` |
| Requirements or behaviour | `docs/02-requirements.md`, `docs/03-use-cases-business-rules.md`, `docs/04-acceptance-criteria.md` |
| UI or user flows | `docs/04-ui-ux-wireframes.md` |
| Architecture or stack | `docs/05-system-architecture.md`, `docs/07-tech-stack.md` |
| Database or allocation | `docs/06-database-design.md`, `docs/06-mongodb-no-holds.md` |
| API work | `docs/07-api-contracts.md` |
| Sprint or sequencing | `docs/11-sprint-plan.md`, `docs/12-execution-timeline.md` |
| Traceability or gaps | `docs/13-requirements-traceability.md` |

### Canonical precedence

Some older documents contain superseded details. When documents disagree, use
this order and report the conflict rather than silently choosing:

1. `docs/07-tech-stack.md` —technology choices
2. `docs/06-mongodb-no-holds.md` —data and allocation model
3. `docs/07-api-contracts.md` —API behaviour
4. `docs/06-database-design.md` —schema, indexes, validators
5. `docs/04-acceptance-criteria.md` —testable acceptance behaviour
6. `docs/03-use-cases-business-rules.md` —use cases and business rules
7. `docs/02-requirements.md` —requirements
8. `docs/01-problem-discovery.md` —scope and context
9. `docs/10`–`docs/13` —planning, sprints, timeline, traceability

Known issues:

- There is no `docs/09-security-failure-scenarios.md`; security work currently
  derives from NFRs and acceptance criteria.
- `docs/04`, `docs/06`, and `docs/07` have duplicate number prefixes.
- Some older text still mentions holds, JWT, Prisma, or PostgreSQL. Those
  sections are superseded by the canonical documents above.

If a requirement is missing, ambiguous, or contradicted, stop and ask. Do not
invent a requirement, business rule, endpoint, field, or status.

## 3. Approved technology stack — fixed

Do not substitute or add libraries without explicit approval.

| Layer | Approved technology |
|---|---|
| Frontend | TypeScript, Next.js, React, Tailwind CSS, shadcn/ui |
| Backend | Node.js, Express, MongoDB, MongoDB Atlas, better-auth |
| Validation | Hand-written validators; no validation library |
| Payments | SSLCommerz Sandbox |
| Hosting | Vercel, separate frontend and backend deployments |
| CI | GitHub Actions |
| Version control | Git |

**Explicitly not used:** Zod, Valibot, Prisma, PostgreSQL, Neon, Supabase, Redis,
Docker, Kubernetes, GraphQL, microservices, message queues, TanStack Query,
React Hook Form, pino, Vitest, Supertest, Playwright, and component libraries
other than shadcn/ui.

Testing is **manual** in this project. Do not add or recommend an automated test
framework. Use the manual verification checklist in `docs/07-tech-stack.md`.

## 4. Non-negotiable business and money rules

These are approved and must not be changed without explicit approval:

- There are **no seat holds**. A booking is created as `awaiting_payment` and
  reserves no seat.
- Seats are allocated only after a validated payment, using the atomic
  allocation rule in `docs/06-database-design.md` and
  `docs/06-mongodb-no-holds.md`.
- `seatsSold` must never exceed `seatsTotal`; a seat number is unique within a
  schedule.
- Payment confirmation is idempotent. A duplicate IPN must not create duplicate
  tickets or seats.
- The payment total is derived on the server; never trust a client-supplied
  amount.
- A paid booking that cannot obtain seats becomes `paid_no_seats` and creates a
  single `manual_pending` refund obligation.
- Refunds are never issued automatically. The refund ledger is cleared manually
  by an admin.
- Cancellation remains deferred and must not be implemented as part of another
  task.
- Currency is BDT; timezone is Asia/Dhaka; the market is Bangladesh only.

## 5. Working rules

1. **Inspect before modifying.** Read the relevant files and `git status` first.
2. **Implement one approved task at a time.** Do not combine unrelated work.
3. **Follow the approved architecture and stack.** Do not introduce a new
   library, service, pattern, or dependency to solve a local problem.
4. **Never invent requirements or business rules.** If the documents do not
   define the behaviour, ask.
5. **Ask before changing an approved decision**, including scope, statuses,
   schema, API contracts, or stack choices.
6. **Keep code simple and maintainable.** Prefer clear functions, explicit
   validation, and small modules over clever abstractions.
7. **Do not use fake data for real functionality.** Seed or demo data must be
   clearly separated from production behaviour.
8. **Never expose secrets.** Do not print, log, commit, or echo `.env` values,
   credentials, cookies, payment payloads, or card data. `opencode.jsonc`
   deliberately denies edits to real environment files.
9. **Do not commit or push without explicit approval.** A commit requires a
   separate user instruction; `git push` is denied by project configuration.
10. **Stop and report when blocked.** Do not guess a decision to keep moving.

## 6. Implementation and verification

After implementation:

1. Run the checks that actually exist for the area (typecheck, lint, build).
   Do not claim a check passed if the script does not exist.
2. Run the relevant manual acceptance walkthrough from
   `docs/04-acceptance-criteria.md`.
3. For payment, booking, seat, or refund changes, run the eight money/seat checks
   in `docs/07-tech-stack.md` §5.
4. Record what was run and the result. If a check cannot be run, say why.
5. Keep `docs/07-api-contracts.md`, validation guards, acceptance criteria, and
   traceability in sync when approved behaviour changes.

## 7. Git and repository hygiene

- Confirm the current branch and remotes with `git status` and `git remote -v`
  before any history operation. The project currently has a single `main`
  branch and no remote; do not assume that stays true.
- Do not rewrite history, force-push, or delete branches without explicit
  approval.
- Keep commits small and focused when the user asks for a commit.
- Do not commit generated output, `.env` files, credentials, or editor noise.
- Do not modify approved planning documents merely to make an implementation
  task easier. Documentation updates must be intentional and reviewable.

## 8. Current gaps that require a decision

Do not silently resolve these:

- Missing `docs/09-security-failure-scenarios.md`.
- Refund SLA (`O-02`) and abandoned-booking retention (`O-03`).
- Paid IPN for a `failed` or `abandoned` booking (`G-07`).
- Payment `mismatch` money consequence (`G-13`).
- Operator deactivation versus inventory (`OD-04`).
- Purchaser phone and duplicate-traveller handling (`Q-01`, `UX-Q2`).
- Exact versus banded seat availability display (`O-04`).

If a task depends on one of these, stop and ask for a decision.
