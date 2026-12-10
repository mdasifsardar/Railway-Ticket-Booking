# 13 — Requirements Traceability

**Project:** Railway Ticket Booking System
**Status:** Planning · 2026-12-06
**Role:** Traceability Auditor
**Chain:** Requirement → Use case → Acceptance criterion → User story → Task → Sprint → Milestone

**Sources:** [`02`](02-requirements.md) · [`03`](03-use-cases-business-rules.md) · [`04-AC`](04-acceptance-criteria.md) · [`10-backlog`](10-product-backlog.md) · [`11-sprints`](11-sprint-plan.md) · [`12-timeline`](12-execution-timeline.md)

---

## 1. Traceability model

```mermaid
flowchart LR
    R[Requirement FR/NFR] --> U[Use case UC]
    U --> A[Acceptance criterion AC]
    A --> S[User story US]
    S --> T[Task T]
    T --> SP[Sprint S]
    SP --> M[Milestone M]
```

**Health rule:** every MVP requirement reaches a story and a sprint; every story reaches an AC; every AC reaches a requirement or is explicitly marked as supporting capability. Orphans are listed in §6.

---

## 2. Epic-level traceability

| Epic | Requirements | Use cases | AC range | Stories | Sprints | Milestones |
|---|---|---|---|---|---|---|
| EP-01 Platform Foundation | NFR-MAINT-01/03/05, NFR-SEC-06, NFR-AVAIL-04, NFR-REL-01, NFR-SCALE-02/03 | — | AC-G-01/08/10, AC-F-01 | US-01-01…05 | S0 | M1 |
| EP-02 Identity & Access | FR-AUTH-01…08, NFR-SEC-02…05/08 | UC-P-01, UC-P-02, UC-A-01, UC-A-04 | AC-P01, AC-P02, AC-G-02…04, AC-A01-10, AC-A04-05/06 | US-02-01…05 | S1 | M2 |
| EP-03 Stations & Inventory | FR-STN-01…06, FR-SCH-01…09 | UC-O-01…03, UC-A-02 | AC-STN, AC-O01, AC-O02, AC-O03, AC-A02 | US-03-01…05 | S2–S3 | M3 |
| EP-04 Discovery | FR-SRCH-01…06, NFR-PERF-01, NFR-USE-01/02/05 | UC-P-03 | AC-P03, AC-P04-06 | US-04-01…04 | S3–S4 | M4 |
| EP-05 Booking Intent | FR-BOOK-01…10, FR-DASH-01…05, FR-SEAT-01…06 | UC-P-04, UC-P-05, UC-P-08 | AC-P04, AC-P05, AC-P08, AC-S01-02 | US-05-01…04 | S5–S6 | M5, M6 |
| EP-06 Payments & Confirmation | FR-PAY-01…08, FR-TKT-01…05, NFR-REL-01…07, NFR-SEC-07 | UC-P-06, UC-P-07, UC-S-02, UC-S-01 | AC-P06, AC-P07, AC-S02, AC-S01, AC-S03-01 | US-06-01…05 | S6–S8 | M6, M7, M8 |
| EP-07 Admin Operations | FR-ADM-01…09, FR-ADM-08*, FR-PAY-09/10* | UC-A-01…04, UC-S-03 | AC-A01, AC-A02, AC-A03, AC-A04, AC-S03, AC-ADM | US-07-01…05 | S6, S8–S9 | M6, M8, M9 |
| EP-08 Security & Reliability | NFR-SEC-01…10, NFR-REL-01…07, NFR-AVAIL-01…04, NFR-MAINT-04/07 | — | AC-G, AC-F, AC-S02 | US-08-01…04 | S0, S4, S9–S10 | M1, M9, M10 |
| EP-09 Release | NFR-MAINT-01/05, NFR-AVAIL-01, NFR-USE-03 | — | AC-F-07, AC §11 | US-09-01…03 | S9–S10 | M9, M10 |

`*` Referenced by `06-no-holds` but absent from `02`; see gap **G-02**.

---

## 3. Functional requirement matrix

