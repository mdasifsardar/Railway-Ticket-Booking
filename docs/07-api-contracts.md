# 07 — API Contracts

**Project:** Railway Ticket Booking System
**Status:** Design · 2026-12-04
**Approved backend:** Node.js · Express · MongoDB · MongoDB Atlas · better-auth
**Protocol:** REST over HTTPS
**Sources:** [`01`](01-problem-discovery.md) · [`02`](02-requirements.md) · [`03`](03-use-cases-business-rules.md) · [`05`](05-system-architecture.md) · [`06`](06-database-design.md)

**Scope:** endpoint contracts only. No implementation, no schema changes, no technology substitutions.

> ⚠️ Numbering collision: `07-tech-stack.md` and this file both use the `07` prefix. Suggest renumbering one of them later.

---

## 1. Conventions

| Item | Decision |
|---|---|
| Base path | `/api` |
| Content type | `application/json; charset=utf-8` |
| Versioning | None in MVP; additive changes only |
| Money | Integer **BDT taka** in all payloads (field suffix `Bdt`) |
| Dates | ISO 8601 UTC (`2026-12-12T02:30:00.000Z`); client renders in Asia/Dhaka |
| IDs | 24-char hex ObjectId strings |
| Booking reference | `RTB-XXXXXXXX` (Crockford base32), used as the public booking key |
| Pagination | `?page=1&limit=20` (default 20, max 100) |
| Sorting | Fixed per endpoint; no client-supplied sort in MVP |

### 1.1 Success shapes

- **Single resource:** the object itself.
- **Collection:** `{ "data": [...], "meta": { "page": 1, "limit": 20, "total": 42 } }`
- **Action with no body:** `204 No Content`.

### 1.2 Error envelope

Every error uses the same shape:

```json
{
  "error": {
    "code": "SEATS_UNAVAILABLE",
    "message": "Not enough seats remaining for this schedule.",
    "details": { "seatsAvailable": 2, "requested": 4 },
    "requestId": "req_01J..."
  }
}
```

### 1.3 Error codes

| Code | HTTP | Meaning |
|---|---|---|
| `VALIDATION_FAILED` | 422 | Body/query failed field rules; `details.fields` maps field → message |
| `UNAUTHENTICATED` | 401 | No or invalid session |
| `ACCOUNT_INACTIVE` | 401 | Session valid but account deactivated |
| `FORBIDDEN` | 403 | Authenticated but not allowed |
| `NOT_FOUND` | 404 | Missing **or not owned** resource (never distinguished) |
| `EMAIL_TAKEN` | 409 | Registration with an existing email |
| `SEATS_UNAVAILABLE` | 409 | Not enough seats at request time |
| `BOOKING_NOT_PAYABLE` | 409 | Booking is not `awaiting_payment` |
| `SCHEDULE_UNAVAILABLE` | 409 | Inactive, past, or deleted schedule |
| `PAYMENT_AMOUNT_MISMATCH` | 409 | Callback amount ≠ booking total |
| `DUPLICATE_PAYMENT` | 409 | A validated payment already exists |
| `RATE_LIMITED` | 429 | Too many attempts |
| `NOT_IMPLEMENTED` | 501 | Deferred feature (cancellation) |
| `INTERNAL` | 500 | Unexpected; no internals leaked |
| `UPSTREAM_UNAVAILABLE` | 502 | SSLCommerz unreachable |

### 1.4 Roles

`passenger` · `operator` · `admin` — stored on `users.role`. Set to `passenger` at registration; only an admin can promote a passenger to `operator` or `admin` (§4.4).

### 1.5 Rate limits

| Scope | Limit |
|---|---|
| `POST /api/auth/sign-in/email` | 10 / 15 min / IP + email |
| `POST /api/auth/sign-up/email` | 5 / hour / IP |
| `POST /api/bookings` | 20 / hour / user |
| `POST /api/bookings/{reference}/payments` | 10 / hour / booking |
| All other authenticated routes | 300 / 15 min / user |

---

## 2. How better-auth is used for authenticated requests

