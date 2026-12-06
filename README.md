# Railway Ticket Booking System

A full-stack web application for searching trains and booking railway tickets online.

## Status

**Planning complete; Sprint 0 scaffolding is in progress.** A minimal Express server exists in `api/`; no product features, database schema, or authentication are implemented yet. The security/failure-scenario document (`09-`) is still missing and is recorded as gap `I-01` in the traceability audit.

- [`docs/01-problem-discovery.md`](docs/01-problem-discovery.md) — problem definition and MVP scope
- [`docs/02-requirements.md`](docs/02-requirements.md) — functional and non-functional requirements
- [`docs/03-use-cases-business-rules.md`](docs/03-use-cases-business-rules.md) — use cases, business rules, and authorisation
- [`docs/04-ui-ux-wireframes.md`](docs/04-ui-ux-wireframes.md) — user flows, wireframes, and UI states
- [`docs/04-acceptance-criteria.md`](docs/04-acceptance-criteria.md) — testable Given-When-Then criteria and requirement traceability
- [`docs/05-system-architecture.md`](docs/05-system-architecture.md) — stack, architecture, data flow, and deployment
- [`docs/06-mongodb-no-holds.md`](docs/06-mongodb-no-holds.md) — **accepted decision:** MongoDB + allocation at payment; supersedes parts of 01–05
- [`docs/06-database-design.md`](docs/06-database-design.md) — collections, indexes, validators, and booking invariants
- [`docs/07-tech-stack.md`](docs/07-tech-stack.md) — **canonical technology stack**
- [`docs/07-api-contracts.md`](docs/07-api-contracts.md) — REST endpoints, auth rules, validation, and responses
- [`docs/10-product-backlog.md`](docs/10-product-backlog.md) — epics, user stories, tasks, estimates, and dependencies
- [`docs/11-sprint-plan.md`](docs/11-sprint-plan.md) — sprint goals, composition, dependencies, and testing
- [`docs/12-execution-timeline.md`](docs/12-execution-timeline.md) — relative timeline, milestones, and critical path
- [`docs/13-requirements-traceability.md`](docs/13-requirements-traceability.md) — requirement-to-sprint traceability and gap audit
- [`docs/14-design-prompt-playbook.md`](docs/14-design-prompt-playbook.md) — step-by-step design and build prompts for OpenCode

> **Numbering note:** the repository currently has two `04-`, two `06-`, and two `07-` files, and no `08-` or `09-` document. Links above are correct as stored. A one-shot renumbering map is proposed in [`docs/13-requirements-traceability.md`](docs/13-requirements-traceability.md) §9 and has **not** been applied.

## Purpose

Give passengers a simple way to find a train, pay, and receive a confirmed booking reference, and give operators a self-serve way to publish train inventory.

## Repository structure

```
railway-ticket-booking/
├── docs/   # problem discovery, decisions, design notes
├── api/    # Express + TypeScript backend
└── web/    # Next.js frontend workspace
```

## Development approach

- Documentation first: problem, scope, and decisions are written down before code.
- Backend before frontend, so the client builds against a defined contract.
- Small, reviewable commits; one concern per change.
- No feature work until the current scope is approved.

## Scope summary

In scope: self-registration, train search, 100-seat capacity per train, multi-traveller booking, SSLCommerz sandbox payment, admin oversight.

Out of scope: email, verification, password reset, cancellation, automatic refunds, waitlist, seat classes, analytics.
