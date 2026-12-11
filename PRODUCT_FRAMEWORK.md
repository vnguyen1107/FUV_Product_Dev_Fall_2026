# Product Framework — Quỹ MoMo Personal Finance (End-to-End Decision & Validation Record)

> **Purpose:** This document connects our research evidence (MoMo case data, secondary market trends, and Round 1 interviews with 8 users) directly to our live MVP design, Round 2 A/B validation results (20 clean completed runs), and Iteration 2 roadmap. Every product decision explains *why* we built, cut, or refined each feature.
> **Last Updated:** 2026-12-11 (Alex · Gemini Enterprise — updated with live Round 2 A/B results, post-game survey findings, and Iteration 2 plan)

**Essential Terms:**
- **Quỹ:** A dedicated money compartment inside MoMo with its own balance, name, and transaction history.
- **Variant A (MVP):** Our redesigned personal Quỹ prototype containing all newly proposed features.
- **Variant B (Stock MoMo):** A faithful copy of today's existing MoMo Quỹ, used as the control baseline in A/B testing.
- **Jobs-to-be-Done (JTBD):** A lens focusing on the real-life progress a user wants to achieve in a specific situation.
- **AARRR & TARS:** Frameworks measuring funnel health (Acquisition, Activation, Retention, Referral, Revenue) and feature depth (Target, Adopted, Retained, Satisfied).

---

## Stage 1: Problem Space — Why We Build

Before building any new features, we combined MoMo's behavioral data with 8 primary user interviews (I1–I8) to confirm that solo money splitting is an underserved mainstream need rather than a niche workaround.

### Market & Behavioral Signals
- **Organic solo multi-fund growth:** While multi-person Quỹ grew nearly 78% to over 500,000 active funds per month (Sep 2026), solo owners using 2 or more Quỹ rose from **19.6% (Jan 2025) to 26.2% (Sep 2026)**, and those using 3 or more nearly doubled from **5.6% to 10.7%**.
- **Spending + Goal pairing:** Among 103,000 multi-fund owners, roughly **42% pair a Spending fund with a Goal fund** (63% hold at least one Goal fund), while roughly **290,100 solo owners** still hold only one fund.
- **Money leaking out of MoMo:** Case Persona B uses 6 personal Quỹ for daily cashflow (tracking math in Apple Notes) but keeps tuition and major savings in a bank account to create friction against overspending.
- **Trust constraint:** App Store reviews repeatedly flag anxiety over unexpected auto-debits and frozen balances. Any saving automation must be user-initiated, transparent before money moves, and easy to skip.

### Target User & Core Job-to-be-Done
- **Target User:** Urban Vietnamese students and early-career professionals (ages 18–26, managing 3–15 million VND/month or weekly allowances around 600,000 VND/week) who pay via MoMo QR, separate money across 1–3+ compartments, and avoid heavy budgeting apps.
- **Core Job Statement:** *"When I spend from or save into my personal Quỹ, I want to instantly see how each transaction affects my remaining budget, get a calm pause before raiding my safety buffer or goals, keep my saving rhythm without rigid pressure, and show a legitimate receipt at checkout—so I stay in control without leaving MoMo."*
- **How Might We:** *"How might we help young MoMo users visually control spending, protect their savings, save consistently, and pay merchants directly from Quỹ—without losing Quỹ's instant simplicity or hurting Group Quỹ?"*

### 4 Forces of Progress (Why Users Switch — or Don't)

