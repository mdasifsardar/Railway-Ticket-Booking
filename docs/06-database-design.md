# 06 — Database Design (MongoDB)

**Project:** Railway Ticket Booking System
**Status:** Design · 2026-12-04
**Approved technology:** MongoDB · MongoDB Atlas — **no alternative database is considered here**
**Sources:** [`01`](01-problem-discovery.md) · [`02`](02-requirements.md) · [`03`](03-use-cases-business-rules.md) · [`05`](05-system-architecture.md) · decision record [`06-mongodb-no-holds`](06-mongodb-no-holds.md)

**Scope:** collections, fields, BSON types, indexes, validators, and invariants. No collections are created by this document, and no application code is written.

> ⚠️ Naming collision: this file and `06-mongodb-no-holds.md` both use the `06` prefix. Suggested fix later: renumber the decision record to `08`.

---

## 1. Conventions

| Convention | Decision |
|---|---|
| Database | One logical database, e.g. `railway` |
| Collection names | Plural, lower camel: `users`, `schedules`, `bookings`, `tickets`, `payments`, `refunds`, `stations`, `auditLogs` |
| Primary key | `_id: ObjectId` for every collection |
| Timestamps | `createdAt` / `updatedAt` as BSON `date`, stored in **UTC** |
| Display timezone | Asia/Dhaka, applied at read time only |
| Money | BSON `int`, **whole BDT taka** (no decimals). See assumption A-01 |
| Enums | BSON `string` with a fixed value set, enforced by validator |
| Deletes | No hard deletes for users, stations, schedules, bookings, payments. Use `isActive` |
| References | ObjectId fields, resolved by the application (`$lookup` where needed) |

---

## 2. Data relationship diagram

```mermaid
erDiagram
    USER ||--o{ SESSION : "has"
    USER ||--o{ ACCOUNT : "has"
    USER ||--o{ SCHEDULE : "operates"
    USER ||--o{ BOOKING : "purchases"
    USER ||--o{ AUDITLOG : "performs"

    STATION ||--o{ SCHEDULE : "origin"
    STATION ||--o{ SCHEDULE : "destination"

    SCHEDULE ||--o{ BOOKING : "is booked by"
    BOOKING ||--o{ TICKET : "issues"
    BOOKING ||--o{ PAYMENT : "attempts"
    BOOKING ||--o| REFUND : "may owe"
    PAYMENT ||--o| REFUND : "is refunded by"

    USER {
        ObjectId _id PK
        string email UK
        string role
        bool isActive
    }
    STATION {
        ObjectId _id PK
        string code UK
        string name
        string city
        bool isActive
    }
    SCHEDULE {
        ObjectId _id PK
        ObjectId operatorId FK
        ObjectId originStationId FK
        ObjectId destinationStationId FK
        date departsAt
        date arrivesAt
        int fareBdt
        int seatsTotal
        int seatsSold
        bool isActive
    }
    BOOKING {
        ObjectId _id PK
        string reference UK
        ObjectId passengerId FK
        ObjectId scheduleId FK
        string status
        int quantity
        int totalBdt
        date createdAt
    }
    TICKET {
        ObjectId _id PK
        ObjectId bookingId FK
        ObjectId scheduleId FK
        int seatNumber
        string travellerName
        int travellerAge
    }
    PAYMENT {
        ObjectId _id PK
        ObjectId bookingId FK
        string providerTxnId UK
        int amountBdt
        string status
    }
    REFUND {
        ObjectId _id PK
        ObjectId bookingId FK
        ObjectId paymentId FK
        int amountBdt
        string status
        string reason
    }
    AUDITLOG {
        ObjectId _id PK
        ObjectId actorId FK
        string action
        string targetType
        ObjectId targetId
    }
```

---

## 3. Collections

### 3.1 `users` (extended from better-auth)

better-auth owns the base shape; `role` and `isActive` are added through its additional-fields configuration.

| Field | BSON type | Required | Notes |
|---|---|---|---|
| `_id` | ObjectId | ✅ | Primary key |
| `name` | string | ✅ | Display name, 1–120 chars |
| `email` | string | ✅ | Lowercased, **unique** |
| `emailVerified` | bool | ✅ | Always `false` — verification is out of scope |
| `image` | string | ❌ | Unused in MVP |
| `role` | string | ✅ | `passenger` \| `operator` \| `admin` |
| `isActive` | bool | ✅ | Default `true`; admin can deactivate |
| `createdAt` | date | ✅ | UTC |
| `updatedAt` | date | ✅ | UTC |

