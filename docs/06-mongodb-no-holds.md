# 06 — Decision Record: MongoDB and Allocation-at-Payment

**Project:** Railway Ticket Booking System
**Status:** **Accepted** · 2026-12-03
**Supersedes parts of:** [`01`](01-problem-discovery.md) · [`02`](02-requirements.md) · [`03`](03-use-cases-business-rules.md) · [`04`](04-ui-ux-wireframes.md) · [`05`](05-system-architecture.md)

> ⚠️ **Stack choices are finalised in [`07-tech-stack.md`](07-tech-stack.md).** Where this document and `07` disagree on libraries, `07` wins.

> Where this document and an earlier document disagree, **this document wins**. The exact superseded clauses are listed in §8.

---

## 1. Decisions

| # | Decision | Replaces |
|---|---|---|
| D-01 | **MongoDB** (Atlas) is the database. | PostgreSQL in the earlier draft |
| D-02 | The official **MongoDB Node driver** with `$jsonSchema` collection validators; no Prisma. | Prisma in the earlier draft |
| D-03 | **No pre-payment seat hold.** Availability is checked, payment is taken, seats are allocated at confirmation. | 10-minute hold in `01`–`04` |
| D-04 | A payment that arrives after the last seat is sold becomes **`paid_no_seats`** and creates a **refund obligation**. | `expired` booking releasing seats |
| D-05 | Refunds are **never automatic**. Obligations are tracked and cleared manually by an admin. | `FR-PAY-08`, `BR-REF-02` |
| D-06 | Validation is **hand-written** at every boundary; no schema library (no Zod, no Valibot). | Zod/Valibot framing in the earlier draft |
| D-07 | **better-auth** owns registration, login, and sessions. | Hand-rolled JWT in the earlier draft |
| D-08 | **shadcn/ui** provides component primitives. | Unspecified in the earlier draft |
| D-09 | TanStack Query, React Hook Form, and pino are **removed**; native forms, server-component fetching, and platform logs replace them. | Listed in the earlier draft |

**Rationale for D-01/D-02:** team familiarity with MongoDB. Accepted cost: no foreign keys, no row locks, weaker typed access. Mitigated by `$jsonSchema` validators, a single `allocateSeats()` service, and unique indexes.

**Rationale for D-03:** removing holds removes the expiry sweep, the release logic, and the entire class of "seats stranded by a failed job" bugs. The price is a rare refund case, which is already consistent with a final-sale policy.

---

## 2. The refund question, answered plainly

> "There won't be any automatic refund, right?"

**Correct. No automatic refund exists in this design.** But a booking can reach a state where the passenger paid and no seat exists. Without a record of that, you have taken money and left no trace.

**Minimum required guard rail (not optional):**

| Component | Purpose |
|---|---|
| `refunds` collection | One row per obligation: booking, transaction id, amount, reason, status, timestamps |
| Booking status `paid_no_seats` | Makes the case visible everywhere, not buried in logs |
| Admin "Refunds due" list | The only way the obligation ever gets cleared |
| Manual action | Admin refunds through the SSLCommerz dashboard, then marks the row `completed` |

This is a ledger, not an automation. It is deliberately small.

---

## 3. New booking lifecycle

```mermaid
stateDiagram-v2
    [*] --> awaiting_payment: booking created (no seats held)
    awaiting_payment --> confirmed: payment validated + seats allocated
    awaiting_payment --> failed: payment declined / cancelled
    awaiting_payment --> abandoned: never paid (cleanup policy open, O-03)
    awaiting_payment --> paid_no_seats: payment validated, allocation failed
    paid_no_seats --> refunded: admin clears obligation
    confirmed --> [*]
    failed --> [*]
    abandoned --> [*]
    refunded --> [*]
```

| Status | Seats consumed | Meaning |
|---|---|---|
| `awaiting_payment` | 0 | Passenger is on the payment page |
| `confirmed` | yes | Paid and seated |
| `failed` | 0 | Provider declined or passenger cancelled |
| `abandoned` | 0 | Never paid; cleanup policy is open (`O-03`) |
| `paid_no_seats` | 0 | **Paid, but full** → refund obligation |
| `refunded` | 0 | Obligation cleared by an admin |

