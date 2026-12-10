# 02 — Requirements Specification

**Project:** Railway Ticket Booking System
**Status:** Planning
**Source:** [`01-problem-discovery.md`](01-problem-discovery.md)
**Document scope:** Functional and non-functional requirements only. No database schema, API contracts, or code.

> ⚠️ **Partially superseded** by [`06-mongodb-no-holds.md`](06-mongodb-no-holds.md) — seat holds are replaced by allocation at payment. Rows fully replaced by that decision carry Status `Superseded`; their original text is retained for history. See `06` §8 for the exact requirement mapping.

---

## Conventions

| Convention | Meaning |
|---|---|
| **ID** | `FR-<AREA>-<nn>` for functional, `NFR-<AREA>-<nn>` for non-functional |
| **Priority** | `P0` must ship · `P1` should ship · `P2` optional |
| **Status** | `MVP` in current scope · `Deferred` specified but not implemented · `Superseded` replaced by an accepted decision |

**Scope note:** the brief asks for a Cancellation section. Cancellation is explicitly out of scope in `01-problem-discovery.md`, so those requirements are specified below and marked **Deferred** — they are a future contract, not MVP work.

---

# 1. Functional Requirements

## 1.1 Authentication

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-AUTH-01 | A visitor can register as a **passenger** with name, email, and password; the account is active immediately. | P0 | MVP |
| FR-AUTH-02 | Registration creates **passenger** accounts only; the sign-up form offers no role choice. Operator and admin accounts cannot be created through self-registration; an admin promotes a passenger instead (`FR-ADM-09`). | P0 | MVP |
| FR-AUTH-03 | Registration rejects an email already in use. | P0 | MVP |
| FR-AUTH-04 | A registered user can log in with email and password and receives an access token. | P0 | MVP |
| FR-AUTH-05 | The system supports exactly three roles: `passenger`, `operator`, `admin`. | P0 | MVP |
| FR-AUTH-06 | Admin accounts cannot be created through registration; they are provisioned outside the app. | P0 | MVP |
| FR-AUTH-07 | A logged-in user can log out, and the client discards the token. | P1 | MVP |
| FR-AUTH-08 | There is **no** password recovery and **no** email verification in MVP; the UI must not offer them. | P0 | MVP |

## 1.2 Stations and Routes

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-STN-01 | An operator or admin can create a station with a name, a unique short code, and a city. | P0 | MVP |
| FR-STN-02 | Any logged-in user can list and read stations. | P0 | MVP |
| FR-STN-03 | An operator or admin can edit a station's name or city; the code is immutable once used. | P1 | MVP |
| FR-STN-04 | A route is an ordered origin → destination pair. MVP supports **direct, single-leg** routes only. | P0 | MVP |
| FR-STN-05 | Origin and destination must be different stations. | P0 | MVP |
| FR-STN-06 | A station referenced by any schedule cannot be deleted; it can be deactivated instead. | P1 | MVP |

## 1.3 Schedules (trains)

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-SCH-01 | An operator can create a train schedule with: train name/number, origin station, destination station, departure date-time, arrival date-time, and a single fare in BDT. | P0 | MVP |
| FR-SCH-02 | Capacity is fixed at **100 seats** per schedule; no seat classes exist. | P0 | MVP |
| FR-SCH-03 | Validation: arrival must be after departure, fare must be greater than zero, origin ≠ destination. | P0 | MVP |
| FR-SCH-04 | All date-times are entered, stored, and displayed in **Asia/Dhaka**. | P0 | MVP |
| FR-SCH-05 | An operator can view and edit **only their own** schedules. | P0 | MVP |
| FR-SCH-06 | An admin can view and edit **all** schedules. | P0 | MVP |
| FR-SCH-07 | A schedule with confirmed bookings cannot be deleted; it can be deactivated. | P0 | MVP |
| FR-SCH-08 | An operator can see each of their schedules with seats booked and seats remaining. | P1 | MVP |
| FR-SCH-09 | Schedules whose departure time has passed are not bookable. | P0 | MVP |

