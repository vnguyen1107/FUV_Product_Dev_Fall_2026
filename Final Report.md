# Product Development Final Project: MoMo Quỹ Potential Features Development

*Fulbright University Vietnam × MoMo · Product Development · December 2026 · Vinh Nguyễn, Thanh Trúc, Phương Thảo, Alex, Quốc Thái*

*Prototype of the Product Development × MoMo class, not a MoMo product.*

**Tiền nào việc nấy.** Quỹ was built for shared money. Young users already use it for their own: one compartment per known big expense, filled a little every payday, paid straight from when it is due. Quỹ nhóm stays as it is.

## Summary

- **Problem.** Young people already split their money, but big expenses they know are coming (Tết, tuition, weddings, rent) have no compartment of their own. When they arrive, the money comes out of living or savings money. Not knowing where to start keeps many at one Quỹ.
- **Proposal.** Seven new capabilities on top of today's Quỹ, led by three moments: **Bắt đầu nhanh** (pick the expense, the app works out the rest), **Tự động góp** (set once, always a heads-up 1 day before, skip in one tap) and **Khoan đã nè!** (asks again before you overspend or raid a goal).
- **Validation.** Two A/B rounds in the prototype, today's Quỹ (B) vs the MVP (A), 42 completed runs. A scored higher on every survey question in both rounds. In the 3-month big-expense test (8 A, 8 B runs), the goal Quỹ was full on the due date in **7 of 8** A runs vs **4 of 8** in B; *Easy to get started* rose **5.38 → 8.00**; trust that money only moves with consent was **8.75 vs 7.62**. The stricter result is weaker: the expense was paid as planned, all from its own Quỹ, in **4 of 8** A runs vs **3 of 8**, and **7 of 8** testers in each version still borrowed for living costs.
- **Decision.** Proceed, with one fix first: offer the plan-based split on payday automatically and warn before over-funding a goal, so no one fills the goal by running out of living money.

## 1. Product proposal

### 1.1 Evidence: three sources

![Solo Quỹ opportunity](charts/fig-1a-solo-opportunity.png)

| Source | Headline | Also |
|---|---|---|
| **MoMo case data [1]** | **26.2%** of solo owners use 2+ Quỹ (19.6% in 01/2025) | ~63% of multi-Quỹ owners have at least one goal Quỹ, only ~9% split spending in two; **~290,100** solo owners still use one Quỹ; Persona B splits 6 Quỹ by hand but keeps tuition and savings at the bank. |
| **Secondary research [2]–[26]** | Tết spending can **double** (+6.7 tr) [2] | 41% set wedding gifts by what they have that month [4]; public tuition 1.5–3.1 tr/month [5]; only 47% of Gen Z have a 3-month buffer [6]; 15 of 58 comments on a 943k-view TikTok post ask "dùng app gì, xin cách làm" [8]. |
| **Interviews (n = 8, I1–I8, ages 18–26)** | **7 of 8** raided savings or overspent a Quỹ | I5–I8 (event funds): 4/4 overspent, 3/4 found out only when reviewing notes; I4 quit Quỹ over fixed reminders; I1 moves 100–200k to the bank before paying shops because the receipt shows the fund's nickname. |

Case figures are MoMo's adjusted case data [1]; fund-pair shares were read off the brief's chart.

### 1.2 Core problem: 8 hypotheses in, 3 problems left

P1 mixing money from lack of discipline (**adjusted**: the cause is costs with no compartment), P2 manual steps are tiring (two-sided), P3 irregular income (partly), P4 fear of recurring charges (minor), P5 big money needs a barrier (not enough), P6 Quỹ used for interest (**rejected**), P7 money spread over many places (**rejected**: 84% of wallet users use several platforms [23]), P8 losing motivation (mechanism only).

| Rank | Problem | Frequency · pain | Quỹ can solve |
|---|---|---|---|
| **1** | Big known expenses and a buffer have no compartment | High, seasonal · high | Yes |
| **2** | Not knowing where to start splitting | High · medium | Yes |
| **3** | Unplanned costs leak money from living and savings | High · medium | Partly |

