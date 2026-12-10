# 05 — System Architecture

**Project:** Railway Ticket Booking System
**Status:** Planning
**Sources:** [`01`](01-problem-discovery.md) · [`02`](02-requirements.md) · [`03`](03-use-cases-business-rules.md) · [`04-UI`](04-ui-ux-wireframes.md) · [`06`](06-database-design.md) · [`06-no-holds`](06-mongodb-no-holds.md) · [`07-API`](07-api-contracts.md) · [`07-tech-stack`](07-tech-stack.md)
**Document scope:** Technical architecture and stack decisions. No feature implementation, no full schema DDL, no API contract.

> **Canonical precedence.** [`07-tech-stack.md`](07-tech-stack.md) wins on technology choices; [`06-mongodb-no-holds.md`](06-mongodb-no-holds.md) wins on the allocation model; [`07-api-contracts.md`](07-api-contracts.md) wins on API behaviour; [`06-database-design.md`](06-database-design.md) wins on schema and indexes. This document describes the architecture that follows from those decisions.

---

## 1. Architecture at a glance

```mermaid
flowchart LR
    subgraph Client["Browser (mobile-first)"]
        UI["Next.js App<br/>React + TypeScript"]
    end

    subgraph Vercel["Vercel"]
        FE["Frontend project<br/>SSR / static / edge cache"]
        API["Backend project<br/>Express serverless function"]
    end

    subgraph Data["Managed infrastructure"]
        DB[("MongoDB Atlas<br/>replica set")]
    end

    subgraph External["External services"]
        PAY["SSLCommerz<br/>sandbox"]
    end

    UI -->|"HTTPS /api/* (same-origin rewrite)"| FE
    FE -->|"proxy /api"| API
    API -->|"official Node driver"| DB
    API -->|"better-auth handler"| DB
    API -->|"create session, validate IPN"| PAY
    PAY -->|"IPN callback"| API
    PAY -->|"hosted checkout page"| UI
```

**Shape:** a modular monolith. One backend service, one database, one frontend. No microservices, no queue, no container orchestration — none is justified at under 50 schedules and under 20 concurrent bookers.

### Two deployable units, one visible origin

The frontend rewrites `/api/*` to the backend, so the browser sees a single origin. This is what makes better-auth's httpOnly session cookie work without CORS or `SameSite=None` gymnastics, while the backend stays independently testable.

---

## 2. Approved technology stack

The canonical list and removal rationale live in [`07-tech-stack.md`](07-tech-stack.md). This table records the architectural role of each choice.

| Layer | Choice | Architectural role |
|---|---|---|
| Language | **TypeScript** everywhere | One language across client, server, and shared types |
| Frontend | **Next.js (App Router)** | Native Vercel target, SSR for public search, route groups per role |
| React | **React** | UI runtime for server and client components |
| Styling | **Tailwind CSS** | Mobile-first implementation of the `04` wireframes |
| Components | **shadcn/ui** | Accessible primitives copied into the repo, not a runtime library |
| Backend | **Node.js + Express** | Minimal HTTP layer deployable as a Vercel function |
| Database | **MongoDB Atlas** | Managed replica set; multi-document transactions for confirmation |
| Driver | **Official MongoDB Node driver** | Direct queries, `$jsonSchema`, and atomic `findOneAndUpdate` |
| Validation | **Hand-written validators** | Explicit guards at every boundary; no schema library |
| Auth | **better-auth** | Registration, login, sessions, password hashing, cookies |
| Payments | **SSLCommerz sandbox** | Hosted checkout and IPN; card data never enters the app |
| Hosting | **Vercel** | Separate frontend and backend projects |
| CI | **GitHub Actions** | Typecheck, lint, and build after manifests exist |
| Testing | **Manual verification** | Eight money/seat checks in `07-tech-stack` §5 |

**Deliberately not used:** Zod, Valibot, Prisma, PostgreSQL, Neon, Supabase, Redis, Docker, Kubernetes, GraphQL, microservices, message queues, TanStack Query, React Hook Form, pino, Vitest, Supertest, Playwright, and any component library other than shadcn/ui.

**Client-side data:** plain `fetch` through one wrapper plus React state. The app is small enough that a server-state cache would add coordination cost without a requirement to satisfy.

**Forms:** controlled inputs validated by the same hand-written rules the server enforces. The server always re-validates; client validation is only for feedback.

---

## 3. Frontend architecture

