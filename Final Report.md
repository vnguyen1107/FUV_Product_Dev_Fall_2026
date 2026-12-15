> **WORKING NOTES (REMOVE BEFORE FINAL EXPORT)**
> - **Current Status:** Complete end-to-end report audited and polished (Executive Summary + Sections 1, 2, 3, and 4) with all **8 high-resolution visuals** generated and embedded (`charts/fig-1a` through `fig-3d`) using our final locked datasets (MVP 1 n = 26; MVP 2 n = 15).
> - **Before Final Submission:** (1) Add live Google Drive URLs to Section 4 (Appendix); (2) Delete this Working Notes box.

---

# Quỹ MoMo Personal Finance — Final Product Proposal, MVP & Validation Report

This report presents our product proposal, live MVP, and two-round A/B validation results for extending Quỹ MoMo from shared group funds (*Quỹ chung*) to personal money management (*Quỹ cá nhân*). It is organized into an Executive Summary and three core sections—Product Proposal, Minimum Viable Product, and Validation Report—followed by the Appendix index.

**Essential Terms:**
- **Quỹ:** A dedicated money compartment inside the MoMo app with its own balance, label, goal, and transaction history.
- **Variant A (MVP):** Our redesigned personal Quỹ prototype containing all newly proposed onboarding, saving automation, spending guardrails, and checkout features.
- **Variant B (Stock MoMo):** A faithful replica of today's existing MoMo Quỹ experience, used as the control baseline in A/B testing.
- **Within-Subjects A/B Test:** A test design where the same participant plays both Variant A and Variant B under parallel scenarios, allowing direct comparison of how each version changes their actual behavior and ratings.
- **RICE:** A prioritization framework ranking features by Reach × Impact × Confidence ÷ Effort.

---

## Executive Summary

MoMo's **Quỹ** has grown past **500,000 active multi-person funds per month**, yet solo users are already repurposing it for personal money management: **26.2%** of solo Quỹ owners now hold two or more funds (up from 19.6%), while roughly **290,100 single-fund owners** remain stalled at one fund. Meanwhile, primary interviews (n = 8) and market research show that urban Vietnamese youth (ages 18–26) still move high-value reserves—such as Tết, tuition, wedding, and rent money—out to external banks because Quỹ lacks setup guidance, spending guardrails, flexible saving automation, and official-looking merchant receipts.

- **The Product Proposal (Section 1):** Extend Quỹ with lightweight personal compartments (*Quỹ Việc Sắp Tới*) built directly on MoMo's existing Quỹ ledger and QR payment rails—preserving *Quỹ chung* 100% intact and complying with Circular 40/2024/TT-NHNN.
- **The MVP (Section 2):** A live, mobile-first MoMo replica adding seven targeted capabilities: distinct Spending vs. Savings cards, Quick-Start templates (*Bắt đầu nhanh*), Plan-Based Auto-Split (*Chia tiền tự động*), Scheduled Auto-Contribution (*Tự động góp* with 1-day advance notice and 1-tap skip), checkout guardrails (Live Budget Bar, customizable *Khoan đã nè!* alerts, and Savings Raid delay warnings), a Clean Legal-Name Merchant Receipt, and a forgiving Cycle Streak with 1-tap *Bảo vệ chuỗi* and opt-out.
- **Two-Round A/B Validation (Section 3):** Across **41 clean completed within-subjects runs** (MVP 1: n = 26; MVP 2: n = 15), Variant A outperformed Stock MoMo on **all 12 survey dimensions**. MVP 1 proved **2.6× more checkout pauses**, **2.1× more switches to cheaper options**, and a **+1.54** lift in real-world usefulness. MVP 2 proved **85.7% vs. 50.0%** on-time goal completion, **71.4%** Auto-Contribution adoption, **+3.05** *Easy to Get Started* (6/6 paired wins), **9.43/10 (+1.80)** *Trust*, and **+2.05** *Willingness to Keep Money in Quỹ*.
- **Recommendation:** **Proceed to production** with one high-leverage pre-launch fix (Iteration 3): auto-prompt **Plan-Based Auto-Split** on payday and warn users before manually over-funding a goal at the expense of living money, while deferring the native iOS Widget to Phase 2.

---

## 1. Product Proposal

MoMo originally built Quỹ for shared group expenses, yet user behavior shows a fast-growing shift toward personal money management. Before proposing any new features, we examined MoMo's behavioral data, verified desk research, and conducted eight primary user interviews to make sure our solution addresses a high-frequency financial struggle without hurting *Quỹ chung*.

### 1.1 Market Signals & Primary User Discovery

MoMo's group funds reached more than **500,000 active multi-person funds per month** by September 2026, up nearly 78% since January 2025. Alongside that group momentum, solo users are already repurposing Quỹ as labeled digital envelopes for their own monthly cashflow, even without dedicated personal-finance tools.

#### Behavioral & Market Signals

