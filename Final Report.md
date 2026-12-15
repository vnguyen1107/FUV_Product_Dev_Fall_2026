> **WORKING NOTES (REMOVE BEFORE FINAL EXPORT)**
> - **Current Status:** Complete end-to-end report revised for plain language, cohesion, and scannability across Executive Summary and Sections 1–4, with all **9 high-resolution visuals** generated and embedded (`charts/fig-1a`, `fig-1b-jtbd-forces`, `fig-1b-vpc-screening`, `fig-2a`, `fig-2b`, `fig-3a`–`fig-3d`) using our final locked datasets (MVP 1: 26 completed runs; MVP 2: 15 completed runs).
> - **Before Final Submission:** (1) Add live Google Drive URLs to Section 4 (Appendix); (2) Delete this Working Notes box.

---

# Quỹ MoMo Personal Finance — Final Product Proposal, MVP & Validation Report

## Executive Summary

MoMo's **Quỹ** was built for shared group expenses (*Quỹ nhóm*), yet solo users are already repurposing it to manage their own money: **26.2%** of solo Quỹ owners now hold two or more funds (up from 19.6%), while roughly **290,100 single-fund owners** remain stuck at one fund. Our primary interviews (8 users) and secondary market research show that urban Vietnamese youth (ages 18–26) still move major reserves—such as Tết, tuition, wedding, and rent money—out to external banks because today's Quỹ makes it too easy to withdraw savings on impulse, offers no guidance on how much to set aside, shows no spending progress at checkout, and displays unofficial custom fund nicknames on shop receipts.

- **Product Proposal (Section 1):** Extend MoMo's existing Quỹ feature with lightweight personal money compartments built on the same wallet and QR payment system—keeping Group Quỹ (*Quỹ nhóm*) 100% untouched and staying fully compliant with Circular 40/2024/TT-NHNN.
- **Minimum Viable Product (Section 2):** A live, mobile-first MoMo prototype adding seven targeted features: distinct Spending vs. Savings cards, Quick-Start templates (*Bắt đầu nhanh*), Plan-Based Auto-Split (*Chia tiền tự động*), Scheduled Auto-Contribution (*Tự động góp* with 1-day advance notice and 1-tap skip), checkout guardrails (Live Budget Bar, customizable *Khoan đã nè!* alerts, and goal-delay warnings), a Clean Legal-Name Merchant Receipt, and a forgiving Cycle Streak (*Chuỗi*) with 1-tap *Bảo vệ chuỗi* and opt-out.
- **Two-Round A/B Validation (Section 3):** Testers played both today's Stock MoMo (Variant B) and our MVP (Variant A) back-to-back inside interactive money-management games, logging **41 completed runs** in total. Variant A outperformed Stock MoMo on **all 12 survey questions** (1–10 scale, where 10 is best):
  - **MVP 1 (7-day spending test — 26 completed runs: 14 Variant A, 12 Variant B across 12 matched pairs + 2 single runs):**
    - Drove **2.6× more checkout pauses** and **2.1× more switches to cheaper options** after testers saw their remaining budget drop.
    - Rated **7.29 vs. 5.75 out of 10** (+1.54 points higher) on helping manage money better in real life.
  - **MVP 2 (3-month big-expense test — 15 completed runs: 7 Variant A, 8 Variant B across 7 unique testers / 6 matched pairs):**
    - **85.7% vs. 50.0%** saved the full 3,000,000 VND goal on time, and **71.4%** adopted Scheduled Auto-Contribution.
    - Rated **8.43 vs. 5.38 out of 10** (+3.05 points) on *Easy to Get Started*, **9.43 vs. 7.63 out of 10** (+1.80 points) on *Trust That Money Only Moves With Consent*, and **8.43 vs. 6.38 out of 10** (+2.05 points) on *Willingness to Keep Big-Goal Money in Quỹ* instead of a bank.
- **Recommendation:** **Proceed to production** with one pre-launch fix (Iteration 3): automatically prompt **Plan-Based Auto-Split** when salary arrives and warn users before manually over-funding a goal at the expense of living money, while deferring the native iOS Widget to Phase 2.

---

## 1. Product Proposal

MoMo originally built Quỹ for shared group expenses (*Quỹ nhóm*), yet user behavior shows a fast-growing shift toward personal money management (*Quỹ một người*). Before proposing any new features, we combined MoMo's internal case data, public secondary market research, and eight primary user interviews to make sure we solve a real, high-frequency problem without disrupting *Quỹ nhóm*.

### 1.1 Market Signals & Primary User Discovery

By September 2026, MoMo's group funds reached more than **500,000 active multi-person funds per month** (+78% since January 2025). Alongside that group growth, solo users are already repurposing Quỹ as labeled digital envelopes—even without dedicated personal-finance tools.

#### Core Market & Behavioral Signals

To size the opportunity, we distilled MoMo's case data and public Vietnamese market research into four decisive signals:

![MoMo Solo Quỹ Opportunity: Multi-Fund Growth and Single-Fund Conversion Pool](charts/fig-1a-solo-opportunity.png)

| Market Signal | Verified Evidence (MoMo Data & Secondary Research) | Why It Matters for MoMo |
|---|---|---|
| **1. Fast organic growth + 290,100 conversion pool** | Solo owners holding 2+ Quỹ rose from **19.6% (Jan 2025) to 26.2% (Sep 2026)**, and 3+ Quỹ nearly doubled (**5.6% → 10.7%**). Among 103,000 multi-fund owners, **42% pair a Spending fund with a Goal fund** and **63% hold at least one Goal fund**—while **290,100 solo owners** still hold only one fund. | Demand for personal compartments is already proven inside Quỹ, and a huge single-fund base is waiting for an easier way to split money. |
| **2. Predictable annual expense shocks** | Tết spending per person doubles (+6.7M VND average; Cimigo/VnExpress), public tuition runs **1.5–3.1M VND/month** (Decree 238/2025), **41%** base wedding gifts on cash on hand (VnExpress), and only **47%** of Gen Z hold a 3-month emergency buffer (UOB 2025). | On a 10M VND monthly income, a young worker faces roughly **25–45M VND/year in known expenses** with no dedicated place to prepare. |
| **3. Blank-screen setup barrier** | **15 of 58 comments** on a viral Vietnamese jar-splitting TikTok (943k views) asked how to start or what app to use; MoMo's blog notes **90%** want to budget while only **8%** do so consistently. | A blank "Create Quỹ" form stalls beginners; users need ready-made starter templates with suggested amounts. |
| **4. Bank leakage, regulation & trust rules** | Case Persona B manages 6 personal Quỹ manually in Apple Notes, yet moves **tuition and major savings to an external bank** to stop overspending. Legally, **Circular 40/2024/TT-NHNN** bans direct interest on e-wallet balances (yield must route via partners like Túi Thần Tài) and caps wallet volume at 100M VND/month; App Store reviews also flag fear of unexpected deductions (*"trừ tiền không lí do"*). | MoMo loses high-value balances to banks because Quỹ lacks spending guardrails—and any automation we add must be user-initiated, transparent in advance, and compliant with partner-yield rules. |