```mermaid
flowchart TD
    R["Route groups"] --> P["(public)<br/>search, results, policy"]
    R --> A["(auth)<br/>login, register"]
    R --> PX["(passenger)<br/>checkout, payment, bookings"]
    R --> OP["(operator)<br/>schedules"]
    R --> AD["(admin)<br/>users, schedules, bookings, stations, refunds"]

    P --> L["Shared layout<br/>nav + role awareness"]
    A --> L
    PX --> L
    OP --> L
    AD --> L

    L --> C["API client<br/>single fetch wrapper"]
    L --> S["React state<br/>forms and local UI"]
    L --> BA["better-auth client<br/>session and sign-in"]
```

| Concern | Decision |
|---|---|
| Rendering | Server components for public pages (search, results, policy); client components for interactive checkout and admin tables. |
| Route protection | Layout-level guard per group; unauthorised renders redirect, never flash protected content. |
| Server state | React state plus the fetch wrapper. No caching library, no global store. |
| Polling | Payment return screen polls booking status at a short interval, then backs off |
| Error boundary | One per route group; shows a recoverable screen, not a blank page. |
| Session | better-auth sets an httpOnly cookie; the frontend never reads the token and never stores one in JavaScript. |
| Print | Dedicated print stylesheet for tickets (the "download" path from `04`). |
| Mobile | Primary layout verified at 360 px; search and checkout are the critical paths. |

**Folder intent (not code):** `app/` routes, `components/` primitives, `features/<area>/` for screens and hooks, `lib/api.ts` for the single fetch wrapper.

**Availability copy:** search and schedule pages show availability as advisory. No countdown, no hold timer, and no "seats reserved for you" language exists anywhere.

---

## 4. Backend architecture

```mermaid
flowchart TD
    HTTP["Express app"] --> MW["Middleware<br/>request id · logging · body limits · security headers"]
    MW --> RID["authenticate<br/>better-auth getSession"]
    RID --> ROLE["authorize<br/>role guard"]
    ROLE --> OWN["ownership scope<br/>operator / passenger"]
    OWN --> VAL["validate<br/>hand-written rules"]
    VAL --> SVC["Domain services<br/>auth · inventory · booking · payment · refund"]
    SVC --> REPO["Collection helpers<br/>official MongoDB driver"]
    REPO --> DB[("MongoDB Atlas")]
    SVC --> PAY["SSLCommerz client"]
    SVC --> ERR["Error mapper"]
    ERR --> HTTP
```

**Layering, kept shallow:** route → middleware → service → collection helper. No repository abstraction beyond thin data-access functions; no command bus, no domain events.

| Module | Responsibility |
|---|---|
| `auth` | Delegate registration, login, logout, and session reads to better-auth |
| `stations` | Station create/edit/read, deactivation guard |
| `schedules` | Operator/admin schedule CRUD, occupancy, availability reads |
| `bookings` | Create `awaiting_payment` booking, read bookings, mark abandoned |
| `payments` | Create SSLCommerz session, verify IPN, confirm booking |
| `refunds` | Refund ledger and manual admin resolution |
| `admin` | User listing, status changes, bookings, stats, audit reads |

**Rules**

| Rule | Detail |
|---|---|
| Deny by default | Every route declares `public`, `authenticated`, or a role set. An undeclared route is unreachable. |
| Ownership in the query | Operator and passenger filters are applied in the MongoDB filter, never as a post-fetch check. |
| Transactions own invariants | Confirmation and refund creation run inside transactions. |
| Services return domain results | Routes do not contain business rules. |
| No business logic in middleware | Middleware only authenticates, authorises, and validates shape. |
| No external calls inside a transaction | The IPN is validated before the transaction opens. |

---

## 5. Database architecture