```mermaid
sequenceDiagram
    participant C as Browser
    participant E as Express
    participant BA as better-auth
    participant DB as MongoDB

    C->>E: POST /api/auth/sign-in/email
    E->>BA: delegate to auth.handler
    BA->>DB: verify account + create session
    BA-->>C: Set-Cookie better-auth.session_token (httpOnly, Secure, SameSite=Lax)
    C->>E: GET /api/bookings (cookie sent automatically)
    E->>BA: auth.api.getSession({ headers })
    BA->>DB: read session
    BA-->>E: { user: { id, role, isActive } }
    E->>E: attach req.user, check role/ownership
    E-->>C: 200 resource
```

| Concern | Decision |
|---|---|
| Library mount | better-auth handler is mounted at `/api/auth/*`; these routes are not hand-written |
| Credential storage | `accounts` collection, hashed by better-auth |
| Session transport | httpOnly cookie `better-auth.session_token`; **no Authorization header, no bearer tokens** |
| Session lookup | `auth.api.getSession({ headers })` in one `authenticate` middleware |
| Session revocation | Sessions live in MongoDB; deactivation or logout invalidates immediately |
| Role source | `users.role`, read from the session user on every request |
| Deactivation | Middleware re-checks `isActive`; a valid cookie is not enough |
| CSRF | SameSite=Lax + `Origin` allow-list configured in better-auth `trustedOrigins` |
| Email verification | Disabled — registration returns an active session immediately |
| Password reset | Disabled — no endpoint is exposed |
| Admin creation | No API; seeded directly in the database |

**Middleware contract**

| Middleware | Behaviour |
|---|---|
| `authenticate` | 401 `UNAUTHENTICATED` when no session |
| `requireActive` | 401 `ACCOUNT_INACTIVE` when `isActive` is false |
| `requireRole(...roles)` | 403 `FORBIDDEN` |
| `requireOwner` | 404 `NOT_FOUND` when the resource is not owned (admin bypasses) |

---

## 3. Authentication endpoints

### 3.1 `POST /api/auth/sign-up/email`

| Field | Value |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/api/auth/sign-up/email` |
| **Authentication** | Public |
| **Authorization** | None |
| **Path params** | — |
| **Query params** | — |
| **Request body** | `{ "name": string, "email": string, "password": string, "role": "passenger" }` |
| **Validation** | `name` 1–120 chars; `email` valid + lowercased + unique; `password` ≥ 8 chars; `role` must be `passenger` when present — `operator`, `admin`, `superadmin` and any other value are rejected |
| **Success** | `201` → `{ "user": { "id", "name", "email", "role", "isActive" }, "session": {...} }` + session cookie |
| **Errors** | `409 EMAIL_TAKEN`, `422 VALIDATION_FAILED`, `429 RATE_LIMITED` |
| **Status code** | `201` |

### 3.2 `POST /api/auth/sign-in/email`

| Field | Value |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/api/auth/sign-in/email` |
| **Authentication** | Public |
| **Authorization** | None |
| **Path params** | — |
| **Query params** | — |
| **Request body** | `{ "email": string, "password": string }` |
| **Validation** | Both required; email normalised to lowercase |
| **Success** | `200` → `{ "user": { "id", "name", "email", "role" } }` + session cookie |
| **Errors** | `401 UNAUTHENTICATED` (generic message — never reveal which field), `401 ACCOUNT_INACTIVE`, `429 RATE_LIMITED` |
| **Status code** | `200` |

### 3.3 `POST /api/auth/sign-out`

| Field | Value |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/api/auth/sign-out` |
| **Authentication** | Session cookie |
| **Authorization** | Any authenticated role |
| **Path params** | — |
| **Query params** | — |
| **Request body** | — |
| **Validation** | None |
| **Success** | `204` + cookie cleared; session row removed |
| **Errors** | `401 UNAUTHENTICATED` |
| **Status code** | `204` |

### 3.4 `GET /api/auth/get-session`

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/auth/get-session` |
| **Authentication** | Session cookie |
| **Authorization** | Any |
| **Path params** | — |
| **Query params** | — |
| **Request body** | — |
| **Validation** | None |
| **Success** | `200` → `{ "user": { "id", "name", "email", "role", "isActive" }, "session": { "expiresAt" } }` |
| **Errors** | `401 UNAUTHENTICATED` |
| **Status code** | `200` |

