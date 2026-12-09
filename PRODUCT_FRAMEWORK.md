# Product Framework — Quỹ MoMo Personal Finance (Decision Reference)

> **Purpose:** This document connects our research evidence (MoMo case data, secondary market trends, and Round 1 interviews with 8 users) directly to our live MVP design, scope boundaries, and A/B validation plan. Every section explains *why* we built or cut each feature.
> **Last Updated:** 2026-12-09 (Alex · Gemini Enterprise — synced with live Vercel + Convex MVP build)

**Essential Terms:**
- **Quỹ:** A dedicated money compartment inside MoMo with its own balance, name, and history.
- **Variant A (MVP):** Our redesigned personal Quỹ prototype containing all newly proposed features.
- **Variant B (Control):** A faithful copy of today's existing MoMo Quỹ, used as the baseline in A/B testing.
- **JTBD (Jobs-to-be-Done):** A lens focusing on the real-life progress a user wants to achieve in a specific situation.
- **AARRR & TARS:** Frameworks measuring funnel health (Acquisition, Activation, Retention, Referral, Revenue) and feature depth (Target, Adopted, Retained, Satisfied).

---

## Stage 1: Problem Space — Why We Build

Before building any new features, we combined MoMo's behavioral data with 8 primary user interviews (I1–I8) to confirm that solo money splitting is an underserved mainstream need rather than a niche workaround.

### Market & Behavioral Signals
- **Organic solo multi-fund growth:** While multi-person Quỹ grew nearly 78% to over 500,000 active funds per month (Sep 2026), solo owners using 2 or more Quỹ rose from **19.6% (Jan 2025) to 26.2% (Sep 2026)**, and those using 3 or more nearly doubled from **5.6% to 10.7%**.
- **Spending + Goal pairing:** Among 103,000 multi-fund owners, **~42% pair a Spending fund with a Goal fund** (~63% hold at least one Goal fund), while roughly **290,100 solo owners** still hold only one fund.
- **Money leaking out of MoMo:** Case Persona B uses 6 personal Quỹ for daily cashflow (tracking math in Apple Notes) but keeps tuition and major savings in a bank account to create friction against overspending.
- **Trust constraint:** App Store reviews repeatedly flag anxiety over unexpected auto-debits and frozen balances. Any saving automation must be user-initiated, transparent before money moves, and easy to skip.

### Target User & Core Job-to-be-Done
- **Target User:** Urban Vietnamese students and early-career professionals (ages 18–26, managing 3–15 million VND/month or weekly allowances around 600,000 VND/week) who pay via MoMo QR, separate money across 1–3+ compartments, and avoid heavy budgeting apps.
- **Core Job Statement:** *"When I spend from or save into my personal Quỹ, I want to instantly see how each transaction affects my remaining budget, get a calm pause before raiding my safety buffer or goals, keep my saving rhythm without rigid pressure, and show a legitimate receipt at checkout—so I stay in control without leaving MoMo."*
- **How Might We:** *"How might we help young MoMo users visually control spending, protect their savings, save consistently, and pay merchants directly from Quỹ—without losing Quỹ's instant simplicity or hurting Group Quỹ?"*

### 4 Forces of Progress (Why Users Switch — or Don't)

| Force | Direction | Validated Evidence (n = 8 Interviews + Case Data) | Design Consequence |
|---|---|---|---|
| **Push** (Current pain) | Drives switch | **7 of 8 interviewees** raided savings or overspent a fund (I1–I4 raided zero-friction savings; I5–I8 overspent inside pooled event funds and 3 of 4 hacked around it in Google Sheets / Phone Notes); I1 refused direct merchant pay because custom fund nicknames looked fake on receipts. | Add live budget impact bars, calm under-20% and savings-raid warnings, and a Clean Legal-Name Merchant Receipt. |
| **Pull** (New value) | Drives switch | Instant visual split between Spending and Savings, 1-glance impact bar while typing, transparent scheduled saving with advance notice, forgiving streaks, and glanceable widget visibility. | Deliver all features natively inside the familiar MoMo Quỹ interface (Variant A). |
| **Habit** (Inertia) | Blocks switch | Keeping money in one bank account, withdrawing round sums (100k–200k VND) to bank before paying shops (I1), tracking in Sheets/Notes (I5, I7, I8), or staying at 1 passive Quỹ. | Pre-fill realistic Quick-Start templates ("Bắt đầu nhanh") and sensible plan defaults with zero blank-page friction. |
| **Anxiety** (Fear) | Blocks switch | Fear of silent auto-debits, hard locks during emergencies (I2), complex terms (I1/I3 avoided Túi Thần Tài), rigid reminders on irregular income (I4 abandoned Quỹ), and tedious mandatory sub-budgeting (I3). | Soft friction only (always allows override), 1-day advance notice with one-tap skip, forgiving Streak Freeze, and no mandatory sub-budgets. |

