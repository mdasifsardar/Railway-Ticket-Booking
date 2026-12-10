# 04 — Acceptance Criteria

**Project:** Railway Ticket Booking System
**Status:** Design · 2026-12-05
**Role:** Business Analyst / QA
**Sources:** [`01`](01-problem-discovery.md) · [`02`](02-requirements.md) · [`03`](03-use-cases-business-rules.md) · [`06-mongodb-no-holds`](06-mongodb-no-holds.md) · [`06-database-design`](06-database-design.md) · [`07-api-contracts`](07-api-contracts.md)
**Scope:** testable acceptance criteria only. No application code, no schema changes, no new product decisions.

> ⚠️ **Superseded source clauses.** `01`–`03` describe a 10-minute seat hold. [`06-mongodb-no-holds.md`](06-mongodb-no-holds.md) replaced it with **allocation at payment**. This document tests the accepted no-hold model. Every superseded criterion is labelled `LEGACY` and mapped in §7.2. Where a question has no approved answer, it appears in §9 as a gap — it is **not** decided here.

> ⚠️ **Numbering collision.** `04-ui-ux-wireframes.md` already exists; this file is a second `04-`. Renumbering is proposed in §10.3.

---

## 1. How to read this document

### 1.1 Criterion format

Every criterion has:

| Element | Meaning |
|---|---|
| **ID** | `AC-<use-case>-<nn>` — stable, never reused |
| **Tag** | `[positive]` `[negative]` `[boundary]` `[authz]` `[failure]` |
| **Trace** | Requirement IDs and business-rule IDs it verifies |
| **Given / When / Then** | Preconditions, action, observable result |
| **Outcome** | The single system-level guarantee being asserted |

A criterion passes only when **every** `Then` clause is observed through the API contract in [`07`](07-api-contracts.md), not through UI text alone. UI-only criteria say so explicitly.

### 1.2 Priority

`P0` blocks release. `P1` should ship. Criteria inherit the priority of their strongest requirement.

### 1.3 Fixed test baseline

Criteria reference these fixtures so expected numbers are unambiguous.

| Fixture | Definition |
|---|---|
| `F-SCHED` | Active, future schedule; `seatsTotal = 100`, `seatsSold = 0`, `fareBdt = 500`, Dhaka departure |
| `F-FULL` | Same schedule with `seatsSold = 100` |
| `F-LAST` | Same schedule with `seatsSold = 99` |
| `F-PAX-A`, `F-PAX-B` | Two active passenger accounts |
| `F-OP-1`, `F-OP-2` | Two active operator accounts |
| `F-ADMIN` | Seeded admin account |
| `F-INACTIVE` | Deactivated passenger account |
| `F-BOOK` | `F-PAX-A` booking on `F-SCHED`, `quantity = 2`, `totalBdt = 1000`, status `awaiting_payment` |
| `F-CONF` | Confirmed booking, `quantity = 2`, seats `1, 2`, tickets issued |
| `F-PNS` | `paid_no_seats` booking with a `manual_pending` refund |
| Clock | Asia/Dhaka for business dates; UTC in storage/payloads |

---

## 2. Traceability model

```mermaid
flowchart LR
    FR[Requirement FR/NFR] --> UC[Use case UC]
    UC --> BR[Business rule BR]
    BR --> AC[Acceptance criterion AC]
    AC --> T[Manual test / future automated test]
```

Every use case below carries a **Trace** line and an **Expected outcome**. §10 contains the reverse matrix.

**Rule:** a requirement with no use case, or a use case with no criterion, is a defect in the specification — listed in §9, not silently invented.

---

## 3. Global acceptance criteria

These apply to every endpoint and are not repeated per use case.

**AC-G-01 — Public routes need no session** · `P0` · `FR-SRCH-01`, `FR-STN-02`, `BR-AUTHZ-08`
- **Given** no cookie
- **When** `GET /api/stations`, `/api/routes`, `/api/trains`, `/api/schedules`, `/api/schedules/{id}`, `/api/schedules/{id}/availability` are called
- **Then** each returns `200` with data
- **And** no `401` is produced for these paths

**AC-G-02 — Protected routes require a session** · `P0` · `NFR-SEC-04`, `BR-AUTHZ-01`
- **Given** no cookie, or a cookie for an expired/revoked session
- **When** any non-public endpoint is called
- **Then** the response is `401 UNAUTHENTICATED`
- **And** the body contains no resource data

**AC-G-03 — Deactivation beats a valid cookie** · `P0` · `FR-ADM-03`, `BR-AUTH-05`, `BR-AUTHZ-06`
- **Given** `F-INACTIVE` holds a cookie issued before deactivation
- **When** any protected endpoint is called
- **Then** the response is `401 ACCOUNT_INACTIVE`
- **And** `POST /api/auth/sign-in/email` for that account also returns `401 ACCOUNT_INACTIVE`

**AC-G-04 — Role and ownership are enforced server-side** · `P0` · `NFR-SEC-04`, `BR-AUTHZ-01…04`
- **Given** an authenticated user of the wrong role
- **When** the user calls a role-restricted endpoint
- **Then** the response is `403 FORBIDDEN`
- **Given** a passenger requests another passenger's booking, or an operator requests another operator's schedule
- **Then** the response is `404 NOT_FOUND`, never `403` and never the resource
- **And** an admin bypasses ownership filters on the same endpoint

**AC-G-05 — Validation is all-or-nothing** · `P0` · `NFR-SEC-05`, `FR-SCH-03`, `FR-BOOK-05`
- **Given** a request with one or more invalid fields
- **When** it is submitted
- **Then** the response is `422 VALIDATION_FAILED` with `details.fields` naming each field
- **And** no document is created or modified
- **And** a request with all fields valid is not rejected by the same rule

**AC-G-06 — Money is integer BDT** · `P0` · `FR-BOOK-05`, `NFR-USE-05`
- **Given** any monetary field
- **Then** it is an integer number of taka with an `…Bdt` suffix
- **And** `totalBdt = fareBdt × quantity` exactly, with no rounding or floating-point drift
- **And** `currency` is `BDT` wherever a currency is returned

**AC-G-07 — One timezone for business dates** · `P0` · `FR-SCH-04`, `NFR-USE-05`
- **Given** any date-time in a payload
- **Then** it is ISO 8601 UTC
- **And** it renders as Asia/Dhaka (`UTC+6`) in the UI
- **And** a search `date=YYYY-MM-DD` means that calendar day in Asia/Dhaka, not UTC

**AC-G-08 — Errors leak nothing** · `P1` · `NFR-SEC-09`
- **Given** any error response
- **Then** it uses `{ error: { code, message, requestId } }`
- **And** it contains no stack trace, SQL, connection string, provider secret, or another user's identifier

**AC-G-09 — Rate limits return 429** · `P1` · `NFR-SEC-08`
- **Given** the configured threshold is exceeded
- **When** the next request arrives
- **Then** the response is `429 RATE_LIMITED`
- **And** the limit resets after the stated window
- Thresholds: sign-in `10/15 min/IP+email`, sign-up `5/hour/IP`, booking create `20/hour/user`, payment start `10/hour/booking`, other authenticated routes `300/15 min/user`

**AC-G-10 — Session transport is a cookie, not a token** · `P0` · `BR-AUTH-05`, `NFR-SEC-03`
- **Given** a successful sign-in or sign-up
- **Then** the session cookie is `httpOnly`, `Secure`, `SameSite=Lax`
- **And** no session token appears in the JSON body, `localStorage`, or a readable cookie
- **And** a request with `Authorization: Bearer …` but no cookie is treated as unauthenticated

---

## 4. Passenger journey

### 4.1 UC-P-01 — Register account ✅

**Actor:** Visitor · **Priority:** P0
**Preconditions:** Email is not already registered.
**Trace:** `FR-AUTH-01…03, 05, 06, 08` · `BR-AUTH-01…04, 07`

**AC-P01-01 — Passenger self-registration is instantly usable** · `[positive]`
- **Given** an unregistered email, a name, and an 8-character password
- **When** `POST /api/auth/sign-up/email` is called with `role: "passenger"`
- **Then** the response is `201` with `user.role = "passenger"` and `isActive = true`
- **And** a session cookie is set
- **And** the same cookie can immediately call `GET /api/me` with `200`
- **Outcome:** no email verification step exists between registration and use.

**AC-P01-02 — Operator self-registration is rejected** · `[negative]` · `FR-AUTH-02`
- **Given** the same valid input with `role: "operator"`
- **Then** the response is `422 VALIDATION_FAILED`
- **And** no account is created
- **And** the sign-up form offers no role choice

**AC-P01-03 — Duplicate email is rejected** · `[negative]` · `FR-AUTH-03`, `BR-AUTH-02`
- **Given** an email already registered, in any letter case
- **When** registration is attempted
- **Then** the response is `409 EMAIL_TAKEN`
- **And** the user count is unchanged
- **And** the existing account's password is unchanged

**AC-P01-04 — Admin cannot self-register** · `[negative]` · `FR-AUTH-06`, `BR-AUTH-03`
- **Given** `role: "admin"` in the body
- **Then** the response is `422 VALIDATION_FAILED`
- **And** no admin account is created

**AC-P01-05 — Registration boundaries** · `[boundary]`
- **Given** a password of 7 characters → `422`
- **And** a password of 8 characters → `201`
- **And** an empty name or a 121-character name → `422`
- **And** a malformed email → `422`
- **And** `role: "superadmin"` or a missing role → `422`
- **Outcome:** only the documented ranges are accepted.

**AC-P01-06 — Email is normalised** · `[boundary]` · `BR-AUTH-02`
- **Given** `Asif@Example.COM`
- **Then** the stored and returned email is lowercase
- **And** a later registration with `asif@example.com` returns `409`