**Key Takeaway:** Hundreds of thousands of MoMo users already want separate personal compartments for living expenses and upcoming goals, but blank setup screens and zero-friction withdrawals push their largest savings out to external banks.

#### Synthesis of Primary User Interviews (n = 8)

Market numbers show *what* is happening, but understanding *why* users abandon Quỹ or move money back to banks required speaking with them directly. We conducted **eight in-depth interviews** (coded I1–I8) with urban Vietnamese MoMo users aged 18–26, spanning disciplined multi-fund savers, casual spenders, event-fund managers, and a former Quỹ abandoner. Four recurring pain clusters emerged:

| Pain Point Cluster | What Users Struggled With | Interview Evidence (I1–I8) | What We Designed to Fix It |
|---|---|---|---|
| **1. Instant withdrawals & impulse raids** | Moving money out of savings takes one tap with no warning, making it too easy to drain goals during stressful moments. | **7 of 8 interviewees** raided savings or overspent. I1 drained his fund to 67,000 VND on stress outings; I2 kept dipping into savings whenever spending money ran out at month-end and wanted a safety floor; I3 withdrew 100% of his first deposit; I4 moved everything back to his bank. | **Calm, overridable warnings (never hard locks):** a low-balance pop-up on Spending funds, a warning showing how many saving cycles a withdrawal delays a goal, and a 1-tap switch to a buffer fund. |
| **2. Blindness to spending impact** | Seeing only a raw VND balance hides how much one purchase eats out of a budget. | **4 of 4 event-fund users (I5–I8)** overspent inside a pooled fund (Travel, Tết, Graduation); 3 of 4 tracked manually in spreadsheets or phone notes and noticed too late. Meanwhile, I3 rejected mandatory sub-budgets as tedious (*"lằn nhằn"*). | **Live horizontal budget bar** on the payment screen showing exact budget impact before paying—without forcing sub-categories. |
| **3. Setup uncertainty & irregular income** | Users like Quỹ's fast setup over complex yield products, yet do not know how much to save and quit rigid schedules when income varies. | I1 and I3 avoided Túi Thần Tài as too complex; I2 chose Quỹ for instant setup. **I4 quit Quỹ** when fixed deposit reminders clashed with irregular income, asked for an iOS widget, and disliked cheesy gamification. | **Quick-Start templates** with pre-filled math, **1-tap schedule skips**, and a **forgiving streak** with Freeze and an opt-out toggle. |
| **4. Unofficial shop receipts** | Users avoid paying merchants directly from Quỹ because the confirmation screen looks unofficial. | **I1 always withdraws 100k–200k VND to his bank** before paying shops because MoMo shows his custom fund nickname (*"quỹ của GM"*) instead of his legal name, making cashiers suspicious. | **Clean Legal-Name Receipt** showing the user's verified legal name while hiding custom nicknames, balances, and promos. |

#### Problem Ranking

Combining our secondary research, MoMo's case data, and all eight interviews, we ranked the top three problems to solve first:

| Rank | Problem | Frequency & Severity | Why It Sits Here |
|---|---|---|---|
| **#1** | **Big known expenses and a buffer have no dedicated compartment** | High (yearly & seasonal) · High pain | Backed by MoMo's 63% Goal-fund pairing, Persona B's bank leakage, and Tết/tuition/wedding data. No local tool lets users save by deadline and pay directly when due. |
| **#2** | **Not knowing where to start splitting money** | High · Medium pain | Explains why 290,100 solo owners remain stuck at one Quỹ and why beginners stall on blank creation screens. |
| **#3** | **Unexpected costs leaking money from living and savings funds** | High · Medium pain | Experienced by 7 of 8 interviewees and backed by UOB's 47% emergency-fund gap. Solved via a dedicated buffer and checkout warnings. |

*(We chose not to build daily spending caps with automatic midnight sweeps—research shows daily budget alerts can backfire and automatic sweeps trigger fear of silent deductions—nor did we chase interest-rate dashboards that duplicate Túi Thần Tài.)*

**Key Takeaway:** Primary interviews confirm that users do not need a complex accounting app—they need guided setup for big upcoming expenses, clear spending visibility at checkout, flexible saving automation, and trustworthy merchant receipts.

---

### 1.2 Target User Profile, Jobs-to-be-Done & 4 Forces of Progress

With our top three problems ranked, we defined our primary target user and mapped both the jobs they hire Personal Quỹ to do and the habits or fears that hold them back from switching.

#### 3-Layer Target User Profile

- **Demographics:** Urban Vietnamese university students and early-career workers (**ages 18–26**) managing **3–15 million VND/month** (including students on ~600,000 VND weekly allowances) who already use MoMo for daily QR payments.
- **Behavior:** Already uses 1–3+ compartments (often pairing a spending fund with a goal), faces at least one major known expense in the next 12 months (Tết, tuition, wedding, rent), avoids heavy expense apps, and falls back to bank accounts, spreadsheets, or phone notes.
- **Psychographics:** Wants calm, guilt-free control over daily spending and confidence that big bills are covered—without hard locks, nagging reminders, or awkward shop receipts.

**Core Job Statement:**
> *"When I receive my income or pay for everyday expenses, I want to immediately set aside money for big upcoming bills and a safety buffer, see clearly how each purchase affects what is left, and pay directly when the bill arrives—so I stay in control without raiding my savings or moving money back to a bank."*

**How Might We Statement:**
> *"How might we help young MoMo users start splitting money effortlessly, stay on track for big known expenses, pause before impulse spending, and pay merchants directly from Quỹ—without losing Quỹ's instant simplicity or disrupting Group Quỹ?"*

![Jobs-to-be-Done and The 4 Forces of Progress](charts/fig-1b-jtbd-forces.png)

**Key Takeaway:** To win adoption, Personal Quỹ must amplify its core pull (one-glance goal certainty and effortless payday splits) while actively neutralizing user habit (2-minute Quick-Start templates) and anxiety (1-day advance notices, overridable warnings, and opt-out streaks).

---

### 1.3 Alternatives & Competitor Analysis

Before designing our solution, we evaluated every tool and manual workaround young Vietnamese users currently hire to separate money—showing why no existing option completes the full job on its own.