| Observed Signal | Evidence from MoMo Data & Desk Research | Product Implication |
|---|---|---|
| **Rapid solo multi-fund growth** | Solo owners holding 2 or more Quỹ rose from **19.6% (Jan 2025) to 26.2% (Sep 2026)**; those holding 3 or more nearly doubled from **5.6% to 10.7%**. | Demand for personal money compartments is already organic inside Quỹ. |
| **Clear Spending + Goal pairing** | Among 103,000 multi-fund owners, roughly **42% pair a Spending fund with a Goal fund**, and **63% hold at least one Goal fund** (while only 9% hold two Spending funds). | Users primarily want to separate everyday living money from protected upcoming goals. |
| **Large single-fund conversion pool** | Roughly **290,100 solo Quỹ owners** (out of about 393,100 total) still hold only one fund. | Lowering setup friction can convert a large existing base into multi-fund users. |
| **Idle balances leaking to banks** | Case Persona B runs six personal Quỹ by hand (calculating a 280,000 VND daily budget in Apple Notes every morning), yet keeps **tuition and major savings at an external bank** as a barrier against overspending. | Because Quỹ has zero withdrawal friction, MoMo loses high-value balances to banks. |
| **Predictable annual expense shocks** | Tết spending per person can **double** (+6.7 million VND on average; Cimigo via VnExpress), **41%** decide wedding gifts by cash on hand (VnExpress, 4,000 readers), public university tuition caps run **1.5–3.1 million VND/month** (Decree 238/2025/NĐ-CP), and only **47%** of Gen Z hold a 3-month emergency fund (UOB ACSS 2025, self-reported). | On an assumed 10 million VND monthly income, a young worker faces roughly **25–45 million VND in known yearly expenses** (2.5–4 months of pay) with no dedicated compartment. |
| **Onboarding barrier ("not knowing where to start")** | At least **15 of 58 comments** read on a viral jar-splitting TikTok post (943,000 views, @tran.huongnoii) asked what app to use or how to start; MoMo's own blog notes that **90%** want to manage spending while only **8%** do so systematically (self-reported). | Blank creation screens stall adoption; users need concrete starting templates tied to real Vietnamese expenses. |
| **Legal & automation trust constraints** | Circular **40/2024/TT-NHNN** prohibits e-wallets from paying interest directly on wallet balances (Article 25, Clause 5; yield must route through a partner such as Túi Thần Tài) and caps personal wallet transactions at **100 million VND/month** (Article 26, Clause 1). Recent App Store reviews also flag fear of unexpected deductions (*"trừ tiền không lí do"*) and frozen funds (*"treo tiền"*). | Personal Quỹ must stay within partner-yield rules and make every automated transfer user-initiated, transparent in advance, and easy to skip or turn off. |

![MoMo Solo Quỹ Opportunity: Multi-Fund Growth and Single-Fund Conversion Pool](charts/fig-1a-solo-opportunity.png)

#### Synthesis of Primary User Interviews (n = 8)

Quantitative signals show *what* is happening, but understanding *why* users abandon Quỹ or move money back to banks required speaking with them directly. We conducted **eight in-depth interviews** (coded I1–I8) with urban Vietnamese MoMo users aged 18–26, spanning disciplined multi-fund savers, casual spenders, event-fund managers, and a former Quỹ abandoner. Four recurring pain clusters emerged:

| Pain Point Cluster | Core User Struggle | Primary Interview Evidence | Design Consequence |
|---|---|---|---|
| **1. Zero withdrawal friction & impulse raids** | Instant, consequence-free transfers make it too easy to drain savings during stressful or impulsive moments. | **7 of 8 interviewees** raided savings or overspent a fund. I1 drained his personal fund down to 67,000 VND on stress outings; I2 used savings as an un-gated late-month fallback and wanted a safety floor; I3 withdrew 100% of his first deposit; I4 moved everything back to his bank. | Add **soft, reversible friction**: a low-balance pop-up on Spending funds, a delay warning on Savings withdrawals, and a one-tap redirect to a buffer fund. |
| **2. Mental-math blindness during spending** | Seeing only a raw VND balance hides how much a single purchase consumes out of a cycle's budget. | **4 of 4 event-fund users (I5–I8)** overspent inside a pooled fund (Travel, Tết, Graduation); 3 of 4 relied on spreadsheets or phone notes and caught overspending only after the fact. Counter-signal: I3 rejected mandatory sub-budgeting as tedious (*"lằn nhằn"*). | Display a **live horizontal budget bar** during payment entry so users see exact budget impact before confirming—without forcing sub-category setup. |
| **3. Setup friction, irregular income & passive visibility** | Users value Quỹ's instant setup over complex yield products, yet quit rigid saving schedules when monthly income fluctuates. | I1 and I3 avoided Túi Thần Tài because onboarding and terms felt complex; I2 chose Quỹ for instant setup. **I4 abandoned Quỹ** when fixed deposit reminders clashed with irregular income, asked for an iOS Home Screen widget, and warned against cheesy gamification. | Offer **Quick-Start templates**, **forgiving streaks with Freeze and opt-out**, one-tap schedule skips, and a glanceable widget option. |
| **4. Merchant checkout legitimacy** | Users avoid paying shops directly from Quỹ because transfer receipts look unofficial. | **I1 always withdraws 100,000–200,000 VND to his bank** before paying merchants because the receipt shows his custom fund nickname (*"quỹ của GM"*) instead of his legal name, causing cashiers to question it. | Provide a **Clean Legal-Name Merchant Receipt** that displays the verified legal name while hiding custom nicknames, balances, and promos. |

*(In addition, I7 requested quick category tags on shared withdrawals to stop manual spreadsheet reconciliation, whereas I1 rejected group visibility on personal funds—reinforcing that category tags should be one-tap and all Group Quỹ features must remain strictly opt-in.)*

#### Problem Ranking

Combining our desk research, MoMo's behavioral data, and all eight interviews, we ranked the top three problems by frequency, pain severity, evidence strength, and whether Quỹ can uniquely solve them:

| Rank | Problem | Frequency & Severity | Why It Sits Here |
|---|---|---|---|
| **#1** | **Big known expenses and a buffer have no dedicated compartment** | High (yearly & seasonal) · High pain | Backed by MoMo's 63% Goal-fund pairing, Persona B's bank leakage, and multiple market surveys (Tết, tuition, weddings). No existing local alternative lets users save by deadline and pay directly when due. |
| **#2** | **Not knowing where to start splitting money** | High · Medium pain | Explains why 290,100 solo owners remain stuck at one Quỹ and why 15 of 58 TikTok viewers asked how to begin. Solvable directly inside onboarding. |
| **#3** | **Unexpected costs leaking money from living and savings funds** | High · Medium pain | Experienced by 7 of 8 interviewees and corroborated by UOB's 47% emergency-fund gap. Addressed through a dedicated buffer compartment and checkout guardrails. |

*(We deliberately deprioritized daily spending caps with midnight sweeps—where academic evidence shows daily budget feedback can backfire—and rejected interest-chasing and multi-platform consolidation, as 84% of Vietnamese e-wallet users intentionally use multiple platforms.)*

---

### 1.2 Target User Profile, Jobs-to-be-Done & 4 Forces of Progress

With the highest-value problems ranked, we defined our primary target user across three layers and mapped the exact job they are trying to accomplish so every design decision stays grounded in real behavior.