**AC-P01-07 — No verification or recovery routes exist** · `[negative]` · `FR-AUTH-08`
- **Given** an authenticated or anonymous caller
- **When** any email-verification or password-reset route is requested
- **Then** it is not available (`404`)
- **And** registration sends no email
- **Outcome:** the UI cannot promise a flow the backend does not have.

**AC-P01-08 — Sign-up is rate-limited** · `[failure]` · `NFR-SEC-08`
- **Given** 5 registrations from one IP within an hour
- **When** a 6th arrives
- **Then** the response is `429 RATE_LIMITED`

**Expected outcome:** a passenger account exists, is active, and holds a working session; no operator or admin account can be created through sign-up and no email is sent.

---

### 4.2 UC-P-02 — Log in ✅

**Actor:** Visitor · **Priority:** P0
**Preconditions:** An active account exists.
**Trace:** `FR-AUTH-04, 05, 07` · `BR-AUTH-05, 07` · `NFR-SEC-03, 08`

**AC-P02-01 — Valid credentials create a session** · `[positive]`
- **Given** an active account
- **When** `POST /api/auth/sign-in/email` is called with the correct email and password
- **Then** the response is `200` with `id`, `name`, `email`, `role`
- **And** a session cookie is set
- **And** `GET /api/me` returns the same identity

**AC-P02-02 — Wrong password and unknown email are indistinguishable** · `[negative]` · `NFR-SEC-09`
- **Given** a wrong password for a known email
- **And** an unknown email
- **Then** both return `401 UNAUTHENTICATED` with the same message shape
- **And** neither response states which field was wrong
- **Outcome:** no account enumeration through login errors.

**AC-P02-03 — Deactivated account cannot log in** · `[negative]` · `FR-ADM-03`
- **Given** `F-INACTIVE`
- **When** correct credentials are submitted
- **Then** the response is `401 ACCOUNT_INACTIVE`
- **And** no session cookie is issued

**AC-P02-04 — Logout invalidates the session server-side** · `[positive]` · `FR-AUTH-07`
- **Given** an active session
- **When** `POST /api/auth/sign-out` is called
- **Then** the response is `204` and the cookie is cleared
- **And** replaying the old cookie returns `401`
- **Outcome:** logout is not merely a client-side discard.

**AC-P02-05 — Role is read from the account, never the request** · `[authz]` · `BR-AUTH-07`, `BR-AUTHZ-05`
- **Given** a passenger sends `role: "admin"` in a login body or header
- **Then** the session role remains `passenger`
- **And** admin endpoints still return `403`

**AC-P02-06 — Login is rate-limited** · `[failure]` · `NFR-SEC-08`
- **Given** 10 failed attempts for one IP+email in 15 minutes
- **When** an 11th attempt arrives
- **Then** the response is `429 RATE_LIMITED`

**AC-P02-07 — Cross-origin state changes are blocked** · `[failure]` · `NFR-SEC-04`
- **Given** a state-changing request whose `Origin` is not in `trustedOrigins`
- **Then** it is rejected and no state changes
- **Outcome:** SameSite=Lax plus an origin allow-list protects cookie auth.

**Expected outcome:** exactly one active session per successful login; identity and role come from the server-side session; logout and deactivation both revoke access.

---

### 4.3 UC-P-03 — Search trains ✅

**Actor:** Visitor or Passenger · **Priority:** P0
**Preconditions:** At least two active stations exist.
**Trace:** `FR-SRCH-01…06` · `BR-SRCH-01…05` · `NFR-PERF-01`

**AC-P03-01 — Search is public** · `[positive]` · `FR-SRCH-01`
- **Given** no session
- **When** `GET /api/schedules?origin=…&destination=…&date=…` is called
- **Then** the response is `200`
- **And** results are returned

**AC-P03-02 — Only exact, active, future matches are returned** · `[positive]` · `FR-SRCH-02, 06`, `BR-SRCH-01, 02, 03`
- **Given** `F-SCHED` on the requested Dhaka date, an inactive schedule on the same route, a future schedule on a different route, and a departed schedule on the same route
- **When** the search runs
- **Then** only `F-SCHED` appears
- **And** no intermediate-stop or transfer itinerary is synthesised
- **Outcome:** the result set is exactly the requested origin→destination pair.

**AC-P03-03 — Result fields are complete and computed** · `[positive]` · `FR-SRCH-02`, `FR-SEAT-01`
- **Given** `F-SCHED` with `seatsSold = 58`
- **Then** each result contains `id`, `trainName`, `trainNumber`, `origin`, `destination`, `departsAt`, `arrivesAt`, `durationMinutes`, `fareBdt`, `seatsTotal`, `seatsSold`, `seatsAvailable`, `isSoldOut`
- **And** `seatsAvailable = 100 − 58 = 42`
- **And** `durationMinutes` equals `arrivesAt − departsAt` in minutes

**AC-P03-04 — Results are ordered earliest first** · `[positive]` · `FR-SRCH-03`
- **Given** three matching schedules departing at 08:00, 06:00, and 10:00 Dhaka
- **Then** the order is 06:00, 08:00, 10:00
- **And** no client-supplied sort changes it in MVP

**AC-P03-05 — Sold-out schedules are visible but not selectable** · `[boundary]` · `FR-SRCH-04`
- **Given** `F-FULL`
- **Then** it appears with `seatsAvailable = 0` and `isSoldOut = true`
- **And** the select action is disabled in the UI
- **And** attempting to create a booking from it returns `409 SEATS_UNAVAILABLE`
- **Outcome:** the passenger can see the train exists but cannot enter the booking flow.

**AC-P03-06 — Origin must differ from destination** · `[negative]` · `FR-STN-05`, `BR-SRCH-02`
- **Given** identical origin and destination IDs
- **Then** the response is `422 VALIDATION_FAILED`
- **And** no query is executed
- **And** no results are shown

**AC-P03-07 — Past dates are rejected** · `[negative]` · `BR-SRCH-03`
- **Given** a date before today in Asia/Dhaka
- **Then** the response is `422 VALIDATION_FAILED`
- **And** the inputs remain on screen

**AC-P03-08 — Today excludes departures already in the past** · `[boundary]` · `BR-SRCH-03`
- **Given** today is 2026-12-05 and the Dhaka time is 10:00
- **And** schedules depart today at 09:00, 10:00, and 23:59
- **Then** 09:00 is excluded, 10:00 is included only if still in the future at query time, and 23:59 is included

**AC-P03-09 — Date boundaries use the Dhaka calendar day** · `[boundary]` · `FR-SCH-04`
- **Given** a schedule departing 2026-12-05 at 00:00 Dhaka (2026-12-04 18:00 UTC)
- **When** searching `date=2026-12-05`
- **Then** it is included
- **And** searching `date=2026-12-04` excludes it
- **Outcome:** the UTC offset cannot move a train to the wrong day.

**AC-P03-10 — Empty results keep the search intact** · `[negative]` · `FR-SRCH-05`
- **Given** a valid route and date with no matching schedule
- **Then** the response is `200` with `data: []` and `meta.total = 0`
- **And** the UI shows an empty state
- **And** origin, destination, and date are still populated

**AC-P03-11 — Malformed identifiers fail validation** · `[negative]` · `NFR-SEC-05`
- **Given** `origin=abc` or a missing required parameter
- **Then** the response is `422 VALIDATION_FAILED`
- **And** no `500` is produced

**AC-P03-12 — Search meets the latency target** · `P1` · `NFR-PERF-01`
- **Given** fewer than 50 schedules
- **When** 100 searches are measured
- **Then** p95 is under 1 second

**Expected outcome:** a visitor sees a current, correctly ordered list of bookable trains for the exact route and Dhaka date, or a clear empty state; no booking or inventory state changes.

---

### 4.4 UC-P-04 — Select quantity and seats ✅

> **Terminology.** There is no seat map and no individual seat choice (`A-01`). "Seat selection" means choosing a **ticket quantity**; seat numbers are assigned at confirmation. Criteria below test that definition.

**Actor:** Passenger · **Priority:** P0
**Preconditions:** A bookable schedule with at least one seat available.
**Trace:** `FR-BOOK-02, 03, 05`, `FR-SEAT-05` · `BR-BOOK-02, 03, 05`, `BR-SEAT-04`

**AC-P04-01 — The step shows fare and availability** · `[positive]`
- **Given** `F-SCHED`
- **Then** the screen shows the train, route, departure, `fareBdt = 500`, `seatsAvailable = 100`, and the final-sale notice
- **And** no seat number is shown or selectable

**AC-P04-02 — Total is fare × quantity** · `[positive]` · `FR-BOOK-05`
- **Given** a quantity of `1`, `2`, or `100`
- **Then** the displayed total is `500`, `1000`, or `50000` BDT respectively
- **And** the total updates on every quantity change without a page reload

**AC-P04-03 — Quantity boundaries** · `[boundary]` · `FR-BOOK-02`
- **Given** quantity `1` → accepted
- **And** quantity `100` on `F-SCHED` → accepted
- **And** quantity `0`, `−1`, `1.5`, `101`, or a non-numeric value → rejected
- **Outcome:** only integers in `[1, 100]` reach booking creation.

**AC-P04-04 — Quantity cannot exceed current availability** · `[negative]` · `FR-SRCH-04`, `BR-BOOK-02`
- **Given** `seatsAvailable = 3`
- **When** the user enters `4`
- **Then** the value is clamped to `3` or rejected with an explanation
- **And** the user cannot proceed with `4`
- **Outcome:** the UI never promises seats it cannot request.

**AC-P04-05 — Sold out between search and selection** · `[failure]` · `FR-SRCH-04`
- **Given** the schedule was available at search time
- **And** it becomes `seatsSold = 100` before the user proceeds
- **Then** the selection step shows **Sold out**
- **And** the user is returned to results
- **And** no booking is created