*(Legend: ● Full support · ◐ Partial support · ○ Not supported)*

| Alternative Hired Today | Real Separate Money | Compartment for Known Expenses | Pay Directly When Due | Suggests How to Split | No Manual Entry | Where It Breaks Down |
|---|---|---|---|---|---|---|
| **Single Bank Account / Cash** | ● *(cash)* / ○ *(1 bank)* | ◐ | ● *(bank)* / ○ *(cash)* | ○ | ● | One bank balance invites accidental raids on tuition or Tết cash; cash envelopes cannot pay via QR. |
| **Túi Thần Tài / Auto-Yield** *(Techcombank, VIB)* | ○ | ○ | ● | ○ | ● | Built for earning interest, not purpose-based compartments; I1 and I3 avoided it as too complex. |
| **Notes, Sheets & Expense Apps** *(Money Lover, MISA)* | ○ | ◐ | ○ | ◐ | ○ | Requires tedious manual entry; I5 and I8 only noticed overspending after the money was gone. |
| **Bank Goal Jars** *(Timo, VPBank, TPBank)* | ● | ● | ○ | ○ | ● | Money must be withdrawn before paying a shop, adding checkout friction and offering no split guidance. |
| **Today's MoMo Quỹ** *(Control Baseline)* | ● | ◐ | ● | ○ | ● | Already has real compartments and direct QR payment, but lacks starter templates, spending guardrails, flexible automation, and legal-name receipts. |

Internationally, deadline-driven compartments are already proven at scale—from **YNAB** and **Monzo Pots** to Indonesia's **Bank Jago** (40 million user-created pockets by late 2025). In Vietnam, MoMo Quỹ already owns the hardest infrastructure (segregated balances + direct QR payment), leaving guided setup and checkout guardrails as the missing layer.

**Key Takeaway:** MoMo Quỹ is uniquely positioned in Vietnam because it already combines real segregated compartments with direct QR merchant payment—closing the exact gap left open by bank jars and manual tracking apps.

---

### 1.4 Value Proposition, Positioning & Scope Trade-offs

Because no local alternative handles all five jobs together, we position Personal Quỹ as the simplest way in Vietnam to prepare for upcoming personal expenses and control everyday spending inside MoMo.

#### Value Proposition Statement

> *"For urban Vietnamese students and early-career workers (ages 18–26) who struggle with mixing living money and upcoming big expenses in one bank account or losing savings to zero-friction withdrawals, **Personal Quỹ MoMo** adds situation-based starter templates, transparent payday automation, live checkout guardrails, and clean legal-name receipts—so they can prepare for known expenses and pay directly without leaving MoMo."*

To verify that our solution fits both user needs and MoMo's business constraints, the diagram below summarizes our **Value Proposition Canvas** alongside the **3 Circles of Idea Screening** (Desirability, Feasibility, Viability):

![Value Proposition Canvas and 3 Circles Screening Summary](charts/fig-1b-vpc-screening.png)

#### What We Deliberately Cut (Scope Trade-offs)

Saying no to distracting features keeps Quỹ fast and uncluttered. Based on interview counter-signals, we explicitly cut four ideas from our MVP:

1. **Mandatory sub-category budgeting:** Rejected by I3 as tedious (*"lằn nhằn"*); deferred as an optional Phase 2 tool for large event funds.
2. **Daily spending caps and automatic midnight sweeps:** Academic research shows daily budget feedback can backfire, and automatic sweeps trigger fear of silent deductions.
3. **Hard locks without emergency override:** I2 explicitly required emergency access, so we use calm, overridable warnings instead of blocking urgent withdrawals.
4. **Complex investment or yield dashboards:** Duplicates Túi Thần Tài and recreates the complexity that drove I1 and I3 away.

**Preserving *Quỹ nhóm* (Group Quỹ):** Every personal feature sits as a lightweight layer on MoMo's existing Quỹ architecture. All group capabilities—multi-member contributions, withdrawal approvals, deputy managers (*Phó quỹ*), invite links, and shared feeds—stay **100% intact**, and any personal goal fund can invite others later.

**Key Takeaway:** Our value proposition passes all three screening tests—strong organic demand, low-effort reuse of MoMo's existing Quỹ system, and clear financial upside—while keeping *Quỹ nhóm* completely untouched.

---

### 1.5 Business Value for MoMo & Go-to-Market Strategy

Extending Quỹ to personal money management directly supports MoMo's core business goal of keeping balances inside the app (*"giữ và dùng tiền trong ứng dụng"*).

| MoMo Business Lever | How Personal Quỹ Drives It | Production KPI |
|---|---|---|
| **Retain high-value idle balances** | Dedicated Tết, tuition, and rent compartments stop users like Persona B from moving reserves out to external banks. | Average idle balance & holding duration per solo Quỹ owner. |
| **Convert 290,100 single-fund users** | Quick-Start templates help single-fund owners open a second compartment (Spending + Goal) on Day 1. | Solo multi-fund share above the **26.2% baseline** (North Star). |
| **Lift direct QR payments** | Clean Legal-Name Receipts remove shop-checkout embarrassment so users pay directly from Quỹ instead of withdrawing to a bank (I1). | Share of everyday QR payments funded directly from Quỹ. |

#### 3-Phase Go-to-Market (GTM) Plan

- **Phase 1 — In-App Conversion:** Trigger low-cost contextual prompts (*"Chuẩn bị cho khoản lớn sắp tới?"*) to MoMo's **290,100 single-fund owners** on payday, opening Quick-Start templates in two taps.
- **Phase 2 — Seasonal Campaigns:** Launch flagship campaigns around Vietnam's two biggest predictable expense spikes—**Tết** (Oct–Jan) and **Back-to-School / Tuition** (Jul–Sep).
- **Phase 3 — Solo-to-Group Loop:** Let solo goal owners tap *"Mời cùng góp"* on trips, weddings, or family Tết funds—converting personal savers back into MoMo's *Quỹ nhóm* growth engine.

**Key Takeaway:** Personal Quỹ unlocks three concrete business wins for MoMo—retaining multi-month savings balances, converting 290,100 existing single-fund owners, and lifting direct QR payments—at low acquisition cost.

---

## 2. Minimum Viable Product (MVP)

With our target user, core job, and scope boundaries locked, we translated the proposal into a buildable first release. Rather than rebuilding Quỹ from scratch, our MVP layers seven focused capabilities onto MoMo's existing 2024–2026 foundation so we can test our highest-risk assumptions fairly against today's live app.

### 2.1 MVP Scope: Existing MoMo Foundation vs. New Additions

