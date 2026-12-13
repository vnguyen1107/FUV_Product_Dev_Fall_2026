# RESEARCH.md: Problems and research for Quỹ cá nhân

The team's shared record of **which problems we are solving and the evidence behind them**, so everyone (and every AI)
works from the same facts. Written 13/12/2026 from the team's research report "Quỹ cho những việc riêng sắp tới"
(sources checked on their original pages on 22/11/2026) and the team's slide proposal draft.

- **Scope:** personal use. One person uses several Quỹ for their own money. Quỹ chung (group funds) is the foundation we keep.
- **Method:** hypotheses from observed usage → desk and social-media research looking for evidence **for and against**
  each one → dig deeper into the three strongest directions → check every key number on its original page.
- **Numbers:** every number below has a public source in [References](#13-references). Problems we observed in usage
  are stated as problems, without figures. Numbers marked "self-reported" or "sponsored" are signals, not proof.
- **Still missing:** a primary survey of 18–25-year-olds; several surveys are from 2022–2023 or paid for by lenders.

---

## 1. Core problem

> Young people already split their money every month, but **big expenses they know are coming** (Tết, weddings,
> tuition, rent, and unexpected costs) **have no compartment of their own**. When they arrive, the money is taken
> from living or savings money, so people run out ("cháy túi") even though they split. Many also
> **don't know how to start** splitting in a way that fits their income.

**Job to be done:** *Khi nhận lương hoặc tiền tháng, tôi muốn để riêng ngay phần cho những khoản lớn sắp tới (Tết,
học phí, đám cưới) và một khoản đệm, theo cách hợp với thu nhập của mình, để khi chúng đến tôi chi thẳng từ đúng
ngăn đó mà không phải rút tiền sinh hoạt hay tiền tiết kiệm.*

**Priority users**
- 18–25: final-year students and new workers, income about 3–15 tr/month.
- Already use at least 2 Quỹ alone, or already split money into parts by themselves.
- Have at least one big known expense in the next 12 months (Tết, tuition, a wedding, rent).

**Value for the business:** money stays in the app for months before it is spent ("giữ và dùng tiền trong ứng dụng");
it reuses capabilities Quỹ already has, so it is cheap to build; it is seasonal (Tết, start of the school year),
which suits a launch campaign.

## 2. Problems we observed in how people use Quỹ

These come from usage patterns and user interviews we studied. They are the starting point for the hypotheses in §3.

1. **More people use Quỹ for their own money, not only with others.** A growing share of people who use Quỹ alone
   now keep two or more Quỹ in the same month, and the share with three or more is growing fastest.
2. **The usual split is "spend now" vs "save for later".** The most common pair is one spending Quỹ plus one goal Quỹ,
   like labelled envelopes so one kind of money doesn't leak into the other.
3. **Many still use only one Quỹ.** A large group of people who use Quỹ alone have never split into a second one:
   the biggest group to convert.
4. **Heavy users run their system by hand.** A typical heavy user we studied keeps six personal Quỹ and:
   - works out a daily budget in a notes app and moves exactly that amount (e.g. 280.000đ) from the spending Quỹ to the wallet every morning;
   - moves what's left at night into a "reward" Quỹ that earns interest;
   - withdraws money and pays Netflix/iCloud by hand, to avoid forgetting to cancel a free trial;
   - **keeps big amounts like tuition and savings at the bank**, as a barrier against overspending.
   So the biggest known expense of the year is outside Quỹ, and that money leaves the app.
5. **Quỹ chung must keep its value.** Group Quỹ use is still growing; personal features must share the same
   capabilities, not become a separate product.

## 3. Hypotheses we tested (P1–P8)

| # | Hypothesis | Verdict | Key evidence |
|---|---|---|---|
| P1 | People mix money between compartments because they lack discipline | **Adjusted** | Self-rewarding and online overbuying happen [7]. But the common cause is **costs that have no compartment**: "Trong tháng lúc nào cũng có những khoản phát sinh khó kiểm soát" [7]. |
| P2 | Repeated manual steps are tiring | **Two-sided** | 90% want to manage spending but only 8% do it systematically (self-reported) [10]. But users fear money moving by itself [26]. |
| P3 | Irregular income means not knowing how much can be spent today | **Partly** | People with fixed salaries also run short mid-month [7]. The root cause is the timing of cash flow, not only irregular income. |
| P4 | Fear of recurring charges | **Minor** | Cases of charges after forgetting to cancel a trial, but no Vietnamese data on how common. |
| P5 | Big money needs a barrier | **Not enough** | The mechanism has support [22], but Vietnamese people mainly use banks for safety. |
| P6 | People use several Quỹ to earn interest | **Rejected** | No evidence; compartments are named by purpose. |
| P7 | Money spread over many places hides the big picture | **Rejected** | 84% of wallet users actively use several platforms [23]. |
| P8 | Losing motivation while working towards a goal | **Mechanism** | Visible progress and goal reminders help people finish [18][19]. No Vietnamese data yet. |

The research also found 6 new problems (N1–N6). The report doesn't list them separately; see §11 for the two the slide draft uses.

## 4. Evidence: big known expenses break the monthly budget

| Number | What it says | Source |
|---|---|---|
| **×2** (+6,7 tr) | Spending per person at Tết "có thể tăng gấp đôi so với các tháng khác"; on average 6.7 million more | Cimigo Tết 2023, ~600 people aged 18–45, HN/HCM/ĐN [2] |
| **60%** | Want to contribute more at Tết but can't | Home Credit & InsightAsia, >700 people, 11/2025 (sponsored by a finance company) [3] |
| **44%** | Dread Tết because of spending on lì xì and gifts | VnExpress, ~600 readers, 28/12/2022 [2] |
| **41%** / 49% | Decide wedding gifts by their finances at the time / by the usual amount | VnExpress, 4,000 readers, 10/2024 [4] |
| **1,5–3,1 tr/month** | Tuition cap at public universities 2025–2026; self-funded schools in HCMC 24–40 tr/year | NĐ 238/2025/NĐ-CP [5] |
| **47%** | Gen Z with an emergency fund for more than 3 months, so more than half have none | UOB ACSS 2025, self-reported [6] |

**User voices.** On a TikTok post about splitting money into jars (943k views, 667 comments) [8], viewers point out the gap themselves:
- *"24tr kia rồi đến tết b không phải bỏ ra chi tiêu gì sao ạ?"*
- *"tiêu 7tr/tháng cho ăn uống là chưa bao gồm đám hay tiệc 😭"*
- *"Hôm nay vừa nhận lương xong. Sau một vòng thanh toán tiền nhà, tiền nợ, tiền 'trên trời rơi xuống'… còn đúng 2 triệu 6 5 chục để sống đến 28/7"* (Threads, 05/2025) [9]

**Size estimate (assumption, needs a survey):** someone earning about 10 tr/month has to cover about
**25–45 tr of known expenses a year** (Tết, tuition or rent, wedding gifts), i.e. **2.5–4 months of income**.
These expenses are certain to come, but today they have no compartment.

## 5. Evidence: "không biết bắt đầu" (not knowing where to start)

- **At least 15 of the 58 comments read** under the jar-splitting TikTok post ask "dùng app gì / xin cách làm" [8].
  (Post by @tran.huongnoii, 26/04/2025; 58 comments read on 22/11/2026.)
- MoMo's own blog names the two biggest barriers as *"lười và không biết bắt đầu từ đâu"* (self-reported) [10].
- Fixed splitting formulas are criticised as not fitting Vietnamese incomes: *"Lý thuyết đẹp lắm, nhưng đời không đẹp như vậy"* [24].
- Defaults and active choice raise saving participation, but a low default can anchor people low, so it must be designed carefully [21].

## 6. Alternatives analysis

Five jobs the user needs done. ● yes · ◐ partly · ○ no.

| Alternative | Real separate money | Compartment for known expenses | Pay directly when due | Suggests how to split | No manual entry | Main weakness |
|---|---|---|---|---|---|---|
| 6 jars, 50/30/20 (blogs, TikTok) | ○ | ○ | ○ | ● | ○ | Fixed ratios, no compartment for known expenses [24] |
| Tracking apps (Money Lover, MISA, MoMo Quản lý chi tiêu) | ○ | ◐ | ○ | ◐ | ◐ | "Xoá thủ công từng giao dịch quá mệt"; paywalls [15] |
| Bank goal savings (Timo Goal Save, VPBank Hũ Mục Tiêu, TPBank Savy) | ● | ● | ○ | ○ | ● | Term deposits, or money must be withdrawn before spending [14] |
| Auto-yield (Techcombank, VIB, Túi Thần Tài) | ○ | ○ | ● | ○ | ● | Only optimises interest, no compartments; Techcombank >1 million customers [13] |
| By hand: envelopes, a relative holds it, leave it at the bank | ● | ◐ | ○ | ○ | ● | No system; relatives act as rescuers more than barriers [7] |
| **Quỹ today** | ● | ◐ | ● | ○ | ● | Has the capabilities, but not packaged for personal known expenses; no starter kit |

**Takeaway:** no alternative does all five jobs. Quỹ already has the hard parts (real money, paying directly,
contribution reminders). The gap is **packaging**: a compartment for "việc riêng sắp tới" that works out the
contribution from the deadline, plus a **starter kit by situation**. The mechanism is proven abroad: YNAB's
*"Divide the cost by the number of months until you'll have to pay it"*; Jago and Monzo have goals with deadlines [16];
Jago users had created **40 million "kantong"** (pockets) by the end of 2025 [17].

## 7. Problem ranking

| Rank | Problem | Frequency | Pain | Evidence | Quỹ can solve | Alternatives solve |
|---|---|---|---|---|---|---|
| 1 | **Big known expenses and a buffer have no compartment** | High, yearly and seasonal | High | Many sources | Yes | No |
| 2 | **Not knowing how to start splitting** | High | Medium | Strong signal | Yes | Partly |
| 3 | Money leaks out through unexpected costs | High | Medium | Two-sided | Partly | Partly |
| 4 | Daily budget and sweeping leftovers | Low–medium | Low–medium | Weak (counter-evidence [25]) | Yes | Partly |
| 5 | Losing motivation towards a goal | Unclear | Medium | Mechanism | Yes | Partly |

**Dropped or lowered:** using many Quỹ for interest (no evidence); money spread over many places (84% use several
platforms on purpose [23]); daily budget and leftover sweep (weak evidence with counter-evidence [25]; keep only as an option).

## 8. Constraints

- **Legal:** Thông tư 40/2024/TT-NHNN, Điều 25 khoản 5 forbids wallets from *"trả lãi trên số dư ví điện tử"*, so
  any yield must go through a partner (the Túi Thần Tài model). Điều 26 khoản 1 limits a personal wallet to
  **100 million đ of transactions a month** [12].
- **Trust:** reviews and posts show fear of *"treo tiền"* and *"trừ tiền không lí do"*, including errors when adding
  money to a Quỹ [9][26]. So **every automation must be set by the user, transparent and possible to turn off.**
- **Keep Quỹ chung:** the personal solution shares capabilities with group Quỹ; no separate product.

## 9. Assumptions to validate (with success criteria set before testing)

| Assumption | How to test | Success measure |
|---|---|---|
| Young people have at least one big known expense and have had to take money from living or savings money to pay it | Survey; in-depth interviews | Share of people who have been in this situation |
| They will save ahead if they know "mỗi tháng cần góp bao nhiêu" | Prototype: enter amount + deadline, see the suggested monthly contribution | Rate of creating a Quỹ and setting a contribution reminder |
| A starter kit by situation gets people past "không biết bắt đầu" | A/B test: templates vs starting from a blank page | Share who create **at least 2 Quỹ with money in them on day 1 and on day 7** |
| Users accept auto-contribution if they see it in advance and can turn it off easily | Interviews; test the confirmation flow | **Turn-on rate and turn-off rate within 7 days** |

The prototype's telemetry can already measure the last two (Quỹ created and funded per day in the 7-day test;
`auto_pull_created` / `auto_pull_paused` / `auto_pull_deleted`). See `HOSTING.md` for the exports.