**AC-P04-06 — Availability is advisory, and the UI says so** · `[positive]` · `D-03`, `BR-SEAT-01`
- **Given** the selection screen
- **Then** it states that seats are confirmed only after successful payment
- **And** it does **not** show a countdown, a hold timer, or "seats reserved for you"
- **Outcome:** the interface does not imply a hold that does not exist.

**AC-P04-07 — No per-person cap** · `[boundary]` · `FR-BOOK-03`, `BR-BOOK-03`
- **Given** one passenger
- **Then** the only upper bound on quantity is the schedule's remaining seats (and the hard 100-seat total)
- **And** no account-level counter blocks a second booking

**AC-P04-08 — Refresh uses current availability** · `[failure]` · `FR-SEAT-01`
- **Given** a stale page showing 5 seats
- **When** the user proceeds after availability dropped to 1
- **Then** the refreshed value is 1
- **And** a request for 2 is rejected at booking creation with `409 SEATS_UNAVAILABLE`

**Expected outcome:** a valid integer quantity and an exact BDT total are established in the UI; nothing is reserved; stale availability is corrected before money is taken.

---

### 4.5 UC-P-05 — Create booking (request payment) ✅

> **Superseded name:** `03` calls this "Create booking (hold seats)". In the accepted model it creates an `awaiting_payment` booking and **holds nothing**.

**Actor:** Passenger · **Priority:** P0
**Preconditions:** Authenticated active passenger; schedule active and future; traveller details supplied.
**Trace:** `FR-BOOK-01…10`, `FR-SEAT-05` · `BR-BOOK-01…09`, `BR-AUTHZ-03` · `D-03`

**AC-P05-01 — A valid request creates an unpaid booking** · `[positive]`
- **Given** `F-PAX-A`, `F-SCHED`, `quantity = 2`, and two valid travellers
- **When** `POST /api/bookings` is called
- **Then** the response is `201`
- **And** `status = "awaiting_payment"`
- **And** `reference` matches `^RTB-[0-9A-Z]{8}$`
- **And** `fareBdt = 500`, `totalBdt = 1000`, `quantity = 2`
- **And** `expiresIn = null`

**AC-P05-02 — Creating a booking consumes no seats** · `[boundary]` · `D-03`, `BR-SEAT-01`
- **Given** `F-SCHED` with `seatsSold = 0`
- **When** the booking is created
- **Then** `seatsSold` is still `0`
- **And** `seatsAvailable` is still `100`
- **And** no ticket exists
- **Outcome:** availability is unchanged until a payment is validated.

**AC-P05-03 — Traveller count must equal quantity** · `[negative]` · `FR-BOOK-04`, `BR-BOOK-04`
- **Given** `quantity = 2` and one traveller
- **Then** the response is `422 VALIDATION_FAILED`
- **And** no booking is created
- **Given** `quantity = 2` and three travellers → `422`

**AC-P05-04 — Traveller field boundaries** · `[boundary]` · `BR-BOOK-04`
- **Given** name length 1 → accepted; 120 → accepted; 0 or 121 → `422`
- **And** age 1 → accepted; 120 → accepted; 0, 121, or 4.5 → `422`
- **And** a missing name or age → `422`

**AC-P05-05 — Booking for other people is allowed** · `[positive]` · `FR-BOOK-04`, `BR-BOOK-04`
- **Given** `F-PAX-A` whose account name is "Asif"
- **And** travellers named "Rina" and "Karim"
- **Then** the booking is created
- **And** `passengerId` is `F-PAX-A`
- **And** tickets later carry the travellers' names, not the purchaser's

**AC-P05-06 — Insufficient availability is rejected** · `[negative]` · `FR-BOOK-02`, `BR-BOOK-02`
- **Given** `seatsAvailable = 1`
- **When** `quantity = 2` is requested
- **Then** the response is `409 SEATS_UNAVAILABLE`
- **And** `details` includes `seatsAvailable` and `requested`
- **And** no booking exists
- **And** `seatsSold` is unchanged

**AC-P05-07 — Inactive or departed schedules are not bookable** · `[negative]` · `FR-SCH-09`, `BR-SRCH-03`
- **Given** an inactive schedule, or one whose `departsAt` has passed
- **Then** the response is `409 SCHEDULE_UNAVAILABLE`
- **And** no booking is created

**AC-P05-08 — Authorization** · `[authz]` · `FR-BOOK-01`, `BR-BOOK-01`, `BR-AUTHZ-03`
- **Given** no session → `401`
- **Given** an operator or admin → `403 FORBIDDEN`
- **Given** a deactivated passenger → `401 ACCOUNT_INACTIVE`
- **Outcome:** only an active passenger can create a booking.

**AC-P05-09 — No per-person ticket limit** · `[boundary]` · `FR-BOOK-03`, `BR-BOOK-03`
- **Given** `F-PAX-A` already owns a confirmed booking
- **When** a second booking is created for remaining seats
- **Then** it succeeds
- **And** no rule counts tickets per account

**AC-P05-10 — Fare is snapshotted** · `[positive]` · `A-04`, `BR-BOOK-05`
- **Given** a booking created at `fareBdt = 500`
- **When** the operator later changes the schedule fare to `700`
- **Then** the booking and its eventual tickets still show `500`
- **And** `totalBdt` is unchanged

**AC-P05-11 — References are unique** · `[boundary]` · `FR-BOOK-07`, `NFR-SEC-10`
- **Given** 1,000 bookings created
- **Then** all references are distinct
- **And** none is a sequential integer
- **And** a duplicate insert is rejected by the unique index

**AC-P05-12 — Concurrent creation on the last seats** · `[failure]` · `D-03`
- **Given** `F-LAST` with one seat left
- **When** `F-PAX-A` and `F-PAX-B` each create a 1-seat booking concurrently
- **Then** both receive `201`
- **And** `seatsSold` remains `99`
- **And** neither booking holds the seat
- **Outcome:** creation never arbitrates the race; payment does (see AC-S02-10).

**AC-P05-13 — Creation is rate-limited** · `[failure]` · `NFR-SEC-08`
- **Given** 20 bookings in an hour by one user
- **When** a 21st is attempted
- **Then** the response is `429 RATE_LIMITED`

**Expected outcome:** either an `awaiting_payment` booking with a unique reference, exact total, and snapshotted fare exists, or nothing is written; seat inventory is untouched either way.

---

### 4.6 UC-P-06 — Pay for booking (start SSLCommerz session) ✅

**Actor:** Passenger · **Priority:** P0
**Preconditions:** Booking is `awaiting_payment`.
**Trace:** `FR-PAY-01…08` · `BR-PAY-01…06` · `NFR-SEC-07`, `NFR-AVAIL-03`

**AC-P06-01 — A payable booking gets a hosted checkout** · `[positive]` · `FR-PAY-01, 02`
- **Given** `F-BOOK`
- **When** `POST /api/bookings/{reference}/payments` is called by `F-PAX-A`
- **Then** the response is `201`
- **And** it contains `providerTxnId`, `gatewayUrl`, `amountBdt = 1000`, `currency = "BDT"`
- **And** `gatewayUrl` is an SSLCommerz sandbox URL
- **And** the response contains no card fields

**AC-P06-02 — The amount is server-derived** · `[boundary]` · `FR-PAY-01`, `BR-PAY-01`
- **Given** a client attempts to send `amountBdt = 1`
- **Then** the created session amount is still `1000`
- **And** no client-supplied amount is trusted

**AC-P06-03 — Only `awaiting_payment` is payable** · `[negative]` · `BR-PAY-01`
- **Given** a booking in `confirmed`, `failed`, `abandoned`, `paid_no_seats`, or `refunded`
- **Then** the response is `409 BOOKING_NOT_PAYABLE`
- **And** no provider session is created

**AC-P06-04 — Ownership and role** · `[authz]` · `BR-AUTHZ-03`
- **Given** `F-PAX-B` requests payment for `F-PAX-A`'s booking
- **Then** the response is `404 NOT_FOUND`
- **Given** an admin does the same → allowed
- **Given** no session → `401`

**AC-P06-05 — At most one validated payment** · `[failure]` · `FR-PAY-04`, `BR-PAY-03`
- **Given** the booking already has a `validated` payment
- **Then** the response is `409 DUPLICATE_PAYMENT`
- **And** no second validation is possible
- **Given** only `initiated` payments exist → a new session is allowed

**AC-P06-06 — Provider outage is recoverable** · `[failure]` · `NFR-AVAIL-03`
- **Given** SSLCommerz is unreachable
- **When** a session is requested
- **Then** the response is `502 UPSTREAM_UNAVAILABLE`
- **And** the booking stays `awaiting_payment`
- **And** no seats change
- **And** a retry after recovery succeeds

**AC-P06-07 — Starting payment changes no booking state** · `[boundary]`
- **Given** `F-BOOK`
- **When** a session is created
- **Then** `status` is still `awaiting_payment`
- **And** `seatsSold` is unchanged
- **And** no ticket exists

**AC-P06-08 — The browser return page cannot confirm** · `[negative]` · `FR-PAY-07`, `BR-PAY-06`, `A-02`
- **Given** a passenger lands on `successUrl` without an IPN
- **Then** the booking is not `confirmed`
- **And** no tickets exist
- **Outcome:** only the server-side notification path can change state.

**AC-P06-09 — Payment start is rate-limited** · `[failure]` · `NFR-SEC-08`
- **Given** 10 starts within an hour for one booking
- **When** an 11th is attempted
- **Then** the response is `429 RATE_LIMITED`

**Expected outcome:** an exact-amount hosted checkout exists for an owned, payable booking; no state changes until the provider notification is verified.

---

### 4.7 UC-S-02 — Process payment notification and confirm ✅

> This is the **only** path that allocates seats and issues tickets. It covers payment verification, double-booking prevention, and ticket confirmation.

