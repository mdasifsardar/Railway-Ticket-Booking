# 04 — UI/UX Design and Wireframes

**Project:** Railway Ticket Booking System
**Status:** Planning
**Sources:** [`01-problem-discovery.md`](01-problem-discovery.md) · [`02-requirements.md`](02-requirements.md) · [`03-use-cases-business-rules.md`](03-use-cases-business-rules.md)
**Document scope:** Information architecture, user flows, low-fidelity wireframes, and UI states. No production UI code.

> ⚠️ **Partially superseded** by [`06-mongodb-no-holds.md`](06-mongodb-no-holds.md) — the countdown and `pending`/`expired` states are replaced by `awaiting_payment` and a sold-out-after-payment state.

---

## 1. Design principles

| # | Principle | Consequence |
|---|---|---|
| 1 | **Mobile-first** | Every screen designed at 360 px first; desktop is an enhancement. |
| 2 | **One decision per screen** | Search, traveller details, and payment are separate steps — no single mega-form. |
| 3 | **Certainty over options** | One fare, one class, one path. No comparison tables, no filters beyond route and date. |
| 4 | **Honest about uncertainty** | Payment confirmation has an explicit "verifying" state instead of a fake success. |
| 5 | **Say the hard thing early** | Final-sale notice appears before payment, not after. |
| 6 | **Recoverable, not clever** | Every error names the problem and the next action. |
| 7 | **Trust through receipts** | Reference number and seat numbers are always visible and copyable. |

## 2. Hard constraints that shape the UI

| Constraint | UI effect |
|---|---|
| No email, no SMS | Confirmation and tickets are on-screen only; the screen must be worth screenshotting. |
| No password reset | Login page must not offer "forgot password"; support text says accounts cannot be recovered. |
| No email verification | Registration completes immediately and routes straight into the app. |
| No seat map | No seat picker; quantity control only, seat numbers revealed at confirmation. |
| 10-minute hold | ⚠️ Superseded: no seats are held, so no countdown exists on checkout or payment-return screens (`06` §3). |
| Final sale | Policy banner before payment and on every ticket. |
| English only | All copy in English; no localisation machinery. |
| BDT + Asia/Dhaka | `৳ 1,250` and `12 Dec 2026, 08:30` formats everywhere. |

---

## 3. Information architecture

```
Public
├── /                      Home + Search
├── /search                Results
├── /trains/:id            Schedule detail
└── /policy                Final-sale policy

Auth
├── /sign-in
└── /sign-up                Passenger only — no role choice

Passenger (requires auth)
├── /bookings              My bookings
├── /bookings/:ref         Booking detail + tickets
├── /checkout/:ref         Traveller details
└── /payment/:ref          Redirect / verifying / result

Operator (requires auth)
├── /operator              Dashboard: own schedules + occupancy
├── /operator/schedules/new
└── /operator/schedules/:id

Admin (requires auth)
├── /admin                 Overview
├── /admin/users
├── /admin/users/:id
├── /admin/schedules
├── /admin/bookings
└── /admin/stations
```

### Navigation by role

| Role | Top nav items |
|---|---|
| Visitor | Search · Log in · Sign up |
| Passenger | Search · My bookings · Log out |
| Operator | Search · My schedules · Log out |
| Admin | Search · Users · Schedules · Bookings · Stations · Log out |

> Search stays visible to every role — passengers still want to check availability.

---

## 4. Screen inventory

| ID | Screen | Route | Role | Priority |
|---|---|---|---|---|
| SCR-PUB-01 | Home + Search | `/` | All | P0 |
| SCR-PUB-02 | Search results | `/search` | All | P0 |
| SCR-PUB-03 | Schedule detail | `/trains/:id` | All | P1 |
| SCR-PUB-04 | Final-sale policy | `/policy` | All | P1 |
| SCR-AUTH-01 | Login | `/sign-in` | Visitor | P0 |
| SCR-AUTH-02 | Register | `/sign-up` | Visitor | P0 |
| SCR-PAX-01 | Checkout — traveller details | `/checkout/:ref` | Passenger | P0 |
| SCR-PAX-02 | Payment / verifying | `/payment/:ref` | Passenger | P0 |
| SCR-PAX-03 | Booking confirmation | `/bookings/:ref?new=1` | Passenger | P0 |
| SCR-PAX-04 | My bookings | `/bookings` | Passenger | P0 |
| SCR-PAX-05 | Booking detail | `/bookings/:ref` | Passenger | P0 |
| SCR-OPS-01 | Operator dashboard | `/operator` | Operator | P0 |
| SCR-OPS-02 | Create / edit schedule | `/operator/schedules/new` | Operator | P0 |
| SCR-ADM-01 | Admin overview | `/admin` | Admin | P1 |
| SCR-ADM-02 | Users list | `/admin/users` | Admin | P0 |
| SCR-ADM-03 | User detail | `/admin/users/:id` | Admin | P1 |
| SCR-ADM-04 | All schedules | `/admin/schedules` | Admin | P1 |
| SCR-ADM-05 | All bookings | `/admin/bookings` | Admin | P1 |
| SCR-ADM-06 | Stations | `/admin/stations` | Admin | P1 |
| SCR-SYS-01 | Not found / error | `*` | All | P0 |