| Requirement | Use case | Acceptance criteria | Stories | Tasks | Sprint | Milestone | Status |
|---|---|---|---|---|---|---|---|
| FR-AUTH-01…03 Registration | UC-P-01 | AC-P01-01…06 | US-02-01, US-02-05 | T-02-01-* | S1 | M2 | Covered |
| FR-AUTH-04 Login | UC-P-02 | AC-P02-01…03 | US-02-02, US-02-05 | T-02-02-* | S1 | M2 | Covered |
| FR-AUTH-05 Roles | UC-A-01 | AC-G-04, AC-P02-05 | US-02-03, US-02-04 | T-02-03-* | S1 | M2 | Covered |
| FR-AUTH-06 Admin provisioned outside app | UC-A-01 | AC-P01-04 | US-02-04 | T-02-04-01 | S1 | M2 | Covered |
| FR-AUTH-07 Logout | UC-P-02 | AC-P02-04 | US-02-02 | T-02-02-01/03 | S1 | M2 | Covered |
| FR-AUTH-08 No recovery/verification | UC-P-01 | AC-P01-07 | US-02-05 | T-02-05-04 | S1 | M2 | Covered |
| FR-STN-01…03 Station CRUD | — (**G-01**) | AC-STN-01…04 | US-03-01, US-07-04 | T-03-01-* | S2, S9 | M3, M9 | Covered via supporting capability |
| FR-STN-04/05 Route pair | UC-O-01 | AC-O01-04 | US-03-02 | T-03-02-02 | S2 | M3 | Covered |
| FR-STN-06 No delete | — | AC-STN-05/07 | US-03-01 | T-03-01-04 | S2 | M3 | Partial: no operator station UI (**G-21**) |
| FR-SCH-01 Create schedule | UC-O-01 | AC-O01-01…07 | US-03-02 | T-03-02-* | S2 | M3 | Covered |
| FR-SCH-02 100 seats | UC-O-01 | AC-O01-01/05 | US-03-02 | T-03-02-01 | S2 | M3 | Covered |
| FR-SCH-03 Validation | UC-O-01 | AC-O01-02/03/04 | US-03-02 | T-03-02-02 | S2 | M3 | Covered |
| FR-SCH-04 Asia/Dhaka | UC-P-03 | AC-G-07, AC-P03-09 | US-04-01 | T-04-01-01 | S4 | M4 | Covered |
| FR-SCH-05/06 Ownership | UC-O-02/03, UC-A-02 | AC-O02-02, AC-O03-02, AC-A02-01 | US-03-04/05, US-07-04 | T-03-04-* | S3, S9 | M3, M9 | Covered |
| FR-SCH-07 No delete with bookings | UC-O-03 | AC-O03-01, AC-A02-05 | US-03-04 | T-03-04-03 | S3 | M3 | Covered by deactivation; no delete route |
| FR-SCH-08 Occupancy | UC-O-02 | AC-O02-01/05 | US-03-03 | T-03-03-* | S2 | M3 | Covered |
| FR-SCH-09 Past not bookable | UC-P-03/05 | AC-P03-07/08, AC-O03-06 | US-03-02, US-04-01 | T-03-02-03, T-04-01-01 | S2, S4 | M3, M4 | Covered |
| FR-SRCH-01 Public search | UC-P-03 | AC-P03-01 | US-04-01/04 | T-04-01-01 | S4 | M4 | Covered |
| FR-SRCH-02 Result fields | UC-P-03 | AC-P03-02/03 | US-04-01 | T-04-01-02 | S4 | M4 | Covered |
| FR-SRCH-03 Sorting | UC-P-03 | AC-P03-04 | US-04-01 | T-04-01-03 | S4 | M4 | Covered |
| FR-SRCH-04 Sold out | UC-P-03 | AC-P03-05 | US-04-01/04 | T-04-01-02, T-04-04-02 | S4 | M4 | Covered |
| FR-SRCH-05 Empty state | UC-P-03 | AC-P03-10 | US-04-04 | T-04-04-03 | S4 | M4 | Covered |
| FR-SRCH-06 Exact pair | UC-P-03 | AC-P03-02 | US-04-01 | T-04-01-01 | S4 | M4 | Covered |
| FR-SEAT-01 Availability formula | UC-P-03/04 | AC-P03-03, AC-P04-06 | US-04-01, US-04-02 | T-04-01-02 | S4 | M4 | Covered |
| FR-SEAT-02 Atomic reservation | UC-S-02 | AC-S02-10/11 | US-06-03 | T-06-03-02 | S7 | M7 | **Superseded**: allocation at payment |
| FR-SEAT-03 10-minute hold | UC-S-01 | AC-S01-01…06 | US-06-05 | T-06-05-01 | S8 | M8 | **Superseded**: no hold (`D-03`) |
| FR-SEAT-04 Release on failure | UC-P-06 | AC-S01-02 | US-06-03 | T-06-03-04 | S7 | M7 | Superseded: nothing held |
| FR-SEAT-05 Seat numbers | UC-S-02 | AC-S02-02 | US-06-03 | T-06-03-02/03 | S7 | M7 | Covered |
| FR-SEAT-06 Max 100 | UC-S-02 | AC-S02-11 | US-06-03 | T-06-03-02 | S7 | M7 | Covered |
| FR-BOOK-01 Create booking | UC-P-05 | AC-P05-01/08 | US-05-01 | T-05-01-01 | S5 | M5 | Covered |
| FR-BOOK-02 Quantity bounds | UC-P-04/05 | AC-P04-03, AC-P05-06 | US-05-01/03 | T-05-01-02, T-05-03-01 | S5 | M5 | Covered (advisory availability) |
| FR-BOOK-03 No per-person cap | UC-P-04/05 | AC-P04-07, AC-P05-09 | US-05-01 | T-05-01-01 | S5 | M5 | Covered |
| FR-BOOK-04 Traveller details | UC-P-05 | AC-P05-03/04/05 | US-05-01/03 | T-05-01-03, T-05-03-02 | S5 | M5 | Covered |
| FR-BOOK-05 Total = fare × qty | UC-P-05 | AC-G-06, AC-P05-01 | US-05-01 | T-05-01-01 | S5 | M5 | Covered |
| FR-BOOK-06 Statuses | UC-P-05 | AC-P05-01, AC-S02, AC-S01 | US-05-01, US-06-03 | T-05-01-01, T-06-03-* | S5, S7 | M5, M7 | Covered (current status set) |
| FR-BOOK-07 Reference | UC-P-05 | AC-P05-11 | US-05-01 | T-05-01-01 | S5 | M5 | Covered |
| FR-BOOK-08 10-minute expiry | UC-S-01 | AC-S01-01…06 | US-06-05 | T-06-05-01 | S8 | M8 | **Superseded** |
| FR-BOOK-09 Final-sale notice | UC-P-05 | AC-P09-03 | US-05-03 | T-05-03-03 | S5 | M5 | Covered |
| FR-BOOK-10 Ownership | UC-P-08 | AC-P08-01/05 | US-05-02/04 | T-05-02-* | S5–S6 | M5, M6 | Covered |
| FR-PAY-01 Payment exact total | UC-P-06 | AC-P06-01/02 | US-06-01 | T-06-01-02 | S6 | M6 | Covered |
| FR-PAY-02 Hosted page | UC-P-06 | AC-P06-01, AC-S02-13 | US-06-01 | T-06-01-01 | S6 | M6 | Covered |
| FR-PAY-03 Verified IPN | UC-S-02 | AC-S02-01/05/06 | US-06-02 | T-06-02-02 | S7 | M7 | Covered |
| FR-PAY-04 Idempotency | UC-S-02 | AC-S02-04/12 | US-06-02 | T-06-02-03 | S7 | M7 | Covered |
| FR-PAY-05 Confirm + tickets | UC-S-02 | AC-S02-01…03 | US-06-03 | T-06-03-01/03 | S7 | M7 | Covered |
| FR-PAY-06 Failure handling | UC-P-06, UC-S-02 | AC-S02-08/09/14 | US-06-03 | T-06-03-04 | S7 | M7 | Covered, with **G-07** open |
| FR-PAY-07 Return URL informational | UC-P-06 | AC-P06-08 | US-06-04 | T-06-04-01 | S8 | M8 | Covered |
| FR-PAY-08 No automatic refunds | UC-S-03 | AC-S03-01…09 | US-07-03 | T-07-03-* | S8 | M8 | Amended: manual ledger (`D-05`) |
| FR-TKT-01 One ticket per traveller | UC-P-07 | AC-P07-02 | US-06-03/04 | T-06-03-03, T-06-04-02 | S7–S8 | M7, M8 | Covered |
| FR-TKT-02 On-screen only | UC-P-07 | AC-P07-01/08 | US-06-04 | T-06-04-02 | S8 | M8 | Covered |
| FR-TKT-03 Immutable | UC-P-07 | AC-P07-07 | US-06-04 | T-06-04-02 | S8 | M8 | Covered |
| FR-TKT-04 Retrieve later | UC-P-07/P-08 | AC-P07-08 | US-05-04 | T-05-04-02 | S6 | M6 | Covered, retention open (**G-08**) |
| FR-TKT-05 No public lookup | UC-P-08 | AC-P08-08 | US-05-02 | T-05-02-02 | S5 | M5 | Covered |
| FR-DASH-01…05 Dashboard | UC-P-08 | AC-P08-01…08 | US-05-04 | T-05-04-* | S6 | M6 | Covered |
| FR-ADM-01 List/search users | UC-A-01 | AC-A01-01 | US-07-01 | T-07-01-01 | S6 | M6 | Covered |
| FR-ADM-02 Deactivate/reactivate | UC-A-01 | AC-A01-02…05 | US-07-01 | T-07-01-03 | S6 | M6 | Covered |
| FR-ADM-03 Deactivated cannot log in | UC-A-01 | AC-G-03, AC-A01-02 | US-07-01 | T-07-01-04 | S6 | M6 | Covered |
| FR-ADM-04 View all schedules/bookings | UC-A-02/03 | AC-A02-01, AC-A03-01 | US-07-02/04 | T-07-02-* | S8–S9 | M8, M9 | Covered |
| FR-ADM-05 Manage any schedule | UC-A-02 | AC-A02-02…05 | US-03-04, US-07-04 | T-03-04-02 | S3, S9 | M3, M9 | Covered |
| FR-ADM-06 No password reset | UC-A-01 | AC-A01-10 | US-07-01 | T-07-01-01 | S6 | M6 | Covered by absence |
| FR-ADM-07 No self-elevation | UC-A-01, UC-A-04 | AC-P02-05, AC-A01-10, AC-A04-05 | US-02-04 | T-02-04-02 | S1 | M2 | Covered |
| FR-ADM-09 Promote passenger role | UC-A-04 | AC-A04-01…06 | US-07-05 | T-07-05-01/02 | S6 | M6 | Covered |
| FR-CANC-01…04 Cancellation | UC-P-09 | AC-P09-01…04 | **No story** | — | — | — | **Won't Have (deferred)** |