#### 3-Layer Target User Profile

- **Demographics:** Urban Vietnamese university students and early-career workers (**ages 18–26**) earning or managing **3–15 million VND per month** (including students on weekly allowances around 600,000 VND) who already use MoMo for everyday QR payments.
- **Behavior:** Already splits money across one to three or more compartments (typically pairing a daily spending pool with an upcoming goal), faces at least one major known expense in the next 12 months (Tết, tuition, a wedding, or rent), avoids heavy expense-tracking apps, and falls back to external bank accounts, spreadsheets, or phone notes.
- **Psychographics:** Wants calm, guilt-free control over daily spending and confidence that upcoming obligations are covered—without feeling trapped by hard locks, nagged by rigid reminders, or embarrassed at merchant checkout.

#### Jobs-to-be-Done (JTBD)

- **Functional Job:** Separate everyday living money from upcoming big expenses and a safety buffer on payday, see exact budget impact before paying, save consistently on a flexible schedule, and pay merchants directly when bills come due.
- **Emotional Job:** Feel calm, on track, and free from constant mental math while spending—and proud of steady saving progress without being shamed during tight months.
- **Social Job:** Present a clean, trustworthy payment receipt to cashiers and retain the flexibility to invite friends or family into a fund when a solo goal becomes shared.

**Core Job Statement:**
> *"When I receive my monthly income or pay for everyday expenses, I want to immediately set aside money for big upcoming obligations and a safety buffer in a way that fits my income, see clearly how each purchase affects what is left, and pay directly when the expense arrives—so I stay in control without raiding my savings or moving money back to a bank."*

**How Might We Statement:**
> *"How might we help young MoMo users start splitting money effortlessly, stay on track for big known expenses, pause before impulse spending, and pay merchants directly from Quỹ—without losing Quỹ's instant simplicity or disrupting Group Quỹ?"*

#### The 4 Forces of Progress

Users only adopt a new money habit when the forces pushing them away from current workarounds and pulling them toward a better experience outweigh inertia and fear.

| Force | Direction | Validated User Reality | How Our Proposal Responds |
|---|---|---|---|
| **Push** *(Current pain)* | Drives switch | Impulse savings raids (I1–I4), discovering overspending too late in notes or spreadsheets (I5–I8), withdrawing to a bank before paying shops (I1), and abandoning rigid reminders (I4). | Live Budget Bar, customizable low-balance pop-up, savings delay warning, Clean Legal-Name Receipt, and forgiving Streak Freeze. |
| **Pull** *(New value)* | Drives switch | One-glance certainty on whether a big goal is on track, effortless payday splitting, automated saving with advance notice, and direct QR payment from the right compartment. | Delivered inside the familiar MoMo Quỹ interface with zero extra apps or complex financial onboarding. |
| **Habit** *(Inertia)* | Blocks switch | Leaving everything in one bank account, keeping manual lists in Apple Notes (Persona B), or staying at a single passive Quỹ (290,100 owners). | Quick-Start templates (*Bắt đầu nhanh*), pre-filled per-payday math, and Plan-Based Auto-Split. |
| **Anxiety** *(Fear)* | Blocks switch | Fear of silent auto-debits (*"trừ tiền không lí do"*), hard locks during emergencies (I2), complex terms (I1, I3), tedious sub-budgeting (I3), or cheesy gamification (I4). | Strictly opt-in automation with 1-day advance heads-up and 1-tap skip, soft friction only (always overridable), and a calm, opt-out streak design. |

---

### 1.3 Alternatives & Competitor Analysis

True competition includes every tool or manual workaround young users hire today to separate money—not just rival fintech apps. Evaluating five core user jobs reveals why no existing option closes the gap on its own.

*(Legend: ● Full support · ◐ Partial support · ○ Not supported)*

| Alternative Hired Today | Real Separate Money | Compartment for Known Expenses | Pay Directly When Due | Suggests How to Split | No Manual Entry | Where It Breaks Down (Evidence) |
|---|---|---|---|---|---|---|
| **Single Bank Account / Cash Envelopes** | ● *(cash)* / ○ *(1 bank)* | ◐ | ● *(bank)* / ○ *(cash)* | ○ | ● | One bank balance invites accidental raids on tuition or Tết money; cash envelopes or asking relatives to hold money lack any system or direct QR payment. |
| **Túi Thần Tài / Auto-Yield** *(Techcombank, VIB)* | ○ | ○ | ● | ○ | ● | Optimizes interest rather than purpose-based compartments; I1 and I3 avoided Túi Thần Tài because onboarding and financial terms felt complex. |
| **Spreadsheets, Phone Notes & Expense Apps** *(Money Lover, MISA)* | ○ | ◐ | ○ | ◐ | ○ | Relies on tedious manual entry (*"xoá thủ công từng giao dịch quá mệt"* in App Store reviews) and paywalls; I5 and I8 only caught overspending after the money was gone. |
| **Bank Goal-Savings Jars** *(Timo Goal Save, VPBank Hũ Mục Tiêu, TPBank Savy)* | ● | ● | ○ | ○ | ● | Money sits in term deposits or separate jars that must be withdrawn before paying a merchant, adding friction at checkout and offering no income-fit split guidance. |
| **Today's MoMo Quỹ** *(Control Baseline)* | ● | ◐ | ● | ○ | ● | Already has real compartments and direct QR payment, but lacks starter templates, per-payday math, spending guardrails, forgiving habits, and legal-name merchant receipts. |

This gap is validated internationally: **YNAB** popularized dividing known expenses by the months remaining until due date, **Monzo** built deadline-driven Pots, and Indonesia's **Bank Jago** reached **40 million user-created pockets (*"kantong"*)** by the end of 2025. Inside Vietnam, MoMo Quỹ already owns the hardest infrastructure pieces—real segregated balances and direct QR payment—leaving packaging, guided setup, and behavioral guardrails as the decisive missing layer.

---

### 1.4 Value Proposition, Positioning & Explicit Scope Trade-offs