```mermaid
erDiagram
    users ||--o{ schedules : "owns"
    users ||--o{ bookings : "purchases"
    stations ||--o{ schedules : "origin"
    stations ||--o{ schedules : "destination"
    schedules ||--o{ bookings : "has"
    bookings ||--o{ tickets : "issues"
    bookings ||--o{ payments : "attempts"
    bookings ||--o| refunds : "obligation"

    users {
        ObjectId _id PK
        string email UK
        string role
        bool isActive
    }
    schedules {
        ObjectId _id PK
        ObjectId operatorId FK
        ObjectId originStationId FK
        ObjectId destinationStationId FK
        date departsAt
        int fareBdt
        int seatsTotal
        int seatsSold
        bool isActive
    }
    bookings {
        ObjectId _id PK
        string reference UK
        ObjectId passengerId FK
        ObjectId scheduleId FK
        string status
        int quantity
        int totalBdt
        object scheduleSnapshot
    }
    tickets {
        ObjectId _id PK
        ObjectId bookingId FK
        ObjectId scheduleId
        int seatNumber
        string travellerName
        int travellerAge
    }
    payments {
        ObjectId _id PK
        ObjectId bookingId FK
        string providerTxnId UK
        int amountBdt
        string status
    }
    refunds {
        ObjectId _id PK
        ObjectId bookingId FK
        ObjectId paymentId FK
        int amountBdt
        string reason
        string status
    }
```

`users`, `sessions`, `accounts`, and `verifications` are managed by better-auth; the app extends `users` with `role` and `isActive`. The full field lists, validators, and cross-document rules are in [`06-database-design.md`](06-database-design.md).

### Key storage decisions

| Decision | Rationale |
|---|---|
| **Availability is `seatsTotal − seatsSold`** | `seatsSold` counts only confirmed seats. There are no holds, so availability is advisory until payment succeeds. |
| **Allocation is one atomic `findOneAndUpdate`** | The `$expr` guard and `$inc` happen in a single operation, so two confirmations cannot oversell the last seat. |
| **Seat numbers derive from the incremented counter** | `[seatsSold − qty + 1 … seatsSold]`; the unique `(scheduleId, seatNumber)` index is the backstop. |
| **`bookings.reference` unique and random** | `RTB-` plus 8 Crockford base32 characters; lookup is by reference plus ownership. |
| **`payments` stores provider txn id and status** | Required for idempotency and for reconciling paid-but-unseated cases. |
| **At most one validated payment per booking** | Partial unique index on `{ bookingId: 1 }` where `status: "validated"`. |
| **Money as integer BDT** | Avoids floating-point drift in totals and comparisons. |
| **Timestamps stored UTC, displayed Asia/Dhaka** | One stored truth, one presentation timezone. |
| **`scheduleSnapshot` embedded in bookings** | A confirmed booking is a receipt; later schedule or station edits must not rewrite it. |
| **Soft state, not hard deletes** | `isActive` on users, stations, and schedules keeps history and avoids orphaning bookings. |

### Indexes

| Index | Supports |
|---|---|
| `schedules (originStationId, destinationStationId, isActive, departsAt)` | Primary search query |
| `schedules (operatorId, departsAt desc)` | Operator dashboard |
| `bookings (passengerId, createdAt desc)` | Passenger dashboard |
| `bookings (scheduleId, status)` | Booking counts per schedule |
| `bookings (status, createdAt)` | Abandoned cleanup |
| `tickets (bookingId)` | Ticket rendering |
| unique `tickets (scheduleId, seatNumber)` | No duplicate seats |
| unique `payments (providerTxnId)` | IPN idempotency |
| unique partial `payments (bookingId)` where `status: "validated"` | One validated payment per booking |
| unique `refunds (bookingId)` | One obligation per booking |

### Transaction boundary

```mermaid
sequenceDiagram
    participant API
    participant DB as MongoDB

    API->>API: Validate IPN with SSLCommerz (outside transaction)
    API->>DB: startTransaction
    API->>DB: insert payments {status: "validated"} — unique providerTxnId
    Note over API,DB: duplicate key means already processed — idempotent exit
    API->>DB: booking = findOneAndUpdate({status: awaiting_payment})
    Note over API,DB: null means already handled — abort, no state change
    API->>DB: schedule = findOneAndUpdate($expr guard, $inc seatsSold)
    alt schedule is null (full)
        API->>DB: booking.status = paid_no_seats
        API->>DB: insert refunds {status: manual_pending, reason: sold_out}
    else seats allocated
        API->>DB: insert tickets (unique scheduleId + seatNumber)
        API->>DB: booking.status = confirmed
    end
    API->>DB: commit
```

---

## 6. Authentication