## 4. Non-functional requirement matrix

| Requirement | Evidence / AC | Stories | Sprint | Status |
|---|---|---|---|---|
| NFR-SEC-01 HTTPS | Vercel TLS, HTTP redirect | US-09-02 | S10 | Covered by platform config |
| NFR-SEC-02 Password hashing | better-auth `accounts`; AC-G-10 | US-02-01 | S1 | Covered |
| NFR-SEC-03 Session validation | better-auth session lookup; httpOnly cookie; AC-P02-01 | US-02-01/02 | S1 | Covered |
| NFR-SEC-04 Server-side authorisation | AC-G-04, AC-P07-05 | US-02-03 | S1 | Covered |
| NFR-SEC-05 Input validation | AC-G-05, AC-P01-05, AC-O01-03 | US-08-01 | S0 | Covered |
| NFR-SEC-06 Secrets | AC-G-08, `.env.example` | US-01-02 | S0 | Covered |
| NFR-SEC-07 Payment validation | AC-S02-05/06 | US-06-02 | S7 | Covered |
| NFR-SEC-08 Rate limits | AC-G-09, AC-P02-06 | US-08-02 | S4 | Covered (P1) |
| NFR-SEC-09 No leakage | AC-G-08 | US-01-04, US-08-02 | S0, S4 | Covered |
| NFR-SEC-10 Unguessable references | AC-P05-11 | US-05-01 | S5 | Covered |
| NFR-PERF-01 Search p95 < 1s | AC-P03-12 | US-04-01 | S4 | Covered by manual timing |
| NFR-PERF-02 Booking < 2s | AC-P05-01 | US-05-01 | S5 | **Partial**: no explicit timing task |
| NFR-PERF-03 LCP < 2.5s | AC-P03-12 context | US-04-04, T-08-04-04 | S4, S10 | Covered by added measurement task |
| NFR-PERF-04 IPN < 5s | AC-S02-15 | US-06-02 | S7 | **Partial**: no explicit timing task |
| NFR-PERF-05 Indexes | T-01-03-03 | US-01-03 | S0 | Covered |
| NFR-REL-01 No oversell | AC-S02-10/11, AC-F-05 | US-06-03 | S7 | Covered |
| NFR-REL-02 Idempotent IPN | AC-S02-04/12 | US-06-02 | S7 | Covered |
| NFR-REL-03 Atomic transitions | AC-S02-09 | US-06-03 | S7 | Covered |
| NFR-REL-04 Expiry job | AC-S01-01…06 | US-06-05 | S8 | **Superseded**: no expiry (`D-03`) |
| NFR-REL-05 Reconciliation | AC-S01-04, refund queue | US-06-05, US-07-03 | S8 | Partial: gated by `O-03` |
| NFR-REL-06 Totals reconcile | AC-S02-03 | US-06-03 | S7 | Covered |
| NFR-REL-07 No permanent lock | AC-S01-02 | US-05-01, US-06-03 | S5, S7 | Covered |
| NFR-SCALE-01 Launch load | AC-F-05 | — | — | **Partial**: no load test |
| NFR-SCALE-02 Stateless backend | Vercel functions, no in-memory lock | US-01-05 | S0 | Covered by architecture |
| NFR-SCALE-03 Pooling | T-01-03-01 | US-01-03 | S0 | Covered |
| NFR-SCALE-04 Add instances | Vercel scaling | US-09-02 | S10 | Covered by platform |
| NFR-AVAIL-01 99.5% | No monitoring story | — | — | **Partial**: no measurement |
| NFR-AVAIL-02 DB outage | AC-F-01 | US-08-03 | S9 | Covered |
| NFR-AVAIL-03 Provider outage | AC-F-02, AC-P06-06 | US-06-01, US-08-03 | S6, S9 | Covered |
| NFR-AVAIL-04 Health | T-01-04-03 | US-01-04 | S0 | Covered |
| NFR-USE-01 Mobile-first | AC-P03-01, AC-F-07 | US-04-04 | S4 | Covered |
| NFR-USE-02 Four screens | Checkout flow | US-04-04, US-05-03 | S4–S5 | Covered |
| NFR-USE-03 Final-sale policy | AC-P09-03 | US-05-03 | S5 | Covered |
| NFR-USE-04 Plain errors | AC-G-08, AC-P02-02 | US-02-05, US-08-01 | S1, S0 | Covered |
| NFR-USE-05 BDT/Dhaka | AC-G-06/07 | US-04-04, US-05-03 | S4–S5 | Covered |
| NFR-USE-06 Accessibility | AC-F-07 | US-08-04, T-08-04-05 | S10 | **Partial**: manual check only |
| NFR-USE-07 English-only | Scope | — | — | Covered by scope |
| NFR-MAINT-01 Docs first | This document set | US-09-03 | S10 | Covered |
| NFR-MAINT-02 Linter in CI | T-01-05-01 | US-01-05 | S0 | Covered |
| NFR-MAINT-03 Static typing | T-01-01-01/02 | US-01-01 | S0 | Covered |
| NFR-MAINT-04 Automated critical tests | Manual checklist instead | US-08-04 | S10 | **Conflict**: test stack removed (`T-09`) |
| NFR-MAINT-05 Env configuration | T-01-02-02 | US-01-02 | S0 | Covered |
| NFR-MAINT-06 Versioned migrations | Validators/index scripts, no migrations | US-01-03 | S0 | **Conflict**: Mongo model has no migrations |
| NFR-MAINT-07 Safe structured logs | T-01-04-02, T-08-02-03 | US-01-04, US-08-02 | S0, S4 | Covered |
| NFR-MAINT-08 Small commits | Process | All | All | Partial: practice, not enforceable |