Because no local alternative handles all five jobs simultaneously, our positioning focuses on turning Quỹ into the simplest place in Vietnam to prepare for upcoming personal expenses and control everyday spending—without turning it into a heavy budgeting tool.

#### Value Proposition Statement

> *"For urban Vietnamese students and early-career workers (ages 18–26) who are dissatisfied with mixing living money and upcoming big expenses in one bank account, tracking budgets manually in notes, or losing savings to zero-friction withdrawals, **Personal Quỹ MoMo (Quỹ Việc Sắp Tới)** is a built-in money compartment experience that provides situation-based starter templates, transparent payday automation, live checkout guardrails, and clean legal-name receipts so they can prepare for known expenses and pay directly without leaving MoMo."*

![Value Proposition Canvas and 3 Circles Screening Summary](charts/fig-1b-vpc-screening.png)

#### Value Proposition Canvas Summary

| Customer Profile (Jobs, Pains & Gains) | Value Map (Pain Relievers & Gain Creators) |
|---|---|
| **Customer Jobs:** Set aside money for Tết, tuition, weddings, and emergencies on payday; control daily discretionary spend; pay merchants directly when due. | **Core Product:** Personal Quỹ built on MoMo's existing Quỹ foundation—distinct Spending and Savings compartments, Quick-Start templates, and unified Money-Out. |
| **Top Pains:** Not knowing how much to split; zero-friction impulse raids; mental-math blindness at checkout; rigid reminder guilt; unofficial custom nicknames on shop receipts; fear of silent auto-debits. | **Pain Relievers:** Pre-calculated per-payday splits; Live Budget Bar + customizable *Khoan đã nè!* pop-up; Savings Raid delay warning + buffer redirect; 1-day advance heads-up with 1-tap skip; Clean Legal-Name Receipt; forgiving Streak Freeze + opt-out. |
| **Desired Gains:** Instant certainty on whether a goal is on track; calm, guilt-free everyday spending; effortless payday routine; optional transition into a shared group fund later. | **Gain Creators:** On-track goal ring (*"Dự kiến đủ vào..."*); Plan-Based Auto-Split on payday; 1-tap shortfall catch-up after tight months; seamless *Quỹ chung* compatibility. |

#### 3 Circles of Idea Screening

| Screening Circle | Assessment for Personal Quỹ MoMo |
|---|---|
| **Desirability** *(Do users genuinely want it?)* | **Strong fit.** 26.2% of solo Quỹ owners already hold 2+ funds organically, 63% of multi-fund owners keep at least one Goal fund, and 7 of 8 interviewees reported real financial pain from unguarded balances. |
| **Feasibility** *(Can MoMo build it cleanly and compliantly?)* | **High feasibility.** Reuses MoMo's existing Quỹ ledger, QR payment rails, goal deadlines, and partner-yield architecture—staying fully compliant with Circular 40/2024/TT-NHNN without building a separate app or bank product. |
| **Viability** *(Does it create sustainable business value?)* | **High viability.** Retains high-value idle balances (tuition, Tết, rent reserves) inside MoMo for months before payout, converts single-fund users, and lifts direct QR payment volume while keeping development cost low. |

#### What We Deliberately Cut (Explicit Scope Trade-offs)

Strong product focus requires saying no to features that create friction or duplicate existing MoMo products. Based on research counter-signals, we explicitly cut four ideas from our MVP:

1. **Mandatory sub-category budgeting:** Rejected by I3 as tedious (*"lằn nhằn"*); kept out of the core flow and deferred as an optional Phase 2 tool for large event funds.
2. **Daily spending caps and automatic 23:59 leftover sweeps:** Deprioritized because academic evidence shows daily budget feedback can backfire, and automatic midnight sweeps conflict with App Store anxiety over automated money movement.
3. **Hard locks without emergency override:** Violates user safety expectations—I2 explicitly required emergency access—so we use soft friction with visible consequences rather than blocking urgent withdrawals.
4. **Complex investment or yield dashboards:** Duplicates Túi Thần Tài and triggers the exact onboarding complexity that pushed I1 and I3 away.

**Preserving *Quỹ chung*:** All personal features live as lightweight layers inside the existing Quỹ architecture rather than a separate product. Every existing group capability—multi-member contributions, withdrawal approvals, deputy managers (*Phó quỹ*), invite links, and shared activity feeds—remains **100% intact**, and any personal goal fund can seamlessly invite others later.

---

### 1.5 Business Value for MoMo & Go-to-Market Strategy

Extending Quỹ to personal money management directly advances MoMo's core financial-ecosystem objective of keeping money inside the app (*"giữ và dùng tiền trong ứng dụng"*).

| Business Value Lever | Mechanism | Measurable Production Signal |
|---|---|---|
| **Retain high-value idle balances** | Capturing planned 3-to-12-month reserves (Tết, tuition, rent, wedding gifts) prevents users like Persona B from moving large sums out to external banks. | Higher average idle balance and longer holding duration per solo Quỹ owner. |
| **Convert the 290,100 single-fund pool** | Quick-Start templates and per-payday guidance help single-fund users open a second compartment (Spending + Goal) on Day 1. | Growth in solo multi-fund share above the **26.2% baseline** (North Star metric). |
| **Lift direct QR payment volume** | Removing merchant-receipt embarrassment via the Clean Legal-Name Receipt stops users like I1 from withdrawing to a bank before paying shops. | Higher share of everyday QR transactions paid directly from Quỹ. |

#### Phased Go-to-Market (GTM) Strategy

- **Phase 1 — In-App Conversion (Lowest Acquisition Cost):** Target MoMo's existing **290,100 single-fund solo owners** and payday salary recipients with contextual in-app prompts (*"Chuẩn bị cho khoản lớn sắp tới?"*) that open Quick-Start templates in two taps.
- **Phase 2 — Seasonal Flagship Campaigns:** Anchor external marketing around Vietnam's two largest predictable expense spikes—**Tết preparation** (October–January, when spending doubles) and **Back-to-School / Tuition season** (July–September)—positioning Personal Quỹ as a stress-free way to avoid running short (*"cháy túi"*).
- **Phase 3 — Organic Solo-to-Group Loop:** Let users who start a solo goal fund (such as a trip, wedding gift, or family Tết fund) tap *"Mời cùng góp"* to invite friends or relatives, feeding new users straight back into MoMo's high-growth *Quỹ chung* engine.