```mermaid
sequenceDiagram
    participant U as Passenger
    participant FE as Next.js
    participant API as Express
    participant BA as better-auth
    participant DB as MongoDB

    U->>FE: Email + password
    FE->>API: POST /api/auth/sign-in/email
    API->>BA: delegate to auth.handler
    BA->>DB: verify account + create session
    BA-->>FE: Set-Cookie better-auth.session_token (httpOnly, Secure, SameSite=Lax)
    FE-->>U: Redirect to role home
    U->>FE: Open bookings
    FE->>API: GET /api/bookings (cookie sent automatically)
    API->>BA: auth.api.getSession({ headers })
    BA->>DB: read session
    BA-->>API: { user: { id, role, isActive } }
    API-->>FE: 200 resource
```

| Decision | Detail | Why |
|---|---|---|
| Cookie, not bearer header | httpOnly + Secure + SameSite=Lax | Token unreachable from JavaScript |
| Session store | better-auth sessions in MongoDB | Logout and deactivation revoke immediately |
| Role source | `users.role`, read from the account on every request and changed only by admin promotion (`FR-ADM-09`) | Prevents privilege escalation (`BR-AUTHZ-05`) |
| Deactivation | Re-checked from the user row on each request | A valid cookie is not enough (`BR-AUTH-05`) |
| CSRF | SameSite=Lax + `Origin` allow-list in `trustedOrigins` | No separate token store needed |
| No verification / reset | Registration signs the user in immediately | Matches `FR-AUTH-08`; UI omits those paths |
| Password hashing | Owned by better-auth | The app never stores or logs credentials |

**Middleware contract**

| Middleware | Behaviour |
|---|---|
| `authenticate` | 401 `UNAUTHENTICATED` when no session |
| `requireActive` | 401 `ACCOUNT_INACTIVE` when `isActive` is false |
| `requireRole(...roles)` | 403 `FORBIDDEN` |
| `requireOwner` | 404 `NOT_FOUND` when the resource is not owned (admin bypasses) |

---

## 7. Authorization and RBAC

```mermaid
flowchart TD
    REQ["Request"] --> PUB{"Route public?"}
    PUB -- yes --> H["Handler"]
    PUB -- no --> AUTH{"Valid session?"}
    AUTH -- no --> E401["401 Unauthorized"]
    AUTH -- yes --> ACTIVE{"Account active?"}
    ACTIVE -- no --> E401
    ACTIVE -- yes --> ROLE{"Role allowed?"}
    ROLE -- no --> E403["403 Forbidden"]
    ROLE -- yes --> SCOPE["Apply ownership scope<br/>operatorId / passengerId"]
    SCOPE --> H
```

| Layer | Enforces |
|---|---|
| Route declaration | Public vs authenticated vs role set |
| `authenticate` | Session lookup through better-auth |
| `requireActive` | `isActive` re-checked on every request |
| `authorize(role)` | Coarse role gate |
| Ownership scope | Operator sees own schedules; passenger sees own bookings; admin bypasses |
| Database | Unique indexes and validation as the final backstop |

| Resource | Passenger | Operator | Admin |
|---|---|---|---|
| Bookings (own) | read | — | read all |
| Bookings (others) | deny | deny | read |
| Schedules (own) | — | read/write | — |
| Schedules (all) | — | deny | read/write |
| Users | deny | deny | list, deactivate |
| Stations | read | read/write | read/write |
| Refunds | — | — | read/complete/reject |

Admin bypass is implemented **once** in the scope helper, not duplicated per route — a single place to audit.

---

## 8. Payment architecture

```mermaid
sequenceDiagram
    participant P as Passenger
    participant FE as Frontend
    participant API
    participant S as SSLCommerz
    participant DB as MongoDB

    P->>FE: Continue to payment
    FE->>API: POST /api/bookings/{reference}/payments
    API->>DB: Load booking, verify awaiting_payment
    API->>S: Create payment session (server-derived amount, tran_id)
    S-->>API: Gateway URL
    API-->>FE: Return gateway URL
    FE-->>P: Redirect
    P->>S: Pay on hosted page
    S-->>P: Redirect to /payment/{reference}
    S->>API: IPN (val_id, amount, tran_id)
    API->>S: Validate val_id server-side
    API->>DB: Confirmation transaction (allocate or obligation)
    FE->>API: Poll booking status
    API-->>FE: confirmed / paid_no_seats / failed
    FE-->>P: Confirmation, tickets, or refund notice
```

