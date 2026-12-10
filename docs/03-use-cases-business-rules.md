# 03 — Use Cases and Business Rules

**Project:** Railway Ticket Booking System
**Status:** Planning
**Sources:** [`01-problem-discovery.md`](01-problem-discovery.md) · [`02-requirements.md`](02-requirements.md)
**Document scope:** Behavioural contracts — actors, flows, business rules, authorisation. No schema, API, or code.

> ⚠️ **Partially superseded** by [`06-mongodb-no-holds.md`](06-mongodb-no-holds.md) — the hold/expiry model is replaced by allocation at payment plus a refund-obligation ledger.
>
> **Superseded clauses retained for history:** `UC-P-05` (hold seats), the pending/expired branches of `UC-P-06`, `UC-S-01` (expiry sweep), `BR-SEAT-01…03` (hold accounting), `BR-BOOK-06` (old status set), the hold-race and expiry-window text in §5/§6, and assumptions `A-06`, `OD-02`, `OD-07`. The accepted rules are in `06`; the testable behaviour is in [`04-acceptance-criteria`](04-acceptance-criteria.md) §7.2.

---

## Conventions

| Marker | Meaning |
|---|---|
| `UC-<role>-<nn>` | Use case identifier (`P` passenger, `O` operator, `A` admin, `S` system) |
| `BR-<area>-<nn>` | Business rule identifier |
| ✅ | Implemented in MVP |
| ⏸ | Deferred — specified for the future, not built |
| ⚠️ | Assumption made to keep the design coherent |
| ❓ | Unresolved business decision — needs an answer |

---

# 1. Actors

| Actor | Description | Authentication |
|---|---|---|
| **Visitor** | Unauthenticated person. Can search trains and register. | No |
| **Passenger** | Registered user who books and pays for tickets, possibly for other travellers. | Yes |
| **Operator** | Registered user who publishes schedules and sees occupancy for their own trains. | Yes |
| **Admin** | Platform owner. Manages users and all inventory. Provisioned outside registration. | Yes |
| **Payment provider** | SSLCommerz sandbox. Sends IPN notifications. Trusted only after server-side validation. | Signed callback |
| **Scheduler** | Internal timer that expires stale pending bookings. ⚠️ Superseded — no expiry job exists. | Internal |

---

# 2. Use case index

| ID | Name | Primary actor | Status |
|---|---|---|---|
| UC-P-01 | Register account | Visitor | ✅ |
| UC-P-02 | Log in | Visitor | ✅ |
| UC-P-03 | Search trains | Visitor | ✅ |
| UC-P-04 | Select quantity and seats | Passenger | ✅ |
| UC-P-05 | Create booking (hold seats) | Passenger | ⚠️ Superseded |
| UC-P-06 | Pay for booking | Passenger | ✅ |
| UC-P-07 | View confirmation and tickets | Passenger | ✅ |
| UC-P-08 | View my bookings | Passenger | ✅ |
| UC-P-09 | Cancel booking | Passenger | ⏸ |
| UC-O-01 | Create schedule | Operator | ✅ |
| UC-O-02 | View own schedule occupancy | Operator | ✅ |
| UC-O-03 | Deactivate own schedule | Operator | ✅ |
| UC-A-01 | Deactivate or reactivate a user | Admin | ✅ |
| UC-A-04 | Promote a passenger's role | Admin | ✅ |
| UC-A-02 | Manage any schedule | Admin | ✅ |
| UC-A-03 | Review all bookings | Admin | ✅ |
| UC-S-01 | Expire pending bookings | Scheduler | ⚠️ Superseded |
| UC-S-02 | Process payment notification | Payment provider | ✅ |
| UC-S-03 | Issue refund | Admin / System | ⏸ |

---

# 3. Detailed use cases

## UC-P-03 — Search trains ✅

| Field | Detail |
|---|---|
| **Actor** | Visitor or Passenger |
| **Preconditions** | At least two active stations exist. |
| **Trigger** | User submits origin, destination, and travel date. |

**Main flow**
1. User selects an origin station, a destination station, and a date.
2. System validates that origin ≠ destination and that the date is today or later.
3. System queries active schedules departing on that date for the exact origin → destination pair.
4. System computes seats remaining for each schedule.
5. System returns results ordered by departure time, showing departure, arrival, duration, fare in BDT, and seats remaining.
6. Schedules with zero remaining seats are shown as **Sold out** and cannot be selected.