### 3.5 `GET /api/me`

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/me` |
| **Authentication** | Session cookie |
| **Authorization** | Any active role |
| **Path params** | — |
| **Query params** | — |
| **Request body** | — |
| **Validation** | None |
| **Success** | `200` → `{ "id", "name", "email", "role", "isActive", "createdAt" }` |
| **Errors** | `401 UNAUTHENTICATED`, `401 ACCOUNT_INACTIVE` |
| **Status code** | `200` |

---

## 4. User endpoints (admin)

### 4.1 `GET /api/admin/users`

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/admin/users` |
| **Authentication** | Session cookie |
| **Authorization** | `admin` |
| **Path params** | — |
| **Query params** | `q` (email/name substring), `role` (`passenger\|operator\|admin`), `status` (`active\|inactive`), `page`, `limit` |
| **Request body** | — |
| **Validation** | `role`/`status` must be known enums; `page ≥ 1`; `1 ≤ limit ≤ 100`; `q` ≤ 120 chars |
| **Success** | `200` → `{ "data": [{ "id", "name", "email", "role", "isActive", "createdAt" }], "meta": { "page", "limit", "total" } }` |
| **Errors** | `401`, `403`, `422 VALIDATION_FAILED` |
| **Status code** | `200` |

### 4.2 `GET /api/admin/users/{id}`

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/admin/users/{id}` |
| **Authentication** | Session cookie |
| **Authorization** | `admin` |
| **Path params** | `id` — user ObjectId |
| **Query params** | — |
| **Request body** | — |
| **Validation** | `id` must be a valid ObjectId |
| **Success** | `200` → user object + counts (`schedules`, `bookings`) |
| **Errors** | `401`, `403`, `404 NOT_FOUND`, `422` |
| **Status code** | `200` |

### 4.3 `PATCH /api/admin/users/{id}/status`

| Field | Value |
|---|---|
| **Method** | `PATCH` |
| **Endpoint** | `/api/admin/users/{id}/status` |
| **Authentication** | Session cookie |
| **Authorization** | `admin` |
| **Path params** | `id` — user ObjectId |
| **Query params** | — |
| **Request body** | `{ "isActive": boolean }` |
| **Validation** | Target must exist and must **not** be an `admin`; actor cannot target self; `isActive` boolean |
| **Success** | `200` → `{ "id", "isActive", "updatedAt" }`; audit log written |
| **Errors** | `401`, `403 FORBIDDEN` (target is admin/self), `404`, `422` |
| **Status code** | `200` |

### 4.4 `PATCH /api/admin/users/{id}/role`

| Field | Value |
|---|---|
| **Method** | `PATCH` |
| **Endpoint** | `/api/admin/users/{id}/role` |
| **Authentication** | Session cookie |
| **Authorization** | `admin` |
| **Path params** | `id` — user ObjectId |
| **Query params** | — |
| **Request body** | `{ "role": "operator" \| "admin" }` |
| **Validation** | Target must exist and must currently be a `passenger`; actor cannot target self; `role` must be `operator` or `admin` |
| **Success** | `200` → `{ "id", "role", "updatedAt" }`; audit log written; the new role applies on the target's next request, with no new session |
| **Errors** | `401`, `403 FORBIDDEN` (self), `404 NOT_FOUND`, `422 VALIDATION_FAILED` (target not a passenger, unknown role) |
| **Status code** | `200` |

> No password-reset endpoint exists by design. A role can change only through this promotion endpoint: `passenger` → `operator` or `admin`, never downward.

---

## 5. Station endpoints

### 5.1 `GET /api/stations`

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/stations` |
| **Authentication** | Public |
| **Authorization** | None |
| **Path params** | — |
| **Query params** | `q` (name/code/city substring), `active` (`true` default), `page`, `limit` |
| **Request body** | — |
| **Validation** | `limit ≤ 100`; `active` boolean |
| **Success** | `200` → `{ "data": [{ "id", "code", "name", "city", "isActive" }], "meta": {...} }` |
| **Errors** | `422 VALIDATION_FAILED` |
| **Status code** | `200` |

### 5.2 `GET /api/stations/{id}`

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/stations/{id}` |
| **Authentication** | Public |
| **Authorization** | None |
| **Path params** | `id` — station ObjectId |
| **Query params** | — |
| **Request body** | — |
| **Validation** | Valid ObjectId |
| **Success** | `200` → station object |
| **Errors** | `404 NOT_FOUND`, `422` |
| **Status code** | `200` |

### 5.3 `POST /api/stations`

| Field | Value |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/api/stations` |
| **Authentication** | Session cookie |
| **Authorization** | `operator` \| `admin` |
| **Path params** | — |
| **Query params** | — |
| **Request body** | `{ "code": string, "name": string, "city": string }` |
| **Validation** | `code` `^[A-Z]{2,8}$` and unique; `name`/`city` 1–120 chars |
| **Success** | `201` → station object |
| **Errors** | `401`, `403`, `409` (duplicate code), `422` |
| **Status code** | `201` |

