# Product Framework — Quỹ Việc Sắp Tới (Decision Reference)

> **Purpose:** One concise source of truth linking our evidence directly to our MVP decisions, scope, and validation metrics. No filler—every section answers *why we built or cut something*.
> **Last Updated:** 2026-12-02 (Alex · Gemini Enterprise)

---

## Stage 1: Problem Space — Why We Build

### Target User & Core Job (JTBD)
* **Who:** Urban Vietnamese students & early-career MoMo users (18–25, 3–15M VND/month or weekly allowances) who already separate money or hold 1–2 Quỹ and face recurring big expenses (Tết, tuition, weddings, rent).
* **Core Job Statement:** *"When I receive my weekly allowance or monthly salary, I want to instantly set aside and protect money for upcoming obligations and a safety buffer, so I can spend the rest guilt-free without raiding my savings or doing tedious manual tracking."*
* **HMW:** *"How might we help young MoMo users effortlessly set aside and protect money for upcoming obligations—without losing Quỹ's zero-friction simplicity or making them feel trapped?"*

### 4 Forces of Progress (Why Users Switch — or Don't)

| Force | Direction | Evidence-Backed Reality | Design Consequence |
|---|---|---|---|
| **Push** *(Current pain)* | Drives switch | **3/3 Round 1 interviewees** raided their Personal Fund due to zero withdrawal friction; awkward custom fund names on receipts (*"không legit"*, I1); no dedicated bucket for big known expenses (case data: ~63% of multi-jar users hold a goal Quỹ). | Build calibrated withdrawal friction + clean direct payment receipt. |
| **Pull** *(MVP value)* | Drives switch | 30-second payday math (`góp X × N kỳ`), 1-tap payday split, psychological safety net, and clean direct checkout. | Make Starter Kit + 1-Tap Payday Split the hero flow. |
| **Habit** *(Inertia)* | Blocks switch | Keeping money in 1 bank account, withdrawing round sums (`100k`/`200k`) to bank before paying (I1), or stalling at 1 passive Quỹ (`290.1k` solo 1-jar headroom). | Pre-fill realistic kits so setup takes < 30s with zero blank-page friction. |
| **Anxiety** *(Fear)* | Blocks switch | Fear of silent auto-debits (App Store reviews), fear of being locked out in an emergency, and hatred of *"ngoằn ngoèo"* terms (why I1 & I3 avoided *Túi Thần Tài*). | **0% silent auto-debit** (opt-in only), visible unlock/emergency path, plain Vietnamese copy. |

---

## Stage 2: Alignment & Filtering — What We Build (and Cut)

### Value Proposition Fit (Evidence → Feature)

| Validated User Pain / Gain | Source | MVP Solution (Variant A Only) | Existing vs. New |
|---|---|---|---|
| Don't know how much / how often to save | Case data + TikTok + I1/I2 | **Starter Kit** (`góp X × N kỳ`, Monthly + Weekly option) | **MỚI** *(reuses Create Quỹ + Deadline)* |
| Forgetting to move money on payday | Case data + I2 | **1-Tap Payday Split** + opt-in Auto-Contribute | **MỚI** *(reuses Action Center + Reminders)* |
| Instant impulse raids (0 friction) | **3/3 Round 1 interviews** | **Soft-Friction Consequence Warning** + **Optional Lock** | **MỚI** *(reuses Withdraw + Lock)* |
| Draining personal savings buffer to 0 | **I2** | **Minimum Balance Floor Alert (*Ngưỡng an toàn*)** | **MỚI** *(planned)* |
| Custom fund name looks fake at checkout | **I1** | **Clean Legal-Name Merchant Receipt** on `Chi từ Quỹ` / `DuePay` | **MỚI** *(planned)* |
| Finished one-off funds sit abandoned | **I2** | **Due-Date Pay** + **Repeat Next Year** / **Archive** | **MỚI** *(reuses Direct Payment Source)* |
| Peer motivation (*"đốc thúc nhau / quê"*) | **I3** *(vs. I1 autonomy)* | **Opt-in "Mời cùng góp"** (Solo → Group Quỹ bridge) | **CÓ SẴN** *(repositioned)* |