## 1.4 Train search

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-SRCH-01 | A visitor can search by origin station, destination station, and travel date, without logging in. | P0 | MVP |
| FR-SRCH-02 | Results list matching active, future schedules with departure time, arrival time, duration, fare (BDT), and seats remaining. | P0 | MVP |
| FR-SRCH-03 | Results are sorted by departure time, earliest first. | P1 | MVP |
| FR-SRCH-04 | Schedules with zero seats remaining are shown as **Sold out** and cannot be selected. | P0 | MVP |
| FR-SRCH-05 | An empty result set shows a clear message and keeps the search inputs intact. | P1 | MVP |
| FR-SRCH-06 | Search matches the exact origin/destination pair; no intermediate stops or transfers in MVP. | P0 | MVP |

## 1.5 Seat availability

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-SEAT-01 | Seats remaining = `seatsTotal − seatsSold`; `seatsSold` counts confirmed seats only. | P0 | MVP |
| FR-SEAT-02 | Seats are reserved atomically when a booking is created; two concurrent bookings cannot claim the same seat. | P0 | Superseded |
| FR-SEAT-03 | A pending booking holds its seats for **10 minutes**; after expiry the seats are released automatically. | P0 | Superseded |
| FR-SEAT-04 | Seats held by a failed or abandoned payment are released. | P0 | Superseded |
| FR-SEAT-05 | Seat numbers are assigned sequentially at confirmation and are unique within a schedule. | P0 | MVP |
| FR-SEAT-06 | No schedule may ever exceed 100 allocated seats. | P0 | MVP |

## 1.6 Booking

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-BOOK-01 | An authenticated passenger can create a booking for a schedule. | P0 | MVP |
| FR-BOOK-02 | A booking may contain 1 to the number of seats currently available; availability is advisory before payment. | P0 | MVP |
| FR-BOOK-03 | There is no per-person ticket limit; a passenger may buy as many tickets as are available. | P0 | MVP |
| FR-BOOK-04 | Each ticket in a booking carries its own traveller name and age; the purchaser may differ from the travellers. | P0 | MVP |
| FR-BOOK-05 | Booking total = fare × quantity, expressed in BDT. | P0 | MVP |
| FR-BOOK-06 | A booking has a status: `awaiting_payment`, `confirmed`, `failed`, `abandoned`, `paid_no_seats`, `refunded`, or `cancelled` (reserved). | P0 | MVP |
| FR-BOOK-07 | Every booking receives a unique, human-readable reference. | P0 | MVP |
| FR-BOOK-08 | A `pending` booking expires 10 minutes after creation if payment is not confirmed. | P0 | Superseded |
| FR-BOOK-09 | The booking page states clearly that tickets are final sale — no cancellation and no change-of-mind refund; a paid booking that cannot be seated creates a manual refund obligation. | P0 | MVP |
| FR-BOOK-10 | A passenger can view only their own bookings; an admin can view all. | P0 | MVP |

## 1.7 Payment

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-PAY-01 | An `awaiting_payment` booking can start an **SSLCommerz sandbox** payment for the exact booking total. | P0 | MVP |
| FR-PAY-02 | The passenger is redirected to SSLCommerz's hosted payment page; the system never handles card data. | P0 | MVP |
| FR-PAY-03 | Payment success is accepted only after the IPN is validated against SSLCommerz and matches the booking reference and amount. | P0 | MVP |
| FR-PAY-04 | IPN handling is idempotent: a duplicate or retried notification cannot confirm a booking twice or issue duplicate tickets. | P0 | MVP |
| FR-PAY-05 | On verified success, the booking becomes `confirmed`, seats are allocated in the same transaction, and tickets are issued. | P0 | MVP |
| FR-PAY-06 | On failure or abandonment, the booking becomes `failed`/`abandoned`; no seat was held. A validated payment that cannot be seated becomes `paid_no_seats` with a refund obligation. | P0 | MVP |
| FR-PAY-07 | The browser return URL is treated as informational only; it never confirms a booking by itself. | P0 | MVP |
| FR-PAY-08 | No refunds are issued automatically, in MVP or afterwards. A paid booking that cannot be seated creates a manual obligation cleared by an admin. | P0 | MVP |

## 1.8 Tickets

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-TKT-01 | One ticket is issued per traveller, showing traveller name, age, seat number, train, route, departure time, and fare. | P0 | MVP |
| FR-TKT-02 | Confirmation is shown **on screen** with the booking reference and all tickets; no email or SMS is sent. | P0 | MVP |
| FR-TKT-03 | Confirmed tickets are immutable. | P0 | MVP |
| FR-TKT-04 | A passenger can retrieve their tickets later by logging in and opening the booking. | P0 | MVP |
| FR-TKT-05 | There is no public lookup by reference without login. | P0 | MVP |