**Alternative / error flows**
- **A1 — origin equals destination:** reject with a validation message; do not query.
- **A2 — no matching schedules:** show an empty state, retain inputs, offer to change the date.
- **A3 — invalid or past date:** reject with a validation message.

**Expected result:** The user sees an accurate, current list of bookable trains for the route and date, or a clear empty state. No booking state changes.

---

## UC-P-04 — Select quantity and seats ✅

| Field | Detail |
|---|---|
| **Actor** | Passenger |
| **Preconditions** | A bookable schedule with at least one seat remaining. |
| **Trigger** | User selects a schedule from search results. |

**Main flow**
1. System shows the schedule summary, fare, and seats remaining.
2. User chooses a ticket quantity between 1 and seats remaining.
3. System computes total = fare × quantity and shows the final-sale notice.
4. User proceeds to traveller details.

**Alternative / error flows**
- **A1 — quantity exceeds availability:** clamp to availability and explain why.
- **A2 — quantity is zero or negative:** reject.
- **A3 — schedule became sold out since the search:** show sold out and return to results.

**Expected result:** A valid quantity and total are established client-side only. **No seats are reserved until booking creation** (UC-P-05).

> ⚠️ **Assumption A-01:** MVP has no seat map and no seat selection. The passenger chooses a *quantity*, and the system assigns sequential seat numbers at confirmation. "Seat selection" here means quantity selection.

---

## UC-P-05 — Create booking (hold seats) ✅ **superseded**

> The accepted flow creates an `awaiting_payment` booking and holds nothing. Read this use case as "Create booking intent"; see `06` §3–§4.

| Field | Detail |
|---|---|
| **Actor** | Passenger |
| **Preconditions** | Authenticated passenger; schedule is active, future, and has enough seats; traveller details supplied. |
| **Trigger** | Passenger confirms the booking form. |

**Main flow**
1. Passenger supplies one traveller record per ticket (name, age) and confirms.
2. System re-reads current availability inside a transaction.
3. System verifies `seats_booked + quantity ≤ 100`.
4. System increments the schedule's reserved seat count and records the hold against the new booking.
5. System creates the booking with status `pending`, a unique reference, total = fare × quantity, and expiry = now + 10 minutes.
6. System redirects the passenger to payment (UC-P-06).

**Alternative / error flows**
- **A1 — seats no longer sufficient:** reject with "not enough seats", show the new availability, reserve nothing.
- **A2 — schedule deactivated or departed:** reject; do not create a booking.
- **A3 — concurrent booking takes the last seats:** exactly one succeeds; the other receives A1.
- **A4 — traveller details invalid:** reject before any seat reservation.
- **A5 — unauthenticated request:** redirect to login, preserving the intended schedule.

**Expected result:** Either a `pending` booking exists holding the seats for 10 minutes, or nothing is reserved. Never a partial hold.

---

## UC-P-06 — Pay for booking ✅

> ⚠️ **Legacy branches:** the `pending`/`expired` wording and seat-release alternatives (A2, A5, A6) below are superseded. Read `pending` as `awaiting_payment`; no seats are held or released, and allocation happens only after a validated IPN (`06` §3–§4).

| Field | Detail |
|---|---|
| **Actor** | Passenger, Payment provider |
| **Preconditions** | Booking exists with status `pending` and is not expired. |
| **Trigger** | Passenger starts payment from the pending booking. |

**Main flow**
1. System creates an SSLCommerz sandbox payment session for the exact booking total and reference.
2. Passenger is redirected to the hosted payment page and pays.
3. Payment provider sends an IPN to the system.
4. System validates the IPN server-side and confirms the reference and amount match.
5. System transitions the booking `pending → confirmed` atomically, once.
6. System assigns sequential seat numbers and issues one ticket per traveller.
7. Passenger is returned to the confirmation screen (UC-P-07).

**Alternative / error flows**
- **A1 — payment fails or is cancelled:** booking becomes `failed`; seats are released.
- **A2 — passenger abandons the page:** booking stays `pending` until UC-S-01 expires it; seats are released.
- **A3 — IPN fails validation or amount mismatch:** booking is not confirmed; the event is recorded and flagged for review.
- **A4 — duplicate or retried IPN:** the second notification is a no-op; no duplicate tickets.
- **A5 — IPN arrives after expiry:** see ❓ **OD-02** — this is unresolved.
- **A6 — payment provider unreachable during session creation:** show an error, keep the booking `pending`, allow retry within the window.