**Actor:** Payment provider · **Priority:** P0
**Preconditions:** A well-formed IPN referencing a known transaction.
**Trace:** `FR-PAY-03…06`, `FR-SEAT-02, 05, 06`, `FR-TKT-01` · `BR-PAY-02…05`, `BR-SEAT-04…06`, `BR-TKT-01, 02` · `D-04`

**AC-S02-01 — A valid notification confirms exactly once** · `[positive]`
- **Given** `F-BOOK` (`quantity = 2`) and seats available
- **And** an IPN whose `val_id` validates and whose amount equals `1000`
- **When** the IPN is processed
- **Then** the booking becomes `confirmed`
- **And** `seatsSold` increases by `2`
- **And** exactly `2` tickets exist
- **And** the payment is `validated`
- **And** the response is `200`

**AC-S02-02 — Seat numbers are sequential and unique** · `[positive]` · `FR-SEAT-05`, `BR-SEAT-04`
- **Given** `seatsSold = 40` before confirmation of a 2-seat booking
- **Then** the tickets carry seats `41` and `42`
- **And** no other booking on the schedule holds `41` or `42`
- **And** every seat number is within `1…100`

**AC-S02-03 — Ticket count and totals reconcile** · `[boundary]` · `NFR-REL-06`, `BR-BOOK-05`
- **Given** a confirmed booking with `quantity = 3` and `fareBdt = 500`
- **Then** exactly `3` tickets exist
- **And** each ticket `fareBdt = 500`
- **And** the sum of ticket fares equals `totalBdt = 1500`

**AC-S02-04 — Duplicate notification is a no-op** · `[failure]` · `FR-PAY-04`, `BR-PAY-03, 04`
- **Given** a confirmed booking
- **When** the same IPN is delivered again
- **Then** the response is `200`
- **And** `seatsSold` is unchanged
- **And** the ticket count is unchanged
- **And** no second payment is `validated`

**AC-S02-05 — Amount mismatch does not confirm** · `[negative]` · `FR-PAY-03`, `BR-PAY-01`
- **Given** an IPN amount of `999` for a `1000` booking
- **Then** the response is `409 PAYMENT_AMOUNT_MISMATCH`
- **And** the payment is recorded as `mismatch`
- **And** the booking remains `awaiting_payment`
- **And** no tickets are issued

**AC-S02-06 — Failed verification does not confirm** · `[negative]` · `NFR-SEC-07`
- **Given** an IPN whose `val_id` cannot be validated
- **Then** the booking is not confirmed
- **And** no tickets are issued
- **And** no payment is marked `validated`
- **And** the event is logged without full card data
- **Outcome:** an unverifiable callback can never change booking state.

**AC-S02-07 — Unknown reference is acknowledged, not confirmed** · `[negative]`
- **Given** an IPN with an unknown `tran_id`
- **Then** the response is `200 { acknowledged: true }`
- **And** no booking is created
- **And** the event is logged
- **Outcome:** provider retries stop without inventing a booking.

**AC-S02-08 — Sold out after payment creates an obligation** · `[failure]` · `D-04`, `BR-PAY-01`
- **Given** a validated payment for `F-BOOK`
- **And** `F-SCHED` has `seatsSold = 100` at allocation time
- **Then** the booking becomes `paid_no_seats`
- **And** `seatsSold` stays `100`
- **And** no tickets are issued
- **And** one `refunds` row exists with `status = "manual_pending"`, `reason = "sold_out"`, and `amountBdt = 1000`
- **And** the response is `200`

**AC-S02-09 — Confirmation is atomic** · `[failure]` · `NFR-REL-01, 03`
- **Given** ticket insertion fails mid-transaction
- **Then** the booking is not left `confirmed`
- **And** `seatsSold` is not incremented
- **And** no partial ticket set exists
- **And** a retry can complete cleanly

**AC-S02-10 — Two payments for the last seat** · `[boundary]` · `NFR-REL-01`, `D-03`
- **Given** `F-LAST` with one seat remaining
- **And** two valid payments for two different 1-seat bookings arrive concurrently
- **Then** exactly one booking becomes `confirmed` with seat `100`
- **And** the other becomes `paid_no_seats` with a refund obligation
- **And** `seatsSold = 100`, never `101`
- **Outcome:** correctness wins; the loser gets money back through the ledger.

**AC-S02-11 — Capacity can never exceed 100** · `[boundary]` · `FR-SEAT-06`, `BR-SEAT-05`
- **Given** `seatsSold = 99`
- **When** any 2-seat allocation is attempted
- **Then** it fails the `$expr` guard
- **And** `seatsSold` stays `99`
- **And** the booking follows AC-S02-08

**AC-S02-12 — A validated payment is unique per booking** · `[failure]` · `FR-PAY-04`
- **Given** one `validated` payment for a booking
- **When** a second distinct transaction tries to validate
- **Then** the partial unique index rejects it
- **And** the booking cannot be confirmed twice

**AC-S02-13 — No card data is persisted** · `[positive]` · `FR-PAY-02`, `BR-PAY-05`
- **Given** any completed payment
- **Then** `payments` contains provider transaction metadata only
- **And** no PAN, CVV, or expiry is stored or logged

**AC-S02-14 — Non-payable states are not revived** · `[failure]` · `BR-BOOK-06`
- **Given** a booking in `failed`, `abandoned`, or `refunded`
- **When** a valid payment arrives
- **Then** the booking is **not** silently confirmed
- **And** no seats are allocated
- **And** the event is logged for manual review
- **Outcome:** state transitions stay one-way. Money handling for this case is undefined — see gap **G-07**.

**AC-S02-15 — IPN processing meets its budget** · `P1` · `NFR-PERF-04`
- **Given** normal load
- **Then** processing completes within 5 seconds

**Expected outcome:** a verified payment produces either a confirmed, fully ticketed booking with unique seats, or a visible refund obligation; duplicate and invalid notifications change nothing.

---

### 4.8 UC-P-07 — View confirmation and tickets ✅

**Actor:** Passenger · **Priority:** P0
**Preconditions:** Booking is `confirmed`.
**Trace:** `FR-TKT-01…05`, `FR-BOOK-10` · `BR-TKT-01…04`, `BR-AUTHZ-03`

**AC-P07-01 — Confirmation shows the paid booking** · `[positive]`
- **Given** `F-CONF`
- **Then** the screen shows reference, train, route, departure, total paid, and `status = "confirmed"`
- **And** it shows the final-sale statement

**AC-P07-02 — One ticket per traveller** · `[positive]` · `FR-TKT-01`, `BR-TKT-01`
- **Given** `F-CONF` with `quantity = 2`
- **Then** `GET /api/bookings/{reference}/tickets` returns `2` tickets
- **And** each has `seatNumber`, `travellerName`, `travellerAge`, `fareBdt`
- **And** the seat numbers are distinct and within `1…100`

**AC-P07-03 — Unpaid bookings expose no tickets** · `[negative]` · `BR-TKT-02`
- **Given** `F-BOOK` in `awaiting_payment`
- **Then** the tickets endpoint does not return tickets
- **And** the UI shows "awaiting payment", not a confirmation

**AC-P07-04 — Terminal non-confirmed states expose no tickets** · `[negative]`
- **Given** `failed`, `abandoned`, `paid_no_seats`, or `refunded`
- **Then** no tickets are returned
- **And** `paid_no_seats` shows a "payment received, no seats" notice with the refund status
- **And** `failed` offers a new booking

**AC-P07-05 — Another passenger cannot read the booking** · `[authz]` · `FR-DASH-04`, `BR-AUTHZ-03`
- **Given** `F-PAX-B` requests `F-PAX-A`'s reference
- **Then** the response is `404 NOT_FOUND`
- **And** the body does not confirm the reference exists

**AC-P07-06 — Admin can read any booking** · `[authz]` · `BR-AUTHZ-04`
- **Given** `F-ADMIN`
- **Then** the booking and tickets are returned
- **And** the audit trail records admin access where applicable

**AC-P07-07 — Tickets are immutable** · `[negative]` · `FR-TKT-03`, `BR-BOOK-08`
- **Given** a confirmed ticket
- **When** `PATCH` or `DELETE` is attempted on it
- **Then** no route exists and the ticket is unchanged
- **And** seat, name, age, and fare cannot be edited

**AC-P07-08 — Retrieval after departure** · `[boundary]` · `FR-TKT-04`, `OD-06`
- **Given** a confirmed booking whose departure has passed
- **Then** the owner can still open it and read the tickets
- **And** no email or SMS is sent
- Retention duration is unresolved — see gap **G-08**.

**Expected outcome:** the purchaser can re-open the exact, immutable tickets they paid for; nobody else can.

---

### 4.9 UC-P-08 — View my bookings ✅

**Actor:** Passenger · **Priority:** P0
**Preconditions:** Authenticated active passenger.
**Trace:** `FR-DASH-01…05`, `FR-BOOK-10` · `BR-AUTHZ-03`

**AC-P08-01 — The dashboard lists only the caller's bookings** · `[positive]`
- **Given** `F-PAX-A` owns 3 bookings and `F-PAX-B` owns 2
- **Then** `GET /api/bookings` for `F-PAX-A` returns exactly 3
- **And** each row shows reference, route, departure, status, and ticket count

**AC-P08-02 — Upcoming and past are split by departure** · `[boundary]` · `FR-DASH-03`
- **Given** one booking departing tomorrow and one departing yesterday (Dhaka)
- **When** `scope=upcoming` is requested
- **Then** only tomorrow's booking appears
- **And** `scope=past` returns only yesterday's
- **And** the boundary is evaluated in Asia/Dhaka

**AC-P08-03 — Empty state** · `[negative]` · `FR-DASH-05`
- **Given** a passenger with no bookings
- **Then** the response is `200` with `data: []`
- **And** the UI shows a clear empty state with a search action

