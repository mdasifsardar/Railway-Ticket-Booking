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
| Hand-written validators | Runtime input validation (no library) |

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

---

## 2. Removed from the stack

| Removed | Replacement |
|---|---|
| **Vitest** | Manual verification checklist (§5) |
| **Supertest** | Manual API checks with `curl` / REST client |
| **Playwright** | Manual end-to-end walkthrough |
| **Valibot** | Hand-written validators in `lib/validation` |
| **TanStack Query** | Next.js server components + native `fetch`; one small polling hook for payment status |
| **React Hook Form** | Native `<form>` elements; local state where genuinely needed |
| **pino** | Platform logs (Vercel) with plain structured `console` output |

**Why these removals are safe:** there is no cache layer to coordinate, the largest form has a handful of fields, and Vercel already captures stdout. Validation is *not* removed — only the library is.

---

## 3. Explicitly not used

Zod · Valibot · Prisma · PostgreSQL · Neon · Supabase · Redis · Docker · Kubernetes · GraphQL · microservices · message queues · email/SMS providers · component libraries other than shadcn · Vitest · Supertest · Playwright.

---

## 4. Notes that affect implementation

| Note | Consequence |
|---|---|
| better-auth owns `user`, `session`, `account`, `verification` | Do not hand-roll login, hashing, or token signing |
| better-auth is cookie-based | Frontend and API must share one registrable domain, or `/api/*` must be proxied |
| RBAC is still custom | better-auth has no concept of "operator owns this train" |
| MongoDB has no foreign keys | Referential checks live in the application; `$jsonSchema` validates shape |
| **No validation library** | Every request body, query param, and payment callback needs an explicit guard function; there is no schema to share or infer types from |
| **No test framework** | Regressions are caught manually; the checklist in §5 is the safety net |
| No pino | Log request id, route, status, and duration via `console`; never log secrets |
| No TanStack Query | Server components fetch; client polling is a single hook, not a library |
| No React Hook Form | Validate on submit with a hand-written guard; map errors to fields manually |

---

## 5. Manual verification checklist

Since there is no automated test suite, these checks must be run by hand before each deploy. Each one protects a bug that would cost real money.

| # | Check | Pass condition |
|---|---|---|
| 1 | Two bookings race for the last seat | Exactly one is `confirmed`; the other is `paid_no_seats` with a refund row |
| 2 | Duplicate IPN delivered twice | One confirmation, one ticket set, no duplicate seats |
| 3 | Amount mismatch in callback | Booking not confirmed; obligation recorded |
| 4 | Operator A requests Operator B's schedule | 403, no data leaked |
| 5 | Passenger opens another passenger's booking | 403 or 404, never the booking |
| 6 | Deactivated operator logs in | Rejected, including with an old cookie |
| 7 | Sold-out schedule in search | Shown as sold out, not selectable |
| 8 | Payment cancelled at provider | Booking `failed`, no seats consumed |

> A 10-minute manual pass on these eight items is the replacement for the removed test stack. Skipping it is how seat-allocation regressions ship.

---

## 6. Validation rules without a library

| Boundary | Must check |
|---|---|
| Register / login | Email shape, password length ≥ 8, required fields |
| Create booking | `quantity` is an integer in `[1, 100]`; traveller name non-empty; age integer in `[1, 120]`; schedule id is a valid ObjectId |
| Payment callback | `tran_id` matches a booking reference; amount equals booking total exactly; status is a known value |
| Schedule create/edit | Departure < arrival; fare is a positive integer in BDT; origin ≠ destination |
| Search | Origin/destination are valid ObjectIds; date parses and is not in the past |
| Admin actions | Target id valid; role is not `admin` |

**Required helper shape:** `validateX(input): { ok: true, value: T } | { ok: false, errors: Record<string, string> }`.

---

## 7. Decision log

| # | Decision | Date |
|---|---|---|
| T-01 | TypeScript everywhere | 2026-12-03 |
| T-02 | MongoDB Atlas replaces PostgreSQL | 2026-12-03 |
| T-03 | better-auth replaces hand-rolled JWT | 2026-12-03 |
| T-04 | shadcn/ui for components | 2026-12-03 |
| T-05 | Remove Zod; no schema library | 2026-12-04 |
| T-06 | Remove TanStack Query, React Hook Form, pino | 2026-12-04 |
| T-07 | Vercel hosting, separate client and server deployments | 2026-12-03 |
| T-08 | Remove Valibot; use hand-written validators | 2026-12-04 |
| T-09 | Remove Vitest, Supertest, Playwright; manual verification checklist | 2026-12-04 |