### 5.4 `PATCH /api/stations/{id}`

| Field | Value |
|---|---|
| **Method** | `PATCH` |
| **Endpoint** | `/api/stations/{id}` |
| **Authentication** | Session cookie |
| **Authorization** | `operator` \| `admin` |
| **Path params** | `id` — station ObjectId |
| **Query params** | — |
| **Request body** | `{ "name"?: string, "city"?: string, "isActive"?: boolean }` |
| **Validation** | At least one field; `code` is immutable; `isActive:false` blocked if referenced by an active future schedule |
| **Success** | `200` → updated station |
| **Errors** | `401`, `403`, `404`, `409 SCHEDULE_UNAVAILABLE` (station in use), `422` |
| **Status code** | `200` |

---

## 6. Train and route endpoints

> **Model note:** there is no separate `trains` or `routes` collection. A train is `trainName`/`trainNumber` on a schedule; a route is an origin→destination pair. These endpoints are **read-only derived views** over schedules. This is a contract decision, not a schema change.

### 6.1 `GET /api/routes`

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/routes` |
| **Authentication** | Public |
| **Authorization** | None |
| **Path params** | — |
| **Query params** | `active` (`true` default), `limit` |
| **Request body** | — |
| **Validation** | `limit ≤ 100` |
| **Success** | `200` → `{ "data": [{ "origin": { "id", "code", "name" }, "destination": { "id", "code", "name" }, "upcomingSchedules": number }] }` |
| **Errors** | `422` |
| **Status code** | `200` |

### 6.2 `GET /api/trains`

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/trains` |
| **Authentication** | Public |
| **Authorization** | None |
| **Path params** | — |
| **Query params** | `q` (name substring), `limit` |
| **Request body** | — |
| **Validation** | `limit ≤ 100`; `q` ≤ 120 chars |
| **Success** | `200` → `{ "data": [{ "trainName", "trainNumber", "scheduleCount" }] }` |
| **Errors** | `422` |
| **Status code** | `200` |

---

## 7. Schedule and search endpoints

### 7.0 `GET /api/v1/trains/upcoming` — public upcoming train list

This public endpoint returns future train records across all operators. Optional
route and journey-date filters narrow the list. If all filters are omitted, it
returns all upcoming trains; the search page count reflects the returned list.

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/v1/trains/upcoming` |
| **Authentication** | Public |
| **Authorization** | None |
| **Path params** | — |
| **Query params** | `origin` (station name substring, case-insensitive), `destination` (station name substring, case-insensitive), and `date` (`YYYY-MM-DD`, Asia/Dhaka); each is optional |
| **Request body** | — |
| **Validation** | Origin and destination are 1–120 characters and must differ when both are supplied; date must be today or later in Asia/Dhaka; returns future departures only and excludes records explicitly marked inactive; results sorted by departure time ascending. The server computes `durationMinutes`, `seatsAvailable`, and `isSoldOut`; `meta.total` equals the result count. |
| **Success** | `200` → `{ "data": [{ "id", "name", "number", "origin", "destination", "departureTime", "arrivalTime", "durationMinutes", "timeZone", "fare", "capacity", "confirmedCount", "seatsAvailable", "isSoldOut", "createdAt", "updatedAt" }], "meta": { "total": number } }` |
| **Errors** | `500 INTERNAL` |
| **Status code** | `200` |

### 7.0.1 `GET /api/v1/trains/upcoming/{id}` — public train detail

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/v1/trains/upcoming/{id}` |
| **Authentication** | Public |
| **Authorization** | None |
| **Path params** | `id` — train id |
| **Query params** | — |
| **Request body** | — |
| **Validation** | Valid id; train is active and has a future departure |
| **Success** | `200` → `{ "data": { "id", "name", "number", "origin", "destination", "departureTime", "arrivalTime", "durationMinutes", "timeZone", "fare", "capacity", "confirmedCount", "seatsAvailable", "isSoldOut", "createdAt", "updatedAt" } }` |
| **Errors** | `400 INVALID_ID`, `404 NOT_FOUND`, `500 INTERNAL` |
| **Status code** | `200` |

