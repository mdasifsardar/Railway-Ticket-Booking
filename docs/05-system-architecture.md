# 05 — System Architecture

**Project:** Railway Ticket Booking System
**Status:** Planning
**Sources:** [`01`](01-problem-discovery.md) · [`02`](02-requirements.md) · [`03`](03-use-cases-business-rules.md) · [`04`](04-ui-ux-wireframes.md)
**Document scope:** Technical architecture and stack decisions. No feature implementation, no full schema DDL, no API contract.

> ⚠️ **Partially superseded** by [`06-mongodb-no-holds.md`](06-mongodb-no-holds.md) and [`07-tech-stack.md`](07-tech-stack.md) — PostgreSQL/Prisma, the row-lock hold model, and the stack table in §2 are replaced. Where they conflict, `06` and `07` win.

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
        CRON["Vercel Cron<br/>housekeeping"]
    end

    subgraph Data["Managed infrastructure"]
        DB[("PostgreSQL<br/>Neon / Supabase")]
    end

    subgraph External["External services"]
        PAY["SSLCommerz<br/>sandbox"]
    end

    UI -->|"HTTPS /api/* (same-origin rewrite)"| FE
    FE -->|"proxy /api"| API
    API -->|"Prisma / pooled SQL"| DB
    CRON -->|"release expired holds"| DB
    API -->|"create session, validate IPN"| PAY
    PAY -->|"IPN callback"| API
    PAY -->|"hosted checkout page"| UI