---

## 4. Allocation design (MongoDB)

### 4.1 Atomic capacity guard

`seatsSold` on the schedule document, guarded in one atomic operation:

```text
findOneAndUpdate(
  { _id: scheduleId,
    $expr: { $lte: [ { $add: [ "$seatsSold", qty ] }, 100 ] } },
  { $inc: { seatsSold: qty } },
  { returnDocument: "after" }
)
```

- Returns the updated document → `null` means full.
- Seat numbers are `[seatsSold - qty + 1 … seatsSold]`, so **duplicates are impossible**.
- No read-then-write race; the guard and the increment are one operation.

### 4.2 Confirmation transaction

```mermaid
sequenceDiagram
    participant API
    participant DB as MongoDB
    API->>API: Validate IPN with SSLCommerz (outside transaction)
    API->>DB: startTransaction
    API->>DB: insert payments {status: "validated"} — unique providerTxnId
    Note over API,DB: duplicate key → already processed (idempotent exit)
    API->>DB: booking = findOneAndUpdate({status: awaiting_payment})
    Note over API,DB: null → already handled; abort with no state change
    API->>DB: schedule = findOneAndUpdate($expr guard, $inc seatsSold)
    alt schedule is null (full)
        API->>DB: booking.status = paid_no_seats
        API->>DB: insert refunds {status: manual_pending}
    else seats allocated
        API->>DB: insert tickets (unique scheduleId + seatNumber)
        API->>DB: booking.status = confirmed
    end
    API->>DB: commit
```

> There is no intermediate `confirming` status. The booking status set is fixed in `06-database-design` §6; idempotency comes from the unique `payments.providerTxnId`, the partial unique validated-payment index, and the `awaiting_payment` guard.

| Concern | Mechanism |
|---|---|
| Idempotency | `booking.status` transitions only from `awaiting_payment`; duplicate IPNs exit early |
| Duplicate IPN | unique index `payments.providerTxnId` |
| Partial failure | Multi-document transaction; Atlas replica set supports it |
| Duplicate seats | computed from `seatsSold`, plus unique index `tickets {scheduleId, seatNumber}` |
| Schema drift | `$jsonSchema` validators on all eight application collections |
| Orphans | Deleting a schedule/station is restricted when referenced (application-level check, since Mongo has no FK) |

### 4.3 Why this is acceptable at this scale

With no holds, the race window is the interval between a user seeing "42 seats" and their IPN arriving — seconds. At under 20 concurrent bookers, a collision is rare. When it happens, the atomic guard prevents the double-sale; the loser gets a refund obligation instead of a broken promise. **Correctness is preserved; the cost is a manual refund, not a double-booked seat.**

---

## 5. Availability semantics change

| Before (holds) | Now (allocation at payment) |
|---|---|
| `100 − (confirmed + unexpired pending)` | `100 − seatsSold` |
| Availability reserved for 10 minutes | Availability is **advisory** at browse time |
| Payment always succeeds if hold existed | Payment may arrive after sell-out |
| Expiry job required for correctness | No expiry concept at all |

**UX consequence:** the interface must state "Seats are confirmed after successful payment." It must not imply the seat is being held.

---

## 6. Updated user flow

```mermaid
flowchart TD
    A[Search] --> B[Select train + quantity]
    B --> C[Login if needed]
    C --> D[Traveller details]
    D --> E[Create booking<br/>awaiting_payment · no seats held]
    E --> F[SSLCommerz hosted page]
    F --> G{Payment result}
    G -- failed / cancelled --> H[status = failed]
    G -- paid --> I[IPN validated]
    I --> J{Seats available?}
    J -- yes --> K[Allocate seats<br/>status = confirmed<br/>tickets issued]
    J -- no --> L[status = paid_no_seats<br/>refund obligation recorded]
    L --> M[Admin: Refunds due]
    M --> N[Manual refund via SSLCommerz<br/>mark refunded]
```

---

## 7. Consequences