Separating what Quỹ already offers (*Có sẵn*) from what our MVP adds (*Mới*) keeps engineering lean and preserves *Quỹ nhóm* with zero breaking changes.

| Product Area | Existing MoMo Foundation (*Có sẵn*) | New in Our MVP (*Mới*) | User Problem Addressed |
|---|---|---|---|
| **1. Visual Separation** | Basic fund creation, deposit/withdraw, and a raw balance list with no visual difference between spending and saving funds. | **Distinct Spending vs. Savings cards:** Thin horizontal budget bar on Spending cards; circular goal ring with on-track date (*"Dự kiến đủ vào..."*) on Savings cards. | Users mix up living cash and savings goals (42% Spending + Goal pairing; I1, I2, I5–I8). |
| **2. Onboarding & Setup** | Blank 3-step manual form requiring users to invent names, targets, and saving amounts from scratch. | **Quick-Start Templates (*Bắt đầu nhanh*):** Ready-made templates for Tết, tuition, wedding, rent, and emergency buffer with pre-filled per-payday math and a clear confirmation screen. | Users stall on blank screens and do not know how much to save (15/58 TikTok comments; 290,100 single-fund pool). |
| **3. Payday Allocation** | Manual one-by-one transfers from Ví MoMo into each fund every payday. | **Plan-Based Auto-Split (*Chia tiền tự động — Theo kế hoạch*):** Calculates each goal's exact top-up for the period, leaves cash for upcoming Auto-Contributions, and sends the rest to Spending (with 70/30, 80/20, 60/40 presets). | Manual payday math causes chaotic splits and accidental overspending (Persona B; MVP 1 starting-split gap). |
| **4. Saving Automation** | Recurring push reminders only (*reminds the user; never moves money*). | **Scheduled Auto-Contribution (*Tự động góp*):** Opt-in recurring transfers from Ví MoMo, Linked Bank, or Túi Thần Tài with a **1-day advance notice**, **1-tap skip**, and **1-tap catch-up** when behind. | Turns intention into action (90% vs. 8% gap) while removing fear of silent deductions and rigid reminders (I4; App Store reviews). |
| **5. Checkout Guardrails** | Instant zero-friction withdrawal and basic QR payment with no visual budget cue. | **Unified Money-Out** with 1-tap category tags, **Live Horizontal Budget Bar**, customizable ***Khoan đã nè!* Low-Balance Pop-Up**, and **Goal-Delay Warning** (*"chậm khoảng N lần góp"*) with 1-tap buffer switch. | Stops impulse savings raids (7 of 8 interviewees: I1–I4) and late overspending discovery (4 of 4 event-fund users: I5–I8). |
| **6. Merchant Checkout** | Transfer receipt displaying the user's custom fund nickname and promotional banners. | **Clean Legal-Name Merchant Receipt:** Shows the user's verified legal name in a clean layout while hiding custom nicknames, balances, and promos. | Stops users from withdrawing to a bank before paying shops to avoid cashier suspicion (I1). |
| **7. Habits & Visibility** | Basic activity feed, stats, and Action Center. | **Forgiving Cycle Streak (*Chuỗi*):** Aligned to scheduled transfers with **1-tap *Bảo vệ chuỗi* (Streak Freeze)** on the card, a ***Tắt chuỗi* opt-out toggle**, calm mascot nudges, and an **iOS Widget preview**. | Keeps motivation steady across irregular income without guilt or spam (I4). |
| **Group Funds (*Quỹ nhóm*)** | Multi-member contributions, invite links, withdrawal approvals, *Phó quỹ*, shared notes. | **100% Preserved (Zero Breaking Changes):** Shares the same underlying Quỹ model without altering any group flow. | Protects MoMo's 500,000+ active group funds. |

**Key Takeaway:** Our MVP adds only the seven high-impact personal layers missing from today's Quỹ—keeping engineering scope tight, every transfer transparent in history, and *Quỹ nhóm* completely intact.

---

### 2.2 Core User Journey & Design Principles

Rather than a crowded dashboard, the MVP works as one simple five-step money cycle. The four real prototype screens below show how Variant A guides a user from setup through checkout:

![Variant A Core Journey: Real Prototype Screens Across Setup, Automation, and Checkout](charts/fig-2a-core-journey-ui.png)

- **1. Set Up in Under 2 Minutes:** Pick a ready-made template in **Bắt đầu nhanh** (such as Tết or Tuition); the app pre-fills the target, deadline, and per-payday amount, then confirms the plan with an optional small first deposit.
- **2. Automate Payday With Full Control:** **Tự động góp** sends a **1-day advance notice** showing the exact amount and source, letting users approve, skip in one tap (*Bỏ qua lần này*) during a tight month, or catch up if behind—while **Chia tiền tự động** routes remaining cash by plan.
- **3. See Budget Impact Before Paying:** Typing a payment amount updates the **Live Budget Bar** in real time; dropping below the user's threshold triggers the calm ***Khoan đã nè!*** pop-up (always overridable), and tapping Savings shows how many cycles a raid delays the goal.
- **4. Pay Shops Directly:** Direct QR payments generate a **Clean Legal-Name Receipt** with zero custom nicknames or clutter, eliminating bank detours.
- **5. Spend on Due Date—or Invite Others:** When the big expense arrives, pay directly from the Goal Quỹ with zero friction, or invite friends/family (*"Mời cùng góp"*) to turn a solo goal into a shared *Quỹ nhóm*.

#### Three Behavioral Principles Behind Every Screen
- **Clarity over mental math:** Every card shows one clear health cue (a spending bar or a goal ring) and states plainly whether the user is on pace (*"Dự kiến đủ vào..."*).
- **Control builds trust:** Money never moves silently; every automated transfer includes a 1-day heads-up, a 1-tap skip, and a clear log entry.
- **Self-compassion over guilt:** Tight months use a 1-tap Streak Freeze instead of punishing resets, and users who dislike streaks can turn them off completely (*Tắt chuỗi*).

**Key Takeaway:** Every new feature fits naturally into five everyday money moments—guiding better decisions through clear visual cues and user-controlled defaults rather than hard locks or manual tracking.

---

### 2.3 Live Prototype Access & Real vs. Simulated Boundary

To observe real spending and saving decisions instead of static mockups, we built a hosted, mobile-first **MoMo web replica** containing both **Variant A (MVP)** and **Variant B (Stock MoMo)** in one codebase.

