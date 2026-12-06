# 12 — Execution Timeline

**Project:** Railway Ticket Booking System
**Status:** Planning · 2026-12-06
**Role:** Agile Delivery Planner
**Backlog:** [`10-product-backlog.md`](10-product-backlog.md)
**Sprint plan:** [`11-sprint-plan.md`](11-sprint-plan.md)

**Scope:** relative sprint sequence, durations, milestones, critical dependencies, and contingency. **No calendar dates and no fixed team capacity are asserted.**

---

## 1. Planning basis

| Input | Value | Source |
|---|---|---|
| Total scope | 39 stories, 206 points, 11 sprints | `10-product-backlog.md` |
| Team | One developer | Planning assumption `A-P-01`; no team size is specified in `01` |
| Working pattern | Part-time, 20–25 h/week | Assumption `A-P-01` |
| Sprint length | 2 weeks nominal | `A-P-02` |
| Velocity | 18–21 points | `A-P-02` |
| Testing | Manual, no automated suite | `07-tech-stack` T-09 |
| Release target | Demonstrable MVP, sandbox payments | `01` §7 and `07-tech-stack` |

> **Calendar disclaimer:** no deadline exists in the approved documents. The timeline below is expressed in **relative weeks from project start**. Convert to dates only after the team and start date are approved.

---

## 2. Relative timeline

```mermaid
timeline
    title Relative delivery timeline (weeks from start)
    section Foundation
        Weeks 1-2 : Sprint 0 Walking Skeleton : M1
    section Identity and supply
        Weeks 3-4 : Sprint 1 Identity : M2
        Weeks 5-6 : Sprint 2 Inventory Core
        Weeks 7-8 : Sprint 3 Operator Experience : M3
    section Discovery and intent
        Weeks 9-10 : Sprint 4 Public Discovery : M4
        Weeks 11-12 : Sprint 5 Booking Intent : M5
    section Money loop
        Weeks 13-14 : Sprint 6 Payment Start and Admin Users : M6
        Weeks 15-16 : Sprint 7 Verified Confirmation : M7
        Weeks 17-18 : Sprint 8 Confirmation UX and Oversight : M8
    section Release
        Weeks 19-20 : Sprint 9 Back Office and Hardening : M9
        Weeks 21-22 : Sprint 10 Release Candidate : M10
        Weeks 23-26 : Defect buffer and contingency
```

| Sprint | Relative weeks | Points | Primary output | Milestone |
|---|---|---|---|---|
| S0 | 1–2 | 21 | Deployed skeleton, DB, validators, CI, proxy | M1 |
| S1 | 3–4 | 20 | Registration, login, RBAC, admin seed | M2 |
| S2 | 5–6 | 16 | Station and schedule APIs, occupancy | — |
| S3 | 7–8 | 18 | Operator UI, status toggle, schedule detail | M3 |
| S4 | 9–10 | 18 | Public search, policy, rate limits | M4 |
| S5 | 11–12 | 21 | Booking creation, checkout, passenger history | M5 |
| S6 | 13–14 | 21 | Payment session, bookings dashboard, admin users | M6 |
| S7 | 15–16 | 21 | IPN verification, allocation, tickets, refund ledger | M7 |
| S8 | 17–18 | 21 | Confirmation UI, oversight, refund queue | M8 |
| S9 | 19–20 | 16 | Admin back office, failure handling, seeds | M9 |
| S10 | 21–22 | 13 | Manual QA, production deploy, runbook | M10 |
| Buffer | 23–26 | — | Defect fixes, decision unblocking, rework | Release |

**Nominal duration:** 22 weeks of planned work + 2–4 weeks contingency = **24–26 weeks part-time**.

---

## 3. Milestones and exit criteria

| ID | Milestone | End of | Exit criteria | Evidence |
|---|---|---|---|---|
| M1 | Walking skeleton | S0 | Preview serves both apps; DB health green; invalid document rejected; CI blocks a type error | Preview URL, health output, CI run |
| M2 | Identity complete | S1 | Three roles route correctly; deactivated cookie fails; admin cannot self-register | Auth AC pass record |
| M3 | Inventory complete | S3 | Operator creates, edits, lists, and deactivates own schedules; cross-operator access denied; a visitor can open schedule detail with advisory availability | Operator and visitor walkthrough |
| M4 | Public discovery | S4 | Visitor searches without login; exact route/date; sold-out disabled; no hold copy | Search walkthrough |
| M5 | Booking intent | S5 | Booking created with travellers; `seatsSold` unchanged; no ticket | API + DB evidence |
| M6 | Payment start | S6 | Sandbox session for exact total; deactivation immediate | Gateway URL, admin check |
| M7 | Verified confirmation | S7 | Valid IPN confirms once with unique seats; duplicate IPN is a no-op; mismatch never confirms; full train creates a refund row | Eight-check record, repeated race |
| M8 | Paid loop demoable | S8 | Confirmation screen and tickets; refund queue resolves with evidence | End-to-end demo |
| M9 | Operational readiness | S9 | Admin operates without DB access; outage drills recorded; seed repeatable | Back-office walkthrough, drill log |
| M10 | MVP release (sandbox) | S10 | AC §11 gate; deployed sandbox payment confirmed; runbook complete | Release checklist |

---

## 4. Critical path

```mermaid
flowchart LR
    S0[S0 Foundation] --> S1[S1 Identity]
    S1 --> S2[S2 Inventory API]
    S2 --> S3[S3 Operator UI]
    S3 --> S4[S4 Discovery]
    S4 --> S5[S5 Booking]
    S5 --> S6[S6 Payment start]
    S6 --> S7[S7 Verified confirmation]
    S7 --> S8[S8 Confirmation UX]
    S8 --> S9[S9 Back office]
    S9 --> S10[S10 Release]
```