---

## 5. User flows

### 5.1 Primary booking flow

> **Superseded details:** the `pending` status, the countdown, and the "seats released" branches below are legacy. The accepted flow creates an `awaiting_payment` booking with no hold and allocates seats after a validated payment (`06` §3, §6).

```mermaid
flowchart TD
    A[Home / Search] --> B{Origin = destination?}
    B -- yes --> B1[Inline validation<br/>Fix stations] --> A
    B -- no --> C[Results list]
    C --> D{Any bookable trains?}
    D -- no --> D1[Empty state<br/>Change date / route]
    D1 --> A
    D -- yes --> E[Select schedule]
    E --> F[Choose quantity<br/>See total + final-sale notice]
    F --> G{Logged in?}
    G -- no --> G1[Login / Register<br/>Return to schedule] --> G
    G -- yes --> H[Traveller details<br/>one per ticket]
    H --> I{Valid details?}
    I -- no --> H1[Field errors<br/>Fix and resubmit] --> H
    I -- yes --> J[Create booking<br/>status = pending<br/>countdown starts]
    J --> K[SSLCommerz hosted page]
    K --> L{Payment outcome}
    L -- success --> M[Return page<br/>Verifying...]
    M --> N{IPN validated?}
    N -- yes --> O[Confirmed + tickets]
    N -- pending --> M
    N -- no --> P[Payment issue screen]
    L -- fail / cancel --> Q[Payment failed<br/>seats released]
    L -- abandoned --> R[Booking expires in 10 min<br/>seats released]
```

### 5.2 Authentication and role routing

```mermaid
flowchart TD
    A[Landing] --> B{Has account?}
    B -- no --> C[Register]
    C --> D{Choose role}
    D -- Passenger --> E[Passenger home]
    D -- Operator --> F[Operator dashboard]
    B -- yes --> G[Login]
    G --> H{Credentials valid?}
    H -- no --> G1[Generic error<br/>Do not reveal which field]
    H -- yes --> I{Role}
    I -- Passenger --> E
    I -- Operator --> F
    I -- Admin --> J[Admin overview]
    E --> K[Intended destination<br/>if redirected from checkout]
```

> No "forgot password" link anywhere. A short note explains that accounts cannot be recovered in this version.

### 5.3 Booking status → UI state

> **Superseded:** the statuses and copy below are legacy. The current status set is `awaiting_payment`, `confirmed`, `failed`, `abandoned`, `paid_no_seats`, `refunded`, and reserved `cancelled` (`06` §3).

```mermaid
stateDiagram-v2
    [*] --> pending: booking created
    pending --> confirmed: validated IPN
    pending --> expired: 10 minutes pass
    pending --> failed: payment fails / cancelled
    confirmed --> [*]
    expired --> [*]
    failed --> [*]
```

| Status | Passenger sees | Colour intent |
|---|---|---|
| `pending` | "Awaiting payment · 07:42 remaining" + Pay button | Amber |
| `confirmed` | Reference, tickets, seat numbers, final-sale note | Green |
| `expired` | "This booking expired. Seats were released." + Book again | Neutral |
| `failed` | "Payment did not complete." + Book again | Red |

### 5.4 Payment verification flow

```mermaid
sequenceDiagram
    participant P as Passenger
    participant App
    participant S as SSLCommerz
    P->>App: Confirm booking
    App->>S: Create payment session
    App-->>P: Redirect to hosted page
    P->>S: Pay
    S-->>P: Redirect to return URL
    P->>App: Return page "Verifying"
    S->>App: IPN (validated server-side)
    App->>App: pending → confirmed, issue tickets
    App-->>P: Poll shows Confirmed
    Note over P,App: Return URL never confirms.<br/>Passenger may see "Verifying" briefly.
```

### 5.5 Admin deactivation flow

