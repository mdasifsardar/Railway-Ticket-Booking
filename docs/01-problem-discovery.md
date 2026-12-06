# 01 — Problem Discovery

**Project:** Railway Ticket Booking System
**Status:** Planning
**Document scope:** Problem definition, users, goals, boundaries, MVP scope. No database or API design.

> ⚠️ **Partially superseded** by [`06-mongodb-no-holds.md`](06-mongodb-no-holds.md) — MongoDB and allocation-at-payment replace the 10-minute hold model. Where they conflict, `06` wins.

---

## 0. Context

This is a **learning / portfolio project**, not a commercial product. It targets a **single market: Bangladesh**, using **BDT** and **Asia/Dhaka** time. Payments run through **SSLCommerz sandbox**, so no real money moves. There is no revenue model.

Because it is a learning project, the goal is a correct, maintainable end-to-end booking loop — not market fit.

---

## 1. Problem statement

Buying a train ticket in Bangladesh usually means queuing at a station counter or using a portal that is slow and unclear about seat availability. Passengers cannot reliably confirm a seat in advance, and small or independent train operators have no self-serve digital sales channel at all.

This system provides a simple online channel for the core loop: **find a train, pay, receive a confirmed booking reference.** It is intentionally narrow — one seat class, fixed capacity, no changes or refunds.

---

## 2. Target users

### 2.1 Passenger (primary)
A person planning a single journey who wants a guaranteed seat without going to a station. Two sub-cases matter:

- **Self-booking** — the account holder travels.
- **Booking for others** — the account holder buys one or more tickets for other people (family, friends). The purchaser and the travellers are different people.

Low technical patience, likely on mobile, wants speed and certainty rather than options.

### 2.2 Operator (secondary)
The party that runs trains and owns capacity. Publishes schedules and fares and needs to see how full each train is, without building a booking engine. In this system "operator" is a **generic inventory publisher**, not necessarily a licensed rail company.

### 2.3 Admin (tertiary)
Platform owner. Oversees accounts and train inventory and can deactivate a bad actor.

---

## 3. User problems

| User | Problem today | Cost of the problem |
|---|---|---|
| Passenger | No easy way to confirm a seat in advance | Travels without certainty; queues; may be turned away |
| Passenger | No visibility of availability before travelling | Wasted trips to the station |
| Passenger | Buying for a group means repeated counter transactions | Time cost, risk of not sitting together / not travelling together |
| Passenger | Unclear pricing across channels | Distrust, overpaying |
| Operator | No digital sales channel | Lost advance revenue, no demand data |
| Operator | Manual capacity tracking | Overbooking or empty seats |
| Admin | No visibility of who is selling what | Cannot intervene in abuse |

> **Evidence gap:** none of the above is validated with real users. These are assumptions, not findings.

---

## 4. Business goals

1. Prove the end-to-end paid booking loop works reliably: search → pay → confirmed seat.
2. Let operators publish inventory themselves, so no manual onboarding is required.
3. Never oversell — a confirmed booking must always correspond to a real seat.
4. Keep operating cost near zero using free-tier hosting and sandbox payments.
5. Stay small enough for one person to build and maintain.
6. Serve as a demonstrable portfolio artifact of a full-stack system.

**Non-goals:** competing with national rail portals, generating revenue, or handling real money.

---

## 5. Core user needs

| Need | Satisfied by |
|---|---|
| "Is there a seat for my route and date?" | Search by origin, destination, date |
| "How much, and when does it leave?" | Departure/arrival time and a single fare per train |
| "Can I book for my family?" | Multiple tickets per booking, each with its own traveller details |
| "Can I trust the seat is mine?" | Paid booking produces a unique, retrievable reference |
| "Can I sell my capacity?" | Operator creates and edits their own trains |
| "Can I stop abuse?" | Admin deactivates operator accounts |

---

## 6. System boundaries

### Inside the system
- Account registration and login (passenger, operator)
- Train inventory authored by operators
- Search over that inventory
- Seat reservation and paid confirmation
- Multi-traveller bookings on behalf of others
- Viewing one's own bookings
- Admin oversight of users and trains

### Outside the system
- Physical rail operations, real timetables, delays, platform information
- Refunds, cancellations, ticket changes, dispute handling
- Identity verification of passengers or travellers
- Email/SMS delivery of any kind
- National rail data feeds or third-party timetable integration
- Revenue collection, payouts to operators, commission accounting
- Fraud scoring beyond account deactivation

### External dependencies
- **SSLCommerz (sandbox)** — hosted payment page and IPN callback; the only trusted signal that a payment succeeded
- **MongoDB Atlas** — managed replica set; multi-document transactions for confirmation
- **Vercel** hosting

---

## 7. MVP scope

| Area | Included behaviour |
|---|---|
| Roles | Passenger, Operator, Admin |
| Signup | Self-registration for passenger and operator, instant activation |
| Auth | Email + password, better-auth cookie sessions |
| Trains | Operator manages own trains only; Admin manages all |
| Search | Origin + destination + date → matching trains with times and fare |
| Capacity | 100 seats per train, no seat classes, auto-numbered seats |
| Travellers | A passenger may book for others; each ticket carries its own traveller name and age |
| Booking | Quantity selection → `awaiting_payment` booking (no seats held) → SSLCommerz hosted checkout |
| Payment | SSLCommerz sandbox; success confirmed via IPN validation, handled idempotently |
| Confirmation | On-screen booking reference; seats are allocated only after a validated payment |
| Bookings | Passenger sees own bookings; Admin sees all |
| Admin | Manage users and trains, deactivate operators |
| Locale | Bangladesh, BDT, Asia/Dhaka |
| Deployment | Vercel + MongoDB Atlas |

---

## 8. Out of scope

Email and notifications · email verification · password reset (user or admin) ·
cancellation · automatic refunds (a manual refund-obligation ledger is required by `06`) · waitlist · seat classes or seat maps · per-person ticket limits ·
multi-leg and round-trip journeys · live train tracking · analytics dashboards ·
social login · mobile apps · multi-currency · promotions · operator payouts.

---

## 9. Resolved decisions

| # | Question | Decision |
|---|---|---|
| 1 | Project intent | Learning / portfolio; sandbox payments only |
| 2 | Market | Bangladesh, BDT, Asia/Dhaka |
| 3 | What is an "operator"? | Generic inventory publisher; no company/verification entity |
| 4 | Source of train data | Manual entry by operators; no external feeds |
| 5 | Funding model | None; no revenue, no payouts |
| 6 | Scale at launch | Under 50 trains, under 20 concurrent bookers |
| 7 | Who stands behind a sale | Platform facilitates, operator delivers |
| 8 | Booking lookup | Login required; no public lookup |

Additional decisions from discovery:
- **Payment provider:** SSLCommerz (sandbox), replacing the earlier Stripe assumption.
- **Booking for others:** supported in MVP — purchaser and travellers may differ.

---

## 10. Risky assumptions

| Assumption | Risk if wrong |
|---|---|
| Passengers accept "no refunds, no cancellation" | Disputes and reputational damage; may be unlawful in some markets |
| Operators can be trusted on instant signup | Anyone can publish a fake train and collect real (sandbox) payments |
| 100 seats, one class, is sufficient | Demand for classes/quotas forces an early schema change |
| Unverified accounts are acceptable | Spam operators and duplicate accounts; no recovery path |
| Email is unnecessary at launch | A passenger who loses the page cannot retrieve the booking |
| Sandbox payment mirrors production behaviour | IPN edge cases (duplicate, delayed, failed validation) surface only later |