### 7.1 `GET /api/schedules` — train search

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/schedules` |
| **Authentication** | Public |
| **Authorization** | None |
| **Path params** | — |
| **Query params** | `origin` (station id, required), `destination` (station id, required), `date` (`YYYY-MM-DD`, required), `page`, `limit` |
| **Request body** | — |
| **Validation** | Valid ObjectIds; `origin ≠ destination`; `date` parses and is not in the past (Asia/Dhaka); `limit ≤ 100` |
| **Success** | `200` → `{ "data": [{ "id", "trainName", "trainNumber", "origin", "destination", "departsAt", "arrivesAt", "durationMinutes", "fareBdt", "seatsTotal", "seatsSold", "seatsAvailable", "isSoldOut" }], "meta": {...} }` sorted by `departsAt` asc |
| **Errors** | `422 VALIDATION_FAILED` |
| **Status code** | `200` |

### 7.2 `GET /api/schedules/{id}`

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/schedules/{id}` |
| **Authentication** | Public |
| **Authorization** | None |
| **Path params** | `id` — schedule ObjectId |
| **Query params** | — |
| **Request body** | — |
| **Validation** | Valid ObjectId |
| **Success** | `200` → full schedule + station objects + `seatsAvailable` |
| **Errors** | `404 NOT_FOUND`, `422` |
| **Status code** | `200` |

### 7.3 `GET /api/schedules/{id}/availability`

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/schedules/{id}/availability` |
| **Authentication** | Public |
| **Authorization** | None |
| **Path params** | `id` — schedule ObjectId |
| **Query params** | — |
| **Request body** | — |
| **Validation** | Valid ObjectId |
| **Success** | `200` → `{ "seatsTotal": 100, "seatsSold": 58, "seatsAvailable": 42, "isSoldOut": false, "advisory": true }` |
| **Errors** | `404`, `422` |
| **Status code** | `200` |

> `advisory: true` is intentional: no seats are held, so availability can change before payment completes.

### 7.4 `POST /api/schedules`

| Field | Value |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/api/schedules` |
| **Authentication** | Session cookie |
| **Authorization** | `operator` \| `admin` |
| **Path params** | — |
| **Query params** | — |
| **Request body** | `{ "trainName": string, "trainNumber"?: string, "originStationId": string, "destinationStationId": string, "departsAt": ISO, "arrivesAt": ISO, "fareBdt": number }` |
| **Validation** | `trainName` 1–120; both stations exist, are active, and differ; `arrivesAt > departsAt`; `departsAt` in the future; `fareBdt` integer ≥ 1; operator owns the schedule (implicit via `operatorId = req.user.id`) |
| **Success** | `201` → schedule object with `seatsTotal: 100, seatsSold: 0` |
| **Errors** | `401`, `403`, `422`, `409 SCHEDULE_UNAVAILABLE` (invalid station) |
| **Status code** | `201` |

### 7.5 `PATCH /api/schedules/{id}`

| Field | Value |
|---|---|
| **Method** | `PATCH` |
| **Endpoint** | `/api/schedules/{id}` |
| **Authentication** | Session cookie |
| **Authorization** | `operator` (own) \| `admin` |
| **Path params** | `id` — schedule ObjectId |
| **Query params** | — |
| **Request body** | `{ "trainName"?, "trainNumber"?, "departsAt"?, "arrivesAt"?, "fareBdt"? }` |
| **Validation** | At least one field; time ordering preserved; `fareBdt` integer ≥ 1; **stations and `seatsSold` are immutable**; cannot edit a departed schedule |
| **Success** | `200` → updated schedule |
| **Errors** | `401`, `403`, `404`, `409 SCHEDULE_UNAVAILABLE` (departed), `422` |
| **Status code** | `200` |

### 7.6 `PATCH /api/schedules/{id}/status`

| Field | Value |
|---|---|
| **Method** | `PATCH` |
| **Endpoint** | `/api/schedules/{id}/status` |
| **Authentication** | Session cookie |
| **Authorization** | `operator` (own) \| `admin` |
| **Path params** | `id` — schedule ObjectId |
| **Query params** | — |
| **Request body** | `{ "isActive": boolean }` |
| **Validation** | Boolean; deactivation hides the schedule from search but does **not** invalidate confirmed tickets |
| **Success** | `200` → `{ "id", "isActive", "updatedAt" }` |
| **Errors** | `401`, `403`, `404`, `422` |
| **Status code** | `200` |

