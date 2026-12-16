## Executive Summary

**Tiền nào việc nấy.** MoMo's **Quỹ** was built for shared group expenses (*Quỹ nhóm*), yet solo users are already repurposing it as personal money envelopes: **26.2%** of solo Quỹ owners now hold two or more funds (up from 19.6%), while **~290,100 single-fund owners** remain stuck at one fund. Our 8 primary user interviews and secondary market research show that urban Vietnamese youth (ages 18–26) still move big upcoming reserves—Tết, tuition, weddings, and rent—to external banks because today's Quỹ offers no setup guidance, shows no budget impact at checkout, makes impulse withdrawals effortless, and displays custom fund nicknames on shop receipts.

- **Product Proposal (Section 1):** Layer seven lightweight personal money-management capabilities onto MoMo's existing Quỹ wallet and QR payment infrastructure—keeping *Quỹ nhóm* 100% untouched and staying compliant with Circular 40/2024/TT-NHNN.
- **Minimum Viable Product (Section 2):** A live, mobile-first MoMo prototype led by three core moments: **Bắt đầu nhanh** (pick an upcoming expense, the app calculates the per-payday plan), **Tự động góp** (opt-in recurring saving with a 1-day advance notice and 1-tap skip), and **Khoan đã nè!** (live checkout budget bar, low-balance pop-up, and goal-delay warnings)—paired with a Clean Legal-Name Receipt and forgiving **Chuỗi** streaks.
- **Two-Round A/B Validation (Section 3):** Testers played today's Stock MoMo (Variant B) and our MVP (Variant A) back-to-back inside interactive money-management games, logging **42 completed runs** across two rounds. Variant A outscored Stock MoMo on **all 12 survey questions** (1–10 scale, where 10 is best):
  - **MVP 1 (n = 14 testers):** Drove **2.6× more checkout pauses** and **2.1× more switches to cheaper options**, scoring **7.29 vs. 5.75** (+1.54) on real-world money management usefulness.
  - **MVP 2 (n = 8 testers\*):** **7/8 A runs vs. 4/8 B runs** filled the 3,000,000 VND Goal Quỹ on time, with **75.0%** adopting Auto-Contribution. Rated **8.00 vs. 5.38** (+2.62) on *Easy to Get Started*, **8.75 vs. 7.62** (+1.13) on *Trust That Money Only Moves With Consent*, and **8.12 vs. 6.38** (+1.74) on *Willingness to Keep Money in Quỹ* instead of a bank. However, the strictest behavioral outcome remained tied (**1/8 vs. 1/8** paid without borrowing for living costs) because 7 of 8 A testers never opened payday Auto-Split.
- **Recommendation:** **Proceed, with one mandatory fix and retest gate first.** Ship P0 plus two P1 fixes—auto-prompt **Plan-Based Auto-Split** on payday and warn before over-funding a goal—retest until the clean no-borrowing outcome beats Stock MoMo, then launch a 10% controlled beta (deferring the native iOS Widget to Phase 2).

---

## 1. Product Proposal

MoMo built Quỹ for shared group expenses (*Quỹ nhóm*), yet real usage reveals fast-growing solo adoption (*Quỹ một người*). To identify a high-frequency personal problem we can solve without disrupting *Quỹ nhóm*, we combined MoMo's adjusted case data [1], public secondary research [2–26], and eight primary user interviews.

### 1.1 Market Signals, Primary Interviews & Problem Ranking

By September 2026, MoMo's group funds reached **500,000+ active multi-person funds/month** (+78% since January 2025). Alongside that group momentum, four market signals size the untapped opportunity in personal Quỹ:

![MoMo Solo Quỹ Opportunity: Multi-Fund Growth and Single-Fund Conversion Pool](charts/fig-1a-solo-opportunity.png)

| Signal | Verified Evidence (MoMo Case Data & Secondary Research) | Why It Matters for MoMo |
|---|---|---|
| **1. Fast organic growth + 290.1k conversion pool** | Solo owners holding 2+ Quỹ rose from **19.6% (Jan 2025) to 26.2% (Sep 2026)**, and 3+ Quỹ nearly doubled (**5.6% → 10.7%**). Among 103,000 multi-fund owners, **~63% hold ≥1 Goal fund** and **~42% pair Spending + Goal**, while **~290,100 solo owners** remain at one fund [1]. | Organic demand for personal compartments is proven, with a massive single-fund base ready to convert. |
| **2. Predictable annual expense shocks** | Tết spending per person doubles (+6.7M VND; Cimigo) [2], public tuition runs **1.5–3.1M VND/month** (Decree 238/2025) [5], **41%** set wedding gifts by cash on hand [4], and only **47%** of Gen Z hold a 3-month buffer (UOB 2025) [6]. | Young earners face 25–45M VND/year in known expenses with no dedicated compartment to prepare. |
| **3. Blank-screen setup barrier** | **15 of 58 comments** on a viral jar-splitting TikTok (943k views) asked how to start or what app to use [8]; MoMo's blog notes **90%** want to budget while only **8%** do consistently [10]. | Blank creation forms stall beginners; users need starter templates with suggested payday amounts. |
| **4. Bank leakage, regulation & trust** | Case Persona B manages 6 Quỹ manually in Apple Notes, yet keeps **tuition and savings at a bank** to avoid overspending [1]. **Circular 40/2024/TT-NHNN** bans direct e-wallet interest (yield must route via partners like Túi Thần Tài) [12], and App Store reviews flag *"trừ tiền không lí do"* anxiety [26]. | MoMo loses high-value balances to banks because Quỹ lacks spending guardrails—and any automation must be opt-in, transparent in advance, and partner-yield compliant. |

**Key Takeaway:** Hundreds of thousands of MoMo users already want separate personal compartments, but blank setup screens and zero-friction withdrawals push their largest reserves out to banks.

#### Synthesis of Primary User Interviews (n = 8)

