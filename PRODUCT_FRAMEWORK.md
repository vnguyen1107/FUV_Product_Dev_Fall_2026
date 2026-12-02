# Product Framework — Quỹ Việc Sắp Tới (Decision Reference)

> **Purpose:** One concise source of truth linking our evidence (MoMo case data + **n = 8 Round 1 interviews**) directly to our MVP decisions, scope, and validation metrics. Every section answers *why we built or cut something*.
> **Last Updated:** 2026-12-02 (Alex · Gemini Enterprise — updated with n = 8 Round 1 interviews)

---

## Stage 1: Problem Space — Why We Build

### Target User & Core Job (JTBD)
* **Who:** Urban Vietnamese students & early-career MoMo users (18–25, 3–15M VND/month or weekly allowances) who already separate money or hold 1–3 Quỹ and manage upcoming big expenses (Tết, tuition, travel, graduation, weddings).
* **Core Job Statement:** *"When I receive my weekly allowance, monthly salary, or irregular income, I want to effortlessly set aside, protect, and track money for upcoming obligations—including their inner spending categories—so I can spend guilt-free without raiding my savings or juggling Google Sheets and Phone Notes."*
* **HMW:** *"How might we help young MoMo users effortlessly set aside, protect, and control spending inside their upcoming-expense Quỹ—without losing Quỹ's zero-friction simplicity or making them feel nagged or trapped?"*

### 4 Forces of Progress (Why Users Switch — or Don't)

| Force | Direction | Evidence-Backed Reality (`n = 8` + Case Data) | Design Consequence |
|---|---|---|---|
| **Push** *(Current pain)* | Drives switch | **7/8 interviewees** raided savings or overspent a sub-category; **4/4 event-fund users (I5–I8)** overspent inside a pooled fund (Travel, Tết *lì xì*, Shared Trip, Graduation) and **3/4** hacked around it with Google Sheets / Phone Notes; awkward custom fund names on merchant receipts (*"không legit"*, I1). | Build calibrated withdrawal friction + **optional** event sub-budgets (80%/100% alerts) + clean legal-name receipt. |
| **Pull** *(MVP value)* | Drives switch | 30-second payday math (`góp X × N kỳ`), 1-tap payday split, anti-raid guardrails, optional in-fund category tracking (solo & group), and clean direct checkout. | Make Starter Kit + Payday Split the hero flow; layer optional sub-budgets inside event Quỹ. |
| **Habit** *(Inertia)* | Blocks switch | Leaving cash in 1 bank account, tracking event splits in Google Sheets / Phone Notes (I5, I7, I8), withdrawing round sums (`100k`/`200k`) to bank (I1), or stalling at 1 Quỹ (`290.1k` solo 1-jar headroom). | Pre-fill realistic kits & ready-made event categories so setup takes < 30s with zero blank-page friction. |
| **Anxiety** *(Fear)* | Blocks switch | Fear of silent auto-debits (App Store reviews), **annoying fixed reminders on irregular income causing abandonment (I4)**, fear of complex *"ngoằn ngoèo"* terms (I1/I3 vs. *Túi Thần Tài*), and rejection of forced sub-budgeting (*"lằn nhằn"*, I3). | **0% silent auto-debit**, flexible/mutable reminders, **opt-in** sub-budgets (hidden for simple savers), no cheesy gamification (I4). |

---

## Stage 2: Alignment & Filtering — What We Build (and Cut)

### Value Proposition Fit (Evidence → Feature)

| Validated User Pain / Gain | Source (`n = 8`) | MVP Solution (Variant A Only) | Existing vs. New |
|---|---|---|---|
| Don't know how much / how often to save; rough targets revised later | Case data + I1, I2, I6, I8 | **Starter Kit** (`góp X × N kỳ`, Monthly + Weekly + Irregular) | **MỚI** *(reuses Create Quỹ + Deadline)* |
| Forgetting payday transfers vs. hating rigid nagging reminders | Case data + I2, I4 | **1-Tap Payday Split** + opt-in Auto + flexible/quiet reminders | **MỚI** *(reuses Action Center + Reminders)* |
| Instant impulse raids (0 withdrawal friction) | **I1, I2, I3** | **Soft-Friction Consequence Warning** + **Optional Lock** | **MỚI** *(reuses Withdraw + Lock)* |
| Draining personal savings buffer to `0đ` | **I2** | **Minimum Balance Floor Alert (*Ngưỡng an toàn*)** | **MỚI** *(planned)* |
| Overspending 1 sub-item inside a big event Quỹ (Tết, travel, graduation) | **4/4 event users (I5–I8)** *(opt-in for I3)* | **Optional Sub-Budgets (*Hạng mục chi*) + 80%/100% Alerts** | **MỚI** *(planned — opt-in)* |
| Group members withdraw without category tags → manual reconciliation | **I7** (plus I3 *"quê"* motivation) | **Opt-in `Mời cùng góp` + Withdrawal Category Tagging** | **CÓ SẴN + MỚI** *(Group → Solo bridge)* |
| Custom fund name looks fake at merchant checkout | **I1** | **Clean Legal-Name Merchant Receipt** on `Chi từ Quỹ` / `DuePay` | **MỚI** *(planned)* |
| Finished one-off funds sit abandoned (*"bỏ dở"*) | **I2, I5** | **Due-Date Pay** + **Repeat Next Year** / **Archive** | **MỚI** *(reuses Direct Payment Source)* |