### 7.7 `GET /api/operator/schedules`

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/operator/schedules` |
| **Authentication** | Session cookie |
| **Authorization** | `operator` (own only) |
| **Path params** | — |
| **Query params** | `from` (date), `to` (date), `active`, `page`, `limit` |
| **Request body** | — |
| **Validation** | Dates parse; `from ≤ to`; `limit ≤ 100` |
| **Success** | `200` → schedules owned by the caller with `seatsSold`, `seatsAvailable`, `bookingCount` |
| **Errors** | `401`, `403`, `422` |
| **Status code** | `200` |

### 7.8 `GET /api/admin/schedules`

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/admin/schedules` |
| **Authentication** | Session cookie |
| **Authorization** | `admin` |
| **Path params** | — |
| **Query params** | `operatorId`, `from`, `to`, `active`, `page`, `limit` |
| **Request body** | — |
| **Validation** | `operatorId` valid ObjectId if present; dates parse |
| **Success** | `200` → all schedules with operator summary |
| **Errors** | `401`, `403`, `422` |
| **Status code** | `200` |

---

## 8. Booking endpoints

### 8.1 `POST /api/bookings`

| Field | Value |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/api/bookings` |
| **Authentication** | Session cookie |
| **Authorization** | `passenger` |
| **Path params** | — |
| **Query params** | — |
| **Request body** | `{ "scheduleId": string, "quantity": number, "travellers": [{ "name": string, "age": number }] }` |
| **Validation** | Schedule exists, active, future; `1 ≤ quantity ≤ 100`; `travellers.length === quantity`; each name 1–120; each age integer 1–120; `quantity ≤ seatsAvailable` at request time (advisory check) |
| **Success** | `201` → `{ "reference": "RTB-7K2M9Q4X", "status": "awaiting_payment", "scheduleId", "quantity", "fareBdt", "totalBdt", "expiresIn": null, "createdAt" }` |
| **Errors** | `401`, `403`, `409 SEATS_UNAVAILABLE`, `409 SCHEDULE_UNAVAILABLE`, `422` |
| **Status code** | `201` |

> **No seats are reserved.** The 201 confirms only that a payable booking was created. Seat allocation happens on payment confirmation.

### 8.2 `GET /api/bookings`

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/bookings` |
| **Authentication** | Session cookie |
| **Authorization** | `passenger` (own) \| `admin` (all) |
| **Path params** | — |
| **Query params** | `status`, `scope` (`upcoming\|past`), `page`, `limit` |
| **Request body** | — |
| **Validation** | `status` known enum; `limit ≤ 100` |
| **Success** | `200` → `{ "data": [{ "reference", "status", "trainName", "origin", "destination", "departsAt", "quantity", "totalBdt", "createdAt" }], "meta": {...} }` |
| **Errors** | `401`, `403`, `422` |
| **Status code** | `200` |

### 8.3 `GET /api/bookings/{reference}`

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/bookings/{reference}` |
| **Authentication** | Session cookie |
| **Authorization** | Owning `passenger` \| `admin` |
| **Path params** | `reference` — `RTB-XXXXXXXX` |
| **Query params** | — |
| **Request body** | — |
| **Validation** | Reference format `^RTB-[0-9A-Z]{8}$` |
| **Success** | `200` → booking + `scheduleSnapshot` + `tickets` + `paymentSummary` |
| **Errors** | `401`, `403`, `404 NOT_FOUND` (also used when not owned), `422` |
| **Status code** | `200` |

### 8.4 `POST /api/bookings/{reference}/cancel`

| Field | Value |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/api/bookings/{reference}/cancel` |
| **Authentication** | Session cookie |
| **Authorization** | Owning `passenger` \| `admin` |
| **Path params** | `reference` |
| **Query params** | — |
| **Request body** | — |
| **Validation** | — |
| **Success** | — |
| **Errors** | `501 NOT_IMPLEMENTED` — cancellation is deferred; no refund policy exists |
| **Status code** | `501` |

> Reserved and intentionally unimplemented. It must not silently succeed.

---

## 9. Payment endpoints

### 9.1 `POST /api/bookings/{reference}/payments`