## 10. Interview guide (for the appendix)

1. Những khoản nào cả năm bạn biết chắc sẽ phải chi? Lần gần nhất khoản đó đến, tiền lấy từ đâu?
2. Khoản bất ngờ lớn nhất tháng trước là gì? Bạn có biết trước nó sẽ đến không?
3. Lần đầu chia tiền, bạn bắt đầu thế nào, học theo ai? Bạn bỏ dở ở bước nào?
4. Đã bao giờ bạn hết tiền ở một ngăn trong khi ngăn khác vẫn còn? Bạn xử lý thế nào?
5. Nếu tiền được tự chuyển sang ngăn khác, bạn muốn được hỏi trước hay chỉ nhận tóm tắt?
6. *(Sàng lọc)* Quỹ này có ai khác tham gia không, bạn có định mời ai không?

The appendix also needs recruitment criteria and interview notes. The Round 1 interview summaries (I1–I8) are in
`PRODUCT_FRAMEWORK.md` and `TRACKER.md` (1–2 Dec); the original notes are not in the repo yet.

## 11. The slide proposal's problem list (team draft, needs fixing)

The slide draft "Quỹ MoMo cá nhân: từ ngăn tiền chung đến bộ chia nhịp chi tiêu tự động" lists four core pain points,
"kiểm chứng qua 52 tiếng nói người dùng (UGC)":