| Prototype Boundary | What Is Included |
|---|---|
| **Hosted Access Modes** | **Interactive Showcase (No Recording):** Locked Variant A (`/mvp`), Locked Variant B (`/goc`), and dual A/B demo (`/`).<br>**Validation Test Links (Consent-Gated):** Single-variant links (`/a`, `/b`) and counterbalanced back-to-back links (`/1` Stock MoMo → MVP; `/2` MVP → Stock MoMo). |
| **What Is Real & Interactive** | Full MoMo-style navigation; manual and Quick-Start fund creation; live budget bar math; customizable *Cảnh báo số dư* rules and *Khoan đã nè!* pop-up; Goal-Delay warnings and buffer redirects; Clean Legal-Name Receipt; Scheduled Auto-Contribution (1-day notice, skip, catch-up); Plan-Based Auto-Split; Cycle Streak, *Bảo vệ chuỗi*, and *Tắt chuỗi*; iOS Widget preview; and live cloud event logging. |
| **What Is Simulated** | Seeded demo balances (no real login, PIN, bank rails, or real VND); 1.5-second simulated QR checkout; accelerated calendars (7 days in MVP 1; 3 paydays in MVP 2); and automatic living-cost deductions between tasks. |
| **Prototype Limitations** | Because a web replica has no real bank rails or OS push notifications, Auto-Contributions trigger in-session on simulated paydays. Four Phase 2 features—a due-date summary screen, optional *"lock until due date"*, yearly renewal (*"tạo lại cho năm sau"*), and 1-tap *"Mời cùng góp"*—are scoped for later release. |

---

### 2.4 Development Plan: RICE Backlog & Phased Rollout

To hand MoMo's engineering team a clear build sequence, we translated our MVP features into prioritized user stories using **RICE** *(Reach × Impact × Confidence ÷ Effort)* and folded in our two-round validation findings (detailed in Section 3).

![Phased Rollout Roadmap: Ship Core MVP + Payday Polish Before Phase 2 Growth](charts/fig-2b-rice-roadmap.png)

| Phase | Core User Story | RICE Priority | Why It Sits Here (Research & Test Evidence) |
|---|---|---|---|
| **P0 · Launch Core** | *Create a goal in under 2 minutes using **Quick-Start Templates** with pre-filled payday math.* | **High** *(Wide reach, high impact, low effort)* | Directly unlocks the 290,100 single-fund pool; lifted *Easy to Get Started* by +3.05 points. |
| **P0 · Launch Core** | *See a **Live Budget Bar** and customizable **Khoan đã nè!** pop-up before confirming a payment.* | **High** *(Wide reach, high impact, low effort)* | Drove 2.6× more checkout pauses and 2.1× more cheaper-option switches in MVP 1. |
| **P0 · Launch Core** | *Turn on **Scheduled Auto-Contribution** with 1-day advance notice, 1-tap skip, and catch-up.* | **High** *(Wide reach, high impact, medium effort)* | Hit 71.4% adoption and 9.43/10 trust in MVP 2; directly solves the #1 big-expense problem. |
| **P0 · Launch Core** | *Show a **Clean Legal-Name Receipt** when paying merchants directly from Quỹ.* | **High** *(Moderate reach, high impact, low effort)* | Minimal engineering effort; removes direct-QR payment leakage (I1) with 100% test exposure. |
| **P0 · Launch Core** | *See a **Goal-Delay Warning** (with buffer switch) on savings raids and track a **forgiving Cycle Streak**.* | **Medium-High** *(Moderate reach, solid impact, low effort)* | Protects savings without hard locks; surfacing 1-tap Freeze lifted usage from 0% to 14.3%. |
| **P1 · Pre-Launch Polish** *(Iteration 3)* | *Auto-prompt **Plan-Based Auto-Split** on payday and warn before manually over-funding a goal.* | **High** *(Wide reach, high impact, low effort)* | **#1 validation fix:** Only 14.3% found Auto-Split unprompted in MVP 2, causing two testers to over-fund goals and starve living money. |
| **P1 · Pre-Launch Polish** *(Iteration 3)* | *Sharpen **Khoan đã nè!** consequence wording so more users pause on tight purchases.* | **Medium-High** *(Moderate reach, solid impact, low effort)* | Alert pause rate stayed at 25%–29% (below our 50% bar); simple copy and threshold fix. |
| **Phase 2 · Growth** | *Add **Due-Date Payment Screen**, yearly renewal, 1-tap **Mời cùng góp**, optional soft lock, event sub-budgets, and **native iOS Widget**.* | **Lower Immediate RICE** *(Niche reach or higher OS effort)* | Native iOS Widget had 0% prototype discovery and higher OS effort; defer until core P0/P1 habits prove out in production. |

**Key Takeaway:** Shipping the P0 launch core together with two lightweight P1 payday fixes lets MoMo validate real-world retention in a 10% controlled beta before investing in Phase 2 seasonal and native-OS features.

---

## 3. Validation Report

Interviews showed us what users *say* they struggle with, but real product validation requires observing what people *actually do* under financial pressure. To test our MVP objectively against today's Stock MoMo experience, we ran two sequential A/B simulations that captured both in-app behavior and post-test ratings.

### 3.1 How We Tested

Rather than asking hypothetical opinions, we built an interactive test directly inside our mobile MoMo replica so participants experienced real budget trade-offs:

- **Interactive money-management game:** Testers played through accelerated real-life money scenarios (receiving income, splitting funds, facing tempting outings, handling unexpected emergencies, and paying a target expense) inside a working mobile prototype.
- **Back-to-back A/B comparison:** Each participant played **both** Variant B (Stock MoMo) and Variant A (our MVP) in sequence using parallel stories with identical VND amounts, so differences in decisions reflected the product design rather than different prices.
- **Automated cloud tracking + short survey:** Our backend automatically recorded every tap, transfer, checkout pause, and ending balance—paired with a standardized 1–10 post-game survey (where 10 is always the strongest positive rating) and an open feedback question.
- **Two iterative rounds (MVP 1 → MVP 2):** We ran **MVP 1** first (26 clean completed runs: 14 Variant A, 12 Variant B across 12 matched pairs + 2 single runs; 84% completion past Day 1) to validate our initial spending-control concepts. When MVP 1 confirmed strong wins but exposed specific setup and discovery gaps, we upgraded the prototype and ran **MVP 2** (15 clean completed runs: 7 Variant A, 8 Variant B across 7 unique testers / 6 matched pairs; 88% completion past Task 1) to validate our new allocation and automation features.

#### Two Types of Evidence We Tracked

Throughout Section 3, we separate **observed in-game actions** from **user survey opinions** and note which round each metric belongs to:

- **Observed In-Game Behavior (Recorded Automatically):**
  - *Checkout Pauses & Switches to Cheaper Options (MVP 1 only):* Whether a tester backed out of the QR payment screen after seeing their remaining budget, or returned to choose a lower-priced option instead of an expensive one.
  - *Reached the 3,000,000 VND Goal on Time & Capped Goal Progress (MVP 2 only):* Share of testers whose Goal Quỹ held at least 3,000,000 VND by the due date, paired with average goal progress capped at 100% so over-funding does not distort the average.
  - *Savings / Goal Raid Rate (Both MVP 1 & MVP 2):* Share of testers who pulled money out of their Savings or Goal Quỹ to cover an unplanned outing or emergency.
  - *Feature Adoption & Dead-End Taps (Both MVP 1 & MVP 2):* Share of Variant A testers who actually triggered each new feature, plus how often testers tapped non-working or confusing areas while navigating.
- **User Survey Scores (Both MVP 1 & MVP 2, 1–10 Scale):** Self-reported ratings submitted right after each run. Because MVP 1 and MVP 2 used differently worded surveys, their scores are never averaged together; we spotlight the most decisive questions below and place full survey tables in the Appendix.

---

### 3.2 What MVP 1 Tested & What Counted as Success

MVP 1 used a **7-day spending game** (1,000,000 VND weekly budget, three tiered daily spending choices, a 20-second Flash Sale, a Day 6 mandatory emergency, and a Day 7 saving target) to test four core features. Before collecting live data, we locked a simple pass/fail bar for each feature:

| MVP 1 Feature Tested | What It Does & Pre-Test Success Bar |
|---|---|
| **1. Live Budget Bar & Low-Balance Warning** | Shows a real-time horizontal bar on the payment screen illustrating how much of the weekly spending budget a purchase will consume, plus a calm pause when a payment drops the fund below 20%.<br>**Success bar:** More checkout pauses and switches to cheaper options than Stock MoMo, and at least a 50% pause rate when the low-balance warning fires. |
| **2. Distinct Spending vs. Savings Guardrails** | Visually separates daily spending funds from savings goals and warns users before raiding savings during emergencies.<br>**Success bar:** Higher Day 6 emergency buffer survival, a lower savings raid rate, and higher user ratings on *Protecting Savings*. |
| **3. Clean Legal-Name Merchant Receipt** | Displays the user's verified legal name on outgoing payment confirmations while hiding custom fund nicknames, balances, and promotional clutter.<br>**Success bar:** 100% clean receipt exposure across completed Variant A runs. |
| **4. Forgiving Saving Streak, Freeze & iOS Widget** | Tracks consistent saving cycles with an optional Streak Freeze for tight weeks and a glanceable Home Screen widget.<br>**Success bar:** At least 60% Day 7 streak completion in Variant A, plus measurable discovery of Streak Freeze and the Widget. |

---

### 3.3 MVP 1 Results: Validating In-the-Moment Spending Control

MVP 1 delivered a well-counterbalanced baseline (paired links split evenly at **5 BA vs. 4 AB**). The charts and precision tables below spotlight the key behavioral outcomes that answer whether live budget visibility changes spending decisions *(full metric sheets appear in the Appendix)*.

#### Key Behavioral & Usability Outcomes (MVP 1)

![MVP 1 Behavioral Outcomes: Checkout Self-Correction and Savings Protection](charts/fig-3a-mvp1-behavior.png)

| Key Metric | Variant B (Stock MoMo) | Variant A (MVP) | What Happened |
|---|---:|---:|---|
| **Checkout Pauses per Run** *(backing out of QR payment to reconsider)* | 0.33 | **0.86** | **2.6× more pauses** — testers stopped on the payment screen after seeing their budget bar drop |
| **Switches to Cheaper Option per Run** | 0.17 | **0.36** | **2.1× more downgrades** — for example, backing out of an expensive outing or item to pick a cheaper option after seeing what remained |
| **Daily Choice Spending** *(median)* | 318,333 VND *(305k)* | **297,143 VND** *(265k)* | **Lower discretionary spend in A** (-40,000 VND lower median spend) |
| **Day 6 Emergency Buffer Survival** | 58.3% | **64.3%** | **+6.0 percentage points** more testers covered the Day 6 emergency without raiding savings |
| **Savings Raid Rate** | 41.7% | **35.7%** | **-6.0 percentage points** fewer testers raided their savings fund |
| **Ending Savings Balance** *(median)* | **362,917 VND** *(350k)* | 221,071 VND *(200k)* | **-39.1% lower in A** — caused by chaotic Day 1 starting splits |
| **Dead-End Taps per Run** | 1.92 | **0.57** | **3.4× fewer navigation mistakes** in Variant A |

#### Core Post-Game Survey Scores (MVP 1, 1–10 Scale)

We highlight the three survey questions most directly tied to MVP 1's spending-control value *(Variant A also scored higher on Thinking Before Spending at 7.29 vs. 6.75 and tied on Task Support at 7.93 vs. 7.92; all five questions are in the Appendix)*.

![MVP 1 Core Survey Lift and Variant A Feature Adoption](charts/fig-3b-mvp1-survey-funnel.png)

| Survey Question Asked After Each Run | Variant B (Stock MoMo) | Variant A (MVP) | Lift (A vs. B) | Paired Wins (12 Pairs) |
|---|---:|---:|---:|---:|
| **Knowing What Is Left to Spend** — *When deciding whether to buy something, how clearly did you know how much money you had left?* | 8.08 | **9.07** | **+0.99** | 6 / 12 (5 ties, 1 loss) |
| **Protecting Savings Under Pressure** — *How well did the app help you keep your savings intact, even when unexpected expenses came up?* | 5.50 | **6.93** | **+1.43** | **8 / 12** (3 ties, 1 loss) |
| **Real-World Money Management Value** — *If this were a real MoMo feature, how much better would it help you manage your money?* | 5.75 | **7.29** | **+1.54** | **8 / 12** (1 tie, 3 losses) |

#### What This Data Tells Us
- **The Live Budget Bar works:** Variant A outscored Stock MoMo on all five survey questions—even on Run 1 alone—and drove **2.6× more checkout pauses** and **2.1× more switches to cheaper options**. For example, testers who initially selected a pricier dining or shopping option frequently backed out once the checkout screen showed how much of their weekly budget that single purchase would consume, then returned to pick a cheaper option.
- **Why ending savings still trailed despite smarter spending:** Without upfront split guidance on Day 1, Variant A testers allocated anywhere from **0 VND to 800,000 VND** to Savings. Two testers put 0 VND into Savings from the start, while another put only 150,000 VND into Spending and wrote: *"quá nhiều quỹ xong rồi hết tiền quỹ này phải lấy tiền quỹ kia r chia quỹ làm gì, giao diện nhiều thông tin quá."* This proved that a good spending bar cannot save a user whose starting allocation is broken.
- **Discovery gaps exposed:** Testers tapped past the soft low-balance alert 71.4% of the time (only 28.6% paused), and **0%** discovered Streak Freeze or the iOS Widget because both were buried inside secondary menus.