**Constraints**

- `role` is set to `passenger` at registration. It changes only through the admin promotion endpoint (passenger → `operator`/`admin`); seeded admins are provisioned outside the app.
- A deactivated user keeps all history; `isActive: false` blocks authentication.
- No password field here — credentials live in `accounts` (better-auth).

### 3.2 better-auth–managed collections

These are created and maintained by the library. The application must not write them directly.

| Collection | Purpose | Key fields |
|---|---|---|
| `sessions` | Active login sessions | `token` (unique), `userId`, `expiresAt` |
| `accounts` | Credentials and provider links | `userId`, `providerId`, `password` (hash) |
| `verifications` | Verification tokens | Present but unused in MVP |

> Because sessions live in MongoDB, revocation is immediate — a deactivated user's session is rejected on the next request.

### 3.3 `stations`

| Field | BSON type | Required | Notes |
|---|---|---|---|
| `_id` | ObjectId | ✅ | |
| `code` | string | ✅ | 2–8 uppercase letters, **unique** |
| `name` | string | ✅ | 1–120 chars |
| `city` | string | ✅ | 1–120 chars |
| `isActive` | bool | ✅ | Default `true` |
| `createdAt` | date | ✅ | |
| `updatedAt` | date | ✅ | |

**Rules:** `code` is immutable once referenced by a schedule. Stations are never deleted; they are deactivated.

### 3.4 `schedules`

| Field | BSON type | Required | Notes |
|---|---|---|---|
| `_id` | ObjectId | ✅ | |
| `operatorId` | ObjectId | ✅ | → `users._id` (role `operator`) |
| `trainName` | string | ✅ | 1–120 chars |
| `trainNumber` | string | ❌ | Optional display code |
| `originStationId` | ObjectId | ✅ | → `stations._id` |
| `destinationStationId` | ObjectId | ✅ | → `stations._id`, must differ from origin |
| `departsAt` | date | ✅ | UTC; departure |
| `arrivesAt` | date | ✅ | UTC; must be after `departsAt` |
| `fareBdt` | int | ✅ | > 0, whole taka |
| `seatsTotal` | int | ✅ | Fixed `100` |
| `seatsSold` | int | ✅ | Default `0`, `0 ≤ seatsSold ≤ seatsTotal` |
| `isActive` | bool | ✅ | Default `true` |
| `createdAt` | date | ✅ | |
| `updatedAt` | date | ✅ | |

**Why station data is referenced, not embedded:** a rename in `stations` should propagate. With ≤50 schedules, resolving origin/destination at read time is trivial and avoids stale duplicates.

**Why `seatsSold` is a field:** it is the single document that guarantees capacity under concurrency (§7).

### 3.5 `bookings`

| Field | BSON type | Required | Notes |
|---|---|---|---|
| `_id` | ObjectId | ✅ | |
| `reference` | string | ✅ | `RTB-` + 8 Crockford base32 chars, **unique**, unguessable |
| `passengerId` | ObjectId | ✅ | → `users._id` (the purchaser) |
| `scheduleId` | ObjectId | ✅ | → `schedules._id` |
| `status` | string | ✅ | See §8 |
| `quantity` | int | ✅ | 1–100 |
| `fareBdt` | int | ✅ | Fare snapshotted at creation |
| `totalBdt` | int | ✅ | `fareBdt × quantity`, verified server-side |
| `scheduleSnapshot` | object | ✅ | Embedded, frozen at confirmation (see below) |
| `createdAt` | date | ✅ | |
| `updatedAt` | date | ✅ | |
| `confirmedAt` | date | ❌ | Set once on confirmation |
| `abandonedAt` | date | ❌ | Set by cleanup |
| `failureReason` | string | ❌ | e.g. `payment_declined` |

**`scheduleSnapshot` (embedded object):** `trainName`, `trainNumber`, `originCode`, `originName`, `destinationCode`, `destinationName`, `departsAt`, `arrivesAt`, `fareBdt`.

**Why embed:** a confirmed booking is a receipt. If the operator later edits the schedule or a station is renamed, the passenger's ticket must still show what they bought. This is the one place where duplication is correct.

**Why travellers are not embedded:** each ticket needs its own uniqueness constraint on `(scheduleId, seatNumber)`, which requires a separate collection (§7).

### 3.6 `tickets`