**Expected result:** A booking is confirmed and ticketed **only** on a validated payment notification; otherwise seats return to inventory.

> ⚠️ **Assumption A-02:** the browser return URL is display-only. It never confirms a booking.

---

## UC-P-07 — View confirmation and tickets ✅

| Field | Detail |
|---|---|
| **Actor** | Passenger |
| **Preconditions** | Booking status is `confirmed`. |
| **Trigger** | Payment confirmed, or passenger opens a past booking. |

**Main flow**
1. System shows the booking reference, route, train, departure time, total paid, and status.
2. System lists one ticket per traveller with name, age, and assigned seat number.
3. System shows the final-sale statement.

**Alternative / error flows**
- **A1 — booking still pending:** show "awaiting payment" with remaining time, not tickets.
- **A2 — booking expired or failed:** show the status and offer a new booking; no tickets.
- **A3 — booking belongs to another passenger:** deny (see authorisation rules).

**Expected result:** The passenger can read and later re-open the exact tickets they paid for. Tickets are immutable.

---

## UC-A-01 — Deactivate or reactivate a user ✅

| Field | Detail |
|---|---|
| **Actor** | Admin |
| **Preconditions** | Admin is authenticated; target account exists and is not an admin. |
| **Trigger** | Admin toggles an account's status. |

**Main flow**
1. Admin searches users by email, role, or status.
2. Admin selects a non-admin account and deactivates it.
3. System marks the account inactive and invalidates its ability to authenticate.
4. Admin can later reactivate the same account.

**Alternative / error flows**
- **A1 — target is an admin:** reject; admins cannot be deactivated through the app.
- **A2 — target is the acting admin:** reject.
- **A3 — target already in requested state:** no-op with an informational message.

**Expected result:** A deactivated user cannot log in or use an existing token, but their historical schedules and bookings remain intact.

> ❓ **OD-04:** what happens to an operator's future schedules and already-sold tickets when the operator is deactivated?

---

## UC-A-04 — Promote a passenger's role ✅

| Field | Detail |
|---|---|
| **Actor** | Admin |
| **Preconditions** | Admin is authenticated; target account exists and is a `passenger`. |
| **Trigger** | Admin promotes a passenger to `operator` or `admin`. |

**Main flow**
1. Admin opens a passenger account from the users list.
2. Admin chooses the new role: `operator` or `admin`.
3. System writes the new role, records an audit row, and returns the updated user.
4. The target's next request is authorised with the new role; no re-login is required.

**Alternative / error flows**
- **A1 — target is the acting admin:** reject; an admin cannot promote their own account.
- **A2 — target is already an operator or admin:** reject; promotion applies to passengers only and demotion is not supported.
- **A3 — role value is not `operator` or `admin`:** reject with `422 VALIDATION_FAILED`.

**Expected result:** the target holds exactly one role, the promotion is audited, and no existing schedule, booking, or ticket data changes.

> ❓ Operator deactivation consequences remain **OD-04**; promotion does not resolve it.

---

## UC-S-01 — Expire pending bookings ✅ **superseded**

> No expiry exists. The accepted replacement is abandoned-booking cleanup and reconciliation of paid-without-seat cases; see `06` §3 and §9.

| Field | Detail |
|---|---|
| **Actor** | Scheduler (with a lazy check on read) |
| **Preconditions** | Pending bookings exist whose expiry time has passed. |
| **Trigger** | Scheduled sweep, or a read that encounters an expired pending booking. |

**Main flow**
1. System selects pending bookings whose `expires_at` is in the past.
2. For each, system atomically transitions `pending → expired`.
3. System releases the held seats back to the schedule.
4. System never touches `confirmed` bookings.

**Alternative / error flows**
- **A1 — booking was confirmed concurrently:** skip; confirmed always wins.
- **A2 — release fails midway:** retry on the next sweep; the booking stays pending until it succeeds.
- **A3 — scheduler does not run:** the lazy check on read still prevents an expired booking from being payable.

**Expected result:** Seat inventory self-heals; abandoned checkouts never permanently lock capacity.

---

## UC-S-02 — Process payment notification ✅

| Field | Detail |
|---|---|
| **Actor** | Payment provider |
| **Preconditions** | A validly signed IPN referencing an existing booking. |
| **Trigger** | SSLCommerz sends an IPN. |

**Main flow**
1. System receives the notification and validates it against SSLCommerz server-side.
2. System loads the booking by reference and verifies the amount equals the booking total.
3. If the booking is `pending`, system transitions it to `confirmed` in a single atomic step.
4. System issues tickets and assigns seat numbers.
5. System acknowledges the notification to the provider.