| Slide code | Problem | Count on slide | Status |
|---|---|---|---|
| N4 | Confused about how to split money in a way that fits income | 9 | Matches §5. |
| P1 & N1 | Money leaks between compartments (money in one place, or savings visible right there) | 10 | Matches P1 (adjusted) and §7 rank 3. |
| "C" & P8 | Tired of manual work and losing motivation | 10 | **"C" should be P2** (manual steps). P2 is two-sided, P8 is mechanism only. |
| "Trust" | Fear of hidden charges and money getting stuck | 13 | Matches §8 trust constraint. |

**Not yet sourced:** "52 tiếng nói người dùng" and the counts 9 / 10 / 10 / 13 (the report read 58 comments, not 52);
N1 and N4 are not defined anywhere; *"không cạnh tranh khoản > 5tr như học phí"* contradicts §2 and §4; the
"4,5%/năm" yield and "rút gấp 24/7 chỉ mất 5s" have no source. The slide's daily-budget and 23:59 sweep journey is
ranked #4 with counter-evidence (§7). Whoever has the UGC coding sheet (Thai?) should add it here with its method.

## 12. How the prototype answers each problem

| Problem | Already in Quỹ ("CÓ SẴN") | Added in the Adjusted version (A) |
|---|---|---|
| Big known expenses have no compartment | Goal + deadline; pay from a Quỹ | "Bắt đầu nhanh" templates (Tết, học phí, đám cưới, tiền trọ, dự phòng); goal ring with on-track line; Tự động góp |
| Not knowing where to start | – | "Chia tiền tự động" (70/30, 80/20, 60/40); per-payday suggestion; forms start at the plan amount; "done" screen with a first step |
| Saving relies on memory | Recurring reminders (no money moves) | Tự động góp from Ví MoMo / Ngân hàng liên kết / Túi Thần Tài, stop at goal |
| Trust | – | Opt-in only; heads-up a day before with "Bỏ qua lần này"; pause/delete; reason on every history entry |
| Money leaks to unexpected costs / raiding savings | Instant withdrawal | Budget bars; "Khoan đã nè!" pop-up with user-set rule (Tiện ích → Cảnh báo số dư); goal-delay warning with a one-tap switch to the buffer Quỹ |
| Losing motivation | Activity feed | Chuỗi (streak) with Bảo vệ chuỗi, can be turned off; paced celebrations; widget preview |
| Money leaving the app for the bank | Quỹ as payment source | Legal-name receipt at shops; Tự động góp from the linked bank |