| Field | BSON type | Required | Notes |
|---|---|---|---|
| `_id` | ObjectId | ✅ | |
| `bookingId` | ObjectId | ✅ | → `bookings._id` |
| `scheduleId` | ObjectId | ✅ | Denormalised for the unique seat index |
| `seatNumber` | int | ✅ | 1–100, assigned at confirmation |
| `travellerName` | string | ✅ | 1–120 chars |
| `travellerAge` | int | ✅ | 1–120 |
| `fareBdt` | int | ✅ | Fare per seat at confirmation |
| `createdAt` | date | ✅ | |

**Rules:** tickets exist only for `confirmed` bookings; exactly `quantity` tickets per booking; tickets are immutable.

### 3.7 `payments`

| Field | BSON type | Required | Notes |
|---|---|---|---|
| `_id` | ObjectId | ✅ | |
| `bookingId` | ObjectId | ✅ | → `bookings._id` |
| `provider` | string | ✅ | `sslcommerz` |
| `providerTxnId` | string | ✅ | Unique; SSLCommerz `tran_id` |
| `amountBdt` | int | ✅ | Must equal `bookings.totalBdt` |
| `currency` | string | ✅ | `BDT` |
| `status` | string | ✅ | `initiated` \| `validated` \| `failed` \| `mismatch` |
| `valId` | string | ❌ | Provider validation id |
| `rawPayload` | object | ❌ | Stored only after redaction |
| `createdAt` | date | ✅ | |
| `updatedAt` | date | ✅ | |
| `validatedAt` | date | ❌ | Set once |

**Rules:** a booking may have several payment attempts but **at most one** `validated` payment (§9).

### 3.8 `refunds`

| Field | BSON type | Required | Notes |
|---|---|---|---|
| `_id` | ObjectId | ✅ | |
| `bookingId` | ObjectId | ✅ | **Unique** — one obligation per booking |
| `paymentId` | ObjectId | ✅ | → `payments._id` |
| `amountBdt` | int | ✅ | Equals the validated payment amount |
| `reason` | string | ✅ | `sold_out` \| `amount_mismatch` \| `duplicate_charge` \| `cancellation` |
| `status` | string | ✅ | `manual_pending` \| `completed` \| `rejected` |
| `notes` | string | ❌ | Admin note |
| `providerRefundRef` | string | ❌ | Filled after manual refund |
| `createdAt` | date | ✅ | |
| `completedAt` | date | ❌ | |
| `completedBy` | ObjectId | ❌ | → `users._id` (admin) |

**Rules:** created automatically when a validated payment cannot be seated; cleared only by an admin. `cancellation` is reserved for the deferred feature.

### 3.9 `auditLogs`

| Field | BSON type | Required | Notes |
|---|---|---|---|
| `_id` | ObjectId | ✅ | |
| `actorId` | ObjectId | ✅ | → `users._id` |
| `action` | string | ✅ | e.g. `user.deactivated`, `refund.completed` |
| `targetType` | string | ✅ | `user` \| `schedule` \| `refund` \| `station` |
| `targetId` | ObjectId | ✅ | |
| `meta` | object | ❌ | Small, redacted |
| `createdAt` | date | ✅ | |

**Why it exists:** refunds are manual money movements. Without an audit trail, "who marked this refunded?" is unanswerable.

---

## 4. Relationships and references

| Relationship | Cardinality | Strategy |
|---|---|---|
| user → schedules | 1 : N | Reference `operatorId` |
| user → bookings | 1 : N | Reference `passengerId` |
| station → schedules | 1 : N (twice) | Reference `originStationId`, `destinationStationId` |
| schedule → bookings | 1 : N | Reference `scheduleId` |
| booking → tickets | 1 : N | Reference `bookingId` (+ `scheduleId` for uniqueness) |
| booking → payments | 1 : N | Reference `bookingId` |
| booking → refund | 1 : 0..1 | Unique `bookingId` |
| payment → refund | 1 : 0..1 | Reference `paymentId` |

**Embedded:** `scheduleSnapshot` in `bookings` only.
**Referenced:** everything else.

**No foreign keys exist in MongoDB.** Referential integrity is an application responsibility:

| Check | Where |
|---|---|
| `originStationId ≠ destinationStationId` | Schedule create/update |
| Referenced stations are active | Schedule create/update |
| Schedule belongs to the operator | Every operator write |
| `seatsSold ≤ seatsTotal` | Validator + atomic update guard |
| Booking exists before ticket insert | Confirmation transaction |
| Booking/refund references valid payment | Refund creation |

---

## 5. Indexes

### `users`

| Index | Type | Purpose |
|---|---|---|
| `{ email: 1 }` | unique | Login, duplicate prevention |
| `{ role: 1, isActive: 1 }` | normal | Admin user list filters |