**Key Takeaway:** MVP 1 decisively validated our **Live Budget Bar**—driving 2.6× more checkout pauses, 2.1× more switches to cheaper options, and a +1.54 lift in real-world usefulness—while exposing three concrete gaps (unguided starting splits, a weak alert prompt, and hidden retention tools) that directly drove MVP 2.

---

### 3.4 From MVP 1 to MVP 2: What We Upgraded & What Counted as Success

With in-the-moment spending visibility already proven in MVP 1, we upgraded the prototype to fix the exact gaps uncovered above and shifted MVP 2 to a **3-month big-expense game** (preparing for a 3,000,000 VND Tết homecoming or brother's wedding across three monthly paydays while living costs drain automatically, interrupted by one friend invitation and one 450,000 VND repair).

| Gap Uncovered in MVP 1 | Upgrade Shipped in MVP 2 & Pre-Test Success Bar |
|---|---|
| **Chaotic unguided starting splits** *(0–800k VND spread broke ending savings)* | Added **Quick-Start Templates** (*Bắt đầu nhanh*) with per-payday math and **Plan-Based Auto-Split** (*Chia tiền tự động — Theo kế hoạch*) defaulting to each goal's planned contribution.<br>**Success bar:** Higher *Easy to Get Started* rating, at least 60% adoption of Quick-Start or guided split, and a higher share reaching the 3,000,000 VND goal on time. |
| **Manual payday effort & no recovery after a tight month** | Added **Scheduled Auto-Contribution** (*Tự động góp*) with a transparent 1-day advance notice, 1-tap skip, and 1-tap shortfall catch-up when a plan falls behind.<br>**Success bar:** At least 50% Auto-Contribution adoption while scoring higher than Stock MoMo on both *Payday Allocation Ease* and *Trust That Money Only Moves With Consent*. |
| **Soft low-balance alert** *(only 28.6% paused)* | Redesigned into a centered modal pop-up (*Khoan đã nè!*) highlighting *"Để mình xem lại"* + **per-Quỹ custom alert rules** (*Cảnh báo số dư*).<br>**Success bar:** Lift alert pause rate toward our 50% bar and improve *Weighing Unplanned Spend* ratings. |
| **0% Streak Freeze discovery & dense cards** | Surfaced **1-tap Bảo vệ chuỗi** directly on the streak card (with a **Tắt chuỗi** opt-out) and simplified home cards to one health cue each.<br>**Success bar:** Measurable Streak Freeze usage above 0% and fewer navigation dead-ends. |

---

### 3.5 MVP 2 Results: Validating Multi-Month Allocation & Automation

MVP 2 focused squarely on testing whether our new setup, allocation, and automation tools help users arrive ready for a 3,000,000 VND known expense over three paydays.

#### Key Allocation & Outcome Metrics (MVP 2)

![MVP 2 Allocation Outcomes and Variant A Feature Usage](charts/fig-3c-mvp2-outcomes-funnel.png)

| Key Metric | Variant B (Stock MoMo) | Variant A (MVP) | What Happened |
|---|---:|---:|---|
| **Reached the 3,000,000 VND Goal on Time** | 50.0% *(4 of 8 testers)* | **85.7%** *(6 of 7 testers)* | **+35.7 percentage points** more testers saved the full target by the due date |
| **Average Goal Progress (Capped at 100%)** | 71.2% | **99.6%** | Six of seven Variant A testers saved the full 3,000,000 VND target, and the remaining tester saved 2,900,000 VND (97% of the goal) |
| **Savings / Goal Raid Rate** | **50.0%** | 57.1% | **+7.1 pp higher raids in A** — caused by two testers over-funding their Goal Quỹ and starving their Spending Quỹ |
| **Dead-End Taps per Run** | 4.63 | **3.43** | **1.3× fewer navigation mistakes** in Variant A |

#### Core Post-Game Survey Scores (MVP 2, 1–10 Scale)

We highlight the four survey questions that directly measure MVP 2's core setup, readiness, trust, and business-value goals *(Variant A also outperformed Stock MoMo on the other three questions—Payday Allocation Ease +1.82, Weighing Unplanned Spend +1.98, and Knowing If On Track +1.54; full 7-question results appear in the Appendix)*.

![MVP 2 Core Survey Lift Across 4 Key Dimensions](charts/fig-3d-mvp2-survey.png)

| Survey Question Asked After Each Run | Variant B (Stock MoMo) | Variant A (MVP) | Lift (A vs. B) | Paired Wins (6 Pairs) |
|---|---:|---:|---:|---:|
| **Easy to Get Started** — *On the first task, how easy was it to start preparing for your big upcoming expense?* | 5.38 | **8.43** | **+3.05** | **6 / 6** (0 losses) |
| **Ready for the Big Expense** — *How well did the app help you save enough money for a known major expense like Tết or a wedding?* | 7.00 | **9.29** | **+2.29** | 4 / 6 (2 ties, 0 losses) |
| **Trust That Money Only Moves With Consent** — *How confident were you that your money only moved when you knew about it and agreed?* | 7.63 | **9.43** | **+1.80** | **5 / 6** (1 tie, 0 losses) |
| **Willingness to Keep Money in Quỹ** — *In real life, how willing would you be to keep money for a big expense inside Quỹ instead of a bank account or cash?* | 6.38 | **8.43** | **+2.05** | 4 / 6 (1 tie, 1 loss) |

#### What This Data Tells Us
- **Setup friction is decisively solved:** **Easy to Get Started** jumped **+3.05 points** and won **6 of 6 matched pairs**, lifting on-time goal completion from **50.0% to 85.7%**. One matched tester (Truc) illustrates the shift clearly: in Stock MoMo, she saved only 49% of her target and wrote *"Không biết chia ntn là hợp lý, game cũng ko remind là tháng 1 cần để dành bao nhiêu"* ("Didn't know how to split reasonably, and the app didn't remind me how much to save in Month 1"). In Variant A, she used Quick-Start and Auto-Contribution and hit **100%** of her goal on time.
- **Transparent automation builds trust instead of fear:** **71.4%** of Variant A testers ran **Tự động góp**, yet **Trust** climbed to **9.43 out of 10 (+1.80 over Stock MoMo)**. Giving users a 1-day advance notice with a 1-tap skip turns auto-debit anxiety into confidence—and lifted **Willingness to Keep Money in Quỹ** by **+2.05 points**, directly supporting MoMo's goal of retaining idle balances inside the app.
- **Surfacing Streak Freeze worked, but Auto-Split stayed too hidden:** Placing **Bảo vệ chuỗi** directly on the streak card lifted usage from **0.0% in MVP 1 to 14.3% in MVP 2**. However, **85.7%** of Variant A testers never opened **Chia tiền tự động (Auto-Split)**. Without that payday guide, two testers manually moved **7,000,000 VND** into their 3,000,000 VND Goal Quỹ—leaving 0 VND in their Spending Quỹ for automatic monthly living costs and forcing raids (explaining the 57.1% raid rate).

**Key Takeaway:** MVP 2 validates our new allocation and automation engine (**85.7%** on-time goal completion, **71.4%** Auto-Contribution adoption, **+3.05** Easy to Get Started, **9.43/10** Trust) and pinpoints our highest-leverage pre-launch fix: prompting Plan-Based Auto-Split automatically on payday so users never over-fund a goal at the expense of living money.

---

### 3.6 Bias Audit & Honest Limitations

Auditing sample balance and test-design limits ensures we report only what the evidence can genuinely support.

| Limitation / Risk | What We Observed | How We Account for It |
|---|---|---|
| **Order Bias in MVP 2 (BA Skew)** | MVP 1 was well-balanced (**5 BA vs. 4 AB**), whereas MVP 2 finished skewed **5 BA vs. 1 AB** (5 of 7 Variant A runs were played second). | Second-run testers already know living costs drain automatically, which can flatter Variant A outcomes. We report paired deltas transparently and recommend counterbalanced live A/B testing in production. |
| **Outlier Sessions** | One tester drove 6 of 12 Variant A pauses in MVP 1; one tester (Minh) logged 3 Run 1 sessions and over-funded a 3M goal with 7M in MVP 2. | We report medians, capped goal progress, and paired win-rates alongside averages so single outliers cannot distort conclusions. |
| **Template-to-Story Fit (MVP 2)** | Script S1 ("Tết") matches the default Tết template (3M VND, Jan 31), whereas Script S2 ("Brother's wedding") does not match the 1M wedding template. | Noted explicitly when interpreting setup ease across S1 and S2. |
| **Simulated Time & Stakes** | A 10-minute game cannot fully replicate 3 months of real financial emotion—and full tester attention actually *understates* how much Auto-Contribution prevents real-world forgetting. | Treat prototype metrics as directional behavioral proof, not guaranteed production retention. |

**Key Takeaway:** MVP 1's spending-control findings are well-counterbalanced and robust, while MVP 2's strong directional wins should be confirmed with a balanced production A/B rollout before scaling nationwide.

---

### 3.7 Hypothesis Scorecard & Recommendation for MoMo

Combining both rounds gives MoMo's product leadership a clear **Proceed with Targeted Payday Polish** decision—grounded in measured results and separated cleanly from expected real-world impact.

| MVP Feature | Verdict | Evidence Summary (MVP 1 + MVP 2) |
|---|---|---|
| **1. Live Budget Bar & Low-Balance Pop-Up** | **Validated (Bar) / Polish Alert** | MVP 1 proved **2.6× more checkout pauses**, **2.1× more switches to cheaper options**, and **+0.99** budget clarity. Alert pause rate remains 25%–29% (below our 50% bar). |
| **2. Quick-Start Templates & Plan-Based Split** | **Validated (Templates) / Surface Split** | **+3.05** Easy to Get Started (6/6 paired wins), **57.1%** Quick-Start use, and **85.7% vs. 50.0%** on-time goal completion; only **14.3%** discovered Auto-Split. |
| **3. Scheduled Auto-Contribution** | **Strongly Validated** | **71.4%** ran Auto-Contribution; **+1.82** Payday Allocation Ease and **9.43/10 (+1.80)** Trust. |
| **4. Savings Protection Guardrails** | **Partially Validated** | Strong perceived protection (+1.43 MVP 1; +2.29 Big-Expense Readiness MVP 2) and +6.0 pp Day 6 survival (MVP 1), but MVP 2 raids (57.1%) require a payday over-funding guardrail. |
| **5. Clean Receipt, Streak & Widget** | **Keep Receipt & Streak / Defer Widget** | **100%** Clean Receipt exposure; Streak Freeze lifted from **0% to 14.3%** once surfaced; iOS Widget stayed at **0%** (defer to Phase 2). |

#### Measured Prototype Results vs. Expected Production Impact
- **Directly Measured in Prototype:** Unanimous survey wins across **all 12 survey dimensions** across both rounds (led by +3.05 Easy to Get Started, +2.29 Ready for Big Expense, +2.05 Willingness to Keep Money in Quỹ, +1.80 Trust, and +1.54 Real-World Money Management Value), **2.6× more checkout pauses** and **2.1× more cheaper-option switches** (MVP 1), **85.7% vs. 50.0%** on-time goal completion and **71.4%** Auto-Contribution adoption (MVP 2), and **1.3×–3.4× fewer dead-end taps**.
- **One Pre-Launch Fix (Iteration 3):** Auto-prompt **Plan-Based Auto-Split** when salary arrives and add a gentle warning if a manual deposit exceeds the remaining goal target, while deferring the iOS Widget to Phase 2.
- **Expected Real-World Impact & Production KPIs (Post-Launch):** Grow solo multi-fund active users above the **26.2%** baseline (North Star); convert single-fund owners (290,100 pool) via Quick-Start; track 30-day Auto-Contribution retention, average idle balance kept inside MoMo, and direct QR payment share from Quỹ—with **zero cannibalization of Group Quỹ (*Quỹ nhóm*)** and near-zero unintended-deduction complaints as strict guardrails.

**Key Takeaway:** MVP 1 proved **in-the-moment spending control**, MVP 2 proved **trusted multi-month goal preparation**, and surfacing Plan-Based Auto-Split on payday is the single highest-leverage polish needed before rolling out to MoMo users.

---

## 4. Appendix & Supporting Evidence

*(Google Drive index to be linked before final submission.)*

- **4.1 Primary User Research:** Recruitment criteria, Round 1 interview guides, and anonymized notes/syntheses (I1–I8).
- **4.2 Validation Testing Package:** MVP 1 & MVP 2 test scripts, full telemetry & survey spreadsheets (including secondary metrics and all 12 survey questions), and versioned prototype links.
- **4.3 Supporting Product Analyses:** Customer Journey Map (As-Is vs. To-Be), Alternatives Matrix, Value Proposition Canvas, RICE Backlog, and verified references.