Daily budgets with a midnight sweep (rank 4, counter-evidence) and motivation (rank 5) stay optional.

### 1.3 User and job

**Who:** urban students and new workers, 18–26, 3–15 tr/month, scan MoMo QR daily, already split money, have one big known expense in the next 12 months, avoid heavy budgeting apps.

**Job:** *"When I get paid, I want to set aside the part for big expenses coming up and a buffer, in a way that fits my income, so that when they arrive I pay straight from that compartment without touching living or savings money."*

![Jobs to be done and the four forces](charts/fig-1b-jtbd-forces.png)

Every MVP feature answers at least one force: push (raids, overspending found too late), pull (see at a glance if you'll make it, easy payday split, pay QR from the right compartment), habit (one account, notes), anxiety ("trừ tiền không lí do" in App Store reviews [26], being locked out in an emergency, cheesy gamification).

### 1.4 Alternatives: none does all five jobs

| Today's option | Separate money | Compartment per known expense | Pay when due | Suggests a split | No manual entry |
|---|:-:|:-:|:-:|:-:|:-:|
| One bank account / cash | ● cash, ○ bank | ◐ | ● bank, ○ cash | ○ | ● |
| Túi Thần Tài / yield | ○ | ○ | ● | ○ | ● |
| Notes, sheets, expense apps | ○ | ◐ | ○ | ◐ | ○ |
| Bank goal jars (Timo, VPBank, TPBank) [14] | ● | ● | ○ | ○ | ● |
| **Today's Quỹ** | ● | ◐ | ● | ○ | ● |

Quỹ already has the hard part (real separate balances + QR payment). The missing layer is guided setup, payday automation and a pause before spending.

### 1.5 Value for users and MoMo

![Value proposition canvas and screening](charts/fig-1b-vpc-screening.png)

| MoMo goal | How | KPI |
|---|---|---|
| Keep money in the app ("giữ và dùng tiền trong ứng dụng") | Tết, tuition and rent compartments replace the bank | Balance and holding time per solo owner |
| Convert ~290,100 one-Quỹ owners | Bắt đầu nhanh opens a second Quỹ on day 1 | Solo multi-Quỹ share above **26.2%** (North Star) |
| More QR payments from Quỹ | Clean legal-name receipt | Share of QR payments paid from Quỹ |

**Go to market:** payday prompt to one-Quỹ owners → Tết (Oct–Jan) and back-to-school (Jul–Sep) campaigns → "Mời cùng góp" turns a solo goal into a Quỹ nhóm.
**Cut on purpose:** mandatory sub-budgets, daily caps with auto-sweep, hard locks, yield dashboards. **Guardrails:** Quỹ nhóm untouched; no money moves without the user's set-up and a heads-up; yield only through partners (Circular 40/2024/TT-NHNN [12]).

## 2. MVP

### 2.1 Seven new capabilities on today's Quỹ

| # | New (MỚI) | Built on (CÓ SẴN) | Problem |
|---|---|---|---|
| 1 | **Bắt đầu nhanh**: templates (Tết, tuition, wedding, rent, buffer) with the per-payday amount | Create Quỹ, goal + deadline | 2 |
| 2 | **Tự động góp**: opt-in schedule from Ví MoMo, bank or Túi Thần Tài; heads-up 1 day before, skip, catch-up | Recurring reminders (never move money) | 1 |
| 3 | **Chia tiền tự động**: split a salary by plan (or 70/30, 80/20, 60/40) | Manual contributions | 1, 2 |
| 4 | **Khoan đã nè!**: live budget bar, per-Quỹ balance alert, goal-delay line with a one-tap switch to the buffer | QR payment from Quỹ | 3 |
| 5 | **Spending vs savings cards**: bar or goal ring with "Dự kiến đủ vào…" | Balance list, stats | 1 |
| 6 | **Clean legal-name receipt** | QR payment, history | trust |
| 7 | **Chuỗi**: forgiving streak with "Bảo vệ chuỗi" and "Tắt chuỗi" | Activity feed | motivation |

Quỹ nhóm (invites, approvals, Phó quỹ, shared feed) is unchanged.

### 2.2 Journey

![Version A journey](charts/fig-2a-core-journey-ui.png)

Pick the expense → plan per payday → Tự động góp with a heads-up → pause before overspending → pay from the Quỹ on the due date → optionally "Mời cùng góp". Design rules: answer "am I on track?" on every goal; money never moves without a heads-up; a skipped month uses "Bảo vệ chuỗi", never shame.

**Try it:** [fuv-product-dev-fall-2026.vercel.app/mvp](https://fuv-product-dev-fall-2026.vercel.app/mvp) (MVP) · [/goc](https://fuv-product-dev-fall-2026.vercel.app/goc) (today's Quỹ). Simulated money only; no login, PIN or bank details.

### 2.3 Roadmap

![Rollout roadmap](charts/fig-2b-rice-roadmap.png)

- **P0 launch:** Bắt đầu nhanh, Tự động góp, budget bar + Khoan đã nè!, legal-name receipt, goal-delay warning, Chuỗi.
- **P1 before launch:** offer the plan-based split on payday; warn before over-funding a goal; sharper Khoan đã nè! wording.
- **Phase 2:** due-date screen, "tạo lại cho năm sau", Mời cùng góp, optional lock, event sub-budgets, native iOS widget.

## 3. How we tested

- **A game inside the prototype.** Testers live through paydays, temptations, an emergency and the due date with simulated money. Task cards say what happened, never how much to move: that is the app's job.
- **A/B on the same person.** Each tester plays today's Quỹ (B) and the MVP (A) back to back, two parallel stories with the same amounts, order alternated (half B→A, half A→B).
- **Criteria set before testing.** Behaviour logged automatically, then 1–10 ratings (10 = best), same wording in A and B.

| Round | Test | Completed runs | Success bars set in advance (examples) |
|---|---|---|---|
| **1 (MVP 1)** | 7 days of spending, 1 tr/week, a flash sale, an emergency | 26 (14 A, 12 B; 12 pairs)¹ | More pauses and cheaper choices than B; ≥50% pause when the alert fires; ≥60% streak completion |
| **2 (MVP 2)** | 3 months before a 3 tr expense: 3 paydays, an invitation, a 450k repair | 16 (8 A, 8 B; 8 testers, 6 pairs)² | Higher *Easy to get started*; ≥60% use a template or guided split; ≥50% turn on Tự động góp and trust not lower than B; more reach the goal |

¹ Round 1 figures are taken from the team's Round 1 analysis; the session-level data was not re-analysed for this report, and an interim count (11 December 2026) covered 20 completed runs.

² Round 2 figures are computed from the session logs (14–15 December 2026): every run that was finished and whose questions were submitted, excluding one internal test run. Testers are anonymised.

## 4. Results

### 4.1 Round 1: the budget bar changes decisions¹

![Round 1 behaviour](charts/fig-3a-mvp1-behavior.png)

| | B | A |
|---|--:|--:|
| Checkout pauses per run | 0.33 | **0.86** (2.6×) |
| Switches to a cheaper option per run | 0.17 | **0.36** (2.1×) |
| Covered the emergency without raiding savings | 58.3% | **64.3%** |
| Dead-end taps per run | 1.92 | **0.57** |
| Ending savings (median) | **350k** | 200k |
| "Would help me manage money in real life" (1–10) | 5.75 | **7.29** |

![Round 1 survey](charts/fig-3b-mvp1-survey-funnel.png)

**Gaps found:** with no guided start, A testers put 0–800k into savings on day 1, so savings ended lower; only 28.6% paused at the alert; 0% found the streak protection or widget.

### 4.2 What changed for Round 2

Unguided start → **Bắt đầu nhanh** + **Chia tiền tự động**. Manual paydays → **Tự động góp** with heads-up, skip and catch-up. Weak alert → **Khoan đã nè!** pop-up + per-Quỹ settings. Hidden streak protection → **Bảo vệ chuỗi** on the streak card, plus **Tắt chuỗi**.

### 4.3 Round 2: ready for the big expense

![Round 2 outcomes](charts/fig-3c-mvp2-outcomes-funnel.png)

| | B | A |
|---|--:|--:|
| Goal Quỹ held the full 3 tr on the due date | 4/8 | **7/8** |
| Average goal progress (capped at 100%) | 71.2% | **99.6%** |
| Paid the expense as planned, all from its own Quỹ | 3/8 | **4/8** |
| …and never borrowed, savings not lower | 1/8 | 1/8 |
| Borrowed for living costs at least once | 7/8 | 7/8 |
| Raided savings or the goal | **4/8** | 5/8 |
| Turned on Tự động góp · used Bắt đầu nhanh | – | **6/8 · 5/8** |

![Round 2 survey](charts/fig-3d-mvp2-survey.png)

| Rating (1–10) | B | A | Pairs won |
|---|--:|--:|--:|
| Easy to get started | 5.38 | **8.00** | 6/6 |
| Ready for the big expense | 7.00 | **8.75** | 4/6, 0 lost |
| Trust that money only moves with my consent | 7.62 | **8.75** | 5/6, 0 lost |
| Would keep big-expense money in Quỹ, not the bank | 6.38 | **8.12** | 4/6, 1 lost |

The other three questions also favour A: payday split was easy 8.00 vs 6.75, knew if I was on track 7.88 vs 6.75, could weigh unplanned costs 8.25 vs 6.88. Pairs: the 6 testers who finished both versions.

One tester saved 49% of the goal in B (*"Không biết chia ntn là hợp lý"*) and 100% in A with Bắt đầu nhanh and Tự động góp. **Gap found:** A fills the goal Quỹ, but not without cost. 7 of 8 A testers never opened Chia tiền tự động; three put 7 tr into the 3 tr goal, each borrowed 7.2 tr for living costs and took money back out of the goal or savings Quỹ to pay other costs. So a full goal Quỹ is not yet a clean outcome: only 1 run per version paid the expense from its Quỹ without borrowing or cutting savings. Hence the P1 fix.

### 4.4 Limits

- Small samples: report counts next to every rate; treat results as direction, not proof.
- Round 2 order is skewed: of the 6 pairs, 5 played B first; 5 of the 8 A runs were a tester's second run, with practice.
- Round 1 figures come from the team's Round 1 analysis and were not re-derived from session data (note ¹).
- Outliers (6 of 12 A pauses in Round 1 came from one tester): we also report medians, capped progress, counts and pair wins.
- The Tết story matches the template's defaults (3 tr, 31/01); the wedding story does not.
- Ten minutes of full attention understates what automation does over three real months; today's reminder is not simulated in B.

### 4.5 Verdict

| Feature | Verdict |
|---|---|
| Budget bar + Khoan đã nè! | Bar validated; alert wording to improve (pause rate 25–29%, bar was 50%) |
| Bắt đầu nhanh + plan split | Templates validated (+2.62, 6/6 pairs); split must be offered on payday (1/8 opened it) |
| Tự động góp | Validated (6/8 turned it on; trust 8.75 vs 7.62) |
| Savings protection | Not yet: felt safer, goal Quỹ fuller, but borrowing (7/8 both) and raids (5/8 vs 4/8) not better; needs the over-funding guard |
| Receipt, Chuỗi, widget | Keep receipt and Chuỗi; widget to Phase 2 |

**Next:** ship P0 + the two P1 fixes, then retest until the clean outcome (paid from its own Quỹ, no borrowing) beats B; then a 10% beta; track the solo multi-Quỹ share (26.2% baseline), Tự động góp retention after 30 days, balance kept in MoMo and QR payments from Quỹ, with zero harm to Quỹ nhóm and no rise in "unexpected deduction" complaints.

## Appendix

**A. Primary research.** Eight semi-structured interviews (I1–I8), MoMo users aged 18–26 in Ho Chi Minh City who already split money or hold two or more Quỹ. Guide: known yearly expenses and where the money came from; last month's biggest surprise cost; how they started splitting money and where they gave up; running out in one compartment while another still had money; whether automatic transfers should ask first. Anonymised notes are kept by the team.

**B. Validation package.** Both tests' task scripts, the seven Round 2 questions (1–10, same wording in A and B), anonymised session logs and the hosted prototype (links above). Concept video (56 s): a group chat's money complaints answered by Bắt đầu nhanh, Tự động góp and Khoan đã nè!

**C. References**

1. Fulbright University Vietnam × MoMo. *Final Project brief: Quỹ MoMo* (class material, adjusted case data), 2026.
2. VnExpress. "Người trẻ sợ Tết", 28/12/2022 (cites Cimigo, Tết 2023 survey, ~600 people aged 18–45).
3. Tuổi Trẻ. "Tết 2026 người Việt tự tin sắm Tết hơn nhưng tiền vẫn là nỗi lo", 05/01/2026 (Home Credit & InsightAsia).
4. VnExpress. "Ăn cưới đắt đỏ", 06/11/2024 (poll of 4,000 readers).
5. Government of Vietnam. Nghị định 238/2025/NĐ-CP on tuition (via Thương hiệu & Công luận, 07/09/2025).
6. UOB. *ASEAN Consumer Sentiment Study 2025 – Vietnam*, 20/11/2025 (via VnEconomy).
7. Tuổi Trẻ. "Những bạn trẻ Gen Z cháy túi ngay đầu tháng chia sẻ kinh nghiệm quản lý chi tiêu", 26/09/2025.
8. TikTok @tran.huongnoii, post on splitting money into jars, 26/04/2025 (943.2k views; 58 comments read 22/11/2026).
9. Threads posts on MoMo Quỹ, 05/2025 and 05/2026.
10. MoMo. "App quản lý chi tiêu" (blog), 14/10/2026.
11. MoMo. Quỹ Nhóm product page and upgrade announcement, 08/01/2025.
12. State Bank of Vietnam. Circular 40/2024/TT-NHNN, Art. 25(5) and Art. 26(1).
13. Tuổi Trẻ. "Hơn 1 triệu khách hàng Techcombank bước vào kỷ nguyên sinh lời tự động", 29/08/2024.
14. Product pages: VPBank Hũ Mục Tiêu; Timo Goal Save; TPBank Savy; VIB Siêu Lợi Suất (VnExpress, 19/03/2025).
15. App Store Vietnam. Reviews of Money Lover and Sổ Thu Chi MISA, 04–11/2026.
16. YNAB, "What is a sinking fund?"; Bank Jago, "Target & Autosave"; Monzo, "Pots".
17. Antara. "Bank Jago catat adopsi fitur kantong… capai 40 juta", 29/01/2026.
18. Karlan, D., McConnell, M., Mullainathan, S., Zinman, J. (2016). Getting to the Top of Mind: How Reminders Increase Saving. *Management Science*, 62(12), 3393–3411.
19. Nunes, J. C., Drèze, X. (2006). The Endowed Progress Effect. *Journal of Consumer Research*, 32(4), 504–512.
20. Heath, C., Soll, J. B. (1996). Mental Budgeting and Consumer Decisions. *Journal of Consumer Research*, 23(1), 40–52.
21. Madrian, B., Shea, D. (2001). *Quarterly Journal of Economics*, 116(4); Carroll, G. et al. (2009). *Quarterly Journal of Economics*, 124(4).
22. Kono, H., Tanaka, Y. (2019). *PLOS ONE*, 14(6), e0217646.
23. INTAGE. *VIETTRACK 2023*.
24. 24HMoney, 28/11/2025; Finhay, "Đầu tư theo mục tiêu".
25. CEPR (2022). "When Access to Budget Feedback Leads to Increase in Spending"; De La Rosa (Wharton, 2020).
26. App Store Vietnam. The 450 most recent reviews of the MoMo app, 07–20/11/2026.