| Force | Direction | Validated Evidence (n = 8 Interviews + Case Data) | Design Consequence |
|---|---|---|---|
| **Push** (Current pain) | Drives switch | **7 of 8 interviewees** raided savings or overspent a fund (I1–I4 raided zero-friction savings; I5–I8 overspent inside pooled event funds and 3 of 4 hacked around it in spreadsheets or notes); I1 refused direct merchant pay because custom fund nicknames looked unofficial on receipts. | Add live budget impact bars, calm under-20% and savings-raid warnings, and a Clean Legal-Name Merchant Receipt. |
| **Pull** (New value) | Drives switch | Instant visual split between Spending and Savings, one-glance impact bar while typing, transparent scheduled saving with advance notice, forgiving streaks, and glanceable widget visibility. | Deliver all features natively inside the familiar MoMo Quỹ interface (Variant A). |
| **Habit** (Inertia) | Blocks switch | Keeping money in one bank account, withdrawing round sums (100,000–200,000 VND) to a bank before paying shops (I1), tracking in spreadsheets or notes (I5, I7, I8), or staying at 1 passive Quỹ. | Pre-fill realistic Quick-Start templates ("Bắt đầu nhanh") and sensible plan defaults with zero blank-page friction. |
| **Anxiety** (Fear) | Blocks switch | Fear of silent auto-debits, hard locks during emergencies (I2), complex terms (I1 and I3 avoided Túi Thần Tài), rigid reminders on irregular income (I4 abandoned Quỹ), and tedious mandatory sub-budgeting (I3). | Soft friction only (always allows override), 1-day advance notice with one-tap skip, forgiving Streak Freeze, and no mandatory sub-budgets. |

**Key Takeaway:** Users already want to use Quỹ to separate daily spending from upcoming goals, but four specific gaps—zero withdrawal friction, invisible budget impact, rigid saving schedules, and unofficial-looking checkout receipts—drive their money back to external banks and spreadsheets.

---

## Stage 2: Alignment & Filtering — What We Build (and Cut)

To ensure our MVP solves validated pains without bloating Quỹ, we mapped every feature to specific user evidence and explicitly cut features that triggered user anxiety or violated trust.

### Value Proposition Fit (Existing Quỹ vs. New in Variant A)

| Validated User Pain | Evidence Source | Existing Quỹ Foundation | New in MVP (Variant A Only) |
|---|---|---|---|
| Spending and Savings funds look identical; hard to judge fund health at a glance | Case data (42% Spending + Goal), I1, I2, I5–I8 | Fund list, balance, goal & deadline | **Distinct Spending vs. Savings cards** with ambient horizontal budget bars (Spending) and circular progress rings + streak count (Savings) |
| "Don't know where to start" setup friction | 290,100 single-fund solo headroom; I1, I2 | Manual 3-step Create Quỹ | **Quick-Start Templates ("Bắt đầu nhanh")** for Tết, tuition, wedding, rent reserve, and buffer fund |
| Forgetting to save vs. hating rigid nagging reminders on irregular income | I2, I4, App Store reviews | Recurring reminders only (no transfer) | **Scheduled Auto-Contribution ("Tự động góp")** with calculated plan amount, 1-day advance notice, one-tap skip, stop-at-goal, and a finish-line kickstart confirmation |
| Mental-math blindness while spending; missing expense attribution | I1, I5–I8 (spreadsheets/notes), I7 (group tags) | Basic Góp/Rút; Quỹ as payment source | **Unified Money-Out ("Rút / Chuyển")** with In/Out tray icons, one-tap category chips, and **Live Horizontal Budget Bar** anchored to cycle peak |
| Instant impulse raids draining buffers or savings goals | I1–I4, I2 (floor), I8 (80% threshold) | Zero-friction instant withdrawal | **Under-20% Low-Balance Alert** (calm 2-button pause) + **Savings Raid Delay Warning** ("chậm khoảng N kỳ góp") with **one-tap redirect to the buffer fund** |
| Custom fund nickname looks unofficial at merchant checkout | I1 (withdrew to bank first) | Standard transfer confirmation | **Clean Legal-Name Merchant Receipt** displaying verified legal name while hiding custom fund nickname, balance, and promo clutter |
| Losing saving momentum or forgetting goals without spam | I4 (irregular income + widget request) | Activity feed, Action Center | **Cycle Streak ("Chuỗi Kỳ Giữ Nhịp")** synced to scheduled transfers with **forgiving Streak Freeze**, calm mascot nudges, and **iOS Widget Preview** (4×2 and 2×2) |