## 1.9 Cancellation — **Deferred**

> Out of MVP scope per `01-problem-discovery.md`. Recorded here as a future contract.

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-CANC-01 | A passenger can request cancellation of a confirmed booking before departure. | — | Deferred |
| FR-CANC-02 | Cancellation releases the seats back to the schedule. | — | Deferred |
| FR-CANC-03 | A cancellation policy determines any refund amount and is processed through the payment provider. | — | Deferred |
| FR-CANC-04 | An operator can cancel a whole schedule and affected passengers are notified. | — | Deferred |

## 1.10 Passenger dashboard

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-DASH-01 | A passenger sees a list of their bookings with reference, route, date, status, and ticket count. | P0 | MVP |
| FR-DASH-02 | A passenger can open a booking to see full details and tickets. | P0 | MVP |
| FR-DASH-03 | Bookings can be filtered into upcoming and past by departure time. | P1 | MVP |
| FR-DASH-04 | A passenger cannot access another passenger's booking, even by guessing a reference. | P0 | MVP |
| FR-DASH-05 | The dashboard shows a clear empty state for a passenger with no bookings. | P1 | MVP |

## 1.11 Admin operations

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-ADM-01 | An admin can list and search all users, filtered by role and status. | P0 | MVP |
| FR-ADM-02 | An admin can deactivate and reactivate any non-admin account. | P0 | MVP |
| FR-ADM-03 | A deactivated account cannot log in or use existing tokens. | P0 | MVP |
| FR-ADM-04 | An admin can view all schedules and all bookings across operators. | P0 | MVP |
| FR-ADM-05 | An admin can create, edit, and deactivate any schedule. | P0 | MVP |
| FR-ADM-06 | An admin cannot reset another user's password in MVP. | P0 | MVP |
| FR-ADM-07 | No user can elevate themselves to admin through the application. | P0 | MVP |
| FR-ADM-09 | An admin can promote a **passenger** account to `operator` or `admin`. Promotion is audited, applies on the target's next request, and never targets the acting admin. Demotion is not supported. | P0 | MVP |

---

# 2. Non-Functional Requirements

## 2.1 Security

| ID | Requirement | Priority |
|---|---|---|
| NFR-SEC-01 | All traffic is served over HTTPS; HTTP is redirected. | P0 |
| NFR-SEC-02 | Passwords are stored only as a strong salted hash (bcrypt or Argon2); plaintext is never logged or stored. | P0 |
| NFR-SEC-03 | Sessions are validated on every protected request through better-auth; cookies are httpOnly, Secure, and SameSite=Lax; no bearer token is used. | P0 |
| NFR-SEC-04 | Authorisation is enforced server-side on every endpoint, including per-operator ownership checks — never only in the UI. | P0 |
| NFR-SEC-05 | All input is validated and all database access is parameterised to prevent injection. | P0 |
| NFR-SEC-06 | Secrets are never committed; `.env` is ignored and only `.env.example` is tracked. | P0 |
| NFR-SEC-07 | Payment notifications are authenticated by server-side validation with SSLCommerz, and the amount and reference are cross-checked. | P0 |
| NFR-SEC-08 | Login and registration endpoints are rate-limited to resist credential stuffing and spam signups. | P1 |
| NFR-SEC-09 | Error responses do not leak stack traces, SQL, or internal identifiers. | P1 |
| NFR-SEC-10 | Booking references are unguessable, not sequential integers. | P0 |

## 2.2 Performance

| ID | Requirement | Priority |
|---|---|---|
| NFR-PERF-01 | Train search responds within 1 second at p95 for the launch dataset (under 50 schedules). | P0 |
| NFR-PERF-02 | Booking creation responds within 2 seconds, excluding the external payment redirect. | P0 |
| NFR-PERF-03 | Main pages reach a largest contentful paint under 2.5 seconds on a mid-range mobile connection. | P1 |
| NFR-PERF-04 | An IPN is fully processed within 5 seconds of receipt. | P0 |
| NFR-PERF-05 | Database indexes exist for search (origin, destination, departure date) and for booking lookup. | P0 |

## 2.3 Reliability