**Alternative / error flows**
- **A1 — validation fails:** do not confirm; log and flag.
- **A2 — amount mismatch:** do not confirm; log and flag.
- **A3 — booking already confirmed:** acknowledge and stop; idempotent.
- **A4 — booking is expired or failed but payment succeeded:** see ❓ **OD-02**.
- **A5 — unknown reference:** acknowledge to stop retries, record for investigation.

**Expected result:** Payment and booking state are consistent, exactly once.

---

## UC-P-09 — Cancel booking ⏸

| Field | Detail |
|---|---|
| **Actor** | Passenger |
| **Preconditions** | Booking is `confirmed` and departure has not passed. |
| **Status** | **Deferred — not in MVP.** |

**Proposed main flow (future)**
1. Passenger requests cancellation.
2. System checks the cancellation window.
3. System computes the refund under the applicable policy.
4. System releases seats and marks the booking `cancelled`.
5. System requests a refund from the payment provider.

**Proposed alternative flows**
- **A1 — outside the window:** reject.
- **A2 — departure passed:** reject.
- **A3 — already cancelled:** no-op.

**Expected result (future):** Seats return to inventory and a refund is issued per policy.

---

## UC-S-03 — Issue refund ⏸

| Field | Detail |
|---|---|
| **Actor** | System, triggered by cancellation |
| **Status** | **Deferred — not in MVP.** |

**Proposed flow:** compute refundable amount → call provider refund API → record refund status → reflect on booking.

> ⚠️ See ❓ **OD-01** — the refund policy itself is undefined, and no-refund MVP rules may conflict with edge cases.

---

# 4. Business rules

## 4.1 Authentication and accounts

| ID | Rule |
|---|---|
| BR-AUTH-01 | Registration creates passenger accounts only; accounts are active immediately. |
| BR-AUTH-02 | Email addresses are unique across all roles. |
| BR-AUTH-03 | Admin accounts are never created through registration. |
| BR-AUTH-04 | Passwords are stored only as salted hashes. |
| BR-AUTH-05 | A deactivated account cannot authenticate, and any existing token becomes unusable. |
| BR-AUTH-06 | There is no password recovery and no email verification in MVP. |
| BR-AUTH-07 | A user has exactly one role. Roles are never self-assigned; only an admin can promote a passenger to `operator` or `admin` (`FR-ADM-09`), and demotion is not supported. |

## 4.2 Search and inventory

| ID | Rule |
|---|---|
| BR-SRCH-01 | Only active, future schedules are searchable. |
| BR-SRCH-02 | Search matches the exact origin → destination pair; no intermediate stops or transfers. |
| BR-SRCH-03 | A schedule is bookable only while departure is in the future. |
| BR-SRCH-04 | A schedule holds exactly 100 seats; there are no seat classes. |
| BR-SRCH-05 | Fare is a single BDT amount per seat for a schedule. |

## 4.3 Seat availability

> **Superseded:** `BR-SEAT-01…03` describe holds. The accepted rule is `seats remaining = seatsTotal − seatsSold`, and `seatsSold` counts confirmed seats only. See `06` §5.

| ID | Rule |
|---|---|
| BR-SEAT-01 | `seats remaining = 100 − (confirmed seats + unexpired pending holds)`. |
| BR-SEAT-02 | A pending hold counts as unavailable, even though it is not yet paid. |
| BR-SEAT-03 | Seats are released only when a booking expires, fails, or (future) is cancelled. |
| BR-SEAT-04 | Seat numbers are sequential, unique within a schedule, and assigned at confirmation. |
| BR-SEAT-05 | Allocated seats can never exceed 100 for any schedule. |
| BR-SEAT-06 | A confirmed booking's seats are never released by expiration logic. |

## 4.4 Booking

| ID | Rule |
|---|---|
| BR-BOOK-01 | A booking is created only by an authenticated passenger. |
| BR-BOOK-02 | Quantity must be at least 1 and at most 100; the current availability is checked but is advisory before payment. |
| BR-BOOK-03 | There is no per-person or per-account ticket cap. |
| BR-BOOK-04 | Each ticket has its own traveller name and age; the purchaser may differ from the travellers. |
| BR-BOOK-05 | Booking total = fare × quantity; the fare is snapshotted at booking time. |
| BR-BOOK-06 | Statuses are `awaiting_payment`, `confirmed`, `failed`, `abandoned`, `paid_no_seats`, `refunded`, and reserved `cancelled`; transitions are one-way and atomic. (The old `pending`/`expired` set is superseded.) |
| BR-BOOK-07 | A booking reference is unique and unguessable. |
| BR-BOOK-08 | Confirmed bookings and their tickets are immutable — no edits, no transfers. |
| BR-BOOK-09 | All tickets are final sale; there is no cancellation and no automatic refund. A validated payment that cannot be seated creates a manual refund obligation. |

