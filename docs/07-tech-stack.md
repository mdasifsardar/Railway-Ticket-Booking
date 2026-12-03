# 07 — Technology Stack (Canonical)

**Project:** Railway Ticket Booking System
**Status:** **Decided** · 2026-12-04
**Supersedes:** stack tables and library references in [`05`](05-system-architecture.md) and the open item `O-01` in [`06`](06-mongodb-no-holds.md)

This is the single source of truth for technology choices. If another document names a different library, this file wins.

---

## 1. Final stack

### Frontend

| Technology | Role |
|---|---|
| TypeScript | Language |
| Next.js | Framework, routing, server components |
| React | UI runtime |
| Tailwind CSS | Styling |
| shadcn/ui | Component primitives |

### Backend

| Technology | Role |
|---|---|
| Node.js | Runtime |
| Express | HTTP API |
| MongoDB | Database |
| MongoDB Atlas | Managed hosting |
| better-auth | Registration, login, sessions |
| Valibot | Runtime validation |

### Payments

| Technology | Role |
|---|---|
| SSLCommerz (sandbox) | Hosted checkout, IPN |

### Hosting and tooling

| Technology | Role |
|---|---|
| Vercel | Frontend and backend hosting |
| GitHub Actions | CI |
| Git | Version control |

### Testing

| Technology | Role |
|---|---|
| Vitest | Unit tests |
| Supertest | API tests |
| Playwright | End-to-end test |

---

## 2. Removed from the stack

| Removed | Replacement |
|---|---|
| **TanStack Query** | Next.js server components + native `fetch`; one small polling hook for payment status |
| **React Hook Form** | Native `<form>` elements + Valibot schemas; local state only where genuinely needed |
| **pino** | Platform logs (Vercel) with plain structured `console` output |

**Why these removals are safe:** there is no cache layer to coordinate, the largest form has a handful of fields, and Vercel already captures stdout. None of the three was load-bearing.

---

## 3. Explicitly not used

Zod · Prisma · PostgreSQL · Neon · Supabase · Redis · Docker · Kubernetes · GraphQL · microservices · message queues · email/SMS providers · component libraries other than shadcn.

---

## 4. Notes that affect implementation

| Note | Consequence |
|---|---|
| better-auth owns `user`, `session`, `account`, `verification` | Do not hand-roll login, hashing, or token signing |
| better-auth is cookie-based | Frontend and API must share one registrable domain, or `/api/*` must be proxied |
| RBAC is still custom | better-auth has no concept of "operator owns this train" |
| MongoDB has no foreign keys | Referential checks live in the application; `$jsonSchema` validates shape |
| Valibot is mandatory at every boundary | Request bodies, query params, and payment callbacks |
| No pino | Log request id, route, status, and duration via `console`; never log secrets |
| No TanStack Query | Server components fetch; client polling is a single hook, not a library |
| No React Hook Form | Validate on submit with Valibot; show field errors from the same schema |

---

## 5. Decision log

| # | Decision | Date |
|---|---|---|
| T-01 | TypeScript everywhere | 2026-12-03 |
| T-02 | MongoDB Atlas replaces PostgreSQL | 2026-12-03 |
| T-03 | better-auth replaces hand-rolled JWT | 2026-12-03 |
| T-04 | shadcn/ui for components | 2026-12-03 |
| T-05 | Valibot replaces Zod | 2026-12-04 |
| T-06 | Remove TanStack Query, React Hook Form, pino | 2026-12-04 |
| T-07 | Vercel hosting, separate client and server deployments | 2026-12-03 |