| Concern | Decision |
|---|---|
| Source of truth | Validated IPN. The return URL only triggers a poll. |
| Idempotency | Unique `payments.providerTxnId`; booking transition only from `awaiting_payment`. |
| Amount check | `payments.amountBdt = bookings.totalBdt` before confirming. |
| Late or missed IPN | Return page polls; a provider transaction query reconciles the gap. |
| Paid after sell-out | `paid_no_seats` plus exactly one `manual_pending` refund obligation. |
| Paid IPN for a failed/abandoned booking | **Open decision `G-07`** — do not implement a branch without approval. |
| Amount mismatch consequence | **Open decision `G-13`** — `mismatch` is recorded; money handling is not decided. |
| Card data | Never touches the system — hosted page only. |
| Provider outage | Session creation fails as `502 UPSTREAM_UNAVAILABLE`; the booking stays `awaiting_payment` and can be retried. |
| Refunds | Never automatic. The ledger is cleared manually by an admin with evidence. |

---

## 9. External services

| Service | Used for | Failure behaviour |
|---|---|---|
| SSLCommerz sandbox | Payment session, IPN validation, reconciliation query | Payments unavailable; existing bookings unaffected; no seats are held |
| MongoDB Atlas | Database, transactions, backups | App returns `503`-class failure; no partial writes (transactions) |
| Vercel | Hosting, caching, logs | Platform outage; app unavailable |
| GitHub Actions | Typecheck, lint, build | Deploys blocked, not the app |

No email, SMS, maps, analytics, or external auth provider integrations exist in MVP.

---

## 10. API communication

| Aspect | Decision | Why |
|---|---|---|
| Style | REST + JSON over HTTPS | Small domain, well-understood, cacheable reads |
| Base path | `/api` (proxied to one origin) | Cookie auth works without CORS |
| Versioning | None in MVP; additive changes only | No third-party consumers |
| Auth transport | httpOnly better-auth cookie | See §6 |
| Validation | Hand-written validators at the edge | Consistent 422 responses, no schema library |
| Errors | `{ error: { code, message, details, requestId } }` | Machine-readable plus safe to display |
| Pagination | Offset-based, admin and booking lists | Data volume is tiny; cursor paging is premature |
| Idempotency | Conditional updates and unique indexes | Server state decides, not the client |
| Status codes | 200/201/204, 400, 401, 403, 404, 409, 422, 429, 500, 501, 502 | Conventional, no custom codes |

**Cache policy:** public search results may be cached briefly at the edge and invalidated on schedule changes; everything authenticated is `no-store`.

---

## 11. Data flow

### Search (read path)

```mermaid
flowchart LR
    A["Search form"] --> B["GET /api/schedules?origin&destination&date"]
    B --> C["Validate + parse the Dhaka day into a UTC range"]
    C --> D["Query active future schedules on the exact pair"]
    D --> E["Read seatsSold for each schedule"]
    E --> F["Return results sorted by departure, with seatsAvailable"]
    F --> G["Render list<br/>sold out where 0"]
```

### Booking creation (write path)

1. Authenticate passenger.
2. Validate traveller records (one per ticket, quantity matches).
3. Reject if the schedule is inactive, departed, or has fewer seats available — advisory only.
4. Insert one `awaiting_payment` booking with a unique reference and a fare snapshot.
5. Return `201` with `expiresIn: null`. Nothing is reserved; no ticket exists.

There is no transaction and no lock here: the operation touches one document. Concurrency is resolved at payment time.

### Confirmation (write path)

1. Validate the IPN with SSLCommerz outside the transaction.
2. Open a transaction and transition the booking from `awaiting_payment`.
3. Increment `seatsSold` with the `$expr` guard.
4. If the guard returns `null`, set `paid_no_seats` and insert one `manual_pending` refund.
5. Otherwise insert `quantity` tickets derived from the new `seatsSold`, then mark the booking `confirmed` and the payment `validated`.
6. Commit. A duplicate IPN exits at step 2 with no state change.

### Abandoned cleanup (deferred policy)

The accepted model has no expiry for correctness. `awaiting_payment` bookings never consumed seats. Whether they are marked `abandoned`, and after how long, is **open decision `O-03`**; no cleanup timing is approved. No scheduler is required for the booking loop.

---

## 12. Error handling