**AC-P08-04 — Detail belongs to the list** · `[positive]` · `FR-DASH-02`
- **Given** a row in the list
- **When** it is opened
- **Then** the full booking and, if confirmed, its tickets are shown

**AC-P08-05 — Guessing a reference fails** · `[authz]` · `FR-DASH-04`
- **Given** `F-PAX-B` guesses `F-PAX-A`'s reference
- **Then** the response is `404`
- **And** no partial data is returned

**AC-P08-06 — Admin scope** · `[authz]` · `FR-ADM-04`
- **Given** `F-ADMIN`
- **Then** `GET /api/bookings` may return all bookings
- **And** a passenger calling the same endpoint never receives another user's rows

**AC-P08-07 — Pagination** · `[boundary]`
- **Given** 45 bookings
- **Then** the default page size is `20`
- **And** `limit` above `100` is clamped or rejected with `422`
- **And** `meta.total = 45`

**AC-P08-08 — No public lookup** · `[negative]` · `FR-TKT-05`, `BR-AUTHZ-08`
- **Given** no session
- **When** a booking reference is requested
- **Then** the response is `401`
- **Outcome:** a reference alone is never sufficient to read a booking.

**Expected outcome:** a passenger sees a correct, paginated history of only their own bookings and can open each one; references are not a public key.

---

### 4.10 UC-P-09 — Cancel booking ⏸ deferred

**Actor:** Passenger · **Status:** Deferred · **Trace:** `FR-CANC-01…04`, `BR-CANC-*`

**AC-P09-01 — Cancellation is explicitly unavailable** · `[negative]` · `FR-CANC-01`
- **Given** any authenticated caller and any booking
- **When** `POST /api/bookings/{reference}/cancel` is called
- **Then** the response is `501 NOT_IMPLEMENTED`
- **And** the body states that cancellation is not available

**AC-P09-02 — A failed cancellation changes nothing** · `[boundary]`
- **Given** `F-CONF`
- **When** cancellation is attempted
- **Then** `status` remains `confirmed`
- **And** `seatsSold` is unchanged
- **And** no ticket is deleted
- **And** no refund row is created

**AC-P09-03 — The UI does not offer cancellation** · `[negative]` · `NFR-USE-03`
- **Given** any booking screen
- **Then** no cancel button or cancel route is presented
- **And** the final-sale notice is visible before payment and on the confirmation screen

**AC-P09-04 — Refund rules are not implied** · `[negative]` · `BR-REF-01`
- **Given** the deferred cancellation flow
- **Then** no refund amount, window, or policy is stated for ordinary bookings, cancellations, or unpaid/failed bookings
- **And** the `paid_no_seats` notice is the only place where refund status may appear
- **Outcome:** the system does not promise a policy that has not been approved.

**Expected outcome:** cancellation fails loudly and safely; no seat, ticket, or money state moves.

---

## 5. Inventory operations

### 5.1 UC-O-01 — Create schedule ✅

**Actor:** Operator · **Priority:** P0
**Preconditions:** Active operator; two active, distinct stations.
**Trace:** `FR-SCH-01…04, 09`, `FR-STN-04, 05` · `BR-SRCH-03…05`, `BR-AUTHZ-02`

**AC-O01-01 — A valid schedule is created with fixed capacity** · `[positive]`
- **Given** `F-OP-1`, two active distinct stations, a future departure, a later arrival, and `fareBdt = 500`
- **When** `POST /api/schedules` is called
- **Then** the response is `201`
- **And** `seatsTotal = 100`, `seatsSold = 0`, `isActive = true`
- **And** `operatorId` is `F-OP-1`
- **And** the schedule appears in search for its route and date

**AC-O01-02 — Time validation** · `[negative]` · `FR-SCH-03`
- **Given** `arrivesAt` equal to or earlier than `departsAt`
- **Then** the response is `422 VALIDATION_FAILED`
- **Given** `departsAt` in the past → `422`
- **Given** `departsAt` one minute in the future → `201`

**AC-O01-03 — Fare validation** · `[boundary]` · `FR-SCH-03`
- **Given** `fareBdt = 0`, `−1`, `1.5`, or `"500"` → `422`
- **Given** `fareBdt = 1` → `201`
- **Given** `fareBdt` absent → `422`

**AC-O01-04 — Station validation** · `[negative]` · `FR-STN-05`
- **Given** origin equals destination → `422`
- **Given** a missing, inactive, or non-existent station → `409 SCHEDULE_UNAVAILABLE`
- **And** no schedule is created

**AC-O01-05 — Capacity is not client-controlled** · `[boundary]` · `FR-SCH-02`
- **Given** a body containing `seatsTotal: 500` or `seatsSold: 10`
- **Then** those fields are ignored or rejected
- **And** the created schedule is `100 / 0`

**AC-O01-06 — Authorization** · `[authz]` · `BR-AUTHZ-02`
- **Given** no session → `401`
- **Given** a passenger → `403 FORBIDDEN`
- **Given** a deactivated operator → `401 ACCOUNT_INACTIVE`
- **Given** `F-OP-1` → allowed

**AC-O01-07 — Train name boundaries** · `[boundary]`
- **Given** a name of 1 or 120 characters → `201`
- **Given** an empty or 121-character name → `422`
- **And** `trainNumber` is optional

**AC-O01-08 — Admin creation** · `[authz]` · `FR-SCH-06`
- **Given** `F-ADMIN`
- **Then** schedule creation is allowed
- **And** the resulting `operatorId` is defined by the contract — currently unspecified (gap **G-03**)

**AC-O01-09 — Duplicate train numbers are not blocked** · `[boundary]`
- **Given** two schedules with the same `trainName` and `trainNumber` but different times
- **Then** both are created
- **Outcome:** uniqueness is per schedule, not per train label.

**Expected outcome:** an operator-owned, active, 100-seat, future schedule exists with a valid fare and route, or nothing is created.

---

### 5.2 UC-O-02 — View own schedule occupancy ✅

**Actor:** Operator · **Priority:** P1
**Trace:** `FR-SCH-08`, `FR-ADM-04` · `BR-AUTHZ-02`

**AC-O02-01 — Occupancy is computed from confirmed seats** · `[positive]`
- **Given** `F-OP-1` owns `F-SCHED` with 2 confirmed bookings of 2 seats each
- **Then** `GET /api/operator/schedules` shows `seatsSold = 4`, `seatsAvailable = 96`, `bookingCount = 2`
- **And** `awaiting_payment` bookings are not counted in `seatsSold`

**AC-O02-02 — Operators see only their own schedules** · `[authz]` · `BR-AUTHZ-02`
- **Given** `F-OP-1` and `F-OP-2` each own schedules
- **Then** `F-OP-1`'s list contains none of `F-OP-2`'s schedules
- **And** a direct request for `F-OP-2`'s schedule returns `404`

**AC-O02-03 — Admin sees all** · `[authz]` · `FR-ADM-04`
- **Given** `F-ADMIN`
- **Then** `GET /api/admin/schedules` returns every operator's schedules with an operator summary

**AC-O02-04 — Date filters** · `[boundary]`
- **Given** `from` and `to`
- **Then** only schedules whose `departsAt` falls in the inclusive range are returned
- **And** `from > to` returns `422`

**AC-O02-05 — Counts never exceed capacity** · `[boundary]` · `BR-SEAT-05`
- **Given** any schedule
- **Then** `0 ≤ seatsSold ≤ 100`
- **And** `seatsAvailable = 100 − seatsSold`

**Expected outcome:** an operator sees accurate occupancy for their own inventory only; unpaid bookings inflate nothing.

---

### 5.3 UC-O-03 — Deactivate own schedule ✅

**Actor:** Operator · **Priority:** P0
**Trace:** `FR-SCH-05, 07` · `BR-AUTHZ-02`, `OD-03`

**AC-O03-01 — Deactivation hides future sales only** · `[positive]` · `OD-03`
- **Given** `F-OP-1`'s active schedule with confirmed tickets
- **When** `PATCH /api/schedules/{id}/status` sets `isActive = false`
- **Then** the response is `200`
- **And** the schedule no longer appears in search
- **And** new bookings are rejected with `409 SCHEDULE_UNAVAILABLE`
- **And** existing confirmed tickets remain valid and viewable
- **Outcome:** deactivation stops new sales without stranding sold passengers.

**AC-O03-02 — Ownership** · `[authz]`
- **Given** `F-OP-2` targets `F-OP-1`'s schedule
- **Then** the response is `404 NOT_FOUND`
- **Given** `F-ADMIN` → allowed

**AC-O03-03 — Idempotence** · `[boundary]`
- **Given** an already inactive schedule
- **When** deactivated again
- **Then** the response is `200`
- **And** no other field changes

**AC-O03-04 — Reactivation restores search visibility** · `[positive]`
- **Given** an inactive future schedule
- **When** `isActive = true` is set
- **Then** it reappears in search
- **And** its `seatsSold` is unchanged

**AC-O03-05 — In-flight payments are not silently lost** · `[failure]`
- **Given** an `awaiting_payment` booking created before deactivation
- **When** its IPN arrives after deactivation
- **Then** the booking must not become an unrecorded loss
- **Outcome:** the contract does not define whether allocation proceeds or a refund is owed — gap **G-05**.

**AC-O03-06 — Departed schedules cannot be edited** · `[negative]` · `FR-SCH-09`
- **Given** a schedule whose departure has passed
- **When** an edit is attempted
- **Then** the response is `409 SCHEDULE_UNAVAILABLE`
- **And** no field changes

**Expected outcome:** an operator can stop new sales on their own train while every already-sold ticket stays valid.

---

### 5.4 Supporting capability — Station management (no UC in `03`) ⚠️

**Gap:** `FR-STN-01…06` exist but `03` defines no station use case. Criteria are derived directly from the requirement text; the missing UC is **G-01**.