### `stations`

| Index | Type | Purpose |
|---|---|---|
| `{ code: 1 }` | unique | Station identity |
| `{ isActive: 1, city: 1 }` | normal | Active station picker |

### `schedules`

| Index | Type | Purpose |
|---|---|---|
| `{ originStationId: 1, destinationStationId: 1, isActive: 1, departsAt: 1 }` | compound | **Primary search query** |
| `{ operatorId: 1, departsAt: -1 }` | compound | Operator dashboard |
| `{ departsAt: 1 }` | normal | Housekeeping / past schedules |
| `{ isActive: 1, departsAt: 1 }` | normal | Admin listing |

### `bookings`

| Index | Type | Purpose |
|---|---|---|
| `{ reference: 1 }` | unique | Lookup by reference |
| `{ passengerId: 1, createdAt: -1 }` | compound | Passenger dashboard |
| `{ scheduleId: 1, status: 1 }` | compound | Booking counts per schedule |
| `{ status: 1, createdAt: 1 }` | compound | Abandoned cleanup |
| `{ scheduleId: 1, createdAt: 1 }` | compound | Admin inspection |

### `tickets`

| Index | Type | Purpose |
|---|---|---|
| `{ scheduleId: 1, seatNumber: 1 }` | **unique** | **No duplicate seat** |
| `{ bookingId: 1 }` | normal | Ticket rendering |
| `{ bookingId: 1, seatNumber: 1 }` | unique | Defensive: one seat per booking |

### `payments`

| Index | Type | Purpose |
|---|---|---|
| `{ providerTxnId: 1 }` | unique | IPN idempotency |
| `{ bookingId: 1 }` | normal | Payment history |
| `{ bookingId: 1 }` | unique, **partial** (`status: "validated"`) | At most one validated payment per booking |
| `{ status: 1, createdAt: 1 }` | normal | Reconciliation scans |

### `refunds`

| Index | Type | Purpose |
|---|---|---|
| `{ bookingId: 1 }` | unique | One obligation per booking |
| `{ status: 1, createdAt: 1 }` | compound | Admin "Refunds due" queue |
| `{ paymentId: 1 }` | normal | Traceability |

### `auditLogs`

| Index | Type | Purpose |
|---|---|---|
| `{ targetType: 1, targetId: 1, createdAt: -1 }` | compound | History of one entity |
| `{ actorId: 1, createdAt: -1 }` | compound | History of one admin |

---

## 6. Validation rules

All collections use `$jsonSchema` validators with `validationLevel: "strict"` and `validationAction: "error"`.

| Collection | Required | Enumerations / bounds |
|---|---|---|
| `users` | `_id, name, email, role, isActive, createdAt, updatedAt` | `role ∈ {passenger, operator, admin}`; `email` matches basic pattern |
| `stations` | `_id, code, name, city, isActive, createdAt, updatedAt` | `code` matches `^[A-Z]{2,8}$` |
| `schedules` | `_id, operatorId, trainName, originStationId, destinationStationId, departsAt, arrivesAt, fareBdt, seatsTotal, seatsSold, isActive, createdAt, updatedAt` | `fareBdt ≥ 1`; `seatsTotal = 100`; `0 ≤ seatsSold ≤ 100`; `arrivesAt > departsAt` |
| `bookings` | `_id, reference, passengerId, scheduleId, status, quantity, fareBdt, totalBdt, scheduleSnapshot, createdAt, updatedAt` | `status ∈ {awaiting_payment, confirmed, failed, abandoned, paid_no_seats, refunded, cancelled}`; `1 ≤ quantity ≤ 100`; `totalBdt = fareBdt × quantity` |
| `tickets` | `_id, bookingId, scheduleId, seatNumber, travellerName, travellerAge, fareBdt, createdAt` | `1 ≤ seatNumber ≤ 100`; `1 ≤ travellerAge ≤ 120`; non-empty name |
| `payments` | `_id, bookingId, provider, providerTxnId, amountBdt, currency, status, createdAt, updatedAt` | `status ∈ {initiated, validated, failed, mismatch}`; `amountBdt ≥ 1`; `currency = "BDT"` |
| `refunds` | `_id, bookingId, paymentId, amountBdt, reason, status, createdAt` | `status ∈ {manual_pending, completed, rejected}`; `reason ∈ {sold_out, amount_mismatch, duplicate_charge, cancellation}` |
| `auditLogs` | `_id, actorId, action, targetType, targetId, createdAt` | `targetType ∈ {user, schedule, refund, station}` |