**Not built yet:** the due-date screen, "lock until due date", "tạo lại cho năm sau", "Mời cùng góp" (turn it into a group Quỹ).

## 13. References

Checked on the original pages on 22/11/2026 unless marked "summary". "Self-reported" = a company's own figures.

1. Fulbright × MoMo. Final Project assignment brief (class material, not in this repo).
2. VnExpress. "Người trẻ sợ Tết" (~600 readers, 28/12/2022; cites Cimigo Tết 2023, ~600 people aged 18–45). vnexpress.net/nguoi-tre-so-tet-4560006.html
3. Tuổi Trẻ. "Tết 2026 người Việt tự tin sắm Tết hơn nhưng tiền vẫn là nỗi lo", 05/01/2026 (Home Credit & InsightAsia, >700 people, 11/2025; sponsor is a finance company).
4. VnExpress. "Ăn cưới đắt đỏ", 06/11/2024 (4,000 readers). vnexpress.net/an-cuoi-dat-do-4810963.html
5. Thương hiệu & Công luận, 07/09/2025, on the 2025–2026 tuition cap under Nghị định 238/2025/NĐ-CP.
6. UOB. ASEAN Consumer Sentiment Study 2025 – Vietnam, 20/11/2025 (via VnEconomy; self-reported).
7. Tuổi Trẻ. "Những bạn trẻ Gen Z cháy túi ngay đầu tháng chia sẻ kinh nghiệm quản lý chi tiêu", 26/09/2025.
8. TikTok @tran.huongnoii, photo post 7497622096189639944 (26/04/2025; 943.2k views, 667 comments; 58 comments read on 22/11/2026).
9. Threads: @tin.tr_20s (28/05/2025); @thnga.6 (11/05/2026, error when adding money to a Quỹ).
10. MoMo. "App quản lý chi tiêu" (blog, 14/10/2026; internal figures, self-reported). momo.vn/tai-chinh/blog/app-quan-ly-chi-tieu-5166
11. MoMo. Quỹ Nhóm page (momo.vn/quy-nhom) and the Quỹ Nhóm upgrade announcement, 08/01/2025.
12. Ngân hàng Nhà nước Việt Nam. Thông tư 40/2024/TT-NHNN, Điều 25 khoản 5 and Điều 26 khoản 1 (luatvietnam.vn).
13. Tuổi Trẻ. "Hơn 1 triệu khách hàng Techcombank bước vào kỷ nguyên sinh lời tự động", 29/08/2024.
14. Product pages: VPBank Hũ Mục Tiêu (launched 12/09/2026); Timo Goal Save; TPBank Savy; VIB Siêu Lợi Suất (VnExpress, 19/03/2025).
15. App Store Vietnam: reviews of Money Lover and Sổ Thu Chi MISA (04–11/2026).
16. YNAB, "What is a sinking fund?" (ynab.com); Bank Jago, "Target & Autosave"; Monzo, "Pots".
17. Antara. "Bank Jago catat adopsi fitur kantong… capai 40 juta", 29/01/2026.
18. Karlan, D., McConnell, M., Mullainathan, S., Zinman, J. (2016). Getting to the Top of Mind: How Reminders Increase Saving. *Management Science*, 62(12), 3393–3411.
19. Nunes, J. C., Drèze, X. (2006). The Endowed Progress Effect. *Journal of Consumer Research*, 32(4), 504–512.
20. Heath, C., Soll, J. B. (1996). Mental Budgeting and Consumer Decisions. *Journal of Consumer Research*, 23(1), 40–52.
21. Madrian, B., Shea, D. (2001), *QJE* 116(4); Choi, J. et al., summarised in *NBER Reporter* 2024; Carroll, G. et al. (2009), *QJE* 124(4).
22. Kono, H., Tanaka, Y. (2019). *PLOS ONE*, 14(6), e0217646 (Cần Thơ, 134 couples, savings commitment devices).
23. INTAGE. VIETTRACK 2023 (use of several e-wallets).
24. 24HMoney, 28/11/2025 (criticism of the 6-jar rule); Finhay, "Đầu tư theo mục tiêu".
25. Counter-evidence for daily budgets: Putz (AEA 2023, summary); CEPR 2022, "When Access to Budget Feedback Leads to Increase in Spending" (title only); De La Rosa (Wharton, 2020).
26. App Store Vietnam: the 450 most recent reviews of the MoMo app (07–20/11/2026).

**Design studies used in the prototype:** reminders [18] → Tự động góp heads-up; endowed progress [19] → goal ring and
streak; mental budgeting [20] → named compartments; defaults [21] → forms start at the plan amount; commitment
devices [22] → optional lock (not built yet). **Counter-evidence [25]:** budget feedback can *increase* spending,
which fits our test result that the budget bars alone didn't change behaviour; it is why the alert became a pop-up
with a user-set rule.