**AC-STN-01 — Create station** · `[positive]` · `FR-STN-01`
- **Given** an operator or admin
- **When** `POST /api/stations` is called with a unique uppercase code, name, and city
- **Then** the response is `201`
- **And** the station is active

**AC-STN-02 — Code rules** · `[boundary]` · `FR-STN-01, 03`
- **Given** `code = "DHK"` → `201`
- **Given** `code = "dhk"`, `"D1"`, or a 9-character code → `422`
- **Given** a duplicate code → `409`
- **And** `code` cannot be changed after creation

**AC-STN-03 — Public read** · `[positive]` · `FR-STN-02`
- **Given** no session
- **Then** `GET /api/stations` and `/api/stations/{id}` return active stations
- **And** `active=false` can include inactive stations for admin tooling

**AC-STN-04 — Edit name and city** · `[positive]` · `FR-STN-03`
- **Given** an operator or admin
- **Then** `name` and `city` can be updated
- **And** `code` is rejected if supplied as a change

**AC-STN-05 — Referenced station cannot be deactivated while in use** · `[negative]` · `FR-STN-06`
- **Given** a station referenced by an active future schedule
- **When** `isActive = false` is requested
- **Then** the response is `409 SCHEDULE_UNAVAILABLE`
- **And** the station stays active

**AC-STN-06 — Authorization** · `[authz]`
- **Given** a passenger → `403` on create/edit
- **Given** no session → `401`

**AC-STN-07 — No delete route** · `[negative]` · `FR-STN-06`
- **Given** any station
- **Then** no `DELETE` endpoint exists
- **Outcome:** "cannot be deleted" is enforced by absence, not by a soft-delete rule.

**Expected outcome:** stations are created and edited only by operators/admins, codes are stable and unique, and referenced stations cannot disappear from under inventory.

---

## 6. Admin operations

### 6.1 UC-A-01 — Deactivate or reactivate a user ✅

**Actor:** Admin · **Priority:** P0
**Preconditions:** Target exists and is not an admin.
**Trace:** `FR-ADM-01…03, 06, 07` · `BR-AUTH-05`, `BR-AUTHZ-04…06` · `OD-04`

**AC-A01-01 — Admin can find users** · `[positive]` · `FR-ADM-01`
- **Given** `F-ADMIN`
- **Then** `GET /api/admin/users` supports `q`, `role`, `status`, `page`, `limit`
- **And** returns `id`, `name`, `email`, `role`, `isActive`, `createdAt`
- **And** a passenger calling it receives `403`

**AC-A01-02 — Deactivation takes effect immediately** · `[positive]` · `FR-ADM-02, 03`
- **Given** an active passenger with a live session
- **When** the admin sets `isActive = false`
- **Then** the response is `200`
- **And** the passenger's next protected request returns `401 ACCOUNT_INACTIVE`
- **And** a new login returns `401 ACCOUNT_INACTIVE`
- **Outcome:** an existing cookie cannot outlive deactivation.

**AC-A01-03 — Admin accounts are protected** · `[negative]` · `FR-ADM-02`, `BR-AUTH-03`
- **Given** the target is an admin
- **Then** the response is `403 FORBIDDEN`
- **Given** the target is the acting admin
- **Then** the response is `403 FORBIDDEN`
- **And** `isActive` is unchanged

**AC-A01-04 — Reactivation restores access** · `[positive]`
- **Given** a deactivated non-admin
- **When** the admin sets `isActive = true`
- **Then** login succeeds
- **And** the account's history is intact

**AC-A01-05 — Repeating the same state is a no-op** · `[boundary]` · `UC-A-01 A3`
- **Given** an already inactive account
- **When** deactivated again
- **Then** the response is `200` with an informational message
- **And** `updatedAt` may change but no other data does

**AC-A01-06 — Target validation** · `[negative]`
- **Given** a non-existent user → `404`
- **Given** a malformed id → `422`
- **Given** `isActive` missing or non-boolean → `422`

**AC-A01-07 — Every change is audited** · `[positive]` · `FR-ADM-01`
- **Given** a successful deactivation
- **Then** an `auditLogs` row records `actorId`, action, `targetType = "user"`, `targetId`, timestamp
- **And** the admin can read it through `GET /api/admin/audit-logs`

**AC-A01-08 — Historical data survives deactivation** · `[positive]` · `UC-A-01`
- **Given** a deactivated operator with schedules and confirmed tickets
- **Then** the schedules and tickets remain stored
- **And** sold tickets remain viewable by their purchasers
- **Outcome:** account access is removed, not history.

**AC-A01-09 — Operator inventory consequences are unresolved** · `[failure]` · `OD-04`
- **Given** a deactivated operator
- **Then** the contract does not state whether their future schedules stay searchable
- **Outcome:** gap **G-04**; no criterion is invented.

**AC-A01-10 — No password reset or self-elevation** · `[negative]` · `FR-ADM-06, 07`
- **Given** an admin
- **Then** no endpoint resets another user's password
- **And** no endpoint lets a user change their own role
- **And** role promotion is available only through `PATCH /api/admin/users/{id}/role` (§6.6)

**Expected outcome:** an admin can disable or restore any non-admin account with immediate effect, full audit, and no loss of historical records.

---

### 6.2 UC-A-02 — Manage any schedule ✅

**Actor:** Admin · **Priority:** P0
**Trace:** `FR-SCH-06`, `FR-ADM-05` · `BR-AUTHZ-04`

**AC-A02-01 — Admin sees all schedules** · `[positive]`
- **Given** `F-ADMIN`
- **Then** `GET /api/admin/schedules` returns schedules from every operator
- **And** supports `operatorId`, `from`, `to`, `active`, `page`, `limit`

**AC-A02-02 — Admin can edit any schedule** · `[positive]`
- **Given** `F-OP-2`'s schedule
- **When** `F-ADMIN` edits `fareBdt`
- **Then** the response is `200`
- **And** existing bookings keep their snapshotted fare

**AC-A02-03 — Admin edits obey the same validation** · `[negative]`
- **Given** `arrivesAt ≤ departsAt` or `fareBdt ≤ 0`
- **Then** the response is `422`
- **And** no field changes

**AC-A02-04 — Immutable fields stay immutable** · `[boundary]`
- **Given** any edit
- **Then** `seatsTotal`, `seatsSold`, and the station pair cannot be changed
- **And** a departed schedule cannot be edited

**AC-A02-05 — Admin deactivation preserves tickets** · `[positive]` · `OD-03`
- **Given** a schedule with confirmed bookings
- **When** the admin deactivates it
- **Then** it leaves search
- **And** confirmed tickets remain valid

**Expected outcome:** an admin has full inventory authority under the same invariants as operators.

---

### 6.3 UC-A-03 — Review all bookings ✅

**Actor:** Admin · **Priority:** P0
**Trace:** `FR-ADM-04`, `FR-BOOK-10` · `BR-AUTHZ-04`

**AC-A03-01 — Admin sees all bookings** · `[positive]`
- **Given** `F-ADMIN`
- **Then** `GET /api/admin/bookings` returns bookings across all passengers
- **And** each row includes passenger email and schedule summary
- **And** filters `status`, `scheduleId`, `passengerId`, `from`, `to` work

**AC-A03-02 — Admin can open any booking and its tickets** · `[positive]`
- **Given** any confirmed booking
- **Then** the admin can read it and its tickets

**AC-A03-03 — Non-admin is denied** · `[authz]`
- **Given** a passenger or operator
- **Then** every `/api/admin/*` route returns `403`

**AC-A03-04 — Admin cannot mutate a confirmed booking** · `[negative]` · `BR-BOOK-08`
- **Given** a confirmed booking
- **Then** there is no endpoint to edit travellers, seats, or fare
- **And** no endpoint deletes tickets

**AC-A03-05 — Pagination and filters are bounded** · `[boundary]`
- **Given** `limit = 500`
- **Then** it is capped at `100` or rejected with `422`
- **And** invalid ObjectIds return `422`

**Expected outcome:** an admin has read access to the entire booking ledger without the ability to rewrite a sold ticket.

---

### 6.4 UC-S-03 — Refund obligation handling ✅ (manual ledger only)

> `03` marks refunds deferred, but [`06`](06-mongodb-no-holds.md) D-05 makes the **manual obligation ledger** mandatory. This section tests the ledger, **not** an automatic refund.

**Actor:** Admin · **Priority:** P0
**Trace:** `FR-PAY-08` (as amended), `FR-PAY-09`*, `FR-ADM-08`* · `D-04, D-05` · *not yet defined in `02` — gap **G-02**

**AC-S03-01 — Every paid-without-seat case creates one obligation** · `[positive]` · `D-04`
- **Given** AC-S02-08 occurred
- **Then** exactly one `refunds` row exists for the booking
- **And** it is `manual_pending` with `reason = "sold_out"`
- **And** its `amountBdt` equals the validated payment amount
- **And** no automatic refund API call was made

**AC-S03-02 — The queue is visible to admins** · `[positive]` · `D-05`
- **Given** `F-ADMIN`
- **Then** `GET /api/admin/refunds?status=manual_pending` lists the obligation with booking reference, amount, reason, and creation time
- **And** a passenger or operator receives `403`

**AC-S03-03 — Completion requires evidence** · `[positive]` · `D-05`
- **Given** a `manual_pending` refund
- **When** the admin sets `status = "completed"` with `providerRefundRef`
- **Then** the response is `200`
- **And** the refund is `completed`
- **And** the booking moves `paid_no_seats → refunded`
- **And** an audit row is written
- **Given** `completed` without `providerRefundRef` → `422`