**NFR summary:** 35 fully covered, 7 partial, 2 conflicting, 1 superseded.

---

## 5. Story → sprint → milestone

| Story | Points | Sprint | Milestone | Primary AC |
|---|---|---|---|---|
| US-01-01…05 | 16 | S0 | M1 | AC-G-01/08/10, AC-F-01 |
| US-02-01…05 | 20 | S1 | M2 | AC-P01, AC-P02, AC-G-02…04 |
| US-03-01 | 5 | S2 | M3 | AC-STN |
| US-03-02 | 8 | S2 | M3 | AC-O01 |
| US-03-03 | 3 | S2 | M3 | AC-O02 |
| US-03-04 | 5 | S3 | M3 | AC-O03, AC-A02 |
| US-03-05 | 8 | S3 | M3 | AC-O01/O02/O03 UI |
| US-04-02 | 3 | S3 | M3 | AC-P03-03/05 |
| US-04-03 | 2 | S3 | M3 | AC-G-01 |
| US-04-01 | 5 | S4 | M4 | AC-P03 |
| US-04-04 | 8 | S4 | M4 | AC-P03, AC-P04-06 |
| US-08-01 | 5 | S0 | M1 | AC-G-05 |
| US-08-02 | 5 | S4 | M4 | AC-G-08…10 |
| US-05-01 | 8 | S5 | M5 | AC-P05, AC-S01-02 |
| US-05-02 | 5 | S5 | M5 | AC-P08 |
| US-05-03 | 8 | S5 | M5 | AC-P04, AC-P05 |
| US-05-04 | 5 | S6 | M6 | AC-P08, AC-P07-04 |
| US-06-01 | 8 | S6 | M6 | AC-P06 |
| US-07-01 | 8 | S6 | M6 | AC-A01 |
| US-06-02 | 8 | S7 | M7 | AC-S02-04…07/12/13 |
| US-06-03 | 13 | S7 | M7 | AC-S02-01…03/08…11/14 |
| US-06-04 | 8 | S8 | M8 | AC-P07, AC-P06-08 |
| US-06-05 | 3 | S8 | M8 | AC-S01 |
| US-07-02 | 5 | S8 | M8 | AC-A03, AC-ADM |
| US-07-03 | 5 | S8 | M8 | AC-S03 |
| US-07-04 | 8 | S9 | M9 | AC-A01/A02/A03, AC-S03-02 |
| US-07-05 | 3 | S6 | M6 | AC-A04 |
| US-08-03 | 5 | S9 | M9 | AC-F-01…06 |
| US-09-01 | 3 | S9 | M9 | AC-F-07 |
| US-08-04 | 5 | S10 | M10 | AC-F-07, all P0 |
| US-09-02 | 5 | S10 | M10 | AC-F-01/02, AC-S02-01 |
| US-09-03 | 3 | S10 | M10 | AC §11 |