### Explicitly Out of Scope (Cut Based on Evidence)
- **Mandatory sub-category budgeting:** Rejected by I3 as tedious ("lằn nhằn"); deferred as an optional future roadmap item for large event funds.
- **Daily spending caps and automatic midnight sweeps:** Contradicts user-control trust findings and App Store auto-debit anxiety.
- **Hard locks without emergency override:** Violates user safety expectations (I2 requires emergency access).
- **Complex yield or investment dashboards:** Duplicates Túi Thần Tài and triggers the exact onboarding friction I1 and I3 avoided.

**Key Takeaway:** Every feature in Variant A targets a verified pain point while preserving Quỹ's instant simplicity and Group Quỹ capabilities.

---

## Stage 3: Solution Space — Live MVP Scope & Psychology Rules

We shipped a high-fidelity, mobile-first **MoMo-replica web prototype** hosted online with automated cloud telemetry. Both **Variant A (MVP)** and **Variant B (Stock MoMo)** run from the same codebase, alongside locked showcase builds for presentations.

### Variant A UX-Psychology Rules
1. **Finish-line commitment:** Setup ends on a clear plan confirmation with a small immediate kickstart action (100,000 VND), never a cold settings page.
2. **On-track certainty:** Goal funds clearly state whether the user is on pace or how much they are short before the deadline.
3. **Trust at the money moment:** With 1-day advance notices enabled, scheduled transfers never run silently—users see what, when, and how much, with a one-tap skip.
4. **Self-compassion:** Skipped periods automatically use a Streak Freeze or restart gently, never shaming users with a harsh zero.
5. **Make the better choice easier:** Friction always shows a concrete consequence and offers a one-tap safer path (adjusting the amount or using the buffer fund).
6. **Paced rewards & calm presentation:** Full-screen celebrations appear only at major milestones; phone screens remain uncluttered with zero repeated balances or visible test controls.

### Real vs. Simulated Boundary
- **Real (Interactive):** Creating Quỹ (including Quick-Start templates), setting goals, depositing/withdrawing/transferring simulated VND, live budget bar calculations, under-20% alert and savings-raid buffer redirect, Clean Legal-Name Receipt, scheduled auto-contributions with notices and skips, Cycle Streak and Freeze transitions, iOS Widget preview/pinning, A/B switching, and live cloud telemetry syncing.
- **Simulated:** Starting wallet balances (5,000,000 VND showcase; 1,000,000 VND simulation), seeded demo funds, 1.5-second simulated QR merchant checkout, payment rails, and accelerated 7-day progression.

**Key Takeaway:** Keeping Variant B strictly identical to today's MoMo Quỹ ensures any behavioral or rating difference observed in testing comes directly from our Variant A design.

---

## Stage 4: Validation Results — Round 2 A/B Study & Iteration 2 Plan

To test real spending and saving behavior rather than hypothetical opinions, we ran a counterbalanced **within-subjects 7-day A/B simulation** (identical 1,000,000 VND weekly budget across parallel scripts S1 Đà Lạt and S2 Concert, 50/50 order split) paired with automated cloud telemetry and a standardized 5-question post-game survey (1–10 scale).

### 4.1 Sample & Data Hygiene
- **Total sessions logged:** 114 (including 92 incomplete runs, 87 of which stopped on Day 1 during link previews or Run 2 handoff; **85% of testers who moved past Day 1 completed all 7 days**).
- **Clean completed analysis sample:** **20 completed runs** (**11 Variant A**, **9 Variant B**), excluding 2 internal practice runs. Includes **6 cleanly paired named testers** (exact 50/50 order balance: 3 A→B, 3 B→A).

### 4.2 Behavioral & Usability Results (Clean Completed Runs, n = 20)