**Key Takeaway:** Users already want to use Quỹ to separate daily spending from upcoming goals, but four specific gaps—zero withdrawal friction, invisible budget impact, rigid saving schedules, and unofficial-looking checkout receipts—drive their money back to external banks and spreadsheets.

---

## Stage 2: Alignment & Filtering — What We Build (and Cut)

To ensure our MVP solves validated pains without bloating Quỹ, we mapped every feature to specific user evidence and explicitly cut features that triggered user anxiety or violated trust.

### Value Proposition Fit (Existing Quỹ vs. New in Variant A)

| Validated User Pain | Evidence Source | Existing Quỹ Foundation | New in MVP (Variant A Only) |
|---|---|---|---|
| Spending and Savings funds look identical; hard to judge fund health at a glance | Case data (~42% Spending + Goal), I1, I2, I5–I8 | Fund list, balance, goal & deadline | **Distinct Spending vs. Savings cards** with ambient horizontal budget bars (Spending) and circular progress rings + streak count (Savings) |
| "Don't know where to start" setup friction | 290,100 1-fund solo headroom; I1, I2 | Manual 3-step Create Quỹ | **Quick-Start Templates ("Bắt đầu nhanh")** for Tết, tuition, wedding, rent reserve, and buffer fund |
| Forgetting to save vs. hating rigid nagging reminders on irregular income | I2, I4, App Store reviews | Recurring reminders only (no transfer) | **Scheduled Auto-Contribution ("Tự động góp")** with calculated plan amount, 1-day advance notice, one-tap skip, stop-at-goal, and a **Plan Ready** kickstart confirmation |
| Mental-math blindness while spending; missing expense attribution | I1, I5–I8 (Sheets/Notes), I7 (group tags) | Basic Góp/Rút; Quỹ as payment source | **Unified Money-Out ("Rút / Chuyển")** with In/Out tray icons, 1-tap category chips, and **Live Horizontal Budget Bar** anchored to cycle peak |
| Instant impulse raids draining buffers or savings goals | I1–I4, I2 (floor), I8 (80% threshold) | Zero-friction instant withdrawal | **Under-20% Low-Balance Alert** (calm 2-button pause) + **Savings Raid Delay Warning** ("chậm khoảng N kỳ góp") with **1-tap redirect to the buffer fund** |
| Custom fund nickname looks fake at merchant checkout | I1 (withdrew to bank first) | Standard transfer confirmation | **Clean Legal-Name Merchant Receipt** displaying verified legal name while hiding custom fund nickname, balance, and promo clutter |
| Losing saving momentum or forgetting goals without spam | I4 (irregular income + widget request) | Activity feed, Action Center | **Cycle Streak ("Chuỗi Kỳ Giữ Nhịp")** synced to scheduled transfers with **forgiving Streak Freeze**, calm mascot nudges, and **iOS Widget Preview** (4×2 and 2×2) |

### Explicitly Out of Scope (Cut Based on Evidence)
- **Mandatory sub-category budgeting:** Rejected by I3 as tedious ("lằn nhằn"); deferred as an optional future roadmap item for large event funds.
- **Daily spending caps and 23:59 auto-sweeps:** Contradicts user-control trust findings and App Store auto-debit anxiety.
- **Hard locks without emergency override:** Violates user safety expectations (I2 requires emergency access).
- **Complex yield or investment dashboards:** Duplicates Túi Thần Tài and triggers the exact onboarding friction I1 and I3 avoided.

**Key Takeaway:** Every feature in Variant A targets a verified pain point while preserving Quỹ's instant simplicity and Group Quỹ capabilities.

---

## Stage 3: Solution Space — Live MVP Scope & Psychology Rules

We shipped a high-fidelity, mobile-first **MoMo-replica web prototype** hosted on Vercel with Convex telemetry. Both **Variant A (MVP)** and **Variant B (Control)** run from the same codebase, alongside locked showcase builds (`/mvp` and `/goc`) for presentations.

### Variant A UX-Psychology Rules
1. **Finish-line commitment:** Setup ends on a clear plan confirmation with a small immediate kickstart action (100,000 VND), never a cold settings page.
2. **On-track certainty:** Goal funds clearly state whether the user is on pace or how much they are short before the deadline.
3. **Trust at the money moment:** With 1-day advance notices enabled, scheduled transfers never run silently—users see what, when, and how much, with one-tap skip.
4. **Self-compassion:** Skipped periods automatically use a Streak Freeze or restart gently, never shaming users with a harsh "0".
5. **Make the better choice easier:** Friction always shows a concrete consequence and offers a one-tap safer path (adjusting the amount or using the buffer fund).
6. **Paced rewards & calm presentation:** Full-screen celebrations appear only at major milestones; phone screens remain uncluttered with zero repeated balances or visible test controls.