```mermaid
flowchart TD
    A[Users list] --> B[Search by email / role / status]
    B --> C[Open user detail]
    C --> D{Target is admin?}
    D -- yes --> D1[Action disabled<br/>Explain why]
    D -- no --> E[Deactivate]
    E --> F[Confirm dialog<br/>Shows consequences]
    F --> G[Account inactive<br/>Sessions rejected]
    G --> H[Reactivate available]
```

---

## 6. Low-fidelity wireframes

### SCR-PUB-01 — Home + Search (mobile, 360 px)

```
+----------------------------------+
| [Logo] TicketRail     Login  [=] |
+----------------------------------+
|                                  |
|  Book your train                 |
|  Seat guaranteed, instantly.     |
|                                  |
|  From                             |
|  +----------------------------+  |
|  | Dhaka                      v|  |
|  +----------------------------+  |
|  To                               |
|  +----------------------------+  |
|  | Chattogram                 v|  |
|  +----------------------------+  |
|  Date                             |
|  +----------------------------+  |
|  | 12 Dec 2026                v|  |
|  +----------------------------+  |
|                                  |
|  [        Find trains        ]   |
|                                  |
|  ---------------------------------|
|  Why book here                    |
|  • Instant seat confirmation      |
|  • One fare, no hidden charges    |
|  • Tickets on screen, always      |
+----------------------------------+
```

### SCR-PUB-02 — Search results

```
+----------------------------------+
| < Dhaka → Chattogram             |
|   Sat, 12 Dec 2026      [Edit]   |
+----------------------------------+
| 3 trains                          |
|                                  |
| +------------------------------+ |
| | Subarna Express     08:30    | |
| | Dhaka → Chattogram  13:10    | |
| | 4h 40m                       | |
| | ৳ 1,250            42 seats  | |
| |                    [Select]  | |
| +------------------------------+ |
| +------------------------------+ |
| | Mohanagar Provati   14:00    | |
| | Dhaka → Chattogram  18:45    | |
| | 4h 45m                       | |
| | ৳ 1,150           SOLD OUT   | |
| |                    [ grey ]  | |
| +------------------------------+ |
|                                  |
|  Fares are per seat. No refunds. |
+----------------------------------+
```

### SCR-AUTH-02 — Register

```
+----------------------------------+
| < Back            Create account |
+----------------------------------+
|                                  |
|  New accounts start as a         |
|  passenger account.              |
|                                  |
|  Full name                       |
|  +----------------------------+  |
|  |                            |  |
|  +----------------------------+  |
|  Email                           |
|  +----------------------------+  |
|  |                            |  |
|  +----------------------------+  |
|  Password                        |
|  +----------------------------+  |
|  |                     [show] |  |
|  +----------------------------+  |
|  At least 8 characters           |
|                                  |
|  [       Create account      ]   |
|                                  |
|  Already have an account? Log in |
|  No password recovery available. |
+----------------------------------+
```

### SCR-PAX-01 — Checkout: traveller details

```
+----------------------------------+
| < Back         Step 2 of 3       |
| [==------]  Details              |
+----------------------------------+
| Subarna Express                  |
| Dhaka → Chattogram               |
| 12 Dec 2026, 08:30 · 2 seats     |
|                                  |
| +------------------------------+ |
| | Fare          ৳ 1,250 × 2    | |
| | Total             ৳ 2,500    | |
| +------------------------------+ |
|                                  |
| Traveller 1                      |
| Name  [______________________]   |
| Age   [____]                     |
|                                  |
| Traveller 2                      |
| Name  [______________________]   |
| Age   [____]                     |
|                                  |
| ! Tickets are final sale.        |
|   No cancellation or refund.      |
|                                  |
| [      Continue to payment    ]  |
|                                  |
| Seats held for 09:58             |
+----------------------------------+
```

### SCR-PAX-02 — Verifying payment

```
+----------------------------------+
|                                  |
|          ( spinner )             |
|                                  |
|      Confirming your payment     |
|                                  |
|  This can take a few seconds.    |
|  Do not close this window.       |
|                                  |
|  Reference   RTB-7K2M9Q          |
|                                  |
|  [ Check again ]                 |
|                                  |
+----------------------------------+
```

> If verification is still pending after ~30 s: show "Still confirming — your payment is safe. Check My bookings shortly." Never show success without a validated IPN.

### SCR-PAX-03 — Confirmation / tickets