| ID | Requirement | Priority |
|---|---|---|
| NFR-REL-01 | No overselling: seat allocation is transactional and safe under concurrent booking attempts. | P0 |
| NFR-REL-02 | IPN processing is idempotent; repeated or out-of-order notifications leave consistent state. | P0 |
| NFR-REL-03 | Booking status transitions are atomic; no booking can be both `confirmed` and `paid_no_seats`. | P0 |
| NFR-REL-04 | Expired pending bookings are released reliably — via a scheduled job with a lazy check as fallback. | P0 | Superseded |
| NFR-REL-05 | A payment that succeeded at the provider can always be reconciled to a confirmed booking or a `paid_no_seats` obligation, even if the IPN arrives late. | P0 |
| NFR-REL-06 | Booking totals always equal the sum of their tickets' fares. | P0 |
| NFR-REL-07 | Failures during payment or allocation never leave seats permanently locked. | P0 |

## 2.4 Scalability

| ID | Requirement | Priority |
|---|---|---|
| NFR-SCALE-01 | The system supports the launch target: under 50 schedules and under 20 concurrent bookers. | P0 |
| NFR-SCALE-02 | The backend is stateless and serverless-compatible; no in-memory session or lock state. | P0 |
| NFR-SCALE-03 | Database connections are pooled to suit serverless execution. | P0 |
| NFR-SCALE-04 | Capacity can be raised by adding instances without code changes. | P1 |

## 2.5 Availability

| ID | Requirement | Priority |
|---|---|---|
| NFR-AVAIL-01 | Target monthly availability of 99.5%, bounded by the hosting platform's free tier. | P1 |
| NFR-AVAIL-02 | If the database is unavailable, the app returns a clear error rather than partial or corrupt data. | P0 |
| NFR-AVAIL-03 | An SSLCommerz outage blocks new payments but must not corrupt existing bookings. | P0 |
| NFR-AVAIL-04 | A health endpoint reports application and database reachability. | P1 |

## 2.6 Usability

| ID | Requirement | Priority |
|---|---|---|
| NFR-USE-01 | The interface is mobile-first and responsive from 360 px upward. | P0 |
| NFR-USE-02 | A passenger can complete search → select → details → payment in at most four screens. | P1 |
| NFR-USE-03 | The final-sale policy is visible before payment, not only afterwards. | P0 |
| NFR-USE-04 | Errors are written in plain language and say what the user can do next. | P1 |
| NFR-USE-05 | Money displays in BDT and times in Asia/Dhaka consistently across the app. | P0 |
| NFR-USE-06 | Core flows are keyboard-navigable with labelled inputs and sufficient colour contrast (WCAG 2.1 AA basics). | P1 |
| NFR-USE-07 | The UI is English-only in MVP. | P2 |

## 2.7 Maintainability

| ID | Requirement | Priority |
|---|---|---|
| NFR-MAINT-01 | Documentation is the source of truth; scope changes update the docs before the code. | P0 |
| NFR-MAINT-02 | One shared style configuration and linter run in CI for both apps. | P1 |
| NFR-MAINT-03 | Application code is statically typed end to end. | P1 |
| NFR-MAINT-04 | Automated tests cover the critical paths: seat allocation, payment idempotency, and operator ownership. | P0 |
| NFR-MAINT-05 | All configuration comes from environment variables; no secrets or URLs are hardcoded. | P0 |
| NFR-MAINT-06 | Schema changes are applied through versioned migrations, never manual edits. | P0 |
| NFR-MAINT-07 | Logs are structured and never contain passwords or full payment payloads. | P1 |
| NFR-MAINT-08 | Work is delivered in small commits, one concern each. | P2 |

---

# 3. Scope conflicts resolved

| Conflict | Resolution |
|---|---|
| Brief asks for cancellation, discovery lists it out of scope | Cancellation specified as `FR-CANC-*` but marked **Deferred**; MVP has no cancel path |
| Brief asks for stations/routes, discovery implies them only via search | Promoted to explicit requirements (`FR-STN-*`) as supporting capability — no new user-facing feature |
| Brief asks for schedules, discovery mentions "trains" | Treated as the same thing; `FR-SCH-*` defines a dated, bookable train service |
| Password reset and email verification requested elsewhere | Explicitly excluded (`FR-AUTH-08`, `FR-ADM-06`) |

# 4. Requirement counts

| Group | Count | MVP | Deferred |
|---|---|---|---|
| Functional | 74 | 70 | 4 |
| Non-functional | 45 | 45 | 0 |
| **Total** | **119** | **115** | **4** |