Those market numbers showed *what* solo users are doing, so we next conducted **eight semi-structured interviews (I1–I8)** with urban Ho Chi Minh City MoMo users aged 18–26 to understand *why* their current money-splitting habits break down. Four recurring pain clusters emerged:

| Pain Cluster | What Users Struggled With | Interview Evidence (I1–I8) | Design Response |
|---|---|---|---|
| **1. Zero-friction impulse raids** | One-tap withdrawals with no pause make it easy to drain savings under stress. | **7 of 8** raided savings or overspent: I1 drained his fund to 67k VND; I2 dipped into savings every month-end; I3 withdrew 100% of his first deposit; I4 moved cash back to a bank. | **Calm, overridable warnings (no hard locks):** low-balance pop-up on Spending funds and a goal-delay warning with a 1-tap switch to a buffer. |
| **2. Spending blindness** | A raw VND balance hides how much one purchase eats out of a budget. | **4 of 4 event-fund users (I5–I8)** overspent pooled funds; 3/4 noticed only when reviewing notes/sheets. I3 rejected mandatory sub-budgets as tedious (*"lằn nhằn"*). | **Live horizontal budget bar** at checkout showing remaining budget before confirming—no mandatory sub-categories. |
| **3. Setup & irregular-income friction** | Users want Quỹ's speed over complex yield apps, yet don't know how much to save and quit rigid schedules. | I1 & I3 avoided Túi Thần Tài as too complex; **I4 quit Quỹ** over fixed deposit reminders during irregular income and disliked cheesy gamification. | **Quick-Start templates** with pre-filled payday math, **1-tap schedule skips**, and a **forgiving streak** with Freeze and opt-out. |
| **4. Unofficial shop receipts** | Paying merchants directly from Quỹ shows custom fund nicknames that look unofficial. | **I1 withdraws 100k–200k VND to his bank** before paying shops so cashiers don't question *"quỹ của GM"* on the receipt. | **Clean Legal-Name Receipt** displaying the verified legal name while hiding custom nicknames, balances, and promos. |

#### From 8 Initial Hypotheses to Top 3 Problems

With those four pain points clear, we tested our eight initial problem hypotheses (**P1–P8**) against the interview evidence and secondary data to focus only on what Quỹ can uniquely solve. We rejected **P6** (interest-chasing—already served by Túi Thần Tài and restricted by Circular 40/2024) and **P7** (multi-platform consolidation—84% of e-wallet users intentionally use multiple apps [23]), treated **P8** (motivation) as a supporting mechanism rather than a standalone problem, and narrowed **P1–P5** into three ranked priorities:

| Rank | Priority Problem | Frequency & Pain | Why It Sits Here |
|---|---|---|---|
| **#1** | **Big known expenses and a buffer have no compartment** | High (seasonal) · High pain | Backed by 63% Goal-fund pairing, Persona B's bank leakage, and Tết/tuition/wedding data. No local tool saves by deadline and pays directly via QR. |
| **#2** | **Not knowing where to start splitting money** | High · Medium pain | Explains why 290,100 solo owners remain stuck at one Quỹ and stall on blank forms. |
| **#3** | **Unexpected costs leaking money from living & savings** | High · Medium pain | Experienced by 7/8 interviewees and UOB's 47% buffer gap; solved via a dedicated buffer and checkout warnings. |

*(Daily spending caps with midnight auto-sweeps were deprioritized because academic evidence shows daily budget feedback can backfire [25] and silent sweeps trigger deduction anxiety.)*

**Key Takeaway:** Users do not want a heavy accounting app—they need guided setup for upcoming big bills, live budget visibility at checkout, flexible automation, and clean shop receipts.

---

### 1.2 Target User, Jobs-to-be-Done & 4 Forces of Progress

Knowing which three problems matter most, we next defined who feels them most acutely—and mapped what pushes them to switch away from their current habits versus what holds them back.

**Primary Target User:** Urban Vietnamese students and early-career workers (**ages 18–26**, earning **3–15M VND/month**) who scan MoMo QR daily, already separate money across 1–3+ compartments, face at least one known major expense in the next 12 months (Tết, tuition, wedding, rent), and avoid manual expense trackers.

**Core Job Statement:**
> *"When I get paid, I want to immediately set aside money for upcoming big expenses and a safety buffer in a way that fits my income, see clearly how each purchase affects what is left, and pay straight from that compartment when the bill arrives—without touching living money or moving cash back to a bank."*

![Jobs-to-be-Done and The 4 Forces of Progress](charts/fig-1b-jtbd-forces.png)

**Key Takeaway:** Adoption depends on pairing strong **pull** (one-glance goal certainty and effortless payday splits) with explicit counter-measures for **habit** (2-minute templates) and **anxiety** (1-day advance notices, overridable warnings, and opt-out streaks).

---

### 1.3 Alternatives & Competitor Analysis

To see how our target users currently try to get that job done—and where existing options break down—we compared the five main money-management alternatives in Vietnam against the five core tasks users need. As the matrix below shows, no local tool currently completes all five jobs together *(Legend: ● Full support · ◐ Partial · ○ None)*:

| Alternative Today | Separate Money | Compartment per Known Expense | Pay Directly When Due | Suggests a Split | No Manual Entry | Where It Breaks Down |
|---|---|---|---|---|---|---|
| **Single Bank / Cash** | ● cash / ○ bank | ◐ | ● bank / ○ cash | ○ | ● | One bank balance invites accidental raids; cash cannot pay QR. |
| **Túi Thần Tài / Auto-Yield** [13] | ○ | ○ | ● | ○ | ● | Built for interest, not purpose compartments; I1 & I3 found it complex. |
| **Notes, Sheets & Expense Apps** [15] | ○ | ◐ | ○ | ◐ | ○ | Tedious manual logging; I5 & I8 caught overspending too late. |
| **Bank Goal Jars** *(Timo, VPBank, TPBank)* [14] | ● | ● | ○ | ○ | ● | Must withdraw to main account before paying shops; no split math. |
| **Today's MoMo Quỹ** *(Baseline)* | ● | ◐ | ● | ○ | ● | Has real compartments + direct QR, but lacks guided setup, guardrails, flexible automation, and legal-name receipts. |