| Layer | Behaviour |
|---|---|
| Validation | 422 `VALIDATION_FAILED` with field-level details; UI maps to inputs |
| Auth | 401 `UNAUTHENTICATED` → redirect to login preserving the intended route |
| Inactive account | 401 `ACCOUNT_INACTIVE` → session cleared, login shown |
| Authorisation | 403 `FORBIDDEN` → access-denied screen, no resource details leaked |
| Not found | 404 `NOT_FOUND` for missing or non-owned resources (do not distinguish) |
| Conflict | 409 for unavailable seats, non-payable bookings, duplicate payment, or amount mismatch |
| Provider error | 502 `UPSTREAM_UNAVAILABLE` mapped to a friendly payment message; raw payload logged server-side only |
| Rate limit | 429 `RATE_LIMITED` with no internal detail |
| Deferred feature | 501 `NOT_IMPLEMENTED` for cancellation; no state change |
| Unexpected | 500 `INTERNAL` with `requestId`; stack traces never returned |
| Client network | The fetch wrapper retries once, then shows an inline retry state |

**Logging:** one structured line per request (`requestId`, route, status, duration, userId where present). Never log passwords, cookies, tokens, card data, or full payment payloads.

**Correlation:** a `requestId` is generated per request, echoed in the error body and logs.

---

## 13. Deployment architecture

```mermaid
flowchart TD
    GH["GitHub main"] --> CI["GitHub Actions<br/>typecheck · lint · build"]
    CI --> FEV["Vercel: frontend<br/>preview + production"]
    CI --> BEV["Vercel: backend<br/>preview + production"]
    FEV -->|"/api rewrite"| BEV
    BEV --> ATLAS[("MongoDB Atlas<br/>pooled connection")]
    BEV --> PAY["SSLCommerz sandbox"]
```

| Concern | Decision |
|---|---|
| Environments | Local · Vercel preview per change · production |
| Config | Environment variables per Vercel project; `.env.example` documents names, never values |
| Migrations | None. Collections, validators, and indexes are applied by an idempotent setup script |
| Connections | One pooled Atlas connection per serverless instance; no direct/migration URL split |
| Secrets | Vercel env vars; never committed |
| Rollback | Vercel instant rollback; schema changes must stay backward-compatible for one release |
| Scheduler | No cron is required for correctness. Cleanup, if approved, is a single optional job |
| Backups | Atlas point-in-time recovery |

**Cost:** free tiers throughout; the only paid risk is exceeding Atlas or Vercel free-tier limits.

---

## 14. Architecture decisions summary

| # | Decision | Alternative rejected | Reason |
|---|---|---|---|
| AD-01 | Modular monolith | Microservices | One team, one domain, trivial scale |
| AD-02 | Two Vercel projects, one proxied origin | Single Next.js app with API routes | Keeps the backend independently testable while preserving same-origin cookies |
| AD-03 | better-auth cookie sessions | Hand-rolled JWT | Library-owned hashing and sessions; immediate revocation |
| AD-04 | Atomic guarded increment | Row lock, optimistic retries, distributed lock | Correct and simple on one document |
| AD-05 | Allocation at payment, no holds | Time-limited seat holds | Removes expiry correctness and release logic |
| AD-06 | MongoDB Atlas | Relational database | Accepted trade-off: one atomic document guard plus a transaction at confirmation |
| AD-07 | REST | GraphQL | One client, simple resources |
| AD-08 | No queue / no Redis | Background jobs, cache | Nothing requires async processing yet |
| AD-09 | better-auth password hashing | Custom Argon2id wiring | One less security-sensitive path to maintain |
| AD-10 | Print stylesheet | Server-side PDF | Avoids storage and a render service |

---

## 15. Open architecture risks

| Risk | Impact | Mitigation |
|---|---|---|
| **`G-07`** (valid IPN for a failed/abandoned booking) has no policy | Money taken with no defined outcome | Decide before S7; do not implement a guessed branch |
| **`G-13`** (amount mismatch consequence) has no policy | Mismatched money has no approved disposition | Decide before S7; record `mismatch` until then |
| A paid booking can lose the last-seat race | Passenger pays and gets no seat | `paid_no_seats` plus exactly one manual refund obligation |
| Manual refunds can be forgotten | Money retained without resolution | Admin refund queue with evidence and audit rows; SLA is `O-02` |
| Serverless cold starts | Slower first search | Edge caching for public reads; pooled Atlas connection |
| Cookie + custom domain mismatch | Auth failures in preview | Use the proxied single-origin setup; verify per environment |
| Atlas connection exhaustion | 500s under bursts | One pooled client per instance; connection limits monitored |
| No server-side session cache | Extra latency per request | Accepted at this scale; sessions are indexed in MongoDB |