---

## 6. Coverage and orphan analysis

### 6.1 Requirement coverage

| Group | Count | Covered by stories | Deferred / not built | Notes |
|---|---|---|---|---|
| Functional | 74 | 70 MVP | 4 cancellation | Some clauses superseded but replaced |
| Non-functional | 45 | 35 full | 7 partial, 2 conflict, 1 superseded | See §4 |

### 6.2 Orphan and partial findings

| ID | Type | Finding | Affected | Recommended action |
|---|---|---|---|---|
| **I-01** | Missing input | `09-security-failure-scenarios.md` does not exist | US-08-* | Approve derivation or write the doc |
| **G-01** | Missing UC | No use case for `FR-STN-*` | US-03-01 | Add UC or accept supporting capability |
| **G-02** | Missing requirement | `FR-ADM-08`, `FR-PAY-09/10`, stats/audit absent from `02` | US-07-02/03 | Add requirement IDs or waive |
| **G-03** | Missing decision | Admin-created schedule `operatorId` | US-03-02/07-04 | Decide before S9, or defer admin schedule creation |
| **G-04** | Unresolved | `OD-04` operator deactivation vs inventory | US-07-01 | Decide before S6 |
| **G-05** | Conflict | Deactivation vs in-flight IPN | US-03-04, US-06-03 | Define behaviour before S7 |
| **G-06** | Conflict | Rejected refund can hide an unpaid passenger | US-07-03 | Restrict `rejected` or keep it visible |
| **G-07** | Conflict | Valid IPN for `failed/abandoned` has no outcome | US-06-03 | Decide before S7; blocks release |
| **G-08** | Unresolved | `O-03` cleanup age and ticket retention | US-06-05 | Decide or descope |
| **G-09** | Unresolved | `O-02` refund SLA | US-07-03 | No SLA claim |
| **G-10** | Resolved | `FR-BOOK-02` now states availability is advisory | US-05-01 | Closed 2026-12-06 |
| **G-11** | Resolved | `FR-SEAT-02…04`, `FR-BOOK-08`, and `NFR-REL-04` are marked Superseded; `NFR-SEC-03` now describes better-auth sessions | Several | Closed 2026-12-06 |
| **G-12** | Conflict | `FR-SCH-07`/`FR-STN-06` mention deletion; no delete route | US-03-01/04 | Treat deactivation as the capability |
| **G-13** | Missing decision | `payments.status = mismatch` money consequence | US-06-02 | Decide before S7; blocks release |
| **G-14** | Unresolved | Purchaser phone (`Q-01`), duplicate travellers (`UX-Q2`) | US-05-01/03 | Leave undefined; do not add silently |
| **G-15** | Inconsistency | Crockford base32 vs `[0-9A-Z]` reference regex | US-05-01 | Pick one alphabet |
| **G-16** | Conflict | Refunds deferred in `03`, mandated ledger in `06` | US-07-03 | Treat `06` D-05 as authoritative |
| **G-17** | Missing requirement | Routes/trains endpoints have no FR | US-04-03 | Add FR or mark contract-only |
| **G-18** | Unresolved | Exact availability count vs band (`O-04`) | US-04-04 | Default exact number |
| **G-19** | Conflict | `NFR-MAINT-04` requires automated tests; test stack removed | US-08-04 | Amend NFR or restore tests |
| **G-20** | Conflict | `NFR-MAINT-06` requires versioned migrations; Mongo has validators/index scripts | US-01-03 | Amend NFR to schema-version scripts |
| **G-21** | Coverage gap | Operators may create stations via API, but no operator station UI exists (UI IA only `/admin/stations`) | US-03-01/05 | Add operator station panel or restrict FR-STN-01 to admin |