Globally, deadline-driven compartments work at scale—from **YNAB** and **Monzo Pots** to Indonesia's **Bank Jago** (40M user pockets by late 2025) [16, 17]. In Vietnam, MoMo Quỹ already owns the hardest infrastructure (separate balances + direct QR), leaving guided setup and checkout guardrails as the missing layer.

**Key Takeaway:** MoMo Quỹ is uniquely positioned in Vietnam because it already combines segregated compartments with direct QR merchant payment—closing the exact gap left by bank jars and manual trackers.

---

### 1.4 Value Proposition, Screening & Scope Trade-offs

Closing that gap between separate compartments and direct QR payment defines our value proposition. Below is how our solution maps directly to user pains—along with four deliberate trade-offs we made to keep Quỹ lightweight:

> **Value Proposition:** *"For urban Vietnamese youth (ages 18–26) who mix living cash with upcoming big expenses or drain savings through zero-friction withdrawals, **Personal Quỹ MoMo** adds situation-based starter templates, transparent payday automation, live checkout guardrails, and clean legal-name receipts—so they can prepare for known expenses and pay directly without leaving MoMo."*

![Value Proposition Canvas and 3 Circles Screening Summary](charts/fig-1b-vpc-screening.png)

**What We Deliberately Cut (Trade-offs):**
1. **Mandatory sub-category budgets:** Rejected by I3 as tedious (*"lằn nhằn"*); deferred as optional for large event funds in Phase 2.
2. **Daily caps & midnight auto-sweeps:** Counter-evidence shows daily feedback can backfire [25] and silent sweeps trigger deduction fear [26].
3. **Hard locks without override:** I2 required emergency access; we use calm, overridable warnings instead.
4. **Yield/investment dashboards:** Duplicates Túi Thần Tài and recreates the complexity that drove I1 and I3 away.

**Preserving *Quỹ nhóm*:** Every personal capability layers onto MoMo's existing Quỹ architecture. All group flows (invites, approvals, *Phó quỹ*, shared feeds) stay **100% unchanged**, and any personal goal can invite others later.

**Key Takeaway:** The solution passes all three screening checks (Desirability, Feasibility, Viability) while cutting clutter and keeping *Quỹ nhóm* intact.

---

### 1.5 Business Value for MoMo & Go-to-Market Strategy

Solving those user pains is only viable if it also grows MoMo's business. Extending Quỹ to personal use directly advances MoMo's core goal of keeping money inside the app (*"giữ và dùng tiền trong ứng dụng"*), backed by a three-phase rollout inside MoMo's existing user base:

| MoMo Business Goal | How Personal Quỹ Drives It | Production KPI |
|---|---|---|
| **Retain idle balances** | Tết, tuition, and rent compartments replace external bank accounts (Persona B). | Average balance & holding duration per solo Quỹ owner. |
| **Convert ~290,100 single-fund users** | *Bắt đầu nhanh* opens a second compartment (Spending + Goal) on Day 1. | Solo multi-fund share above **26.2% baseline** (North Star). |
| **Lift direct QR payments** | Clean Legal-Name Receipts remove shop embarrassment (I1). | Share of everyday QR payments funded from Quỹ. |

**3-Phase Go-to-Market Plan:**
- **Phase 1 — In-App Payday Conversion:** Trigger a 2-tap payday prompt (*"Chuẩn bị cho khoản lớn sắp tới?"*) to MoMo's **290,100 single-fund owners**, opening Quick-Start templates directly.
- **Phase 2 — Seasonal Campaigns:** Push flagship campaigns around Vietnam's two biggest predictable expense spikes—**Tết** (Oct–Jan) and **Back-to-School / Tuition** (Jul–Sep).
- **Phase 3 — Solo-to-Group Loop:** Let solo goal owners tap *"Mời cùng góp"* on trips, weddings, or family Tết funds—feeding personal savers back into *Quỹ nhóm*.

**Key Takeaway:** Personal Quỹ unlocks three measurable business levers—retained balances, single-fund conversion, and direct QR volume—at low acquisition cost inside MoMo's existing user base.

---

## 2. Minimum Viable Product (MVP)

To turn that proposal into something users could actually test, we did not rebuild Quỹ from scratch. Instead, our MVP layers seven focused personal capabilities onto MoMo's existing 2024–2026 foundation so we can test our highest-risk assumptions fairly against today's live app.

### 2.1 MVP Scope: Existing Foundation (*Có sẵn*) vs. New Additions (*Mới*)

The table below separates what MoMo already offers from what our MVP adds—and ties every new capability directly to the user evidence from Section 1:

| # | Capability | Existing MoMo (*Có sẵn*) | New in MVP (*Mới*) | Problem & Evidence |
|---|---|---|---|---|
| **1** | **Visual Separation** | Basic fund creation and a raw balance list. | **Spending vs. Savings cards:** horizontal budget bar on Spending; circular goal ring with *"Dự kiến đủ vào…"* on Savings. | Mixing living cash & goals (42% pairing; I1, I2, I5–I8). |
| **2** | **Onboarding** | Blank 3-step manual form. | **Bắt đầu nhanh:** templates (Tết, tuition, wedding, rent, buffer) with pre-filled per-payday math. | Blank-screen stall (#2 problem; 15/58 TikTok; 290.1k pool). |
| **3** | **Payday Allocation** | Manual one-by-one transfers. | **Chia tiền tự động:** splits salary *Theo kế hoạch* (plus 70/30, 80/20, 60/40 presets). | Chaotic manual splits (Persona B; MVP 1 gap). |
| **4** | **Saving Automation** | Recurring push reminders *(never move money)*. | **Tự động góp:** opt-in schedule from Ví MoMo, bank, or Túi Thần Tài with **1-day advance notice**, **1-tap skip**, and **catch-up**. | Intention-action gap (#1 problem; I4; App Store fear). |
| **5** | **Checkout Guardrails** | Instant withdrawal & basic QR with no budget cue. | **Live Budget Bar**, customizable **Khoan đã nè!** low-balance pop-up, and **Goal-Delay Warning** (*"chậm N lần góp"*) with 1-tap buffer switch. | Impulse raids & late overspending (#3 problem; 7/8 interviewees). |
| **6** | **Merchant Receipt** | Receipt showing custom nickname & promos. | **Clean Legal-Name Receipt** showing verified legal name only. | Bank detour before shop checkout (I1). |
| **7** | **Habits & Streaks** | Activity feed & stats. | **Chuỗi:** forgiving cycle streak with **1-tap Bảo vệ chuỗi** (Freeze), **Tắt chuỗi** opt-out, and iOS Widget preview. | Irregular-income guilt (I4). |
| — | ***Quỹ nhóm*** | Invites, approvals, *Phó quỹ*, shared feed. | **100% Preserved** (zero breaking changes). | Protects 500k+ active group funds. |

**Key Takeaway:** Every addition maps directly to a verified user pain while reusing MoMo's existing Quỹ rails and keeping *Quỹ nhóm* untouched.

---

### 2.2 Core User Journey & Design Principles

Rather than viewing those seven capabilities in isolation, the four real Variant A prototype screens below show how they connect across a typical month—from initial setup to payday automation and checkout:

![Variant A Core Journey: Real Prototype Screens Across Setup, Automation, and Checkout](charts/fig-2a-core-journey-ui.png)

1. **Set Up (<2 min):** Pick a template in **Bắt đầu nhanh**; the app pre-fills the target, deadline, and per-payday amount.
2. **Automate With Control:** **Tự động góp** sends a **1-day heads-up** to approve or skip in one tap, while **Chia tiền tự động** splits remaining salary by plan.
3. **Pause Before Overspending:** Checkout shows the **Live Budget Bar**; dropping below threshold triggers the overridable **Khoan đã nè!** pop-up, and tapping Savings shows how many cycles a raid delays the goal.
4. **Pay Shops Cleanly:** Direct QR checkout renders a **Clean Legal-Name Receipt** with no custom nicknames.
5. **Spend on Due Date (or Share):** Pay straight from the Goal Quỹ when due, or tap *"Mời cùng góp"* to turn a solo goal into a *Quỹ nhóm*.

**Three Behavioral Rules:** (1) Answer *"am I on track?"* at a glance on every card; (2) Money never moves silently—always 1-day notice + 1-tap skip; (3) Tight months use **Bảo vệ chuỗi**, never guilt or hard locks.

---

### 2.3 Live Prototype Access & Real vs. Simulated Boundary

To put that journey in front of real testers, we built a live mobile-first web replica of MoMo Quỹ. The table below outlines where to access it and clearly separates what is genuinely interactive from what is simulated:

| Boundary | Details |
|---|---|
| **Live Prototype Links** | **Showcase (no logging):** `https://fuv-product-dev-fall-2026.vercel.app/mvp` (Variant A — MVP) · `/goc` (Variant B — Stock MoMo) · `/` (dual switcher).<br>**A/B Test Links (consent-gated):** `/a`, `/b`, `/1` (B → A), `/2` (A → B). No login, PIN, or bank details required. |
| **Real & Interactive** | Full mobile MoMo navigation; Quick-Start & manual fund creation; Live Budget Bar math; customizable *Cảnh báo số dư* & *Khoan đã nè!* modal; Goal-Delay warnings & buffer switch; Clean Legal-Name Receipt; Scheduled Auto-Contribution (1-day notice, skip, catch-up); Plan-Based Auto-Split; Cycle Streak, Freeze & Opt-out; iOS Widget preview; automated Convex event logging. |
| **Simulated & Scoped Out** | Simulated VND balances, 1.5s mock QR checkout, accelerated calendars (7 days in MVP 1; 3 paydays in MVP 2), and automatic monthly living-cost deductions. Because a web app has no OS push notifications or real bank rails, Auto-Contributions fire in-session on simulated paydays. Four Phase 2 items (due-date summary screen, optional soft lock, yearly renewal, and 1-tap *"Mời cùng góp"*) are scoped for later release. |

---

### 2.4 Development Plan: RICE Backlog & Phased Rollout

To move from a working prototype to a safe MoMo production release, we prioritized every engineering user story using **RICE** *(Reach × Impact × Confidence ÷ Effort)* and folded in our validation learnings from Section 3:

![Phased Rollout Roadmap: Ship Core MVP + Payday Polish Before Phase 2 Growth](charts/fig-2b-rice-roadmap.png)

| Phase | Core User Story | RICE Priority | Sequence Rationale & Dependencies |
|---|---|---|---|
| **P0 · Launch Core** | *Create a goal in <2 min via **Quick-Start Templates** with pre-filled payday math.* | **High** *(High R/I, Low E)* | Unlocks the 290.1k single-fund pool; lifted *Easy to Start* by +2.62 (6/6 pairs). |
| **P0 · Launch Core** | *See a **Live Budget Bar** and customizable **Khoan đã nè!** pop-up before paying.* | **High** *(High R/I, Low E)* | Drove 2.6× more checkout pauses and 2.1× more cheaper switches in MVP 1. |
| **P0 · Launch Core** | *Enable **Scheduled Auto-Contribution** with 1-day notice, 1-tap skip & catch-up.* | **High** *(High R/I, Med E)* | Reached 75.0% adoption and 8.75/10 trust in MVP 2; solves #1 problem. |
| **P0 · Launch Core** | *Show a **Clean Legal-Name Receipt** when paying shops directly from Quỹ.* | **High** *(Med R, High I, Low E)* | Minimal effort; removes direct-QR leakage (I1) with 100% test exposure. |
| **P0 · Launch Core** | *See **Goal-Delay Warnings** on raids and track a **forgiving Cycle Streak**.* | **Med-High** *(Med R/I, Low E)* | Protects savings without locks; surfacing Freeze lifted usage 0% → 25.0%. |
| **P1 · Pre-Launch Fix** | *Auto-prompt **Plan-Based Auto-Split** on payday & warn before over-funding a goal.* | **High** *(High R/I, Low E)* | **#1 validation fix:** 7/8 testers missed Auto-Split in MVP 2, causing over-funding and living-cost borrowing. |
| **P1 · Pre-Launch Fix** | *Sharpen **Khoan đã nè!** consequence copy to lift alert pauses toward 50%.* | **Med-High** *(Med R/I, Low E)* | Alert pause rate stayed at 25%–29% across both rounds; lightweight copy fix. |
| **Phase 2 · Growth** | *Add due-date screen, yearly renewal, *"Mời cùng góp"*, optional lock, event sub-budgets & **native iOS Widget**.* | **Lower Immediate RICE** | iOS Widget had 0% discovery and higher OS effort; defer until P0+P1 habits prove out in beta. |

**Key Takeaway:** Shipping P0 alongside two lightweight P1 payday fixes lets MoMo verify clean no-borrowing outcomes before investing in Phase 2 seasonal and native-OS features.

---

## 3. Validation Report

Interviews tell us what users *say* they want; validation tests what they actually *do* under financial pressure. To test our MVP fairly against today's Stock MoMo, we ran two sequential A/B simulations inside our live prototype.

### 3.1 How We Tested

- **Interactive money-management game:** Testers played through paydays, temptations, an emergency, and a due date using simulated VND. Task cards state *what happened*, never *how much to move*—that is the app's job.
- **Within-subjects A/B comparison:** Each tester played **Stock MoMo (Variant B)** and **our MVP (Variant A)** back-to-back using parallel stories with identical VND amounts, so behavioral differences reflect product design rather than prices.
- **Automated telemetry + 1–10 survey:** Every tap, transfer, checkout pause, and ending balance logged automatically to Convex, followed by identical 1–10 survey questions (10 = best) and an open comment.
- **Two iterative rounds (42 completed runs total):**
  - **MVP 1 (7-day spending test):** **26 completed runs** (14 A, 12 B across 12 matched pairs + 2 singles; 84% completion past Day 1) tested initial spending-control concepts and surfaced key setup/discovery gaps.
  - **MVP 2 (3-month big-expense test):** **16 completed runs** (8 A, 8 B across 8 testers\* / 6 matched pairs, Dec 14–15 logs excluding 1 internal QA run; 88% completion past Task 1) validated our upgraded allocation and automation engine.

**Two Evidence Types:** Throughout Section 3, we separate **observed in-game behavior** (*Checkout Pauses & Cheaper Switches* in MVP 1; *Goal Completion, Paid From Goal Quỹ & Clean No-Borrowing Outcome* in MVP 2; *Raids, Feature Adoption & Dead-End Taps* in both) from **self-reported 1–10 survey ratings** (never averaged across rounds because survey questions differed).

---

### 3.2 What MVP 1 Tested & Pre-Test Success Bars

Before running our first round, we locked clear pass/fail criteria for each feature so we could evaluate the data objectively. MVP 1 simulated **7 days of spending** (1,000,000 VND weekly budget, three tiered daily choices, a 20-second Flash Sale, a Day 6 emergency, and a Day 7 saving target):

| MVP 1 Feature Tested | What It Does & Pre-Test Success Bar |
|---|---|
| **1. Live Budget Bar & Low-Balance Warning** | Real-time payment-screen bar showing remaining budget + calm warning when a purchase drops the fund below 20%.<br>**Success bar:** More checkout pauses & cheaper switches than Stock MoMo, and ≥50% pause rate when the warning fires. |
| **2. Spending vs. Savings Guardrails** | Visual separation of daily vs. savings funds + warning before raiding savings.<br>**Success bar:** Higher Day 6 emergency survival, lower raid rate, and higher *Protecting Savings* ratings. |
| **3. Clean Legal-Name Receipt** | Shows verified legal name on shop receipts; hides nicknames and promos.<br>**Success bar:** 100% clean receipt exposure across completed Variant A runs. |
| **4. Forgiving Streak, Freeze & iOS Widget** | Tracks saving cycles with Streak Freeze for tight weeks and a Home Screen widget.<br>**Success bar:** ≥60% Day 7 streak completion plus measurable Freeze & Widget discovery. |

---

### 3.3 MVP 1 Results: Validating In-the-Moment Spending Control

With those four bars locked, we ran MVP 1 with balanced test-order counterbalancing (**5 BA vs. 4 AB** paired links). The visuals and precision tables below highlight our core behavioral and survey outcomes *(full sheets in Appendix)*.

#### Key Behavioral & Usability Outcomes (MVP 1)

![MVP 1 Behavioral Outcomes: Checkout Self-Correction and Savings Protection](charts/fig-3a-mvp1-behavior.png)

| Key Metric | Variant B (Stock MoMo) | Variant A (MVP) | What Happened |
|---|---:|---:|---|
| **Checkout Pauses per Run** *(backing out of QR payment)* | 0.33 | **0.86** | **2.6× more pauses** after seeing the live budget bar drop |
| **Switches to Cheaper Option per Run** | 0.17 | **0.36** | **2.1× more downgrades** (e.g., backing out of a pricier outing to pick a cheaper tier) |
| **Daily Choice Spending** *(median)* | 318k VND *(305k)* | **297k VND** *(265k)* | **Lower discretionary spend** (-40k VND median) |
| **Day 6 Emergency Buffer Survival** | 58.3% | **64.3%** | **+6.0 pp** more testers covered the emergency without raiding savings |
| **Savings Raid Rate** | 41.7% | **35.7%** | **-6.0 pp** fewer savings raids |
| **Ending Savings Balance** *(median)* | **363k VND** *(350k)* | 221k VND *(200k)* | **-39.1% lower in A** — caused by chaotic Day 1 starting splits |
| **Dead-End Taps per Run** | 1.92 | **0.57** | **3.4× fewer navigation mistakes** |

#### Core Post-Game Survey Scores (MVP 1, 1–10 Scale)

![MVP 1 Core Survey Lift and Variant A Feature Adoption](charts/fig-3b-mvp1-survey-funnel.png)

| Core Survey Question *(all 5 questions in Appendix)* | Variant B | Variant A | Lift | Paired Wins (12 Pairs) |
|---|---:|---:|---:|---:|
| **Knowing What Is Left to Spend** — *How clearly did you know how much money you had left when buying?* | 8.08 | **9.07** | **+0.99** | 6/12 (5 ties, 1 loss) |
| **Protecting Savings Under Pressure** — *How well did the app help keep savings intact under surprise costs?* | 5.50 | **6.93** | **+1.43** | **8/12** (3 ties, 1 loss) |
| **Real-World Money Management Value** — *If real, how much better would this help manage your money?* | 5.75 | **7.29** | **+1.54** | **8/12** (1 tie, 3 losses) |

*(Variant A also scored higher on Thinking Before Spending at 7.29 vs. 6.75 and tied on Task Support at 7.93 vs. 7.92.)*

**What This Data Tells Us:**
- **The Live Budget Bar works:** Variant A beat Stock MoMo across all 5 survey questions—even on Run 1 alone—and drove **2.6× more checkout pauses** and **2.1× more cheaper switches** as testers reconsidered pricier choices after seeing their remaining budget drop.
- **Why ending savings still trailed:** With no Day 1 split guidance, Variant A testers put anywhere from **0 VND to 800,000 VND** into Savings. Two put 0 VND into Savings, and one starved her Spending fund (150k VND), commenting *"quá nhiều quỹ xong rồi hết tiền quỹ này phải lấy tiền quỹ kia... giao diện nhiều thông tin quá."* A spending bar cannot fix a broken starting split.
- **Discovery gaps:** Only **28.6%** paused at the soft low-balance alert (below our 50% bar), and **0%** found Streak Freeze or the iOS Widget inside secondary menus.

**Key Takeaway:** MVP 1 decisively validated the **Live Budget Bar** (+1.54 usefulness, 2.6× pauses, 2.1× cheaper switches) while exposing three concrete gaps—unguided starting splits, weak alert copy, and hidden retention tools—that directly drove MVP 2.

---

### 3.4 From MVP 1 to MVP 2: Upgrades & Pre-Test Success Bars

With in-the-moment spending control proven in MVP 1, we upgraded the prototype to fix those three gaps and shifted MVP 2 to a **3-month big-expense game** (preparing for a 3,000,000 VND Tết or wedding expense across 3 monthly paydays while living costs drain automatically, interrupted by one outing and a 450,000 VND repair):

| Gap Found in MVP 1 | Upgrade Shipped in MVP 2 & Pre-Test Success Bar |
|---|---|
| **Chaotic starting splits** *(0–800k spread)* | Added **Bắt đầu nhanh** templates + **Chia tiền tự động (Theo kế hoạch)**.<br>**Success bar:** Higher *Easy to Start*, ≥60% template/split adoption, more runs filling the 3M goal on time. |
| **Manual paydays & no catch-up** | Added **Tự động góp** with 1-day advance notice, 1-tap skip, and 1-tap catch-up.<br>**Success bar:** ≥50% adoption with higher *Payday Ease* and *Trust* not lower than Stock MoMo. |
| **Weak alert** *(28.6% pause rate)* | Upgraded to centered **Khoan đã nè!** pop-up + per-Quỹ custom thresholds (*Cảnh báo số dư*).<br>**Success bar:** Lift pause rate toward 50% and improve *Weighing Unplanned Costs*. |
| **0% Freeze discovery & dense cards** | Surfaced **1-tap Bảo vệ chuỗi** on the streak card + **Tắt chuỗi** opt-out; simplified cards.<br>**Success bar:** Freeze usage above 0% and fewer dead-end taps. |

---

### 3.5 MVP 2 Results: Validating Multi-Month Allocation & Automation

With those four upgrades live, MVP 2 (`n = 16`: 8 A, 8 B; 8 testers\*, 6 matched pairs) tested whether our setup and automation tools help users arrive ready for a 3,000,000 VND expense without hurting living money.

*\*Note: One tester completed the MVP 2 test after our in-class project presentation, so the data reported in the presentation slides accounted for 7 testers. Including the 8th tester here does not significantly affect the overall analysis or conclusions.*

#### Key Allocation & Outcome Metrics (MVP 2)

![MVP 2 Allocation Outcomes and Variant A Feature Usage](charts/fig-3c-mvp2-outcomes-funnel.png)

| Key Behavioral Metric | Variant B (Stock MoMo, n = 8) | Variant A (MVP, n = 8) | What Happened |
|---|---:|---:|---|
| **Goal Quỹ Filled 3,000,000 VND on Due Date** | 50.0% *(4/8)* | **87.5%** *(7/8)* | **+37.5 pp** more runs reached the full target on time |
| **Average Goal Progress (Capped at 100%)** | 71.2% | **99.6%** | 7 of 8 A runs hit 100%; the 8th saved 2,900,000 VND (97%) |
| **Paid Expense as Planned, All From Goal Quỹ** | 37.5% *(3/8)* | **50.0%** *(4/8)* | Modest edge when paying the full bill directly from the goal |
| **Clean Outcome *(paid from Goal Quỹ, zero borrowing, savings intact)*** | 12.5% *(1/8)* | 12.5% *(1/8)* | **Tied:** 7/8 runs in both versions borrowed for living costs at least once |
| **Raided Savings or Goal Quỹ** | **50.0%** *(4/8)* | 62.5% *(5/8)* | Three A testers over-funded their 3M goal with 7M, forcing raids |
| **Dead-End Taps per Run** | 4.62 | **3.00** | **1.5× fewer navigation mistakes** |

#### Core Post-Game Survey Scores (MVP 2, 1–10 Scale)

![MVP 2 Core Survey Lift Across 4 Key Dimensions](charts/fig-3d-mvp2-survey.png)

| Core Survey Question *(all 7 questions in Appendix)* | Variant B | Variant A | Lift | Paired Wins (6 Pairs) |
|---|---:|---:|---:|---:|
| **Easy to Get Started** — *How easy was it to start preparing for your big upcoming expense?* | 5.38 | **8.00** | **+2.62** | **6/6** (0 losses) |
| **Ready for the Big Expense** — *How well did the app help you save enough for Tết or a wedding?* | 7.00 | **8.75** | **+1.75** | 4/6 (2 ties, 0 losses) |
| **Trust Money Only Moves With Consent** — *How confident were you money only moved with agreement?* | 7.62 | **8.75** | **+1.13** | **5/6** (1 tie, 0 losses) |
| **Keep Big-Goal Money in Quỹ (vs. Bank)** — *How willing would you be to keep big-expense money in Quỹ?* | 6.38 | **8.12** | **+1.74** | 4/6 (1 tie, 1 loss) |

*(Variant A also led on all 3 remaining questions: Payday Split Ease 8.00 vs. 6.75, Knowing If On Track 7.88 vs. 6.75, Weighing Unplanned Costs 8.25 vs. 6.88.)*

**What This Data Tells Us:**
- **Setup friction is solved:** *Easy to Get Started* jumped **+2.62 points (6/6 pairs)**, lifting on-time goal funding from **4/8 to 7/8**. One matched tester (Truc) illustrates the shift: in Stock MoMo she saved only **49%** (*"Không biết chia ntn là hợp lý, game cũng ko remind là tháng 1 cần để dành bao nhiêu"*); in Variant A she used Quick-Start + Auto-Contribution and hit **100%**.
- **Transparent automation builds trust:** **75.0% (6/8)** ran **Tự động góp**, yet *Trust* rose to **8.75/10 (+1.13)** and *Willingness to Keep Money in Quỹ* climbed **+1.74**—confirming that 1-day advance notices neutralize auto-debit fear.
- **A full Goal Quỹ is not yet a clean outcome:** Surfacing **Bảo vệ chuỗi** lifted usage from **0% → 25.0% (2/8)**. However, **7 of 8** Variant A testers never opened **Chia tiền tự động (Auto-Split)**. Without payday split guidance, three testers manually moved **7,000,000 VND** into their 3,000,000 VND Goal Quỹ—starving their Spending Quỹ for automatic living costs, triggering **7.2M VND** in living-cost borrowing, and forcing raids (leaving the strict Clean Outcome tied at **1/8 vs. 1/8**).

**Key Takeaway:** MVP 2 validates Quick-Start (**62.5%** adoption, **+2.62** start ease) and trusted Auto-Contribution (**75.0%** adoption, **8.75/10** trust), while proving why our P1 payday Auto-Split prompt and over-funding warning are mandatory before beta.

---

### 3.6 Bias Audit & Honest Limitations

Before turning those two rounds into a launch decision, we audited our dataset for sample size, test-order bias, and simulation constraints so we do not overstate our conclusions:

| Limitation / Risk | What We Observed | How We Account for It |
|---|---|---|
| **Small Samples & MVP 2 Order Skew** | MVP 1 was balanced (5 BA / 4 AB), but MVP 2 finished skewed **5 BA vs. 1 AB** (5 of 8 A runs were played second, with practice). | Report raw counts (`7/8`, `1/8`) alongside rates; treat prototype scores as directional evidence, not statistical proof. |
| **Outliers & Re-Analysis Note** | One tester drove 6 of 12 A pauses in MVP 1; MVP 1 aggregates came from our team's Round 1 sheet analysis (an earlier interim cut had 20 runs). | Report medians, capped progress, and paired win-rates alongside means so outliers cannot skew conclusions. |
| **Template-to-Story Fit** | Script S1 (Tết) matches the default Tết template (3M, 31/01), whereas Script S2 (wedding) does not match the 1M wedding template. | Noted explicitly when reading setup ease across stories. |
| **Simulated Time & Stakes** | A 10-minute session understates how much Auto-Contribution prevents real-world forgetting over 3 months; today's reminder push is not simulated in B. | Validate real-world retention in a counterbalanced production beta. |

---

### 3.7 Feature Verdict, Retest Gate & Production KPIs

Weighing both rounds alongside those limitations gives us a clear feature-by-feature verdict—and defines the exact retest gate MoMo should clear before rolling out a 10% beta:

| MVP Feature | Verdict | Evidence Summary (MVP 1 + MVP 2) |
|---|---|---|
| **Live Budget Bar & Khoan đã nè!** | **Validated (Bar) · Polish Alert** | MVP 1 proved **2.6× pauses**, **2.1× cheaper switches**, and **+0.99** clarity; alert pause rate stays **25%–29%** (bar was 50%) — sharpen copy in P1. |
| **Bắt đầu nhanh & Plan-Based Split** | **Validated (Templates) · Surface Split** | **+2.62** start ease (6/6 pairs), **62.5%** Quick-Start, **7/8 vs. 4/8** filled goal; only **1/8** opened Auto-Split — auto-prompt on payday in P1. |
| **Tự động góp (Auto-Contribution)** | **Strongly Validated** | **75.0%** (6/8) adoption with **8.75/10 (+1.13)** consent trust and **+1.25** payday ease. |
| **Savings Protection Guardrails** | **Not Yet — Needs P1 Fix** | Felt safer (+1.43 MVP 1; +1.75 MVP 2) and filled goal (7/8), but living-cost borrowing (**7/8 both**) and raids (**5/8 vs. 4/8**) did not improve yet — needs the P1 over-funding guard. |
| **Clean Receipt, Chuỗi & Widget** | **Keep Receipt & Chuỗi · Defer Widget** | **100%** Clean Receipt exposure; Streak Freeze rose **0% → 25.0%**; iOS Widget stayed **0%** (Phase 2). |

#### Measured Prototype Results vs. Expected Production Impact
- **Measured in Prototype (42 runs):** Variant A won **12 of 12** survey dimensions across both rounds, drove **2.6× pauses / 2.1× cheaper switches** (MVP 1), filled the 3M Goal Quỹ in **7/8 vs. 4/8** runs with **75.0%** Auto-Contribution adoption (MVP 2), and cut dead-end taps **1.5×–3.4×**—while exposing that payday Auto-Split must be prompted automatically so users do not over-fund goals.
- **Mandatory Next Step & Retest Gate:** Ship **P0 + both P1 fixes** (auto-prompted payday Auto-Split + over-funding warning + sharper alert wording), then **retest until the clean no-borrowing outcome beats Stock MoMo** before launching a **10% controlled beta**.
- **Expected Production KPIs (Post-Launch):** Lift solo multi-Quỹ share above the **26.2% baseline** (North Star); track 30-day *Tự động góp* retention, average balance & holding time kept inside MoMo, and direct QR payment share from Quỹ—with **zero harm to *Quỹ nhóm*** and **no rise in "unexpected deduction" complaints** as strict guardrails.

**Key Takeaway:** MVP 1 proved **in-the-moment spending control**, MVP 2 proved **trusted goal setup and automation**, and passing one focused payday-split retest gate unlocks a high-confidence 10% MoMo beta.

---

## 4. Appendix & Supporting Evidence

**Full Evidence & Appendix Folder (Google Drive):** [https://drive.google.com/drive/folders/1bLZoRROem-1XsA2CU6Oaa9qVykfQ2v4e?usp=sharing](https://drive.google.com/drive/folders/1bLZoRROem-1XsA2CU6Oaa9qVykfQ2v4e?usp=sharing) *(Anyone with the link can view — organized into A. User Research, B. Testing & Data, and C. Supporting Analyses & Charts).*

- **A. Primary Research:** Eight semi-structured interviews (I1–I8), Ho Chi Minh City MoMo users aged 18–26 who already split money or hold 2+ Quỹ. Guide covered known yearly expenses, recent surprise costs, setup drop-offs, inter-fund raids, and consent expectations for automatic transfers. Anonymized notes are archived in the team folder.
- **B. Validation Package:** MVP 1 & MVP 2 task scripts, all 12 survey questions (1–10, identical wording in A and B), full telemetry spreadsheets (including secondary metrics), anonymized session logs, hosted prototype links (`/mvp`, `/goc`), and our **56-second concept video** showing a group chat's money complaints solved by *Bắt đầu nhanh*, *Tự động góp*, and *Khoan đã nè!*.
- **C. References:**
  1. Fulbright University Vietnam × MoMo. *Final Project Brief: Quỹ MoMo* (class material, adjusted case data), 2026.
  2. VnExpress. "Người trẻ sợ Tết", 28/12/2022 (cites Cimigo Tết 2023 survey, ~600 respondents ages 18–45).
  3. Tuổi Trẻ. "Tết 2026 người Việt tự tin sắm Tết hơn nhưng tiền vẫn là nỗi lo", 05/01/2026 (Home Credit & InsightAsia).
  4. VnExpress. "Ăn cưới đắt đỏ", 06/11/2024 (poll of 4,000 readers).
  5. Government of Vietnam. *Nghị định 238/2025/NĐ-CP* on tuition (via Thương hiệu & Công luận, 07/09/2025).
  6. UOB. *ASEAN Consumer Sentiment Study 2025 – Vietnam*, 20/11/2025 (via VnEconomy).
  7. Tuổi Trẻ. "Những bạn trẻ Gen Z cháy túi ngay đầu tháng chia sẻ kinh nghiệm quản lý chi tiêu", 26/09/2025.
  8. TikTok `@tran.huongnoii`, jar-splitting post, 26/04/2025 (943.2k views; 58 comments read 22/11/2026).
  9. Threads posts on MoMo Quỹ, 05/2025 and 05/2026.
  10. MoMo. "App quản lý chi tiêu" (blog), 14/10/2026.
  11. MoMo. Quỹ Nhóm product page and upgrade announcement, 08/01/2025.
  12. State Bank of Vietnam. *Circular 40/2024/TT-NHNN*, Art. 25(5) and Art. 26(1).
  13. Tuổi Trẻ. "Hơn 1 triệu khách hàng Techcombank bước vào kỷ nguyên sinh lời tự động", 29/08/2024.
  14. Product pages: VPBank Hũ Mục Tiêu; Timo Goal Save; TPBank Savy; VIB Siêu Lợi Suất (VnExpress, 19/03/2025).
  15. App Store Vietnam. Reviews of Money Lover and Sổ Thu Chi MISA, 04–11/2026.
  16. YNAB, "What is a sinking fund?"; Bank Jago, "Target & Autosave"; Monzo, "Pots".
  17. Antara. "Bank Jago catat adopsi fitur kantong… capai 40 juta", 29/01/2026.
  18. Karlan, D., McConnell, M., Mullainathan, S., Zinman, J. (2016). Getting to the Top of Mind: How Reminders Increase Saving. *Management Science*, 62(12), 3393–3411.
  19. Nunes, J. C., Drèze, X. (2006). The Endowed Progress Effect. *Journal of Consumer Research*, 32(4), 504–512.
  20. Heath, C., Soll, J. B. (1996). Mental Budgeting and Consumer Decisions. *Journal of Consumer Research*, 23(1), 40–52.
  21. Madrian, B., Shea, D. (2001). *Quarterly Journal of Economics*, 116(4); Carroll, G. et al. (2009). *QJE*, 124(4).
  22. Kono, H., Tanaka, Y. (2019). *PLOS ONE*, 14(6), e0217646.
  23. INTAGE. *VIETTRACK 2023*.
  24. 24HMoney, 28/11/2025; Finhay, "Đầu tư theo mục tiêu".
  25. CEPR (2022). "When Access to Budget Feedback Leads to Increase in Spending"; De La Rosa (Wharton, 2020).
  26. App Store Vietnam. 450 most recent reviews of the MoMo app, 07–20/11/2026.