**Cross-document rules cannot be expressed in `$jsonSchema`** and must be enforced in the service layer:

1. `totalBdt` equals the sum of its tickets' `fareBdt`.
2. Ticket count equals `bookings.quantity`.
3. Ticket `scheduleId` equals the booking's `scheduleId`.
4. `payments.amountBdt` equals `bookings.totalBdt`.
5. `refunds.amountBdt` equals the validated payment's `amountBdt`.

---

## 7. Seat availability and duplicate prevention

### 7.1 Availability formula

```
seatsAvailable = seatsTotal − seatsSold
```

There are **no holds**. `seatsSold` counts only confirmed seats, so availability is advisory until payment succeeds.

### 7.2 Atomic allocation

```text
findOneAndUpdate(
  { _id: scheduleId,
    $expr: { $lte: [ { $add: [ "$seatsSold", qty ] }, "$seatsTotal" ] } },
  { $inc: { seatsSold: qty } },
  { returnDocument: "after" }
)
```

| Property | Guarantee |
|---|---|
| Guard + increment in one operation | No read-then-write race |
| Returns `null` when full | Caller records `paid_no_seats` |
| Seat numbers derived from the returned `seatsSold` | `[seatsSold − qty + 1 … seatsSold]` — duplicates impossible |
| Unique `(scheduleId, seatNumber)` | Database-level backstop |
| `seatsTotal` fixed at 100 | No over-allocation by misconfiguration |

### 7.3 Three layers of protection

| Layer | Catches |
|---|---|
| Atomic `$expr` guard | Two confirmations racing for the last seat |
| Unique compound index on tickets | Any logic bug that computes the same seat twice |
| Idempotent booking transition | Duplicate IPNs confirming twice |

---

## 8. Booking constraints and status machine

```mermaid
stateDiagram-v2
    [*] --> awaiting_payment: created (no seats)
    awaiting_payment --> confirmed: payment validated + allocation ok
    awaiting_payment --> failed: declined / cancelled
    awaiting_payment --> abandoned: 24h, never paid
    awaiting_payment --> paid_no_seats: payment ok, allocation failed
    paid_no_seats --> refunded: admin clears obligation
    confirmed --> cancelled: deferred feature
    confirmed --> [*]
    failed --> [*]
    abandoned --> [*]
    refunded --> [*]
    cancelled --> [*]
```

| Rule | Detail |
|---|---|
| B-01 | `quantity ∈ [1, 100]`, validated before payment session creation |
| B-02 | `fareBdt` and `totalBdt` snapshotted at creation; later schedule edits do not change them |
| B-03 | A booking may exist with no payment and no seats — that is the normal pre-payment state |
| B-04 | Only `awaiting_payment` can transition to `confirmed`, `failed`, `abandoned`, or `paid_no_seats` |
| B-05 | `confirmed` is terminal (until cancellation is implemented) |
| B-06 | `paid_no_seats` always has exactly one `refunds` row |
| B-07 | `abandoned` bookings never consumed seats |
| B-08 | Tickets are created only inside the confirmation transaction |

---

## 9. Payment-to-booking integrity

| Concern | Mechanism |
|---|---|
| Duplicate IPN | `providerTxnId` unique; transition only from `awaiting_payment` |
| Two successful payments for one booking | Partial unique index `{bookingId:1}` where `status:"validated"` |
| Amount tampering | `payments.amountBdt` compared with `bookings.totalBdt` before confirmation |
| Reference spoofing | `providerTxnId` must resolve to a real booking; unknown references are acknowledged and logged, never confirmed |
| Lost IPN | Return page polls; a reconciliation query against the provider fills the gap |
| Payment after sell-out | `paid_no_seats` + `refunds` row; never a confirmed booking without a seat |

**Payment attempts are append-only.** A retry creates a new `payments` document; previous failures are retained for audit.

---

## 10. Transactions

MongoDB multi-document transactions require a replica set; **Atlas provides one by default**.

### Required transactions

| Operation | Documents touched | Why atomic |
|---|---|---|
| **Confirm booking** | `bookings` (status), `schedules` (`seatsSold`), `tickets` (insert N), `payments` (status), `refunds` (insert on failure) | A partial write could confirm without seats, or take seats without tickets |
| **Create refund obligation** | `bookings` (status), `refunds` (insert) | No `paid_no_seats` without a ledger row |

### Single-document operations (no transaction needed)