### 6.3 Unmapped requirements

No MVP functional requirement is left without a story. The four deferred `FR-CANC-*` requirements are intentionally unmapped and marked **Won't Have**.

---

## 7. Duplicate and overlapping work

| Work | Overlapping tasks | Risk | Resolution |
|---|---|---|---|
| Availability formula | T-04-01-02, T-04-02-02, T-05-01-02, T-06-03-02 | Four implementations drift | One read helper plus one atomic allocation guard |
| Schedule form | T-03-05-02, T-07-04-02 | Two divergent forms | Shared form component, role-aware fields |
| Deactivation | T-03-04-01, T-03-04-03, T-03-05-03 | API and UI semantics diverge | API is the source; UI only reflects |
| Refund state | T-06-03-04, T-07-03-02, T-07-04-04 | UI mutates ledger locally | Ledger is the only source of truth |
| Booking status UI | T-05-04-01, T-06-04-03 | Inconsistent labels | One seven-status badge component |
| Final-sale copy | T-04-04-04, T-05-03-03, T-06-04-02 | Contradictory policy text | One shared copy constant |
| Search and detail availability | T-04-01-02, T-04-02-02 | Different numbers on two screens | Both call the same service |

---

## 8. Dependency and sprint realism audit

### 8.1 Corrections applied