## 4.5 Payment

| ID | Rule |
|---|---|
| BR-PAY-01 | Payment must equal the booking total exactly. |
| BR-PAY-02 | Only a server-validated provider notification confirms a booking. |
| BR-PAY-03 | Payment processing is idempotent per booking. |
| BR-PAY-04 | A booking can be confirmed at most once. |
| BR-PAY-05 | The system never stores or processes card data. |
| BR-PAY-06 | The browser return page cannot change booking state. |

## 4.6 Tickets

| ID | Rule |
|---|---|
| BR-TKT-01 | One ticket per traveller, each with its own seat number. |
| BR-TKT-02 | Tickets exist only for confirmed bookings. |
| BR-TKT-03 | Tickets are delivered on screen only; no email or SMS. |
| BR-TKT-04 | Tickets are visible only to their purchaser and to admins. |

## 4.7 Cancellation and refunds — ⏸ deferred

| ID | Rule |
|---|---|
| BR-CANC-01 | Only confirmed, not-yet-departed bookings are cancellable. |
| BR-CANC-02 | Cancellation releases seats back to the schedule. |
| BR-CANC-03 | Cancelled bookings cannot be reinstated. |
| BR-REF-01 | Refund eligibility is determined by a policy that is **not yet defined**. |
| BR-REF-02 | Refunds are cleared manually by an admin through the provider dashboard, then recorded as completed. There is no automatic refund. |
| BR-REF-03 | Refund completion is tracked and visible on the booking. |

---

# 5. Seat availability and double-booking prevention

> ⚠️ **Superseded:** the invariant and rules below use pending holds. The accepted model has no holds; `seatsSold` counts confirmed seats only, and the atomic `$inc` guard prevents overselling (`06` §5, §7).

**Invariant:** for every schedule, `confirmed seats + unexpired pending holds ≤ 100`, always.

| Concern | Rule |
|---|---|
| Race on the last seat | Availability is re-checked and the hold applied inside a single transaction, so concurrent requests cannot both succeed. |
| Lost update | The seat counter is updated conditionally, not read-then-written without protection. |
| Duplicate seat numbers | Seat numbers are allocated from the same transaction that confirms the booking; uniqueness is enforced by the database. |
| Duplicate confirmation | Payment handling is idempotent per booking reference. |
| Double release | Expiry only acts on `pending` bookings, so a confirmed booking's seats can never be freed. |
| Clock skew | Expiry is evaluated against server time in a single timezone (Asia/Dhaka). |

> ⚠️ **Assumption A-03:** this is a single-database deployment; no distributed locking is needed at the stated scale (<50 schedules, <20 concurrent bookers).

---

# 6. Booking expiration

> ⚠️ **Superseded:** no expiry exists. `awaiting_payment` bookings never consume seats. Cleanup timing is open decision `O-03` (`06` §3, §9).

| Aspect | Rule |
|---|---|
| Window | 10 minutes from booking creation. |
| What is held | Seats, counted against availability immediately. |
| What expires | Only `pending` bookings. |
| Enforcement | Scheduled sweep plus a lazy check whenever a pending booking is read or paid. |
| After expiry | Booking becomes `expired`; seats released; payment no longer accepted. |
| Late payment | Unresolved — see ❓ **OD-02**. |
| Idempotency | Expiry is safe to run repeatedly. |

---

# 7. Authorisation rules

| Resource / action | Visitor | Passenger | Operator | Admin |
|---|---|---|---|---|
| Search trains | ✅ | ✅ | ✅ | ✅ |
| Register / log in | ✅ | — | — | — |
| Create booking, pay | — | ✅ | — | — |
| View own bookings and tickets | — | ✅ | — | — |
| View all bookings | — | — | — | ✅ |
| Create schedule | — | — | ✅ | ✅ |
| Edit / deactivate schedule | — | — | ✅ own only | ✅ all |
| View schedule occupancy | — | — | ✅ own only | ✅ all |
| Create / edit stations | — | — | ✅ | ✅ |
| Deactivate users | — | — | — | ✅ |
| Reset passwords | — | — | — | — (not in MVP) |