| Area | Change |
|---|---|
| Simplicity | **Gained:** no hold expiry, no release logic, no cron dependency for correctness |
| Money risk | **Added:** a paid-without-seat path that needs manual handling |
| Data integrity | **Weaker** than Postgres: no FK; mitigated by validators + app checks |
| Typing | **Weaker** without Prisma; mitigated by `$jsonSchema` validators, hand-written validators, and explicit TypeScript types |
| Trust | **Slightly lower:** availability is a hint, not a promise. Must be stated honestly |
| Ops | **Simpler:** fewer moving parts; no expiry job to monitor |

**Risks accepted**

| Risk | Mitigation |
|---|---|
| Refund backlog grows unnoticed | Admin list with counts; status visible on booking |
| Passenger frustration at sold-out-after-payment | Clear pre-payment text; fast confirmation screen |
| Chargebacks | Record every obligation; clear promptly |
| Mongo connection limits on serverless | Small pool size, reuse client between invocations |

**Explicitly not built:** automatic refunds, refund API calls, partial refunds, refund policy tiers.

---

## 8. Supersession map

| Document | Superseded clause | New rule |
|---|---|---|
| `01` §7 | Booking row: "pending (10-minute hold)" | `awaiting_payment`, no hold (§3) |
| `01` §7 | Confirmation row: "seats released if unpaid after 10 minutes" | Allocation at payment (§4) |
| `01` §9 | Stack absent | MongoDB + Node driver (§1) |
| `02` FR-SEAT-01…04 | Hold-based availability | `100 − seatsSold` |
| `02` FR-BOOK-06, FR-BOOK-08 | Statuses and 10-minute expiry | New status set (§3) |
| `02` FR-PAY-01 | "pending booking" | `awaiting_payment` |
| `02` FR-PAY-05, FR-PAY-06 | Confirm and release seats | Allocate or record obligation (§4) |
| `02` FR-PAY-08 | No refunds at all | No **automatic** refunds; obligations tracked (D-05) |
| `02` | — | **New:** FR-PAY-09 refund ledger, FR-PAY-10 idempotent allocation, FR-ADM-08 refunds-due view |
| `02` NFR-REL-03…05 | Expiry and reconciliation | Allocation + obligation reconciliation |
| `03` UC-P-05 | "Create booking (hold seats)" | "Create booking (request payment)" |
| `03` UC-P-06 | Pending/expired branches | Paid/failed/paid_no_seats branches |
| `03` UC-S-01 | "Expire pending bookings" | "Clean abandoned bookings and reconcile paid-without-seat" |
| `03` BR-SEAT-01…03 | Hold accounting | Only confirmed seats consume capacity |
| `03` BR-BOOK-06 | Status set | New status set |
| `03` §5, §6 | Double-booking via holds; expiry window | Atomic `$inc` guard; no expiry |
| `03` A-06, OD-02, OD-07 | Pending holds and late payment | Resolved: obligation ledger |
| `04` §2 | 10-minute countdown | Removed |
| `04` §5.1, §5.3 | Pending/expired states | New statuses; sold-out-after-payment screen |
| `04` §7 | "Booking expired" error, countdown component | "Payment received, no seats" state |
| `05` §2 (pre-2026-12-06 revision) | PostgreSQL, Prisma | MongoDB, official driver |
| `05` §5 | Computed availability, row lock, ERD | `seatsSold`, atomic guard, new ERD |
| `05` §11 | Booking creation and expiry | Create `awaiting_payment`; allocate on IPN |
| `05` AD-05 | "Computed availability" | "Atomic counter with guarded increment" |

---

## 9. Open items

| ID | Item | Owner decision needed |
|---|---|---|
| O-01 | ~~Runtime schema library~~ — **resolved:** none; hand-written validators (see [`07`](07-tech-stack.md)). | Decided |
| O-02 | SLA for clearing refund obligations (e.g. within 3 business days). | You |
| O-03 | Whether `abandoned` bookings are deleted or retained, and after how long. **Not approved.** | You |
| O-04 | Whether to show "seats remaining" as an exact number or a band ("42+") given it is advisory. | Default: exact number |