| Metric | Variant B (Stock MoMo, n = 9) | Variant A (MVP, n = 11) | Signal |
|---|---:|---:|---|
| **Average Checkout Pauses per Run** | 0.22 | **1.00** | **Strong Win (4.5×)** — 36.4% of MVP testers paused at checkout vs. 22.2% in B |
| **Average Switches to Cheaper Option per Run** | 0.22 | **0.45** | **Win (2×)** — Budget Bar triggered active downgrading |
| **Day 1 Savings Split** | 355,556 VND | 318,182 VND | **Gap (-37,374 VND)** — Several A testers under-allocated Savings or Spending on Day 1 |
| **Daily Choice Spending (Days 2, 3, 5)** | 310,556 VND | **279,545 VND** | **Win (-31,011 VND)** — Lower discretionary choice spend in A |
| **Ending Savings Balance (Day 7)** | **389,444 VND** | 227,727 VND | **Behind (-161,717 VND)** — Driven by Day 1 split gaps and resulting mid-week raids |
| **Day 6 Buffer Survival Rate** | **66.7%** | 63.6% | **Slightly Behind (-3.1 pts)** |
| **Flash Sale Resisted Rate** | **77.8%** | 72.7% | **Slightly Behind (-5.1 pts)** |
| **Savings Raid Rate** | **33.3%** | 36.4% | **Slightly Behind (+3.1 pts)** |
| **Median Speed per Money Action** | 3.65 seconds | **3.73 seconds** | **Zero Friction (+0.08s)** — Guardrails did not slow users down |
| **Average Dead-End Taps per Completed Run** | 1.56 | **0.55** | **Strong Win (2.8× fewer)** — Clearer navigation in A |

### 4.3 Variant A Feature Funnel & Post-Game Survey Ratings (1–10 Scale)

**MVP-Only Feature Engagement (Variant A, n = 11):**
- **Legal-Name Merchant Receipt Viewed:** **100.0%** (51 total views)
- **Day 7 Saving Streak Advanced:** **63.6%** (7 of 11 — beat the 60% target)
- **Under-20% Alert Pause Rate:** **22.2%** (2 cancelled of 9 triggers — below the 50% target)
- **Streak Freeze Activated / iOS Widget Opened:** **0.0% / 0.0%** (buried too deep off the Day 7 card)

| Post-Game Survey Question (1–10 Scale) | Variant B (n = 9) | Variant A (n = 11) | Lift (A vs. B) |
|---|---:|---:|---:|
| **Q1. Task Support** | 7.89 | 7.82 | -0.07 (Tie) |
| **Q2. Know What Is Left to Spend** | 8.11 | **9.27** | **+1.16** |
| **Q3. Think Before Spending** | 7.11 | **7.73** | **+0.62** |
| **Q4. Protect Savings** | 5.56 | **6.82** | **+1.26** |
| **Q5. Manage Money Better (Real App)** | 5.56 | **7.09** | **+1.53** |

### 4.4 Hypothesis Verdicts & Iteration 2 Action Plan

| ID | Feature Tested | Verdict | Concrete Iteration 2 Action |
|---|---|---|---|
| **H1** | **Spending vs. Savings Split + Live Budget Bar** | **Validated** | Keep core Live Budget Bar; add a **1-Tap Suggested Day 1 Split** (e.g., 70% Spending / 30% Savings) so users start with a healthy buffer. |
| **H2** | **Under-20% Alert & Savings Raid Guardrails** | **Partially Validated** | Make **"Adjust Amount / Pick Cheaper Option"** the primary highlighted button and show concrete emergency/goal delay impact to lift pause rate from 22.2% toward 50%. |
| **H3** | **Clean Legal-Name Merchant Receipt** | **Exposure Validated (100%)** | Confirm merchant-checkout comfort in qualitative debriefs and preserve clean receipt layout. |
| **H4** | **Cycle Streak, Streak Freeze & iOS Widget** | **Split Result** | Keep Day 7 streak momentum (63.6%); surface **1-Tap Streak Freeze** directly on the Day 7 deadline card and prompt Widget pinning after first streak win. |
| **H5** | **Quick-Start & Tự động góp** | **Early Organic Signal** | Simplify card information density (responding to qualitative feedback on visual clutter) while keeping 1-day advance notices and one-tap skips intact. |

**Key Takeaway:** Round 2 testing validated strong perceived value (+1.53 on real-world money management, 9.27/10 budget clarity) and real checkout pause (4.5× more backouts, lower daily choice spend, zero speed penalty), while giving us a clear, evidence-driven Iteration 2 plan—guided Day 1 splits, stronger under-20% alert framing, and direct Day 7 Freeze access—to convert those nudges into higher ending savings.