**Key Takeaway:** Personal Quỹ addresses a verified, high-frequency gap—preparing for big known expenses and controlling everyday spending without bank workarounds—while reusing MoMo's existing Quỹ infrastructure to retain idle balances, convert 290,100 single-fund users, and keep *Quỹ chung* completely intact.

---

## 2. Minimum Viable Product (MVP)

With our target user, core job, and scope boundaries locked, we translated the proposal into a buildable first release. Rather than rebuilding Quỹ from scratch, our MVP stands on MoMo's existing 2024–2026 foundation and concentrates engineering effort strictly on the highest-risk user assumptions.

### 2.1 MVP Scope: Existing MoMo Foundation vs. New Additions

Separating what Quỹ already offers (*Có sẵn*) from what our MVP adds (*Mới*) keeps development lean and allows fair A/B testing against today's live app. Every new capability is opt-in or lightweight, leaving *Quỹ chung* completely untouched.

| Product Area | Existing MoMo Foundation (*Có sẵn*, 2024–2026) | New in Our MVP (*Mới*) | User Evidence Addressed |
|---|---|---|---|
| **1. Compartments & Visual Separation** | Create fund, contribute, withdraw, lock/close; goal + deadline; fund list and balance display. | **Distinct Spending vs. Savings cards:** Thin horizontal budget bar on Spending cards; circular goal ring with on-track pace line (*"Dự kiến đủ vào..."*) on Savings cards. | 42% Spending + Goal pairing; eliminates visual confusion between living money and savings (I1, I2, I5–I8). |
| **2. Onboarding & Setup** | Manual 3-step Create Quỹ flow from a blank form. | **Quick-Start Templates (*Bắt đầu nhanh*):** Pre-filled templates for Tết, tuition, wedding, rent reserve, and emergency buffer with suggested per-payday math and a finish-line confirmation screen. | Solves *"không biết bắt đầu từ đâu"* (15/58 TikTok comments; 290,100 single-fund pool). |
| **3. Payday Allocation** | Manual one-by-one transfers from Ví MoMo into each Quỹ. | **Plan-Based Auto-Split (*Chia tiền tự động — Theo kế hoạch*):** Reads each active Savings plan, calculates this period's exact top-up, reserves cash needed for upcoming Auto-Contributions, and routes the remainder to Spending (with 70/30, 80/20, and 60/40 presets one tap away). | Eliminates chaotic manual splits and mental math on payday (Persona B; MVP 1 Day 1 split gap). |
| **4. Recurring Saving Automation** | Recurring reminders by day, week, or month (*only remind; never move money*). | **Scheduled Auto-Contribution (*Tự động góp*):** Opt-in recurring pulls from Ví MoMo, Linked Bank, or Túi Thần Tài with stop-at-goal, **1-day advance heads-up**, **1-tap skip (*Bỏ qua lần này*)**, and **1-tap shortfall catch-up** when behind schedule. | Turns intention into action (90% vs. 8% gap) while directly solving App Store auto-debit anxiety and I4's irregular-income pain. |
| **5. Spending Visibility & Guardrails** | Basic Góp/Rút to wallet; Quỹ as QR/bill payment source; instant zero-friction withdrawal. | **Unified Money-Out (*Rút / Chuyển*)** with one-tap category chips, **Live Horizontal Budget Bar**, customizable ***Khoan đã nè!* Low-Balance Pop-Up** (*Cảnh báo số dư* in Tiện ích), and **Savings Raid Delay Warning** (*"chậm khoảng N lần góp"*) with one-tap redirect to the buffer fund. | Solves mental-math blindness (I5–I8), impulse savings raids (7 of 8 interviewees), and category attribution (I7). |
| **6. Merchant Checkout** | Transfer confirmation displaying the user's custom fund nickname. | **Clean Legal-Name Merchant Receipt:** Displays the verified legal name in a clean, clutter-free confirmation while hiding custom fund nicknames, balances, and promos. | Removes checkout embarrassment so users pay shops directly instead of withdrawing to a bank first (I1). |
| **7. Retention & Passive Visibility** | Activity feed, income/spending stats, and Action Center. | **Forgiving Cycle Streak (*Chuỗi*):** Aligned to scheduled transfers with **1-tap *Bảo vệ chuỗi* (Streak Freeze)** surfaced on the card, a ***Tắt chuỗi* opt-out toggle** in Tiện ích, calm mascot nudges, and an **iOS Home Screen Widget preview** (4×2 and 2×2). | Sustains saving rhythm across irregular income without guilt or spam (I4). |
| **Group Funds (*Quỹ chung*)** | Multi-member contributions, invite links, withdrawal approvals, *Phó quỹ*, shared notes/photos. | **100% Preserved (Zero Breaking Changes):** Personal features share the same underlying Quỹ model and never interfere with group workflows. | Protects MoMo's 500,000+ active group-fund engine. |