| Operation | Why safe |
|---|---|
| Creating `awaiting_payment` booking | One document |
| Marking `failed` / `abandoned` | One document |
| Station or schedule edits | One document |
| Availability read | Read-only |

### Transaction rules

| Rule | Detail |
|---|---|
| Keep it short | No external HTTP calls inside a transaction |
| Validate the IPN **before** opening the session | Avoid holding locks during network I/O |
| Write concern | `majority` |
| Read concern | `snapshot` inside the transaction |
| Retry | On `TransientTransactionError`, retry the whole transaction |
| Idempotency | Unique `payments.providerTxnId` plus the `awaiting_payment` transition; a duplicate key or a non-payable booking means "already processed" |

---

## 11. Efficient search queries

### Query shape

```text
schedules.find({
  originStationId: <id>,
  destinationStationId: <id>,
  isActive: true,
  departsAt: { $gte: startOfDayDhaka, $lt: endOfDayDhaka }
}).sort({ departsAt: 1 })
```

### Why the index order is correct

| Prefix | Role |
|---|---|
| `originStationId`, `destinationStationId` | Equality — most selective |
| `isActive` | Equality |
| `departsAt` | Range + sort — last, so the index can serve both |

### Date handling

- Store UTC; compute the day boundary in **Asia/Dhaka** (`UTC+6`, no DST).
- Never store local strings — comparisons would break across the boundary.

### Projection

Return only `trainName`, `departsAt`, `arrivesAt`, `fareBdt`, `seatsTotal`, `seatsSold`, and station IDs. Station names are resolved in a second small lookup (≤50 schedules), or via a `$lookup` — both are cheap at this scale.

### Expected cost

Under 50 schedules, this query is index-only in practice. No aggregation pipeline, no text index, and no cache are needed.

---

## 12. Referential integrity and deletion policy

| Entity | Delete | Instead |
|---|---|---|
| User | ❌ | `isActive: false` |
| Station | ❌ | `isActive: false`; block if referenced by an active schedule |
| Schedule | ❌ | `isActive: false`; block if confirmed bookings exist |
| Booking | ❌ | Never deleted; `abandoned`/`failed` retained |
| Ticket | ❌ | Immutable |
| Payment | ❌ | Append-only |
| Refund | ❌ | `rejected` rather than removed |

**Why:** there are no foreign keys. Deleting a referenced document would orphan money records. Soft state keeps every reference resolvable.

---

## 13. Retention

| Data | Retention |
|---|---|
| Bookings, tickets, payments, refunds | Indefinite (receipts and money trail) |
| `auditLogs` | Indefinite (manual money actions) |
| `sessions` | Until expiry, then removed by better-auth |
| Abandoned bookings | Retained, marked `abandoned` after 24 h — **not** TTL-deleted |
| `rawPayload` | Trimmed after 90 days (optional) |

---

## 14. Assumptions and open items

| ID | Assumption / question | Impact if wrong |
|---|---|---|
| A-01 | Money is whole BDT taka (`int`). | If paisa precision is needed, migrate to `long` with ×100 scaling |
| A-02 | `seatsTotal` is always 100; no classes. | A class/coach feature needs a new collection and a new allocation key |
| A-03 | No pre-payment holds (approved). | Reintroducing holds adds `expiresAt` and an expiry sweep |
| A-04 | better-auth keeps its default collection names. | Renaming requires a data migration |
| A-05 | Single currency, single timezone. | Multi-currency needs a currency field on payments and fares |
| A-06 | Reference format `RTB-XXXXXXXX`. | Cosmetic; unique index is what matters |
| Q-01 | Should `bookings` store the purchaser's contact phone? | Needed if a public ticket lookup is ever added |
| Q-02 | Refund SLA and who may mark a refund complete? | Any admin can now; may need a second approver |
| Q-03 | Should past schedules be archived to a separate collection? | Not needed under 50 schedules |

---

## 15. Guarantees summary

| Guarantee | Enforced by |
|---|---|
| No duplicate seat on a schedule | Atomic `$inc` + unique `(scheduleId, seatNumber)` |
| No over-capacity | `$expr` guard on `seatsTotal` |
| No double confirmation | Status transition + `providerTxnId` unique |
| No double charge recorded as two successes | Partial unique index on validated payments |
| Every paid-without-seat case is recorded | `paid_no_seats` + unique refund row |
| Every confirmed booking has exactly N tickets | Confirmation transaction + count check |
| No orphaned money records | No hard deletes |
| Search stays fast | One compound index matching the query shape |