```
+----------------------------------+
|  ✓ Booking confirmed             |
+----------------------------------+
| Reference  RTB-7K2M9Q     [Copy] |
|                                  |
| Subarna Express                  |
| Dhaka → Chattogram               |
| 12 Dec 2026, 08:30               |
|                                  |
| +------------------------------+ |
| | Seat 41  ·  Md Asif, 29      | |
| | Seat 42  ·  Rahim, 32        | |
| +------------------------------+ |
|                                  |
| Paid ৳ 2,500                     |
|                                  |
| [ Download / Print ]             |
| [ View my bookings ]             |
|                                  |
| Final sale. No refunds.          |
+----------------------------------+
```

> "Download / Print" is the browser's print dialog applied to a print stylesheet — not a server-generated PDF.

### SCR-PAX-04 — My bookings

> ⚠️ **Superseded example:** the "Pending / 06:12 left to pay" entry below is legacy. The current status is `awaiting_payment` with a Pay action and no time remaining (`06` §3).

```
+----------------------------------+
| My bookings                      |
| [ Upcoming ] [ Past ]            |
+----------------------------------+
| RTB-7K2M9Q        ✓ Confirmed    |
| Dhaka → Chattogram               |
| 12 Dec 2026 · 2 tickets          |
| ৳ 2,500                          |
|                      [View]      |
+----------------------------------+
| RTB-4P8X1L        ⏳ Pending      |
| Dhaka → Sylhet                   |
| 15 Dec 2026 · 1 ticket           |
| 06:12 left to pay   [Pay now]    |
+----------------------------------+
|                                  |
|        ( empty state )           |
|   No bookings yet.               |
|   [ Find a train ]               |
+----------------------------------+
```

### SCR-OPS-01 — Operator dashboard

```
+----------------------------------+
| My schedules          [+ New]    |
+----------------------------------+
| Subarna Express · 08:30          |
| Dhaka → Chattogram · 12 Dec      |
| 37 / 100 booked                  |
| [========------------------]     |
| Edit            [ Deactivate ]   |
+----------------------------------+
| Mohanagar Provati · 14:00        |
| Dhaka → Chattogram · 12 Dec      |
| 100 / 100 booked                 |
| [=========================]      |
| Edit            [ Deactivate ]   |
+----------------------------------+
| No schedules yet.                |
| [ Create your first schedule ]   |
+----------------------------------+
```

### SCR-ADM-02 — Users list

```
+----------------------------------+
| Users                            |
| [ Search email...        ]       |
| Role (All)  Status (All)         |
+----------------------------------+
| Md Asif                          |
| asif@example.com · Operator      |
| ✓ Active           [Deactivate]  |
+----------------------------------+
| Rahim                            |
| rahim@example.com · Passenger    |
| ✗ Inactive         [Reactivate]  |
+----------------------------------+
| (empty) No users match.          |
+----------------------------------+
```

> Promotion to `operator` or `admin` is offered on user detail (`SCR-ADM-03`) for `passenger` accounts only. There is no demotion control.

### SCR-ADM-01 — Admin overview (compact)

```
+----------------------------------+
| Overview                         |
+----------------------------------+
| Users        128   Operators  6  |
| Schedules     42   Bookings  315 |
+----------------------------------+
| Today's departures               |
| • 08:30 Subarna Exp   37/100     |
| • 14:00 Mohanagar    100/100     |
+----------------------------------+
```

---

## 7. UI state catalogue

### 7.1 Loading states

| Context | Pattern | Copy |
|---|---|---|
| Search results | 3 skeleton result cards | — |
| Booking list | 2 skeleton rows | — |
| Submit / pay | Button disabled + inline spinner | "Creating booking…" |
| Payment return | Full-screen spinner, polling | "Confirming your payment" |
| Admin tables | Skeleton rows | — |
| Initial page load | Route-level skeleton, not a blank page | — |

Rules: never replace the whole page with a spinner after the first load; keep the header stable.

### 7.2 Empty states

| Screen | Message | Action |
|---|---|---|
| Search results | "No trains found for this route and date." | Change date · Change route |
| My bookings | "No bookings yet." | Find a train |
| Operator schedules | "You haven't published any schedules." | Create your first schedule |
| Admin users | "No users match these filters." | Clear filters |
| Admin bookings | "No bookings match these filters." | Clear filters |
| Stations | "No stations yet." | Add station |

### 7.3 Error states