**AC-S03-04 — Rejection does not erase the debt** · `[negative]` · `D-05`
- **Given** a `manual_pending` refund
- **When** the admin sets `status = "rejected"`
- **Then** the refund is `rejected`
- **And** the booking remains `paid_no_seats`
- **And** the money obligation is still discoverable
- **Outcome:** "rejected" cannot be used to hide an unpaid passenger — see gap **G-06**.

**AC-S03-05 — Double resolution is blocked** · `[failure]`
- **Given** a refund already `completed` or `rejected`
- **When** it is resolved again
- **Then** the response is `409`
- **And** the booking status does not change again

**AC-S03-06 — One obligation per booking** · `[boundary]`
- **Given** any booking
- **Then** the unique `refunds.bookingId` index permits at most one row
- **And** duplicate IPNs cannot create a second obligation

**AC-S03-07 — No refund for unpaid or failed bookings** · `[negative]`
- **Given** a `failed` or `abandoned` booking
- **Then** no refund obligation exists
- **And** no money is owed

**AC-S03-08 — Refund amount reconciles** · `[boundary]`
- **Given** a refund obligation
- **Then** `amountBdt` equals the validated payment's `amountBdt`
- **And** it equals the booking total at payment time

**AC-S03-09 — Timeliness is not testable yet** · `[failure]` · `O-02`
- **Given** a `manual_pending` refund
- **Then** no SLA or deadline is defined
- **Outcome:** gap **G-09**; do not assert a resolution window.

**Expected outcome:** every paid-without-seat case is visible, traceable, and clearable only by an admin with evidence; nothing is refunded automatically.

---

### 6.5 Supporting capability — Admin stats and audit log (no UC in `03`) ⚠️

**Gap:** `GET /api/admin/stats` and `/api/admin/audit-logs` exist in `07` but have no requirement or use case — **G-02**.

**AC-ADM-01 — Stats are counts, not analytics** · `[positive]`
- **Given** `F-ADMIN`
- **Then** `GET /api/admin/stats` returns totals for users, schedules, bookings by status, and pending refunds
- **And** a passenger receives `403`

**AC-ADM-02 — Audit log is append-only** · `[positive]`
- **Given** any admin action in scope
- **Then** a row exists with actor, action, target, timestamp
- **And** no endpoint edits or deletes an audit row
- **And** filters by `actorId`, `targetType`, `targetId` work

**Expected outcome:** the admin can see platform counts and an immutable record of privileged actions.

---

### 6.6 UC-A-04 — Promote a passenger's role ✅

**Actor:** Admin · **Priority:** P0
**Preconditions:** An admin session; the target account is a `passenger`.
**Trace:** `FR-ADM-09` · `BR-AUTH-07` · `FR-AUTH-02`

**AC-A04-01 — Passenger is promoted to operator** · `[positive]`
- **Given** `F-PAX` with `role = "passenger"`
- **When** `PATCH /api/admin/users/{id}/role` is sent with `{ "role": "operator" }`
- **Then** the response is `200` with `user.role = "operator"`
- **And** the stored user document has exactly one role, `operator`

**AC-A04-02 — Passenger is promoted to admin** · `[positive]`
- **Given** `F-PAX` with `role = "passenger"`
- **When** the same request is sent with `{ "role": "admin" }`
- **Then** the response is `200` with `user.role = "admin"`
- **And** no other field of the account changes

**AC-A04-03 — The new role applies on the next request** · `[positive]` · `AC-P02-05`
- **Given** a promoted account that is already signed in
- **Then** its existing session is not revoked by the promotion
- **And** operator-only routes accept it without a re-login
- **And** passenger-only behaviour is no longer granted

**AC-A04-04 — Promotion only targets passengers** · `[negative]`
- **Given** a target whose role is already `operator` or `admin`
- **Then** the response is `422 VALIDATION_FAILED` and the role is unchanged
- **And** demotion to `passenger` is rejected the same way
- **And** a `role` value outside `operator`/`admin` returns `422`

**AC-A04-05 — An admin cannot promote themselves** · `[negative]` · `FR-ADM-07`
- **Given** the acting admin's own id
- **Then** the request is rejected (`403 FORBIDDEN`) and the role is unchanged

**AC-A04-06 — Promotion is audited and admin-only** · `[authz]` · `FR-ADM-09`
- **Given** a successful promotion
- **Then** an `auditLogs` row records `actorId`, the role change, `targetType = "user"`, `targetId`, timestamp
- **And** a `passenger` or `operator` calling the endpoint receives `403`
- **Outcome:** every privileged grant is attributable to one admin.

**Expected outcome:** an operator or admin account exists only because an admin promoted a passenger, and the grant is immediate and auditable.

---

## 7. Booking expiration — superseded

### 7.1 What replaced it

The accepted model has **no expiry** (`D-03`). There is no hold, no `expiresAt`, no countdown, no release logic, and no scheduler required for correctness. `UC-S-01` is therefore redefined as **abandoned-booking cleanup**, not seat release.

**AC-S01-01 — No expiry field or countdown exists** · `[negative]` · `D-03`
- **Given** any booking
- **Then** it has no `expiresAt`
- **And** the UI shows no countdown or "time remaining"
- **And** `POST /api/bookings` returns `expiresIn: null`

**AC-S01-02 — An unpaid booking never consumes capacity** · `[boundary]` · `BR-SEAT-01`
- **Given** an `awaiting_payment` booking of any age
- **Then** `seatsSold` is unchanged
- **And** `seatsAvailable` is unaffected
- **Outcome:** there is nothing to release, so a failed cleanup job cannot strand seats.

**AC-S01-03 — Closing the browser does not fail the booking** · `[negative]` · `UC-P-06 A2`
- **Given** a passenger abandons checkout
- **Then** the booking stays `awaiting_payment`
- **And** no automatic `failed` transition occurs on read
- **And** a later valid payment can still be processed

**AC-S01-04 — Cleanup only touches unpaid bookings** · `[positive]` · `D-03`
- **Given** the abandoned-cleanup job is enabled
- **Then** it may move `awaiting_payment` bookings older than the configured age to `abandoned`
- **And** it never touches `confirmed`, `paid_no_seats`, or `refunded`
- **And** it changes no seat count
- **The exact age and whether rows are deleted are unresolved** — `O-03`, gap **G-08**.

**AC-S01-05 — Cleanup is idempotent** · `[failure]`
- **Given** the job runs twice
- **Then** the second run changes no booking already `abandoned`
- **And** no audit or refund row is duplicated

**AC-S01-06 — Legacy expiry criteria are retired** · `[negative]` · `LEGACY`
- **Given** the old rules "pending expires after 10 minutes", "seats released on expiry", and "expired booking cannot be paid"
- **Then** none is tested against the current build
- **And** any test asserting them is marked obsolete, not failing

**Expected outcome:** unpaid bookings are inert; capacity is governed only by confirmed seats; no timer is part of correctness.

### 7.2 Supersession map for testers

| Old requirement / rule | Old expectation | Current criterion |
|---|---|---|
| `FR-SEAT-01…04` | Holds reduce availability; expiry releases seats | AC-S01-02, AC-P05-02 |
| `FR-BOOK-06` | `pending / confirmed / expired / failed` | AC-P05-01, AC-S02-01, AC-S02-08 |
| `FR-BOOK-08` | 10-minute expiry | AC-S01-01, AC-S01-02 |
| `FR-PAY-05, 06` | Confirm and release seats | AC-S02-01, AC-S02-08 |
| `FR-PAY-08` | No refunds, ever | AC-S03-01…08 (manual ledger) |
| `NFR-REL-03…05` | Expiry and late-payment reconciliation | AC-S02-04, AC-S02-09, AC-S02-14 |
| `UC-P-05` | "hold seats" | AC-P05-01, AC-P05-02 |
| `UC-S-01` | Expire pending, release seats | AC-S01-01…06 |
| `BR-SEAT-01…03` | Hold accounting | AC-S01-02 |
| `03` §5, §6 | Hold race and expiry window | AC-S02-10, AC-S02-11 |
| `A-06`, `OD-02`, `OD-07` | Pending holds, late payment | AC-S02-08, AC-S02-14 |

---

## 8. Cross-cutting failure and recovery criteria

**AC-F-01 — Database outage is explicit** · `[failure]` · `NFR-AVAIL-02`
- **Given** MongoDB is unreachable
- **When** any request arrives
- **Then** the response is a clear `5xx` with the standard error envelope
- **And** no partial booking, ticket, or seat increment is committed
- **And** the health endpoint reports the database as down

**AC-F-02 — Provider outage never corrupts bookings** · `[failure]` · `NFR-AVAIL-03`
- **Given** SSLCommerz is down
- **Then** new payment sessions fail with `502`
- **And** existing confirmed bookings and tickets are unaffected
- **And** retries after recovery succeed

**AC-F-03 — Duplicate client requests are safe** · `[failure]` · `NFR-REL-02`
- **Given** the same `POST /api/bookings` body is submitted twice
- **Then** two distinct bookings may exist (creation is not idempotent by contract)
- **But** neither consumes a seat
- **Given** the same IPN is submitted twice → AC-S02-04

**AC-F-04 — Clock and timezone consistency** · `[boundary]` · `BR-SRCH-03`
- **Given** the server runs in UTC and the user is in Asia/Dhaka
- **Then** "past departure" and "today" are evaluated identically for both
- **And** no schedule flips bookability because of a host timezone

**AC-F-05 — No oversell under concurrency** · `[failure]` · `NFR-REL-01`
- **Given** 20 concurrent confirmations against 10 remaining seats
- **Then** at most 10 seats are allocated
- **And** `seatsSold ≤ 100`
- **And** every unallocated paid booking has a refund obligation

**AC-F-06 — Recovery leaves no orphan tickets** · `[failure]` · `NFR-REL-07`
- **Given** a transaction aborts after seat allocation
- **Then** neither the seat increment nor the tickets persist
- **And** the booking remains payable or becomes `paid_no_seats` on retry