| Field | Value |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/api/bookings/{reference}/payments` |
| **Authentication** | Session cookie |
| **Authorization** | Owning `passenger` \| `admin` |
| **Path params** | `reference` |
| **Query params** | — |
| **Request body** | `{ "successUrl": string, "failUrl": string, "cancelUrl": string }` (optional; defaults derived from config) |
| **Validation** | Booking must be `awaiting_payment`; URLs must be same-origin allow-listed; no validated payment may already exist |
| **Success** | `201` → `{ "providerTxnId", "gatewayUrl", "amountBdt", "currency": "BDT" }` |
| **Errors** | `401`, `403`, `404`, `409 BOOKING_NOT_PAYABLE`, `409 DUPLICATE_PAYMENT`, `422`, `429`, `502 UPSTREAM_UNAVAILABLE` |
| **Status code** | `201` |

### 9.2 `POST /api/payments/ipn` — provider callback

| Field | Value |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/api/payments/ipn` |
| **Authentication** | **Provider-authenticated**, not user-authenticated: payload validated server-side against SSLCommerz |
| **Authorization** | None (no session); source validation + `val_id` verification |
| **Path params** | — |
| **Query params** | — |
| **Request body** | SSLCommerz form-encoded callback (`tran_id`, `val_id`, `amount`, `status`, …) |
| **Validation** | `tran_id` resolves to a known booking; `val_id` validates with the provider; `amount` equals `bookings.totalBdt`; booking is `awaiting_payment` |
| **Success** | `200` → `{ "acknowledged": true }` (idempotent; duplicate callbacks also return 200) |
| **Errors** | `400` malformed, `409 PAYMENT_AMOUNT_MISMATCH` (recorded, not confirmed), `500` (provider retries) |
| **Status code** | `200` |

> Never returns 2xx for an unverifiable callback that changes state. Unknown references are acknowledged (`200`) and logged, never confirmed.

### 9.3 `GET /api/bookings/{reference}/payments`

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/bookings/{reference}/payments` |
| **Authentication** | Session cookie |
| **Authorization** | Owning `passenger` \| `admin` |
| **Path params** | `reference` |
| **Query params** | — |
| **Request body** | — |
| **Validation** | Reference format |
| **Success** | `200` → `{ "data": [{ "providerTxnId", "amountBdt", "status", "createdAt", "validatedAt" }] }` (raw payloads excluded) |
| **Errors** | `401`, `403`, `404` |
| **Status code** | `200` |

### 9.4 `GET /api/admin/refunds`

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/admin/refunds` |
| **Authentication** | Session cookie |
| **Authorization** | `admin` |
| **Path params** | — |
| **Query params** | `status` (`manual_pending\|completed\|rejected`), `page`, `limit` |
| **Request body** | — |
| **Validation** | Known enum; `limit ≤ 100` |
| **Success** | `200` → `{ "data": [{ "id", "bookingReference", "amountBdt", "reason", "status", "createdAt" }], "meta": {...} }` |
| **Errors** | `401`, `403`, `422` |
| **Status code** | `200` |

### 9.5 `PATCH /api/admin/refunds/{id}`

| Field | Value |
|---|---|
| **Method** | `PATCH` |
| **Endpoint** | `/api/admin/refunds/{id}` |
| **Authentication** | Session cookie |
| **Authorization** | `admin` |
| **Path params** | `id` — refund ObjectId |
| **Query params** | — |
| **Request body** | `{ "status": "completed" \| "rejected", "providerRefundRef"?: string, "notes"?: string }` |
| **Validation** | Refund must be `manual_pending`; `providerRefundRef` required when `completed`; notes ≤ 500 chars |
| **Success** | `200` → updated refund; booking moves `paid_no_seats → refunded`; audit log written |
| **Errors** | `401`, `403`, `404`, `409` (already resolved), `422` |
| **Status code** | `200` |

---

## 10. Ticket endpoints