**Longest dependency chain:**

`US-01-03 DB` → `US-02-01 Register` → `US-02-03 RBAC` → `US-03-02 Schedule` → `US-04-01 Search` → `US-05-01 Booking` → `US-06-01 Payment session` → `US-06-02 IPN` → `US-06-03 Allocation` → `US-06-04 Confirmation` → `US-08-04 Manual QA` → `US-09-02 Deploy`.

**Consequences:**

- Any delay in S0 or S1 shifts every later sprint; there is no parallel team to absorb it.
- S7 cannot be pulled earlier: it needs a working booking, a provider session, and transaction support.
- Admin UI and documentation can overlap, but they do not shorten the critical path.
- Release is gated by S7, not by the number of screens completed.

---

## 5. Where time actually goes

| Activity | Allocation | Notes |
|---|---|---|
| Feature build | ~70% | Stories and tasks in `10` |
| Manual verification | ~15% | Included in story points; not a separate sprint |
| Integration checks | ~5% | End of S3, S5, S7, S8 |
| Review and documentation | ~5% | Sprint review, contract updates |
| Deployment preparation | ~5% | S0 previews, S9 seed, S10 production |

### 5.1 Integration checkpoints

| Checkpoint | After | What must integrate |
|---|---|---|
| IC-1 | S3 | Auth → operator UI → schedule API → occupancy |
| IC-2 | S5 | Search → checkout → booking API → passenger history |
| IC-3 | S7 | Booking → payment session → IPN → allocation → tickets |
| IC-4 | S8 | Confirmation UI → refund queue → admin oversight |
| IC-5 | S10 | All of the above on the deployed build |

Each checkpoint includes the eight money/seat checks where relevant, plus a mobile 360 px pass.

### 5.2 Testing and review time

- Every sprint ends with a **30–60 minute review** against its AC references.
- The **eight money/seat checks** run at S7, S8, and S10.
- S10 reserves the full 5-point QA story for a P0 acceptance walk; it is not reduced to a smoke test.
- The buffer is for defects, not new features.

### 5.3 Deployment preparation

| Stage | Sprint | Work |
|---|---|---|
| Preview pipeline | S0 | Vercel projects, preview envs, `/api` proxy, CI |
| Credential readiness | S5–S6 | SSLCommerz sandbox credentials and IPN URL; production Atlas/Vercel projects created (database provisioned in S9) |
| Seed and bootstrap | S9 | Deterministic data, admin bootstrap |
| Production release | S10 | Production envs, live sandbox payment, runbook, rollback |

---

## 6. Scenario ranges

Because team size and hours are not approved, the timeline is presented as scenarios, not a commitment.

| Scenario | Capacity assumption | Sprints | Relative duration | Confidence |
|---|---|---|---|---|
| Part-time, expected | 20–25 h/week, 18–21 pts | 11 + 1–2 buffer | 24–26 weeks | Medium |
| Part-time, slower | 15 h/week, 14–16 pts | 13–14 + 1–2 buffer | 28–32 weeks | Low–medium |
| Full-time, focused | 40 h/week, 30–35 pts | 7–8 + 1 buffer | 16–18 weeks | Medium |
| Learning-heavy | First full-stack project | Add 20–30% | 29–34 weeks part-time | Low |

Scenario sprint counts assume the same 206 points are **re-packed into larger or smaller sprints**; the S0–S10 sequence is the baseline for the expected part-time case, not a fixed structure for every scenario.

**What changes the estimate most:**

1. First-time Atlas, Vercel, and SSLCommerz setup.
2. Debugging the IPN/allocation race.
3. Rebuilding the superseded hold/countdown UI states.
4. Manual regression without an automated suite.
5. Unresolved decisions `G-07`/`G-13` forcing payment rework.

---

## 7. Contingency and triggers

| Trigger | Response | Timeline effect |
|---|---|---|
| Atlas/Vercel unavailable in S0 | Block S0; do not substitute the stack | +1 sprint |
| SSLCommerz credentials late | Finish `US-05-04`/`US-07-01`; carry `US-06-01` | +1 sprint |
| S7 race test fails | Freeze feature work; fix allocation first | +1–2 weeks |
| Velocity below 16 for two sprints | Move Should Have to buffer; protect S7 | +2–4 weeks |
| `G-07`/`G-13` unresolved by S7 | Stop payment work; escalate | Release blocked |
| Admin UI overruns | Ship users/bookings/refunds; defer stations | Absorbed by buffer |
| Manual QA finds a P0 defect | Fix before deploy; no conditional release | +1–2 weeks |

**Do not** compress S7, skip the eight-check pass, or ship with an open money-handling gap to protect a date. No date has been approved.

---

## 8. Timeline assumptions requiring approval

| ID | Assumption | Needed from |
|---|---|---|
| T-P-01 | One developer, part-time 20–25 h/week | Stakeholder |
| T-P-02 | 2-week sprints and 18–21 point velocity | Stakeholder |
| T-P-03 | 24–26 week relative duration is acceptable | Stakeholder |
| T-P-04 | Sandbox payments and a demo release are sufficient | Stakeholder |
| T-P-05 | No fixed launch date exists | Stakeholder |
| T-P-06 | Manual verification is acceptable for MVP | Stakeholder |

If any assumption is rejected, recalculate from §6 rather than editing individual sprint estimates.