**Rules**

| ID | Rule |
|---|---|
| BR-AUTHZ-01 | Every protected action is authorised server-side; the UI is never the enforcement point. |
| BR-AUTHZ-02 | Operator access is filtered by ownership, not only by role. |
| BR-AUTHZ-03 | A passenger can read only bookings they purchased, even with a valid reference. |
| BR-AUTHZ-04 | Admin bypasses ownership filters; no other role does. |
| BR-AUTHZ-05 | No endpoint allows a user to grant themselves a role. |
| BR-AUTHZ-06 | Deactivated accounts are rejected on every request, including with a valid token. |
| BR-AUTHZ-07 | Payment notifications are authenticated by provider validation, not by user identity. |
| BR-AUTHZ-08 | Public endpoints are limited to search, station listing, registration, and login. |

---

# 8. Assumptions and unresolved decisions

## Assumptions

| ID | Assumption |
|---|---|
| A-01 | No seat map; passenger picks quantity, system assigns seat numbers at confirmation. |
| A-02 | The browser return URL is informational; only validated IPN confirms payment. |
| A-03 | Single database, single region; no distributed locking required at launch scale. |
| A-04 | Fare is snapshotted at booking time; later schedule edits do not change confirmed tickets. |
| A-05 | Traveller age is informational; no child/adult pricing exists. |
| A-06 | A passenger may hold multiple simultaneous pending bookings, each consuming seats. ⚠️ Superseded — bookings hold no seats. |
| A-07 | "Seats remaining" is the only availability signal shown; no per-seat status exists. |

## Unresolved business decisions ❓

| ID | Question | Why it matters | Recommendation |
|---|---|---|---|
| **OD-01** | What is the refund policy? | Cancellation is deferred, but a refund path may still be required for failure cases. | Define policy before building cancellation; keep MVP as final sale. |
| **OD-02** | What happens when a payment succeeds **after** the booking expired and seats were released? ⚠️ Legacy wording — tracked today as open decision `G-07` (paid IPN for a `failed`/`abandoned` booking). | No-refund + sold-out = the platform holds money for a ticket it cannot issue. This is the sharpest conflict in the design. | Confirm if seats are still available; otherwise force a provider refund/void — an exception to the "no refunds" rule that must be allowed. |
| **OD-03** | Can an operator deactivate a schedule that already has confirmed bookings? | Affects whether sold tickets remain valid. | Allow deactivation for new sales only; existing tickets stay valid. |
| **OD-04** | What happens to an operator's future schedules and sold tickets when the operator is deactivated? | Admin safety action could strand passengers. | Deactivate the operator's future schedules from search; keep sold tickets valid. |
| **OD-05** | Is there any compensation when a train is cancelled by the operator? | Deferred with cancellation, but it is a passenger-facing promise. | Out of scope for MVP; document explicitly on the booking page. |
| **OD-06** | How long is a confirmed booking retrievable after departure? | Affects dashboard history and data retention. | Keep indefinitely in MVP. |
| **OD-07** | Should the platform limit how many seats one account can hold as pending bookings? ⚠️ Superseded — no holds exist. | Unlimited holds allow inventory squatting for 10 minutes. | Not needed at launch scale; revisit if abused. |

---

# 9. Traceability

| Requirement area | Covered by |
|---|---|
| `FR-AUTH-*` | UC-P-01, UC-P-02, UC-A-01, UC-A-04, BR-AUTH-*, BR-AUTHZ-* |
| `FR-STN-*`, `FR-SCH-*` | UC-O-01…03, UC-A-02, BR-SRCH-* |
| `FR-SRCH-*` | UC-P-03, BR-SRCH-* |
| `FR-SEAT-*` | UC-P-04, UC-P-05, UC-S-01, §5, §6 |
| `FR-BOOK-*` | UC-P-05, UC-P-08, BR-BOOK-* |
| `FR-PAY-*` | UC-P-06, UC-S-02, BR-PAY-* |
| `FR-TKT-*` | UC-P-07, BR-TKT-* |
| `FR-CANC-*` | UC-P-09, UC-S-03, BR-CANC-*, BR-REF-* (deferred) |
| `FR-DASH-*` | UC-P-08 |
| `FR-ADM-*` | UC-A-01…04, BR-AUTHZ-* |