| Situation | Where | Copy | Action |
|---|---|---|---|
| Validation | Inline under field | Specific: "Age must be between 1 and 120." | Fix field |
| Invalid credentials | Login | "Email or password is incorrect." (never say which) | Retry |
| Session expired | Any protected page | "Your session ended. Please log in again." | Log in, return to page |
| Not authorised | Another user's booking | "You don't have access to this booking." | Back to My bookings |
| 404 | Any route | "Page not found." | Go to search |
| Sold out at checkout | Checkout | "These seats were just taken. Seats left: 3." | Adjust quantity |
| Booking expired | Payment | "This booking expired and the seats were released." | Book again |
| Payment failed | Return | "Payment did not complete. No seats were booked." | Try again |
| Payment unverified | Return | "We couldn't confirm this payment yet. Check My bookings before paying again." | Check bookings |
| Amount mismatch | Return | "We couldn't match this payment to your booking." | Contact support copy |
| Server / network | Global toast or page | "Something went wrong. Please try again." | Retry |
| Rate limited | Login / register | "Too many attempts. Wait a minute and try again." | Wait |

> **Superseded copy:** "Booking expired and seats released" no longer applies. A validated payment that finds no seats shows the `paid_no_seats` notice with refund status (`04-acceptance-criteria` §7.1).

### 7.4 Success states

| Action | Feedback |
|---|---|
| Registered | Toast "Account created" → routed into role home |
| Logged in | Routed to intended page or role home |
| Booking created | Redirect to payment; no countdown because no seats are held |
| Payment confirmed | Full confirmation screen, not just a toast |
| Schedule saved | Toast "Schedule published" + row appears in list |
| User deactivated | Row badge flips to Inactive + toast |
| Reference copied | Button briefly reads "Copied" |

---

## 8. Component patterns

| Component | Behaviour |
|---|---|
| **Status badge** | Variants matching booking status (`awaiting_payment`, `confirmed`, `failed`, `abandoned`, `paid_no_seats`, `refunded`); always text + icon, never colour alone. |
| **Availability chip** | `42 seats` (neutral), `3 seats` (amber), `Sold out` (grey). |
| **Final-sale notice** | Persistent inline banner on checkout, payment, and ticket screens. |
| **Countdown** | ⚠️ Superseded: no hold exists, so no countdown component is built (`06` §3). |
| **Quantity stepper** | `− 2 +` with max = seats remaining; disables at bounds. |
| **Confirm dialog** | Used only for destructive actions: deactivate operator, deactivate schedule. States consequences. |
| **Copy control** | Copies reference; announces "Copied" for screen readers. |
| **Role guard** | Redirects unauthenticated users to login and unauthorised users to a 403 view. |

### Frontend architecture notes (no code)

- Route groups: public, auth, passenger, operator, admin — each with its own layout and guard.
- Server state is fetched per route; no global store for bookings or schedules.
- Only genuinely local UI state (quantity, form fields) lives in component state.
- The payment return screen must **poll** booking status; it cannot trust the redirect alone.
- Optimistic updates are limited to admin toggles; bookings are always server-confirmed.
- One shared API client handles 401/403 by redirecting once, not per component.

---

## 9. Responsive and accessibility requirements

| Area | Requirement |
|---|---|
| Breakpoints | 360 px (base), 768 px (tablet), 1024 px (desktop) |
| Touch targets | Minimum 44 × 44 px |
| Layout | Single column on mobile; results and tables may become two-column at 1024 px |
| Focus | Focus moves to the first field on step change; focus is trapped in dialogs |
| Announcements | Booking status changes and toasts use a polite live region |
| Colour | Status conveyed by text + icon, never colour alone; AA contrast minimum |
| Printing | A print stylesheet renders tickets cleanly (the only "download" path) |
| Keyboard | Full flow completable without a mouse |

---

## 10. Assumptions and open questions

| ID | Item | Status |
|---|---|---|
| UX-A1 | English-only interface. | ⚠️ Assumed |
| UX-A2 | No seat map or seat choice; quantity only. | ⚠️ Assumed (matches A-01 in `03`) |
| UX-A3 | "Download" means browser print, not PDF generation. | ⚠️ Assumed |
| UX-A4 | Payment return page polls; no realtime channel. | ⚠️ Assumed |
| UX-A5 | Admin overview shows counts only, no charts (analytics out of scope). | ⚠️ Assumed |
| UX-Q1 | What exactly should the "payment unverified" screen tell a user who has been charged but has no ticket? Depends on **OD-02** in `03`. | ❓ Unresolved |
| UX-Q2 | Should a passenger be able to enter the same traveller twice in one booking? | ❓ Unresolved |
| UX-Q3 | Is a public "my ticket" lookup by reference + phone wanted? Currently login-only. | ❓ Unresolved |
| UX-Q4 | Should the final-sale policy be a modal or a dedicated page? | ❓ Low impact |