### Real vs. Simulated Boundary
- **Real (Interactive):** Creating Quỹ (including Quick-Start templates), setting goals, depositing/withdrawing/transferring simulated VND, live budget bar calculations, under-20% alert and savings-raid buffer redirect, Clean Legal-Name Receipt, Tự động góp schedules/notices/skips, Cycle Streak + Freeze transitions, iOS Widget preview/pinning, A/B switching, and live Convex telemetry syncing.
- **Simulated:** Starting wallet balances (5,000,000 VND showcase; 1,000,000 VND simulation), seeded demo funds, 1.5-second simulated QR merchant checkout, payment rails, and demo triggers for advancing scheduled runs or streak states.

**Key Takeaway:** Keeping Variant B strictly identical to today's MoMo Quỹ ensures any behavioral difference observed in testing comes directly from our Variant A design.

---

## Stage 4: Validation — A/B Simulation, Hypotheses & Metrics

To test real spending and saving behavior rather than hypothetical opinions, we built an opt-in **within-subjects 7-day A/B simulation (`?sim=1`)** paired with automated session logging and a 3-minute qualitative debrief.

### Test Protocol & Bias Controls
- **Sample:** 10–15 target users (ages 18–26), including 2–3 Round 1 interviewees and fresh participants.
- **Within-Subjects Parallel Scripts:** Each tester plays both Variant B (**Script S1: Đà Lạt**) and Variant A (**Script S2: Concert**) on an identical 1,000,000 VND weekly budget with matching financial pressures (Day 1 salary split, tiered choices on Days 2/3/5, a 20-second -45% Flash Sale on Day 4, a 150,000 VND emergency on Day 6, and a Day 7 streak deadline).
- **50/50 Order Counterbalancing:** Half of testers start on Variant B then play A; half start on Variant A then play B. Run order (`runOrder`) is logged automatically to verify order effects.
- **Automated Telemetry & Consent:** Recording starts only after the tester sees the recording notice (`?sim=1` start screen or tester ID). Snapshots sync to Convex every 3 seconds and via `sendBeacon` on tab close/hide, exporting to `sessions.csv` (44 summary columns per session) and `events.csv` (full raw event log).
- **Qualitative Debrief:** 3-minute post-game interview covering clarity, trust, receipt comfort, and a **Feedback Capture Grid** (Likes, Criticisms, Questions, Ideas), plus an optional 2-minute walkthrough of Quick-Start and Tự động góp.

### Locked Hypotheses & Pre-Test Success Criteria (AARRR + TARS)

| ID | Feature Tested | Hypothesis Statement | Metric (AARRR / TARS) | Pre-Test Success Threshold (A vs. B) |
|---|---|---|---|---|
| **H1** | **Spending vs. Savings Split + Live Budget Bar** | Visually separating Spending from Savings and showing live budget impact while typing leads users to pick more sustainable spending tiers without slowing them down. | Activation & Control (Adopted) | Lower average choice tier (`avgChoiceRank`) and total choice spend in A vs. B; **>= 40%** of Variant A testers downgrade or self-adjust at least once; faster or equal median action time. |
| **H2** | **Under-20% Alert & Savings Raid Guardrails** | Calm soft-friction pauses reduce impulse spending during the 20-second Flash Sale and protect the spending buffer through Day 6 without hurting trust. | Retention & Protection (Satisfied) | Higher Day 6 buffer survival (`bufferSurvivedDay6`) and lower savings raid rate (`savingsRaided`) in A vs. B; **>= 50%** cancel or downgrade when the under-20% alert fires; Trust >= 4.2/5. |
| **H3** | **Clean Legal-Name Merchant Receipt** | Showing a verified legal name and hiding custom fund nicknames removes checkout embarrassment and increases willingness to pay merchants directly from Quỹ. | Revenue / Direct Pay (Satisfied) | **>= 70%** of testers report comfort showing the Variant A receipt directly to a cashier (rather than withdrawing to a bank first) in debrief, alongside receipt view logs. |
| **H4** | **Cycle Streak, Streak Freeze & iOS Widget** | A forgiving Cycle Streak (with Freeze) and glanceable widget motivate Day 7 saving follow-through without feeling annoying or gimmicky. | Retention & Habit (Retained) | **>= 60%** of Variant A testers quick-contribute or activate Streak Freeze on Day 7; **<= 20%** rate the streak/widget as distracting or cheesy in debrief. |
| **H5** | **Quick-Start & Tự động góp (Post-Game Check)** | Pre-filled templates and transparent scheduled transfers with 1-day advance notice reduce setup friction while preserving user trust. | Activation & Trust (Adopted) | Evaluated in 2-minute post-game walkthrough (logged in `events.csv`); **>= 80%** understand the advance notice and one-tap skip without guidance. |

**Key Takeaway:** Locking these five hypotheses and thresholds before testing gives us a rigorous, unbiased benchmark to decide what to keep, refine, or pivot in Iteration 2.