| Finding | Correction |
|---|---|
| `US-08-02` depended on `US-05-01`, creating a forward reference from S4 to S5 | Removed; `US-08-02` now depends only on `US-02-03`, and the booking route adopts the shared limiter in S5 |
| `T-04-02-02` and `T-04-03-01/02` sat in S3 but depended on S4 search tasks | Availability helper now built in S3 and reused by search in S4; route/train queries re-pointed to the schedule model |
| `T-03-04-03` depended on search work scheduled later | Re-pointed to the schedule model |
| `T-03-04-04` depended on the audit read endpoint scheduled later | Re-pointed to the audit collection |
| `T-07-01-04` depended on DB-outage work scheduled later | Re-pointed to session revocation |

### 8.2 Remaining sequencing risks

| Sprint | Risk | Why it is not a dependency violation | Mitigation |
|---|---|---|---|
| S0 | 21 points across scaffolding, DB, validators, CI, proxy, and the validation helper | Chain is same-sprint and ordered (`US-01-01` first) | If setup slips, move `US-08-01` to S2 (S1 is already full) |
| S1 | Registration → login → RBAC → admin seed → auth UI | Same-sprint chain with explicit task order | Freeze session handling before RBAC work |
| S2 | `US-03-02` needs `US-03-01`; `T-03-01-04` guard needs the schedule query | Same-sprint order is explicit | Build station CRUD, then schedule query, then the guard |
| S3 | `US-03-05` UI needs `US-03-04` status API in the same sprint | API task precedes UI task | Freeze API by mid-sprint |
| S4 | `US-04-04` search UI needs `US-04-01` search API | API task precedes UI task | Freeze search response shape before UI |
| S5 | `US-05-02` list/detail needs `US-05-01` booking creation | Same-sprint chain, task order explicit | Build create before list/detail |
| S7 | 21 points across IPN and the only multi-document transaction | `US-06-03` needs `US-06-02` in the same sprint; no cross-sprint gap | Land IPN first; protect the sprint; borrow buffer |
| S8 | 21 points across four stories and three domains | Dependencies are in S6–S7; `US-06-05` is decision-gated | Descope `US-06-05` if `O-03` is open |
| S10 | QA → deploy → runbook in one sprint | Same-sprint chain, not a pre-sprint violation | Sequence QA first; deploy last; use buffer |