*(Every automated transfer and manual withdrawal writes an explicit reason to the fund's transaction history, reinforcing transparency and trust.)*

---

### 2.2 Core User Journey & Behavioral Design Principles

To make sure these features feel like one calm habit rather than a crowded dashboard, we organized the MVP around five sequential moments across a user's money cycle:

1. **Setup (under 2 minutes, Day 1):** From the Quỹ home screen, the user taps **Bắt đầu nhanh** and selects a real-life template (such as Tết or Tuition). The app pre-fills the target amount, deadline, and calculated per-payday contribution, lets them toggle **Tự động góp** on or off, and closes on a clear confirmation screen (*Plan Ready*) offering a small optional first contribution.
2. **Payday Allocation (Monthly or Weekly):** When income arrives, **Tự động góp** sends a **1-day advance heads-up** showing the exact amount, source, and whether the goal is on track—offering one-tap *Bỏ qua lần này* during a tight month or one-tap shortfall catch-up if behind. For remaining wallet cash, **Chia tiền tự động** defaults to *Theo kế hoạch*, funding active goals first and sending the rest to the Spending Quỹ.
3. **Daily Spending & Guardrails:** As the user pays via QR or transfers out of their Spending Quỹ, a **Live Horizontal Budget Bar** updates in real time as they type the amount. If a purchase drops the fund below their threshold (default under 20% left or taking 25% or more at once), the centered ***Khoan đã nè!*** pop-up highlights *"Để mình xem lại"* while always allowing override. If the user tries to raid a Savings Quỹ, the app shows how many saving cycles the withdrawal delays the goal and offers a one-tap switch to their buffer fund.
4. **Merchant Checkout:** Completing a direct QR payment displays the **Clean Legal-Name Merchant Receipt**, letting the user show their phone to any cashier with confidence and zero bank detour.
5. **Due-Date Payment & Optional Group Invite:** When the big expense arrives, the user pays directly from the dedicated Goal Quỹ with no warning friction—and can optionally invite friends or family (*"Mời cùng góp"*) to turn a solo goal into a shared *Quỹ chung* at any time.

![Variant A Core Journey: Real Prototype Screens Across Setup, Automation, and Checkout](charts/fig-2a-core-journey-ui.png)

#### Behavioral Psychology Rules Guiding the UX

Every screen in Variant A follows six explicit behavioral rules so the product nudges better decisions without feeling controlling:

- **Finish-line commitment:** End every setup on a clear *"done"* summary that restates the plan and invites one small immediate step (endowed progress), never on a flat settings screen.
- **On-track certainty:** Always answer *"am I on pace?"* in plain language (*"Dự kiến đủ vào..."* or *"Còn thiếu X vào hạn..."*), rather than forcing users to divide balances by months in their head.
- **Trust at the money moment:** With *Nhắc trước 1 ngày* active, money never moves silently; every notice states what, when, and from where, with a one-tap skip and full reason logged in history.
- **Self-compassion over guilt:** A skipped cycle uses a Streak Freeze automatically if available, or restarts gently without shaming language—and users who dislike streaks can turn them off completely (*Tắt chuỗi*).
- **Sensible defaults that make the safer choice easier:** Pre-fill forms with the calculated plan amount, highlight *"Để mình xem lại"* on low-balance warnings, and provide a one-tap redirect to the buffer fund during savings raids.
- **Calm mobile presentation:** Show at most one primary health cue per home card (a thin bar on Spending, a goal ring on Savings) and reserve full-screen celebrations only for meaningful milestones.

---

### 2.3 Live Prototype Access & Real vs. Simulated Boundary

To test real spending and saving behavior rather than static mockups, we built a hosted, mobile-first **MoMo web replica** containing both **Variant A (MVP)** and **Variant B (Stock MoMo)** in one codebase. Dedicated showcase links allow reviewers to explore either version freely without recording data, while counterbalanced test links run our automated A/B simulation games and sync telemetry to a cloud database after explicit user consent.

| Prototype Boundary | What Is Included |
|---|---|
| **Hosted Access Modes** | **Interactive Showcase (No Recording):** Locked Variant A (/mvp) and Locked Variant B (/goc), plus a dual A/B demo view (/). **Validation Test Links (Consent-Gated Telemetry):** Single-variant links (/a, /b) and counterbalanced within-subjects links (/1 Stock MoMo → MVP; /2 MVP → Stock MoMo). |
| **What Is Real & Interactive** | Full MoMo-style navigation; creating personal funds (manual and Quick-Start templates); setting goals and deadlines; moving simulated VND across funds, wallet, linked bank, and Túi Thần Tài; live budget bar math; customizable *Cảnh báo số dư* rules and *Khoan đã nè!* pop-up; Savings Raid delay calculations and buffer redirects; Clean Legal-Name Receipt; Scheduled Auto-Contribution with 1-day heads-up, skip, and shortfall catch-up; Plan-Based Auto-Split; Cycle Streak, *Bảo vệ chuỗi*, and *Tắt chuỗi*; iOS Widget preview; and live cloud event logging. |
| **What Is Simulated for Testing** | Seeded demo funds and starting balances (no real login, PIN, bank rails, or real VND); 1.5-second simulated QR merchant checkout; accelerated virtual calendars (7 days in MVP 1 and 3 monthly paydays in MVP 2); and automatic living-cost deductions between tasks. |
| **Honest Prototype Limitations** | Because no real bank rails or push notifications exist on a web replica, scheduled auto-contributions trigger in-session on simulated paydays rather than via OS notifications. Likewise, four post-MVP capabilities—a dedicated due-date summary screen, optional *"lock until due date"*, *"tạo lại cho năm sau"* (yearly renewal), and one-tap *"Mời cùng góp"* conversion—are scoped for later phases rather than built into the test replica. |

---

### 2.4 Development Plan: User Stories, Prioritized Backlog (RICE) & Phased Roadmap

To guide MoMo's engineering team from validation to production, we translated our MVP features into concrete user stories and prioritized them using **RICE** *(Reach × Impact × Confidence ÷ Effort)*, incorporating direct learnings from both validation rounds (detailed in Section 3).

| Priority & Phase | User Story (Core Capability) | RICE Priority & Reasoning | Rollout Rationale (Grounded in Research & Testing) |
|---|---|---|---|
| **P0 · Launch Core** | *As a first-time personal splitter, I want situation-based **Quick-Start Templates** with per-payday math so I know how to start in under two minutes.* | **High** *(Wide reach, high impact, high confidence, low effort)* | Directly targets the 290,100 single-fund pool; lifted *Easy to Get Started* by +3.05 points in validation. |
| **P0 · Launch Core** | *As a daily spender, I want a **Live Budget Bar** and customizable **Khoan đã nè! Low-Balance Pop-Up** at checkout so I pause before overspending.* | **High** *(Wide reach, high impact, high confidence, low effort)* | Proven in MVP 1 to drive 2.6× more checkout pauses and 2.1× more switches to cheaper options with zero speed penalty. |
| **P0 · Launch Core** | *As a goal saver, I want **Scheduled Auto-Contribution** with a 1-day heads-up, 1-tap skip, and shortfall catch-up so I stay on track without fearing silent debits.* | **High** *(Wide reach, high impact, high confidence, medium effort)* | Reached 71.4% adoption and 9.43/10 trust in MVP 2; directly solves the #1 big-expense problem. |
| **P0 · Launch Core** | *As a merchant payer, I want a **Clean Legal-Name Receipt** so cashiers trust my direct Quỹ payment without me withdrawing to a bank.* | **High** *(Moderate reach, high impact, high confidence, low effort)* | Very low engineering effort; removes direct-QR payment leakage (I1) with 100% exposure in testing. |
| **P0 · Launch Core** | *As an impulse-prone saver, I want a **Savings Raid Delay Warning** with a one-tap buffer redirect and a **forgiving Cycle Streak** (with Freeze and opt-out).* | **Medium-High** *(Moderate reach, solid impact, high confidence, low effort)* | Protects goal funds without hard locks; surfacing 1-tap Freeze on the card lifted usage from 0% to 14.3%. |
| **P1 · Pre-Launch Polish** *(Iteration 3)* | *As a payday user, I want **Plan-Based Auto-Split** prompted automatically when income arrives—plus a gentle warning if a manual deposit exceeds my remaining goal—so I never starve living money.* | **High** *(Wide reach, high impact, high confidence, low effort)* | **Highest-leverage validation fix:** Only 14.3% found Auto-Split when unprompted in MVP 2, causing two testers to over-fund their Goal Quỹ and raid it later. |
| **P1 · Pre-Launch Polish** *(Iteration 3)* | *As a cautious spender, I want stronger consequence wording on the **Khoan đã nè!** alert so I actually reconsider tight purchases.* | **Medium-High** *(Moderate reach, solid impact, moderate confidence, low effort)* | Alert pause rate stayed at 25%–29% (below our 50% bar); copy and threshold tuning requires minimal effort. |
| **Phase 2 · Growth** | *As a returning saver, I want a **Due-Date Payment Screen**, **yearly renewal ("tạo lại cho năm sau")**, one-tap **"Mời cùng góp"** group conversion, optional **lock until due date**, optional **event sub-budgets**, and a native **iOS Home Screen Widget**.* | **Lower Immediate RICE** *(Niche reach or higher OS effort)* | Native iOS Widget had 0% discovery in prototype testing and carries higher OS engineering effort; event sub-budgets and soft locks serve advanced users once core P0/P1 habits are proven in production. |

![Phased Rollout Roadmap: Ship Core MVP + Payday Polish Before Phase 2 Growth](charts/fig-2b-rice-roadmap.png)

#### Phased Production Rollout Plan

- **Stage 1 — Internal QA & P1 Polish (2–3 Weeks):** Implement the two Iteration 3 fixes (auto-prompting Plan-Based Auto-Split on payday and adding the manual over-funding warning) alongside telemetry hooks for 30-day multi-fund retention, idle balances, direct QR share, and unintended-deduction complaints.
- **Stage 2 — Controlled Beta (10% of Solo Quỹ Users, 4 Weeks):** Roll out P0 + P1 to a randomized cohort of single-fund and multi-fund solo owners, monitoring North Star lift (>26.2% solo multi-fund share) and verifying **zero cannibalization of *Quỹ chung***.
- **Stage 3 — Seasonal Full Launch (Pre-Tết / Back-to-School):** Scale to all eligible MoMo users paired with seasonal Quick-Start templates and Phase 2 retention features (due-date renewal and native widgets) once core payday habits hold at scale.

**Key Takeaway:** Our MVP layers seven targeted, evidence-backed capabilities onto MoMo's existing Quỹ foundation—delivering a live, testable mobile replica and a disciplined RICE roadmap that prioritizes payday split polish before Phase 2 growth features.

---

## 3. Validation Report

Interviews showed us what users *say* they struggle with, but real product validation requires observing what people *actually do* under financial pressure. To test our MVP objectively against today's Stock MoMo experience, we ran two sequential A/B simulations that captured both in-app behavior and post-test ratings.

### 3.1 How We Tested

Rather than asking hypothetical opinions, we built an interactive test directly inside our mobile MoMo replica so participants experienced real budget trade-offs:

- **Interactive money-management game:** Testers played through accelerated real-life money scenarios (receiving income, splitting funds, facing tempting outings, handling unexpected emergencies, and paying a target expense) inside a working mobile prototype.
- **Back-to-back A/B comparison:** Each participant played **both** Variant B (Stock MoMo) and Variant A (our MVP) in sequence using parallel stories with identical VND amounts, so differences in decisions reflected the product design rather than different prices.
- **Automated cloud tracking + short survey:** Our backend automatically recorded every tap, transfer, checkout pause, and ending balance—paired with a standardized 1–10 post-game survey (where 10 is always the strongest positive rating) and an open feedback question.
- **Two iterative rounds (MVP 1 → MVP 2):** We ran **MVP 1** first (26 clean completed runs: 14 Variant A, 12 Variant B; 12 matched pairs; 84% completion past Day 1) to validate our initial spending-control concepts. When MVP 1 confirmed strong wins but exposed specific setup and discovery gaps, we upgraded the prototype and ran **MVP 2** (15 clean completed runs: 7 Variant A, 8 Variant B; 6 matched pairs; 88% completion past Task 1) to validate our new allocation and automation features.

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

MVP 1 delivered a well-counterbalanced baseline (paired links split evenly at **5 BA vs. 4 AB**). The table and charts below spotlight the key behavioral outcomes that answer whether live budget visibility changes spending decisions *(full metric sheets appear in the Appendix)*.

#### Key Behavioral & Usability Outcomes (MVP 1)

| Key Metric | Variant B (Stock MoMo) | Variant A (MVP) | What Happened |
|---|---:|---:|---|
| **Checkout Pauses per Run** *(backing out of QR payment to reconsider)* | 0.33 | **0.86** | **2.6× more pauses** — testers stopped on the payment screen after seeing their budget bar drop |
| **Switches to Cheaper Option per Run** | 0.17 | **0.36** | **2.1× more downgrades** — for example, backing out of an expensive outing or item to pick a cheaper option after seeing what remained |
| **Daily Choice Spending** *(median)* | 318,333 VND *(305k)* | **297,143 VND** *(265k)* | **Lower discretionary spend in A** (-40,000 VND lower median spend) |
| **Day 6 Emergency Buffer Survival** | 58.3% | **64.3%** | **+6.0 percentage points** more testers covered the Day 6 emergency without raiding savings |
| **Savings Raid Rate** | 41.7% | **35.7%** | **-6.0 percentage points** fewer testers raided their savings fund |
| **Ending Savings Balance** *(median)* | **362,917 VND** *(350k)* | 221,071 VND *(200k)* | **-39.1% lower in A** — caused by chaotic Day 1 starting splits |
| **Dead-End Taps per Run** | 1.92 | **0.57** | **3.4× fewer navigation mistakes** in Variant A |

![MVP 1 Behavioral Outcomes: Checkout Self-Correction and Savings Protection](charts/fig-3a-mvp1-behavior.png)

#### Core Post-Game Survey Scores (MVP 1, 1–10 Scale)

We highlight the three survey questions most directly tied to MVP 1's spending-control value *(Variant A also scored higher on Thinking Before Spending at 7.29 vs. 6.75 and tied on Task Support at 7.93 vs. 7.92; all five questions are in the Appendix)*.

| Survey Question Asked After Each Run | Variant B (Stock MoMo) | Variant A (MVP) | Lift (A vs. B) | Paired Wins (12 Pairs) |
|---|---:|---:|---:|---:|
| **Knowing What Is Left to Spend** — *When deciding whether to buy something, how clearly did you know how much money you had left?* | 8.08 | **9.07** | **+0.99** | 6 / 12 (5 ties, 1 loss) |
| **Protecting Savings Under Pressure** — *How well did the app help you keep your savings intact, even when unexpected expenses came up?* | 5.50 | **6.93** | **+1.43** | **8 / 12** (3 ties, 1 loss) |
| **Real-World Money Management Value** — *If this were a real MoMo feature, how much better would it help you manage your money?* | 5.75 | **7.29** | **+1.54** | **8 / 12** (1 tie, 3 losses) |

![MVP 1 Core Survey Lift and Variant A Feature Adoption](charts/fig-3b-mvp1-survey-funnel.png)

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

| Key Metric | Variant B (Stock MoMo) | Variant A (MVP) | What Happened |
|---|---:|---:|---|
| **Reached the 3,000,000 VND Goal on Time** | 50.0% *(4 of 8 testers)* | **85.7%** *(6 of 7 testers)* | **+35.7 percentage points** more testers saved the full target by the due date |
| **Average Goal Progress (Capped at 100%)** | 71.2% | **99.6%** | Six of seven Variant A testers saved the full 3,000,000 VND target, and the remaining tester saved 2,900,000 VND (97% of the goal) |
| **Savings / Goal Raid Rate** | **50.0%** | 57.1% | **+7.1 pp higher raids in A** — caused by two testers over-funding their Goal Quỹ and starving their Spending Quỹ |
| **Dead-End Taps per Run** | 4.63 | **3.43** | **1.3× fewer navigation mistakes** in Variant A |

![MVP 2 Allocation Outcomes and Variant A Feature Usage](charts/fig-3c-mvp2-outcomes-funnel.png)

#### Core Post-Game Survey Scores (MVP 2, 1–10 Scale)

We highlight the four survey questions that directly measure MVP 2's core setup, readiness, trust, and business-value goals *(Variant A also outperformed Stock MoMo on the other three questions—Payday Allocation Ease +1.82, Weighing Unplanned Spend +1.98, and Knowing If On Track +1.54; full 7-question results appear in the Appendix)*.

| Survey Question Asked After Each Run | Variant B (Stock MoMo) | Variant A (MVP) | Lift (A vs. B) | Paired Wins (6 Pairs) |
|---|---:|---:|---:|---:|
| **Easy to Get Started** — *On the first task, how easy was it to start preparing for your big upcoming expense?* | 5.38 | **8.43** | **+3.05** | **6 / 6** (0 losses) |
| **Ready for the Big Expense** — *How well did the app help you save enough money for a known major expense like Tết or a wedding?* | 7.00 | **9.29** | **+2.29** | 4 / 6 (2 ties, 0 losses) |
| **Trust That Money Only Moves With Consent** — *How confident were you that your money only moved when you knew about it and agreed?* | 7.63 | **9.43** | **+1.80** | **5 / 6** (1 tie, 0 losses) |
| **Willingness to Keep Money in Quỹ** — *In real life, how willing would you be to keep money for a big expense inside Quỹ instead of a bank account or cash?* | 6.38 | **8.43** | **+2.05** | 4 / 6 (1 tie, 1 loss) |

![MVP 2 Core Survey Lift Across 4 Key Dimensions](charts/fig-3d-mvp2-survey.png)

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
- **Expected Real-World Impact & Production KPIs (Post-Launch):** Grow solo multi-fund active users above the **26.2%** baseline (North Star); convert single-fund owners (290,100 pool) via Quick-Start; track 30-day Auto-Contribution retention, average idle balance kept inside MoMo, and direct QR payment share from Quỹ—with **zero cannibalization of Group Quỹ** and near-zero unintended-deduction complaints as strict guardrails.

**Key Takeaway:** MVP 1 proved **in-the-moment spending control**, MVP 2 proved **trusted multi-month goal preparation**, and surfacing Plan-Based Auto-Split on payday is the single highest-leverage polish needed before rolling out to MoMo users.

---

## 4. Appendix & Supporting Evidence

*(Google Drive index to be linked before final submission.)*

- **4.1 Primary User Research:** Recruitment criteria, Round 1 interview guides, and anonymized notes/syntheses (I1–I8).
- **4.2 Validation Testing Package:** MVP 1 & MVP 2 test scripts, full telemetry & survey spreadsheets (including secondary metrics and all 12 survey questions), and versioned prototype links.
- **4.3 Supporting Product Analyses:** Customer Journey Map (As-Is vs. To-Be), Alternatives Matrix, Value Proposition Canvas, RICE Backlog, and verified references.