### Explicitly Out of Scope (Cut Based on Evidence)
* **Mandatory / forced sub-category budgeting:** Rejected by I3 (*"lằn nhằn, mất thời gian"*) — sub-budgets must stay **strictly optional** inside event Quỹ.
* **Daily spending cap, 23:59 auto-sweep & gamification/points:** Violates user control/trust; explicitly dismissed as unnecessary by I4.
* **iOS Home Screen widget (I4), Quick Group Pool for coffee splits (I3), Apple Pay tap-and-go (I1):** Good insights, off-core for web MVP — save for **Future Roadmap** slide.
* **Complex yield UI:** I1 & I3 avoided *Túi Thần Tài* for feeling complex — use in **Alternatives Analysis** slide.

---

## Stage 3: Solution Space — True MVP Scope

We ship a **vertical slice** across all 4 layers of the **True MVP Pyramid** (*Functional → Reliable → Usable → Empathic Design*) as a **mobile-first web prototype** (1-link smartphone testing, no install friction):

1. **Setup (30s):** `Home` → `StarterKit` (pick situation + Monthly/Weekly/Irregular cycle) → `PlanCreated`
2. **Payday Habit:** `ActionCenter` → `PaydaySplit` (1-tap split from simulated Ví MoMo; 0% silent debit)
3. **Protection & Optional Sub-Budgets:** `QuyDetail` (consequence warning, safety floor alert, optional lock, **optional event sub-budgets with 80%/100% alerts**, round-number chips)
4. **Social Bridge (Opt-in):** `QuyDetail` → `Mời cùng góp` + category-tagged group withdrawals
5. **Pay & Close:** `DuePay` (direct pay + **clean legal-name receipt** + Repeat Next Year or Archive)

> **A/B Integrity Rule:** Variant **B** (`blank`) is the clean control mirroring today's MoMo Quỹ. Every **MỚI** feature must stay gated to Variant **A** (`state.variant === 'kit'` or `q.perPay`).

---

## Stage 4: Validation — How We Prove It Works

### Test Protocol
* **Method:** Moderated 1-on-1 smartphone usability tests (`n = 10`, including 2–3 Round 1 interviewees) comparing **Variant A (MVP)** vs. **Variant B (Control)** across 4–5 tasks: *Setup → Payday Split → Impulse Withdrawal Temptation → Optional Event Sub-Budget Alert → Due-Date Merchant Checkout*.
* **Data Captured:** Built-in **CSV event log** (`pid`, `session`, `variant`, timestamps) + **Feedback Capture Grid** (`+ Likes` / `Δ Criticisms` / `? Questions` / `💡 Ideas`) + Mom Test debriefs.

### Hypotheses & Success Criteria (AARRR + TARS)

| Hypothesis | Metric (AARRR / TARS) | Target in Prototype Test | Production North Star (Proposed) |
|---|---|---|---|
| **H1 (Activation):** Starter Kit removes setup paralysis vs. blank Quỹ. | Activation / Adopted | **≥ 80%** finish plan in `< 90s`; SEQ Ease **≥ 4.2/5**; more Quỹ created in A than B. | Convert **≥ 25%** of `290.1k` 1-jar solo users to `≥ 2` active Quỹ. |
| **H2 (Retention — Guardrails):** Calibrated friction stops impulse raids without hurting trust. | Retention / Satisfied | **≥ 60%** cancel impulse withdraw at warning/floor (`withdraw_cancelled / withdraw_attempt`); **100%** find unlock/withdraw in `< 10s`. | Solo Multi-Jar Active Share `26.2% → 38.0%` (6 mo); `< 0.05%` debit complaints. |
| **H3 (Control — Optional Sub-Budgets):** Opt-in event sub-budgets + 80% alerts prevent category overspending without cluttering simple savers. | Retention / Satisfied | Event testers spot 80% overspend alert & reallocate in-app (replacing Sheets/Notes); simple savers skip it with 0 friction. | Higher active retention on multi-expense event Quỹ (Tết, travel, graduation). |
| **H4 (MoMo Value — Direct Pay):** Clean legal-name receipt removes merchant checkout hesitation. | Revenue (In-App Pay) | **≥ 70%** comfortable paying merchants directly from Quỹ (vs. withdrawing to bank first). | Higher MoMo QR volume & retained idle balance inside Quỹ. |
| **H5 (Group Bridge):** Opt-in social invite + withdrawal category tags improve Group Quỹ clarity. | Referrals | Track % of testers who value `Mời cùng góp` & category-tagged group withdrawals. | % of solo Quỹ upgrading to Group Quỹ via invite links. |