### Explicitly Out of Scope (Cut Based on Evidence)
* **Nested sub-compartments inside 1 Quỹ:** Rejected by I3 as tedious (*"lằn nhằn, mất thời gian"*); I1/I2 prefer 1–3 simple separate Quỹ.
* **Daily spending cap & 23:59 auto-sweep:** Weak evidence + violates user trust/control.
* **Quick Group Pool (coffee/milk tea splits) & Apple Pay tap-and-go:** Valid ideas from I3/I1, but off-core—save for **Future Roadmap** slide.
* **Complex yield UI:** I1 & I3 avoided *Túi Thần Tài* for feeling complex—use this in the **Alternatives Analysis** slide.

---

## Stage 3: Solution Space — True MVP Scope

We ship a **vertical slice** across all 4 layers of the **True MVP Pyramid** (*Functional → Reliable → Usable → Empathic Design*) as a **mobile-first web prototype** (no native install friction; 1-link smartphone testing):

1. **Setup (30s):** `Home` → `StarterKit` (pick situation + income/cycle) → `PlanCreated`
2. **Payday Habit:** `ActionCenter` → `PaydaySplit` (1-tap split from simulated Ví MoMo)
3. **Protection:** `QuyDetail` (consequence warning, safety floor alert, optional lock, round-number chips)
4. **Social Bridge (Opt-in):** `QuyDetail` → `Mời cùng góp`
5. **Pay & Close:** `DuePay` (direct pay + clean legal-name receipt + Repeat Next Year or Archive)

> **A/B Integrity Rule:** Variant **B** (`blank`) is the clean control mirroring today's MoMo Quỹ. Every **MỚI** feature must stay gated to Variant **A** (`state.variant === 'kit'` or `q.perPay`).

---

## Stage 4: Validation — How We Prove It Works

### Test Protocol
* **Method:** Moderated 1-on-1 smartphone usability tests (`n = 10`, including 2–3 Round 1 interviewees) comparing **Variant A (MVP)** vs. **Variant B (Control)** across 4 tasks: *Setup → Payday Split → Impulse Withdrawal Temptation → Due-Date Merchant Checkout*.
* **Data Captured:** Built-in **CSV event log** (`pid`, `session`, `variant`, timestamps) + **Feedback Capture Grid** (`+ Likes` / `Δ Criticisms` / `? Questions` / `💡 Ideas`) + Mom Test debriefs.

### Hypotheses & Success Criteria (AARRR + TARS)

| Hypothesis | Metric (AARRR / TARS) | Target in Prototype Test | Production North Star (Proposed) |
|---|---|---|---|
| **H1 (Activation):** Starter Kit removes setup paralysis vs. blank Quỹ. | Activation / Adopted | **≥ 80%** finish plan in `< 90s`; SEQ Ease **≥ 4.2/5**; more Quỹ created in A than B. | Convert **≥ 25%** of `290.1k` 1-jar solo users to `≥ 2` active Quỹ. |
| **H2 (Retention):** Calibrated friction stops impulse raids without hurting trust. | Retention / Satisfied | **≥ 60%** cancel impulse withdraw at warning/floor (`withdraw_cancelled / withdraw_attempt`); **100%** find unlock/withdraw in `< 10s`. | Solo Multi-Jar Active Share `26.2% → 38.0%` (6 mo); `< 0.05%` debit complaints. |
| **H3 (MoMo Value):** Clean legal-name receipt removes checkout hesitation. | Revenue (In-App Pay) | **≥ 70%** comfortable paying merchants directly from Quỹ (vs. withdrawing to bank first). | Higher MoMo QR volume & retained idle balance inside Quỹ. |
| **H4 (Group Bridge):** Opt-in social invite converts solo savers into group funds. | Referrals | Track % of testers who value/use `Mời cùng góp` without feeling forced. | % of solo Quỹ upgrading to Group Quỹ via invite links. |