```

**Shape:** a modular monolith. One backend service, one database, one frontend. No microservices, no queue, no container orchestration — none is justified at <50 schedules and <20 concurrent bookers.

### Two deployable units, one visible origin

The frontend rewrites `/api/*` to the backend, so the browser sees a single origin. This is the reason cookie auth works without CORS or `SameSite=None` gymnastics, while the backend stays independently testable.

---

## 2. Recommended technology stack

| Layer | Choice | Why it is appropriate | Rejected alternative |
|---|---|---|---|
| Language | **TypeScript** everywhere | One language across client, server, and shared contracts; catches the seat/payment bugs that matter at compile time. | JavaScript — loses the main safety net |
| Frontend | **Next.js (App Router)** | Native Vercel target, SSR for public search pages (SEO + fast first paint), route groups map cleanly to role areas. | Vite SPA — simpler, but weaker public-page performance and no built-in routing conventions |
| UI styling | **Tailwind CSS** | Fast to build the mobile-first wireframes in `04`; no design-system overhead for a small app. | Component library — unnecessary weight for ~20 screens |
| Client data | **TanStack Query** | Booking status polling, cache invalidation, retries, and loading/error states in one place. | Global store — would reimplement caching by hand |
| Forms | **React Hook Form + Zod** | Handles the multi-traveller form and shares validation schema with the backend. | Controlled inputs at scale |
| Backend | **Node.js + Express 5** | Minimal, well-understood, deployable as a Vercel function; no DI container or decorator framework needed. | NestJS — too much ceremony; Next API routes — mixes concerns with the client |
| Validation | **Zod** | One schema validates request, form, and type; shared via a small `shared/` package. | Manual validation — drifts from the client |
| ORM | **Prisma** | Typed queries, versioned migrations, and readable transactions for seat allocation. | Raw SQL — faster to write, slower to keep correct |
| Database | **PostgreSQL** (Neon or Supabase) | Relational integrity, real transactions and row locks — mandatory for the no-oversell rule; free tier fits. | MongoDB — weak multi-document guarantees for capacity |
| Auth | **JWT in httpOnly cookie** | Stateless, fits serverless; httpOnly removes XSS token theft; single origin makes cookies simple. | localStorage JWT — XSS exposure; server sessions — extra store |
| Password hashing | **Argon2id** (or bcrypt cost 12) | Modern, memory-hard, built-in library on Node. | Plain SHA — unacceptable |
| Payments | **SSLCommerz sandbox** | Required provider for Bangladesh/BDT; hosted page keeps card data out of scope. | Stripe — no BDT/BD merchant support |
| Logging | **pino (JSON)** | Structured logs readable in Vercel's log viewer without a vendor. | Full APM — overkill now |
| Testing | **Vitest · Supertest · Playwright** | Unit + integration for money paths, one E2E for the booking loop. | Manual testing only — regression risk on seat logic |
| CI | **GitHub Actions** | Typecheck, lint, test, migration check on every push; free for a small repo. | Manual deploys — unrepeatable |

**Deliberately not used:** Docker/Kubernetes, Redis, message queues, GraphQL, microservices, a separate search engine, feature flags, a design system. Each adds operational cost without solving a stated requirement.

---

## 3. Frontend architecture

```mermaid
flowchart TD
    R["Route groups"] --> P["(public)<br/>search, results, policy"]
    R --> A["(auth)<br/>login, register"]
    R --> PX["(passenger)<br/>checkout, payment, bookings"]
    R --> OP["(operator)<br/>schedules"]
    R --> AD["(admin)<br/>users, schedules, bookings, stations"]

    P --> L["Shared layout<br/>nav + role awareness"]
    A --> L
    PX --> L
    OP --> L
    AD --> L

    L --> Q["TanStack Query<br/>server state"]
    L --> F["React Hook Form + Zod<br/>forms"]
    L --> C["API client<br/>single fetch wrapper"]
```

| Concern | Decision |
|---|---|
| Rendering | Server components for public pages (search, results, policy); client components for interactive checkout and admin tables. |
| Route protection | Layout-level guard per group; unauthorised renders redirect, never flash protected content. |
| Server state | TanStack Query only. No global store. |
| Polling | Payment return screen polls booking status every 2 s, backs off after 30 s. |
| Error boundary | One per route group; shows a recoverable screen, not a blank page. |
| Session | Backend sets httpOnly cookie; frontend never reads the token. |
| Print | Dedicated print stylesheet for tickets (the "download" path from `04`). |

**Folder intent (not code):** `app/` routes, `components/` primitives, `features/<area>/` for screens and hooks, `lib/api.ts` for the single fetch wrapper.

---

## 4. Backend architecture

```mermaid
flowchart TD
    HTTP["Express app"] --> MW["Middleware<br/>request id · logging · body limits"]
    MW --> RID["authenticate<br/>verify JWT cookie"]
    RID --> ROLE["authorize<br/>role guard"]
    ROLE --> OWN["ownership scope<br/>operator / passenger"]
    OWN --> VAL["validate<br/>Zod schema"]
    VAL --> SVC["Domain services<br/>auth · inventory · booking · payment"]
    SVC --> REPO["Prisma repositories"]
    REPO --> DB[("PostgreSQL")]
    SVC --> PAY["SSLCommerz client"]
    SVC --> ERR["Error mapper"]
    ERR --> HTTP
```

**Layering, kept shallow:** route → middleware → service → Prisma. No repository abstraction beyond Prisma itself; no command bus, no domain events.

| Module | Responsibility |
|---|---|
| `auth` | Register, login, logout, current user |
| `stations` | Station CRUD and lookup |
| `schedules` | Operator/admin schedule CRUD, occupancy reads |
| `bookings` | Create hold, read bookings, expire |
| `payments` | Create SSLCommerz session, handle IPN, reconcile |
| `admin` | User listing and status changes |

**Rules**

| Rule | Detail |
|---|---|
| Deny by default | Every route declares `public`, `authenticated`, or a role set. An undeclared route is unreachable. |
| Ownership in the query | Operator filters are applied in the Prisma `where`, never as a post-fetch check. |
| Transactions own invariants | Seat allocation and payment confirmation are single transactions. |
| Services return domain results | Routes do not contain business rules. |
| No business logic in middleware | Middleware only authenticates, authorises, and validates shape. |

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

    users {
        uuid id PK
        string email UK
        string password_hash
        string full_name
        enum role
        bool is_active
        timestamp created_at
    }
    schedules {
        uuid id PK
        uuid operator_id FK
        uuid origin_station_id FK
        uuid destination_station_id FK
        string train_name
        timestamp departs_at
        timestamp arrives_at
        int fare_bdt
        bool is_active
    }
    bookings {
        uuid id PK
        uuid passenger_id FK
        uuid schedule_id FK
        string reference UK
        enum status
        int quantity
        int total_bdt
        timestamp expires_at
        timestamp created_at
    }
    tickets {
        uuid id PK
        uuid booking_id FK
        string traveller_name
        int traveller_age
        int seat_number
    }
    payments {
        uuid id PK
        uuid booking_id FK
        string provider_txn_id UK
        int amount_bdt
        enum status
        json raw_payload
    }
    stations {
        uuid id PK
        string code UK
        string name
        string city
        bool is_active
    }
```

### Key storage decisions

| Decision | Rationale |
|---|---|
| **Availability is computed, not stored as a single counter** | `100 − (confirmed seats + unexpired pending seats)`. Expired holds stop counting the instant they expire, so a failed cron job cannot permanently lock inventory. |
| **Row lock on the schedule during booking** | `SELECT … FOR UPDATE` on the schedule row serialises competing bookings for that train only. At the stated scale this is simpler and safer than optimistic retries. |
| **Seat numbers assigned at confirmation** | `tickets(schedule_id, seat_number)` is unique, so duplicate seats are impossible even under retries. |
| **`bookings.reference` unique and random** | Satisfies `NFR-SEC-10`; lookup is by reference plus ownership. |
| **`payments` stores provider txn id and status** | Required for idempotency and for reconciling the "paid but not yet confirmed" window. |
| **Money as integer BDT** | Avoids floating-point drift in totals and comparisons. |
| **Timestamps `timestamptz`, displayed in Asia/Dhaka** | One stored truth, one presentation timezone. |
| **Soft state, not hard deletes** | `is_active` on users, stations, schedules keeps history and avoids orphaning bookings. |

### Indexes

| Index | Supports |
|---|---|
| `schedules (origin_station_id, destination_station_id, departs_at)` | Search |
| `schedules (operator_id)` | Operator dashboard |
| `bookings (passenger_id, created_at desc)` | Passenger dashboard |
| `bookings (status, expires_at)` | Expiry sweep |
| `bookings (schedule_id, status)` | Availability calculation |
| `tickets (booking_id)` | Ticket rendering |
| unique `tickets (schedule_id, seat_number)` | No duplicate seats |
| unique `payments (provider_txn_id)` | Payment idempotency |

### Transaction boundary

```mermaid
sequenceDiagram
    participant API
    participant DB
    API->>DB: BEGIN
    API->>DB: SELECT schedule FOR UPDATE
    DB-->>API: schedule row (locked)
    API->>DB: count active seats (confirmed + unexpired pending)
    alt capacity available
        API->>DB: INSERT booking (pending, expires_at = now + 10 min)
        API->>DB: COMMIT
        API-->>API: 201 Created
    else capacity exceeded
        API->>DB: ROLLBACK
        API-->>API: 409 Not enough seats
    end
```

---

## 6. Authentication

```mermaid
sequenceDiagram
    participant U as Passenger
    participant FE as Next.js
    participant API
    participant DB
    U->>FE: Email + password
    FE->>API: POST /api/auth/login
    API->>DB: SELECT user by email
    API->>API: Verify Argon2id hash
    API->>API: Sign JWT (sub, role, 2h)
    API-->>FE: Set-Cookie httpOnly; Secure; SameSite=Lax
    FE-->>U: Redirect to role home
```

| Decision | Detail | Why |
|---|---|---|
| Cookie, not bearer header | httpOnly + Secure + SameSite=Lax | Token unreachable from JS; immune to the usual XSS token theft |
| Token lifetime | 2 hours, no refresh token | No reset flow exists; silent refresh adds complexity for little gain |
| Claims | `sub`, `role`, `iat`, `exp` | Small, sufficient; role re-read on sensitive actions |
| Role changes | Roles are immutable in-app | Prevents privilege escalation (`BR-AUTHZ-05`) |
| Deactivation | Checked against the user row on each request | `BR-AUTH-05` cannot rely on token expiry alone |
| CSRF | SameSite=Lax + JSON content type + Origin check | Sufficient without a token store |
| No verification / reset | Registration returns a session immediately | Matches `FR-AUTH-08`; UI simply omits those paths |

> **Trade-off accepted:** a stolen cookie is valid for up to 2 hours. Logout clears it client-side; server-side revocation would need a session store, which is deliberately out of scope.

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
    ROLE -- yes --> SCOPE["Apply ownership scope<br/>operator_id / passenger_id"]
    SCOPE --> H
```

| Layer | Enforces |
|---|---|
| Route declaration | Public vs authenticated vs role set |
| `authenticate` | Signature, expiry, active account |
| `authorize(role)` | Coarse role gate |
| Ownership scope | Operator sees own schedules; passenger sees own bookings; admin bypasses |
| Database | Unique constraints and foreign keys as the final backstop |

| Resource | Passenger | Operator | Admin |
|---|---|---|---|
| Bookings (own) | read | — | read all |
| Bookings (others) | deny | deny | read |
| Schedules (own) | — | read/write | — |
| Schedules (all) | — | deny | read/write |
| Users | deny | deny | list, deactivate |
| Stations | read | read/write | read/write |

Admin bypass is implemented **once** in the scope helper, not duplicated per route — a single place to audit.

---

## 8. Payment architecture

```mermaid
sequenceDiagram
    participant P as Passenger
    participant FE as Frontend
    participant API
    participant S as SSLCommerz
    participant DB

    P->>FE: Continue to payment
    FE->>API: POST /api/payments/session (booking ref)
    API->>DB: Load pending booking, verify not expired
    API->>S: Create payment session (amount, tran_id)
    S-->>API: Gateway URL
    API-->>FE: Return gateway URL
    FE-->>P: Redirect
    P->>S: Pay on hosted page
    S-->>P: Redirect to /payment/:ref
    S->>API: IPN (val_id, amount, tran_id)
    API->>S: Validate IPN server-side
    API->>DB: Atomic pending → confirmed (WHERE status = 'pending')
    API->>DB: Assign seats, create tickets, store payment
    FE->>API: Poll booking status
    API-->>FE: confirmed
    FE-->>P: Confirmation + tickets
```

| Concern | Decision |
|---|---|
| Source of truth | Validated IPN. The return URL only triggers a poll. |
| Idempotency | Unique `payments.provider_txn_id`; confirmation is a conditional update that succeeds once. |
| Amount check | `payments.amount_bdt = bookings.total_bdt` before confirming. |
| Late IPN / missed IPN | On return, if still pending, call the provider's transaction query as a fallback reconciliation. |
| Expired-but-paid | Blocked by **OD-02**; the architecture reserves a refund/void hook without enabling general refunds. |
| Card data | Never touches the system — hosted page only. |
| Provider outage | Session creation fails cleanly; the hold keeps running and can be retried inside the window. |

---

## 9. External services

| Service | Used for | Failure behaviour |
|---|---|---|
| SSLCommerz sandbox | Payment session, IPN validation, reconciliation query | Payments unavailable; existing bookings unaffected; hold expires |
| Neon / Supabase | Managed Postgres, pooling, PITR backups | App returns 503; no partial writes (transactions) |
| Vercel | Hosting, edge caching, cron, logs | Platform outage; app unavailable |
| GitHub Actions | CI checks and migrations | Deploys blocked, not the app |

No email, SMS, maps, analytics, or auth provider integrations exist in MVP.

---

## 10. API communication

| Aspect | Decision | Why |
|---|---|---|
| Style | REST + JSON over HTTPS | Small domain, well-understood, cacheable reads |
| Base path | `/api` (proxied to one origin) | Cookie auth works without CORS |
| Versioning | None in MVP; additive changes only | No third-party consumers |
| Auth transport | httpOnly cookie | See §6 |
| Validation | Zod at the edge | Consistent 422 responses |
| Errors | `{ error: { code, message, details, requestId } }` | Machine-readable plus safe to display |
| Pagination | Offset-based, admin lists only | Data volume is tiny; cursor paging is premature |
| Idempotency | Conditional updates, not client keys | Server state decides, not the client |
| Status codes | 200/201/204, 400, 401, 403, 404, 409, 410, 422, 429, 500, 503 | Conventional, no custom codes |

**Cache policy:** public search results are cached briefly at the edge (≤30 s) and invalidated on schedule changes; everything authenticated is `no-store`.

---

## 11. Data flow

### Search (read path)

```mermaid
flowchart LR
    A["Search form"] --> B["GET /api/schedules?from&to&date"]
    B --> C["Validate + parse in Asia/Dhaka"]
    C --> D["Query active future schedules"]
    D --> E["Compute active seats per schedule"]
    E --> F["Return results sorted by departure"]
    F --> G["Render list<br/>sold out where 0"]
```

### Booking creation (write path)

1. Authenticate passenger.
2. Validate traveller records (one per ticket, quantity matches).
3. Begin transaction, lock the schedule row.
4. Reject if schedule is inactive, departed, or capacity exceeded.
5. Insert `pending` booking with `expires_at = now() + 10 min`.
6. Commit, return reference, redirect to payment.

### Expiry

| Mechanism | Role |
|---|---|
| Lazy release | Availability query only counts pending bookings with `expires_at > now()`. Correctness does not depend on a job. |
| Payment guard | A payment session cannot be created for an expired booking. |
| Cron housekeeping | Marks stale pending bookings `expired` so admin views are clean; safe to miss a run. |

---

## 12. Error handling

| Layer | Behaviour |
|---|---|
| Validation | 422 with field-level details; UI maps to inputs |
| Auth | 401 → redirect to login preserving the intended route |
| Authorisation | 403 → access-denied screen, no resource details leaked |
| Not found | 404 for missing or non-owned resources (do not distinguish) |
| Conflict | 409 for insufficient seats; payload includes current availability |
| Gone | 410 for expired booking / payment attempt |
| Provider error | 502 mapped to a friendly payment message; raw payload logged server-side only |
| Unexpected | 500 with `requestId`; stack traces never returned |
| Client network | Query retries once, then an inline retry state |

**Logging:** one JSON line per request (`requestId`, route, status, duration, userId where present). Never log passwords, cookies, or full payment payloads.

**Correlation:** `x-request-id` generated at the edge, echoed in the error body and logs.

---

## 13. Deployment architecture

```mermaid
flowchart TD
    GH["GitHub main"] --> CI["GitHub Actions<br/>typecheck · lint · test · migrate check"]
    CI --> FEV["Vercel: frontend<br/>preview + production"]
    CI --> BEV["Vercel: backend<br/>preview + production"]
    FEV -->|"/api rewrite"| BEV
    BEV --> NEON[("Neon Postgres<br/>pooled + direct URL")]
    BEV --> PAY["SSLCommerz sandbox"]
    BEV --> LOGS["Vercel logs"]
```

| Concern | Decision |
|---|---|
| Environments | Local · Vercel preview per PR · production |
| Config | Environment variables per Vercel project; `.env.example` documents them |
| Migrations | Run in CI/deploy step against the direct (non-pooled) connection |
| Connections | Pooled URL at runtime; direct URL for migrations |
| Secrets | Vercel env vars; never committed |
| Rollback | Vercel instant rollback; migrations must be backward-compatible for one release |
| Cron | Single housekeeping job; correctness does not depend on it |
| Backups | Provider point-in-time recovery |

**Cost:** free tiers throughout; the only paid risk is exceeding Neon's compute hours.

---

## 14. Architecture decisions summary

| # | Decision | Alternative rejected | Reason |
|---|---|---|---|
| AD-01 | Modular monolith | Microservices | One team, one domain, trivial scale |
| AD-02 | Two Vercel projects, one proxied origin | Single Next.js app with API routes | Keeps backend independently testable while preserving same-origin cookies |
| AD-03 | Cookie JWT | localStorage bearer | XSS-resistant, no refresh store |
| AD-04 | Pessimistic row lock | Optimistic retries / distributed lock | Correct and simple at this scale |
| AD-05 | Computed availability | Stored counter | No drift, no dependence on cron |
| AD-06 | Prisma + Postgres | NoSQL | Transactions and unique constraints are the product guarantee |
| AD-07 | REST | GraphQL | One client, simple resources |
| AD-08 | No queue / no Redis | Background jobs, cache | Nothing requires async processing yet |
| AD-09 | Argon2id | bcrypt | Stronger defaults, native support |
| AD-10 | Print stylesheet | Server-side PDF | Avoids storage and a render service |

---

## 15. Open architecture risks

| Risk | Impact | Mitigation |
|---|---|---|
| **OD-02** (paid after expiry) has no policy | Money taken, no seat, no refund path | Decide before payment work; reserve refund/void hook |
| Vercel Hobby cron is coarse | Stale pending rows in admin views | Lazy expiry keeps correctness; cron is cosmetic |
| Serverless cold starts | Slower first search | Edge caching for public reads |
| Cookie + custom domain mismatch | Auth failures in preview | Use the proxied single-origin setup; verify per environment |
| No server-side token revocation | Stolen cookie valid ≤2 h | Short lifetime; add session store only if needed |
| Prisma cold-connection latency | Slow first query | Pooled connection string |