### 10.1 `GET /api/bookings/{reference}/tickets`

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/bookings/{reference}/tickets` |
| **Authentication** | Session cookie |
| **Authorization** | Owning `passenger` \| `admin` |
| **Path params** | `reference` |
| **Query params** | — |
| **Request body** | — |
| **Validation** | Reference format; booking must be `confirmed` |
| **Success** | `200` → `{ "data": [{ "id", "seatNumber", "travellerName", "travellerAge", "fareBdt" }], "trainName", "departsAt" }` |
| **Errors** | `401`, `403`, `404`, `409` (booking not confirmed), `422` |
| **Status code** | `200` |

> There is no separate ticket lookup by id and no public lookup by reference. Tickets are reachable only through an owned booking.

---

## 11. Admin operations

### 11.1 `GET /api/admin/bookings`

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/admin/bookings` |
| **Authentication** | Session cookie |
| **Authorization** | `admin` |
| **Path params** | — |
| **Query params** | `status`, `scheduleId`, `passengerId`, `from`, `to`, `page`, `limit` |
| **Request body** | — |
| **Validation** | IDs valid; dates parse; `limit ≤ 100` |
| **Success** | `200` → bookings with passenger email and schedule summary |
| **Errors** | `401`, `403`, `422` |
| **Status code** | `200` |

### 11.2 `GET /api/admin/stats`

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/admin/stats` |
| **Authentication** | Session cookie |
| **Authorization** | `admin` |
| **Path params** | — |
| **Query params** | — |
| **Request body** | — |
| **Validation** | None |
| **Success** | `200` → `{ "users": { "total", "operators", "passengers" }, "schedules": { "active", "upcoming" }, "bookings": { "confirmed", "awaiting_payment", "paid_no_seats" }, "refunds": { "manual_pending" } }` |
| **Errors** | `401`, `403` |
| **Status code** | `200` |

### 11.3 `GET /api/admin/audit-logs`

| Field | Value |
|---|---|
| **Method** | `GET` |
| **Endpoint** | `/api/admin/audit-logs` |
| **Authentication** | Session cookie |
| **Authorization** | `admin` |
| **Path params** | — |
| **Query params** | `actorId`, `targetType`, `targetId`, `page`, `limit` |
| **Request body** | — |
| **Validation** | IDs valid; `targetType` known enum |
| **Success** | `200` → `{ "data": [{ "id", "actorId", "action", "targetType", "targetId", "createdAt" }], "meta": {...} }` |
| **Errors** | `401`, `403`, `422` |
| **Status code** | `200` |

---

## 12. Authorization matrix

| Endpoint group | Public | Passenger | Operator | Admin |
|---|---|---|---|---|
| `/api/auth/*` | ✅ (except sign-out) | ✅ | ✅ | ✅ |
| `GET /api/stations`, `/routes`, `/trains` | ✅ | ✅ | ✅ | ✅ |
| `GET /api/schedules*` | ✅ | ✅ | ✅ | ✅ |
| `POST/PATCH /api/stations` | — | — | ✅ | ✅ |
| `POST/PATCH /api/schedules` | — | — | ✅ own | ✅ all |
| `/api/operator/schedules` | — | — | ✅ own | — |
| `/api/bookings*` | — | ✅ own | — | ✅ all |
| `/api/payments/ipn` | Provider only | — | — | — |
| `/api/admin/*` | — | — | — | ✅ |

---

## 13. Contract-level guarantees

| Guarantee | Where enforced |
|---|---|
| A booking is never confirmed without seats | IPN handler + allocation transaction |
| A duplicate IPN cannot double-confirm | `providerTxnId` unique + status transition |
| Two payments cannot both validate | Partial unique index on `payments` |
| A passenger cannot read another's booking | Ownership check returns `404`, not `403` |
| Operator writes are scoped to their own schedules | Query filter, not post-fetch check |
| Deactivated accounts cannot call any authenticated route | `requireActive` on every protected route |
| No card data enters the system | Hosted SSLCommerz checkout only |

---

## 14. Assumptions and open items

| ID | Item | Impact |
|---|---|---|
| API-A1 | better-auth keeps default route paths under `/api/auth/*` | If remapped, client URLs change |
| API-A2 | Cancellation returns `501` until a refund policy exists | UI must not show a cancel button |
| API-A3 | No API versioning | Breaking changes require coordinated deploy |
| API-A4 | `scheduleSnapshot` is returned as stored; it is not re-resolved | Correct by design — receipts are immutable |
| API-Q1 | Should `GET /api/bookings/{reference}` be pollable by reference without a session for guests? | Currently login-only |
| API-Q2 | Should the IPN endpoint also verify source IP allow-list? | Recommended defence-in-depth |
| API-Q3 | Should `POST /api/bookings` reject when `seatsAvailable = 0`? | Currently yes (advisory check) |