**AC-F-07 — Manual verification checklist exists** · `P1` · `NFR-MAINT-04`
- **Given** the removed test frameworks
- **Then** each `P0` criterion in this document has a manual step with fixture, action, and expected result
- **Outcome:** traceability survives without Vitest/Supertest/Playwright.

---

## 9. Missing and conflicting requirements

These are **not** decided here. Each blocks or weakens one or more criteria.

| ID | Type | Finding | Affected | Impact |
|---|---|---|---|---|
| **G-01** | Missing | No use case for `FR-STN-01…06` station CRUD | §5.4 | Criteria derived from requirements only |
| **G-02** | Missing | `FR-PAY-09`, `FR-PAY-10`, `FR-ADM-08` are referenced by `06` §8 but absent from `02`; admin stats/audit have no requirement | §6.4, §6.5 | Traceability breaks at the requirement layer |
| **G-03** | Missing | Admin-created schedule ownership (`operatorId`) is undefined | AC-O01-08 | Admin inventory has no accountable owner |
| **G-04** | Unresolved | `OD-04`: effect of operator deactivation on future schedules and sold tickets | AC-A01-09 | Cannot test inventory behaviour after deactivation |
| **G-05** | Conflict | Schedule deactivation vs an in-flight `awaiting_payment` IPN: allocation ignores `isActive` | AC-O03-05 | Paid passenger may be confirmed on a hidden train, or silently lost |
| **G-06** | Conflict | `refunds.status = "rejected"` can leave a paid passenger unresolved while removing the row from the active queue | AC-S03-04 | Money obligation can be hidden |
| **G-07** | Conflict | Valid IPN for a `failed`/`abandoned` booking: contract neither confirms nor creates a refund obligation | AC-S02-14 | Paid passenger may have no seat and no ledger row |
| **G-08** | Unresolved | `O-03` abandoned cleanup: age, retention vs deletion; `OD-06` ticket retention period | AC-S01-04, AC-P07-08 | Cleanup and history tests cannot assert an exact outcome |
| **G-09** | Unresolved | `O-02` refund SLA | AC-S03-09 | No timeliness target |
| **G-10** | Resolved | `FR-BOOK-02` now states that availability is advisory before payment | AC-P05-06, AC-S02-08 | Requirement wording no longer implies a guarantee |
| **G-11** | Resolved | `NFR-REL-04` is marked Superseded; `NFR-SEC-03` now describes better-auth sessions; `01` §7 no longer says JWT | §7, AC-G-10 | Resolved 2026-12-06 by document alignment |
| **G-12** | Missing | `FR-SCH-07` and `FR-STN-06` mention deletion, but no delete endpoint exists | AC-STN-07 | Requirement and contract disagree on capability |
| **G-13** | Missing | No requirement defines the `payments.status = "mismatch"` consequence (refund? retry?) | AC-S02-05 | Money may be held without an obligation |
| **G-14** | Unresolved | `Q-01` purchaser phone is absent from the booking body; `UX-Q2` duplicate traveller names are untested | AC-P05-04 | Contact and duplicate-passenger behaviour undefined |
| **G-15** | Inconsistency | `07` says references use Crockford base32 but allows `[0-9A-Z]`, which includes excluded letters `I, L, O, U` | AC-P05-01 | Reference alphabet is ambiguous |
| **G-16** | Conflict | `03` marks refunds deferred; `06` D-05 mandates a manual refund ledger | §6.4 | Scope disagreement between documents |
| **G-17** | Missing | No requirement covers `GET /api/routes` and `/api/trains` derived views | §4.3 (search only) | Endpoints are contractual but untraced |
| **G-18** | Unresolved | `O-04`: exact seat count vs a band, given availability is advisory | AC-P03-03 | Display expectation is not fixed |

**Rule applied:** where a gap affects money or seat state, the criterion asserts only the **safe** invariant (no double allocation, no silent state change) and the gap is recorded. No business policy is invented.

---

## 10. Coverage and traceability

### 10.1 Use case → criterion matrix

| UC | Name | Criteria | Count | FR | BR |
|---|---|---|---|---|---|
| UC-P-01 | Register | AC-P01-01…08 | 8 | AUTH-01…03, 05, 06, 08 | AUTH-01…04, 07 |
| UC-P-02 | Log in | AC-P02-01…07 | 7 | AUTH-04, 05, 07 | AUTH-05, 07 |
| UC-P-03 | Search trains | AC-P03-01…12 | 12 | SRCH-01…06 | SRCH-01…05 |
| UC-P-04 | Select quantity | AC-P04-01…08 | 8 | BOOK-02, 03, 05; SEAT-05 | BOOK-02, 03, 05; SEAT-04 |
| UC-P-05 | Create booking | AC-P05-01…13 | 13 | BOOK-01…10 | BOOK-01…09 |
| UC-P-06 | Start payment | AC-P06-01…09 | 9 | PAY-01…08 | PAY-01…06 |
| UC-S-02 | Verify & confirm | AC-S02-01…15 | 15 | PAY-03…06; SEAT-02, 05, 06; TKT-01 | PAY-02…05; SEAT-04…06; TKT-01, 02 |
| UC-P-07 | Tickets | AC-P07-01…08 | 8 | TKT-01…05; BOOK-10 | TKT-01…04 |
| UC-P-08 | My bookings | AC-P08-01…08 | 8 | DASH-01…05; BOOK-10 | AUTHZ-03 |
| UC-P-09 | Cancel (deferred) | AC-P09-01…04 | 4 | CANC-01…04 | CANC-*; REF-01 |
| UC-O-01 | Create schedule | AC-O01-01…09 | 9 | SCH-01…04, 09 | SRCH-03…05 |
| UC-O-02 | Occupancy | AC-O02-01…05 | 5 | SCH-08; ADM-04 | AUTHZ-02 |
| UC-O-03 | Deactivate schedule | AC-O03-01…06 | 6 | SCH-05, 07, 09 | AUTHZ-02 |
| UC-A-01 | User status | AC-A01-01…10 | 10 | ADM-01…03, 06, 07 | AUTH-05; AUTHZ-04…06 |
| UC-A-02 | Manage schedules | AC-A02-01…05 | 5 | SCH-06; ADM-05 | AUTHZ-04 |
| UC-A-03 | Review bookings | AC-A03-01…05 | 5 | ADM-04; BOOK-10 | AUTHZ-04 |
| UC-A-04 | Promote role | AC-A04-01…06 | 6 | ADM-09 | AUTH-07 |
| UC-S-01 | Abandon cleanup | AC-S01-01…06 | 6 | superseded SEAT/BOOK | superseded SEAT |
| UC-S-03 | Refund ledger | AC-S03-01…09 | 9 | PAY-08 amended | D-04, D-05 |
| — | Stations | AC-STN-01…07 | 7 | STN-01…06 | — |
| — | Admin stats/audit | AC-ADM-01…02 | 2 | — (gap) | — |
| — | Global | AC-G-01…10 | 10 | cross-cutting | cross-cutting |
| — | Failure/recovery | AC-F-01…07 | 7 | NFR-REL/AVAIL | — |
| | **Total** | | **179** | | |

### 10.2 Requirement → criterion (reverse)

| Requirement group | Primary criteria |
|---|---|
| `FR-AUTH-*` | AC-P01-*, AC-P02-*, AC-G-10 |
| `FR-STN-*` | AC-STN-* |
| `FR-SCH-*` | AC-O01-*, AC-O02-*, AC-O03-*, AC-A02-* |
| `FR-SRCH-*` | AC-P03-* |
| `FR-SEAT-*` | AC-P04-06, AC-P05-02, AC-S02-02, AC-S02-10, AC-S02-11, AC-S01-02 |
| `FR-BOOK-*` | AC-P05-*, AC-P08-*, AC-S01-* |
| `FR-PAY-*` | AC-P06-*, AC-S02-*, AC-S03-* |
| `FR-TKT-*` | AC-P07-* |
| `FR-DASH-*` | AC-P08-* |
| `FR-ADM-*` | AC-A01-*, AC-A02-*, AC-A03-*, AC-A04-* |
| `FR-CANC-*` | AC-P09-* (deferred) |
| `NFR-SEC-*` | AC-G-02…10, AC-P02-02, AC-S02-06, AC-S02-13 |
| `NFR-REL-*` | AC-S02-04, 09, 10, 12, 14; AC-F-03, 05, 06 |
| `NFR-PERF-*` | AC-P03-12, AC-S02-15 |
| `NFR-AVAIL-*` | AC-F-01, AC-F-02 |

### 10.3 Document numbering

| Prefix | Files | Suggested fix |
|---|---|---|
| `04-` | `ui-ux-wireframes.md`, `acceptance-criteria.md` | Renumber acceptance criteria to `08-` after `07-api-contracts.md` |
| `06-` | `mongodb-no-holds.md`, `database-design.md` | Decision record → `09-` |
| `07-` | `tech-stack.md`, `api-contracts.md` | Tech stack → `10-` |

Renumbering is **not** applied here; it requires updating every cross-link and is a separate commit.

---

## 11. Release gate

The MVP is acceptance-ready when:

1. Every `P0` criterion in §3–§7 passes against the deployed build.
2. No `P0` criterion is blocked by an open gap in §9, except `G-07` and `G-13` (money handling), which must be resolved before deployment.
3. The concurrency criteria (`AC-S02-10`, `AC-S02-11`, `AC-F-05`) pass in a repeated run, not once.
4. The refund ledger criteria (`AC-S03-01…08`) pass with a simulated sold-out payment.
5. Cancellation remains `501` and the UI never offers it.
6. Every criterion has a recorded manual result with fixture, timestamp, and build SHA.

**Not a release blocker (documented gaps):** `G-01…G-18`, except `G-07` and `G-13`, which involve money and should be resolved before any real deployment.