### 8.3 Unrealistic assignments

| Sprint | Load | Assessment | Recommendation |
|---|---|---|---|
| S0 | 21 pts: infra + validators + CI + validation helper | **High** for a first-time setup | Allow S0 to slip or move `US-08-01` to S2 |
| S6 | 21 pts: dashboard + payments + admin users | **High**, context switching | Sequence payments first, admin second |
| S7 | 21 pts: IPN 8 + allocation 13 | **Highest risk** | Do not compress; run race test twice |
| S8 | 21 pts: confirmation + oversight + refunds + cleanup | **High** | Move cleanup to buffer if decision open |
| S9 | 16 pts: broad admin UI | **Medium-high** | Defer stations if needed; API exists |

---

## 9. Document numbering reconciliation

The brief uses a numbering scheme that the repository does not yet follow. This is a **documentation defect**, not a product decision.

| Current file | Brief name | Proposed final |
|---|---|---|
| `01-problem-discovery.md` | 01 | 01 |
| `02-requirements.md` | 02 | 02 |
| `03-use-cases-business-rules.md` | 03 | 03 |
| `04-acceptance-criteria.md` | 04 | 04 |
| `04-ui-ux-wireframes.md` | 05 | 05 |
| `05-system-architecture.md` | 06 | 06 |
| `06-database-design.md` | 07 | 07 |
| `06-mongodb-no-holds.md` | — | 08 (decision record) |
| `07-api-contracts.md` | 08 | 09 |
| *(missing)* | 09 | 10 (security/failure scenarios) |
| `07-tech-stack.md` | — | 11 |
| `10-product-backlog.md` | 10 | 12 |
| `11-sprint-plan.md` | 11 | 13 |
| `12-execution-timeline.md` | 12 | 14 |
| `13-requirements-traceability.md` | 13 | 15 |

**Do not apply this map piecemeal.** It changes every cross-link and should be one dedicated commit after approval. Until then, the files in this repository keep their current names.

---

## 10. Traceability maintenance rules

1. A new requirement must add a UC, AC, story, and sprint row in the same change.
2. A story without an AC reference is rejected at sprint planning.
3. An AC without a requirement is marked as supporting capability; it cannot silently become scope.
4. A superseded clause is labelled, never deleted, so history remains auditable.
5. A gap that affects money (`G-07`, `G-13`) blocks release, not just the story.
6. The manual verification record is the evidence link between AC and Done; without it, the story is not done.
7. The numbering map is applied once, with all links updated, or not at all.
