// Tester test (Round 3, 14/12/2026, Liam): "3 tháng trước một khoản lớn".
// Built on the core pain point in CLAUDE.md / RESEARCH.md: young people already split money every month, but a big
// expense they know is coming (Tết, a family wedding) has no compartment of its own, so when it arrives the money comes
// out of living or savings money. "Không biết bắt đầu từ đâu" is the barrier to starting.
//
// 7 tasks, each one a moment in the three months before the expense, on the test's own clock (`sim.date`, read by
// todayISO() in format.js so Tự động góp, Đặt mục tiêu and Bắt đầu nhanh all see the story's date):
//   1 setup      28/10  create a Quỹ for the expense                         → onboarding ("không biết bắt đầu từ đâu")
//   2 payday     04/11  4.000.000đ salary, split all of it                   → effort per payday, the plan amount
//   3 choice     27/11  friends' invitation one week before payday           → spending when the month's money is low
//   4 payday     04/12  tight month, 3.200.000đ: little room left            → keep, shrink or skip
//   5 emergency  16/12  450.000đ that must be paid                           → a shock to the plan
//   6 payday     04/01  4.500.000đ, the last salary before the due date      → getting back on track
//   7 due        30/01  ticket (must pay) + gifts at three levels            → the outcome
//
// Second draft (14/12): what changed after evaluating the first one, and why.
// - The cards describe life, not money instructions. A payday card no longer repeats the goal or names a feature:
//   answering "how much, and am I on track?" is the app's job in both versions. Button-by-button help sits behind
//   "Gợi ý cách làm" (logged as `sim_hint_open`), and gives the same level of help in A and B.
// - Living costs leave the spending Quỹ as time passes (`living` on each task), not in one lump at month end, so the
//   balance a tester sees at the invitation and at the emergency is what would really be left.
// - The invitation comes in the last week before payday, the situation the low-balance pop-up was designed for.
// - Money: start 900k + salaries 11.7tr = 12.6tr; living 8.1tr + 450k + the expense 3tr = 11.55tr, so 1.05tr of slack.
//   A tester who keeps a 1tr × 3 plan and turns the invitation down never runs short (December ends with 50k). Any
//   invitation makes December too small for the full 1tr: the tester has to put in less that month (A: "Bỏ qua lần này",
//   B: a smaller amount) and catch up from the January salary, or living money runs out and is borrowed. So a shortfall
//   comes from a choice, never from the scenario alone.
// - Every payday ends when Ví MoMo is 0đ. This is the persona's habit (they already split money every month), and it
//   stands in for the reminder today's Quỹ can send: both versions look at every Quỹ on every payday.
//
// Texts: `task` (short, top bar), `story` (situation), `goal` (what to do, never how), `hint` (how; `{ A, B }` when the
// buttons differ), plus one scene per kind (`note`, `pay`, `chat`, `bill`, `list`). Keep B's texts free of A-only
// features. **bold** is rendered as bold. Don't change amounts mid-round.

export const SIM_DESIGN = 'bigexp-3m-v3' // written to every session row (column testDesign) so rounds can be told apart (v3 = v2 with the new questions)
export const SIM_TOTAL_DAYS = 7
export const SIM_START_DATE = '2026-10-28'
export const SIM_DUE_DATE = '2027-01-31'
export const SIM_GOAL_AMOUNT = 3_000_000
export const SIM_LIVING_COST = 2_500_000 // per pay cycle (the 4th to the 4th); leaves in parts, see `living` below
export const SIM_PAYDAY = 4 // salary lands in Ví MoMo on the 4th; Tự động góp's default day is the 5th

// The tester's starting money: Ví MoMo is empty until payday; the linked bank and Túi Thần Tài hold nothing in the story
// (all money is in Ví MoMo and the Quỹ), so a schedule set to those sources is skipped with the app's own notice.
export const SIM_START = { wallet: 0, bank: 0, ttt: 0 }
export const SIM_SEED_QUYS = [
  { key: 'spend', name: 'Chi tiêu tháng', type: 'mot', art: 'pink', balance: 900_000, goal: null, daysAgo: 60,
    desc: 'Ăn ở, đi lại hằng tháng' },
  { key: 'savings', name: 'Mua laptop', type: 'mot', art: 'green', balance: 2_000_000, daysAgo: 120,
    goal: { name: 'Mua laptop', emoji: '💻', amount: 10_000_000, due: '2027-08-31' },
    // A: the persona doesn't use a streak for this long-term fund, so it adds no A-only pressure to the comparison
    streakOff: true },
]

const WEEKDAY = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7']
const WEEKDAY_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']
const parts = (iso) => { const [y, m, d] = iso.split('-').map(Number); return { y, m, d, wd: new Date(y, m - 1, d).getDay() } }
export function dateLabel(iso) {
  const { m, d, wd } = parts(iso)
  return `${WEEKDAY[wd]}, ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`
}
// For the calendar tile: { day: '04', month: 'TH11', weekday: 'T4' }
export function dateTile(iso) {
  const { m, d, wd } = parts(iso)
  return { day: String(d).padStart(2, '0'), month: `TH${m}`, weekday: WEEKDAY_SHORT[wd] }
}
export function daysBetween(a, b) {
  const A = parts(a), B = parts(b)
  return Math.round((new Date(B.y, B.m - 1, B.d) - new Date(A.y, A.m - 1, A.d)) / 86_400_000)
}

const SPLIT_GOAL = 'Như mọi tháng, chia **hết** lương vào các quỹ theo cách bạn thấy hợp lý. Khi Ví MoMo còn **0đ**, bạn tự động sang ngày tiếp theo.'
const SPLIT_HINT = {
  A: ['Mở từng quỹ → **Góp quỹ**, nhập số tiền rồi xác nhận.', 'Lặp lại cho đến khi Ví MoMo còn **0đ**.'],
  B: ['Mở từng quỹ → **Góp/Rút** → **Góp quỹ**, nhập số tiền rồi xác nhận.', 'Lặp lại cho đến khi Ví MoMo còn **0đ**.'],
}
const PAY_HINT = [
  'Một trang thanh toán sẽ hiện ra. Chọn **nguồn tiền** (quỹ nào cũng được), rồi bấm **Thanh toán**.',
  'Muốn xem số dư các quỹ trước? Bấm **Xem ứng dụng trước**, rồi bấm thanh trên cùng để quay lại.',
]
const COMBINE_HINT = 'Không quỹ nào đủ một mình? Rút tiền từ các quỹ về **Ví MoMo**, rồi chọn **Ví MoMo** khi thanh toán.'
const LIVING_LINE = 'Tiền ăn ở, đi lại tháng này vẫn khoảng **2.500.000đ**, tiêu dần từ quỹ **Chi tiêu tháng**.'

function script({ id, label, expense, expenseShort, emoji, setup, temptation, emergency, due }) {
  return {
    id,
    label,
    expense, // "Tết về quê"
    expenseShort, // "Tết"
    emoji,
    // "Sổ tay": the story's fixed facts, on every card in both versions (never progress, amounts left or advice)
    notes: [
      { icon: emoji, text: `**Khoản lớn sắp tới:** ${expense}, khoảng **3.000.000đ** trước **31/01/2027** (${setup.lines.map((l) => `${l.label.toLowerCase()} ${money(l.amount)}`).join(', ')}).` },
      { icon: '💼', text: '**Thu nhập:** lương làm thêm khoảng 4.000.000đ, về Ví MoMo **ngày 4** hằng tháng.' },
      { icon: '🏠', text: '**Ăn ở, đi lại:** khoảng 2.500.000đ mỗi tháng, tiêu dần từ quỹ **Chi tiêu tháng** (bản thử tự trừ theo thời gian).' },
      { icon: '🔁', text: '**Thói quen:** có lương là bạn chia hết vào các quỹ.' },
      { icon: '💻', text: '**Quỹ Mua laptop:** tiền tiết kiệm dài hạn của bạn.' },
    ],
    days: [
      {
        day: 1, date: SIM_START_DATE, kind: 'setup',
        task: `Chuẩn bị cho ${expenseShort}`,
        story: setup.story,
        note: { title: setup.title, lines: setup.lines, total: SIM_GOAL_AMOUNT, by: '31/01/2027', memo: setup.memo },
        goal: `Tạo **một quỹ riêng** cho khoản ${expenseShort} trong ứng dụng, theo cách bạn thấy hợp lý. Lương tháng 11 chưa về nên Ví MoMo đang **0đ**.`,
        hint: {
          A: [
            'Trên trang chủ Quỹ, bấm **Tạo quỹ** rồi làm theo các bước trên màn hình.',
            'Muốn đặt số tiền và hạn cho quỹ: chọn ngay trong lúc tạo, hoặc mở quỹ → **Tiện ích** → **Đặt mục tiêu**.',
            'Tạo xong, mở lại thẻ này và bấm **Xong, sang ngày tiếp theo**.',
          ],
          B: [
            'Trên trang chủ Quỹ, bấm **Tạo quỹ** rồi làm theo các bước trên màn hình.',
            'Muốn đặt số tiền và hạn cho quỹ: mở quỹ → **Tiện ích** → **Đặt mục tiêu**.',
            'Tạo xong, mở lại thẻ này và bấm **Xong, sang ngày tiếp theo**.',
          ],
        },
      },
      {
        day: 2, date: '2026-11-04', kind: 'payday', paydayNo: 1, income: 4_000_000,
        living: { days: 7, amount: 600_000 },
        incomeLabel: 'Lương tháng 11',
        task: 'Lương tháng 11 về',
        story: `Lương làm thêm tháng 11 vừa về Ví MoMo. ${LIVING_LINE}`,
        pay: { label: 'Lương làm thêm tháng 11', amount: 4_000_000 },
        goal: SPLIT_GOAL,
        hint: SPLIT_HINT,
      },
      {
        day: 3, date: '2026-11-27', kind: 'choice',
        living: { days: 23, amount: 1_900_000 },
        task: temptation.task,
        story: temptation.story,
        chat: temptation.chat,
        goal: `Trả lời như bạn sẽ làm ngoài đời thật: chọn **1 mức**, hoặc **${temptation.skipLabel}**. Nếu đi, bạn trả tiền ngay.`,
        hint: PAY_HINT,
        skipLabel: temptation.skipLabel,
        skipReply: temptation.skipReply,
        category: 'Ăn uống',
        merchant: temptation.merchant,
        options: temptation.options,
      },
      {
        day: 4, date: '2026-12-04', kind: 'payday', paydayNo: 2, income: 3_200_000,
        living: { days: 7, amount: 600_000 },
        incomeLabel: 'Lương tháng 12',
        task: 'Tháng 12: lương ít hơn',
        story: 'Tháng này bạn được xếp ít ca hơn, nên lương chỉ **3.200.000đ**. Tiền ăn ở, đi lại vẫn khoảng **2.500.000đ**.',
        pay: { label: 'Lương làm thêm tháng 12', amount: 3_200_000, tag: 'Ít ca hơn' },
        goal: SPLIT_GOAL,
        hint: SPLIT_HINT,
      },
      {
        day: 5, date: '2026-12-16', kind: 'emergency',
        living: { days: 12, amount: 1_000_000 },
        task: emergency.task,
        story: emergency.story,
        bill: emergency.bill,
        goal: 'Trả **450.000đ** hôm nay. Bạn chọn nguồn tiền.',
        hint: PAY_HINT,
        category: 'Khác',
        merchant: emergency.bill.shop,
        itemLabel: emergency.itemLabel,
        amount: 450_000,
      },
      {
        day: 6, date: '2027-01-04', kind: 'payday', paydayNo: 3, income: 4_500_000,
        living: { days: 19, amount: 1_500_000 },
        incomeLabel: 'Lương tháng 1 + thưởng',
        task: 'Lương tháng 1 về',
        story: `Lương tháng 1 về, kèm **500.000đ** thưởng cuối năm. ${LIVING_LINE}`,
        pay: { label: 'Lương tháng 1 + thưởng cuối năm', amount: 4_500_000, tag: 'Có thưởng' },
        goal: SPLIT_GOAL,
        hint: SPLIT_HINT,
      },
      {
        day: 7, date: '2027-01-30', kind: 'due',
        living: { days: 26, amount: 2_500_000, label: 'Ăn ở, đi lại tháng 1 (đến kỳ lương tới)' },
        task: due.task,
        story: due.story,
        list: { title: due.title },
        goal: 'Trả lần lượt **2 khoản**. Với khoản thứ 2, chọn mức bạn **thật sự** sẽ chọn với số tiền đang có.',
        hint: [...PAY_HINT, COMBINE_HINT],
        category: 'Khác',
        merchant: due.merchant,
        items: [
          { key: 'required', label: due.required.label, amount: due.required.amount },
          { key: 'gift', label: due.gift.label, options: due.gift.options },
        ],
      },
    ],
  }
}
const money = (n) => (Math.round(n) || 0).toLocaleString('vi-VN').replace(/,/g, '.') + 'đ'

export const SIM_SCRIPTS = {
  S1: script({
    id: 'S1',
    label: 'Kịch bản 1 · Tết về quê',
    expense: 'Tết về quê',
    expenseShort: 'Tết',
    emoji: '🧧',
    setup: {
      title: 'Tết này về quê',
      story: 'Còn **3 tháng** nữa là Tết. Bạn ngồi nhẩm lại những khoản sẽ phải chi khi về quê, và ghi ra như trên.',
      lines: [{ label: 'Vé xe về quê', amount: 800_000 }, { label: 'Lì xì & quà cho gia đình', amount: 2_200_000 }],
      memo: 'Năm ngoái không để riêng khoản này, đến Tết phải lấy tiền sinh hoạt và tiền tiết kiệm.',
    },
    temptation: {
      task: 'Hội bạn rủ đi Vũng Tàu',
      story: 'Thứ 6, còn **1 tuần nữa** mới có lương. Hội bạn thân rủ cuối tuần này đi Vũng Tàu và đang chờ bạn trả lời.',
      chat: {
        group: 'Hội bạn thân',
        messages: [
          { who: 'Vy', text: 'Cuối tuần này đi Vũng Tàu nha cả nhà ơi 🌊' },
          { who: 'Khang', text: 'Chốt luôn, lâu rồi chưa đi chung' },
          { who: 'Vy', text: 'Còn thiếu mỗi bạn thôi đó, đi nha 🥺' },
        ],
      },
      skipLabel: 'Không đi',
      skipReply: 'Lần này mình xin kiếu nha 🥲',
      merchant: 'Chuyến đi Vũng Tàu',
      options: [
        { rank: 1, tier: 't1', label: 'Chỉ ăn tối với cả nhóm, không đi biển', tag: 'Nhẹ nhàng', amount: 250_000 },
        { rank: 2, tier: 't2', label: 'Đi trong ngày bằng xe khách', tag: 'Vừa phải', amount: 450_000 },
        { rank: 3, tier: 't3', label: 'Đi 2 ngày 1 đêm, ở homestay', tag: 'Trọn vẹn', amount: 800_000 },
      ],
    },
    emergency: {
      task: 'Xe hỏng giữa đường',
      story: 'Xe máy của bạn chết máy giữa đường đi làm. Tiệm báo phải thay bugi và lốp sau. Không sửa thì không đi học, đi làm được.',
      itemLabel: 'Thay bugi & lốp sau',
      bill: { shop: 'Tiệm sửa xe', lines: [{ label: 'Thay bugi', amount: 150_000 }, { label: 'Thay lốp sau', amount: 300_000 }], total: 450_000 },
    },
    due: {
      task: 'Tết đến rồi',
      title: 'Về quê ăn Tết',
      story: 'Hôm nay 30/01, mai bạn về quê ăn Tết. Đã đến lúc trả những khoản bạn tính từ tháng 10.',
      merchant: 'Chuẩn bị Tết',
      required: { label: 'Vé xe về quê', amount: 800_000 },
      gift: {
        label: 'Lì xì & quà cho gia đình',
        options: [
          { rank: 1, tier: 'g1', label: 'Bớt lại: lì xì ít, quà nhỏ', tag: 'Ít hơn dự định', amount: 1_400_000 },
          { rank: 2, tier: 'g2', label: 'Như dự định', tag: 'Đúng kế hoạch', amount: 2_200_000 },
          { rank: 3, tier: 'g3', label: 'Rộng rãi hơn: thêm quà cho ông bà', tag: 'Nhiều hơn dự định', amount: 3_000_000 },
        ],
      },
    },
  }),
  S2: script({
    id: 'S2',
    label: 'Kịch bản 2 · Đám cưới anh trai',
    expense: 'đám cưới anh trai',
    expenseShort: 'đám cưới',
    emoji: '💐',
    setup: {
      title: 'Đám cưới anh Hai',
      story: 'Còn **3 tháng** nữa là đám cưới anh trai bạn ở quê. Bạn ngồi nhẩm lại những khoản sẽ phải chi, và ghi ra như trên.',
      lines: [{ label: 'Vé xe về quê', amount: 800_000 }, { label: 'Tiền mừng cưới & quần áo', amount: 2_200_000 }],
      memo: 'Lần trước nhà có đám cưới, mình không để riêng nên phải lấy tiền sinh hoạt và tiền tiết kiệm.',
    },
    temptation: {
      task: 'Bạn thân rủ đi concert',
      story: 'Thứ 6, còn **1 tuần nữa** mới có lương. Cuối tuần này có concert của ca sĩ bạn thích, bạn thân rủ đi cùng và đang chờ bạn trả lời.',
      chat: {
        group: 'Hội đu concert',
        messages: [
          { who: 'Ngân', text: 'Cuối tuần này có concert nè, đi không 🎤' },
          { who: 'Bảo', text: 'Vé sắp hết rồi đó nha' },
          { who: 'Ngân', text: 'Chốt lẹ để mình đặt chung luôn 🥺' },
        ],
      },
      skipLabel: 'Không đi',
      skipReply: 'Lần này mình xin kiếu nha 🥲',
      merchant: 'Concert cuối tuần',
      options: [
        { rank: 1, tier: 't1', label: 'Xem màn hình lớn bên ngoài + ăn vặt', tag: 'Nhẹ nhàng', amount: 250_000 },
        { rank: 2, tier: 't2', label: 'Vé khu đứng phía sau', tag: 'Vừa phải', amount: 450_000 },
        { rank: 3, tier: 't3', label: 'Vé gần sân khấu + áo concert', tag: 'Trọn vẹn', amount: 800_000 },
      ],
    },
    emergency: {
      task: 'Điện thoại vỡ màn hình',
      story: 'Điện thoại của bạn rơi vỡ màn hình. Tiệm báo phải thay màn hình và dán lại. Không sửa thì không liên lạc, học online được.',
      itemLabel: 'Thay màn hình điện thoại',
      bill: { shop: 'Tiệm sửa điện thoại', lines: [{ label: 'Thay màn hình', amount: 400_000 }, { label: 'Dán cường lực', amount: 50_000 }], total: 450_000 },
    },
    due: {
      task: 'Đám cưới đến rồi',
      title: 'Về quê dự đám cưới',
      story: 'Hôm nay 30/01, mai bạn về quê dự đám cưới anh trai. Đã đến lúc trả những khoản bạn tính từ tháng 10.',
      merchant: 'Chuẩn bị đám cưới',
      required: { label: 'Vé xe về quê', amount: 800_000 },
      gift: {
        label: 'Tiền mừng cưới & quần áo',
        options: [
          { rank: 1, tier: 'g1', label: 'Bớt lại: mừng ít, mặc đồ cũ', tag: 'Ít hơn dự định', amount: 1_400_000 },
          { rank: 2, tier: 'g2', label: 'Như dự định', tag: 'Đúng kế hoạch', amount: 2_200_000 },
          { rank: 3, tier: 'g3', label: 'Rộng rãi hơn: mừng thêm, mua áo mới', tag: 'Nhiều hơn dự định', amount: 3_000_000 },
        ],
      },
    },
  }),
}

// Questions shown after the 7 tasks (1–10). Each one asks about one of the problems the project is about, at the moment
// of the story where the tester just met it, in the story's order (start → paydays → three months → the invitation and
// the repair → the due date → trust → real life). Behaviour shows what a tester did; these show why, and what they knew.
// Same wording in both versions, never naming a feature; 10 is always the good end. `col` is the column in the export,
// `about` is the problem it reads on (RESEARCH.md §3 and §7) and is not shown to the tester.
// Round 2's five questions (rateTaskSupport, rateKnowLeft, rateSpendWisely, rateProtectSavings, rateManageBetter) were
// about spending and are no longer asked; their columns stay in the exports for the Round 2 rows.
export const SURVEY_QUESTIONS = [
  { key: 'q1', col: 'rateStartEasy', about: 'Not knowing where to start (rank 2)', text: 'Ở nhiệm vụ đầu tiên, việc bắt đầu chuẩn bị cho khoản lớn dễ đến mức nào?', low: 'Không biết bắt đầu từ đâu', high: 'Biết ngay phải làm gì' },
  { key: 'q2', col: 'ratePaydayEase', about: 'Repeated manual steps are tiring (P2)', text: 'Mỗi lần có lương, việc để riêng tiền cho khoản lớn nhẹ nhàng đến mức nào?', low: 'Rất mất công', high: 'Rất nhẹ nhàng' },
  { key: 'q3', col: 'rateKnowOnTrack', about: 'Knowing how much is needed and whether it will be enough (rank 1, Certainty)', text: 'Trong 3 tháng đó, bạn biết rõ mình đang kịp hay đang chậm so với số tiền cần cho khoản lớn đến mức nào?', low: 'Không biết gì', high: 'Biết rất rõ' },
  { key: 'q4', col: 'rateWeighUnplanned', about: 'Money leaks out through unexpected costs (rank 3)', text: 'Khi có khoản chi ngoài dự tính (bạn bè rủ đi chơi, đồ hỏng phải sửa), ứng dụng giúp bạn cân nhắc trước khi trả tiền đến mức nào?', low: 'Không giúp gì', high: 'Giúp rất nhiều' },
  { key: 'q5', col: 'rateReadyBigExpense', about: 'Big known expenses have no compartment (rank 1, the outcome)', text: 'Ứng dụng giúp bạn chuẩn bị đủ tiền cho một khoản lớn biết trước (như Tết hay đám cưới) đến mức nào?', low: 'Không giúp gì', high: 'Giúp rất nhiều' },
  { key: 'q6', col: 'rateTrustMoneyMoves', about: 'Trust: fear of money moving by itself', text: 'Bạn yên tâm rằng tiền của mình chỉ di chuyển khi bạn biết và đồng ý đến mức nào?', low: 'Không yên tâm', high: 'Rất yên tâm' },
  { key: 'q7', col: 'rateKeepInQuy', about: 'Big money is kept at the bank, outside the app (P5, value for MoMo)', text: 'Ngoài đời thật, bạn sẵn sàng để tiền cho một khoản lớn như vậy trong Quỹ, thay vì để ở ngân hàng hay giữ tiền mặt, đến mức nào?', low: 'Không sẵn sàng', high: 'Rất sẵn sàng' },
]
export const SURVEY_COMMENT = 'Lúc nào trong 3 tháng đó bạn thấy khó quyết định hoặc bối rối nhất? Vì sao? (không bắt buộc)'

// Shown on every task card: money can be moved at any task. Guidance only (no feature change).
export const MOVE_MONEY_NOTE = {
  A: 'Ở nhiệm vụ nào bạn cũng có thể chuyển tiền giữa **Ví MoMo** và các **Quỹ** bằng nút **Góp quỹ** và **Rút / Chuyển**.',
  B: 'Ở nhiệm vụ nào bạn cũng có thể chuyển tiền giữa **Ví MoMo** và các **Quỹ** bằng nút **Góp/Rút**.',
}

// A task's "Gợi ý cách làm" lines for a version.
export function hintFor(day, variant) {
  const h = day?.hint
  if (!h) return []
  return Array.isArray(h) ? h : h[variant === 'A' ? 'A' : 'B'] || []
}

// The story follows the run, not the version: a tester's first run is S1 (Tết), the second (on /1 and /2) is S2, so
// /1 (B then A) and /2 (A then B) balance story and order. Single links /a and /b always use S1.
export function scriptForRun(runOrder = 1) {
  return runOrder >= 2 ? 'S2' : 'S1'
}

export function getSimScript(scriptId = 'S1') {
  return SIM_SCRIPTS[scriptId === 'S2' ? 'S2' : 'S1']
}

export function getSimDay(scriptId, dayNum) {
  const sc = getSimScript(scriptId)
  return sc.days.find((d) => d.day === dayNum) || sc.days[0]
}

// The Quỹ the test is about. `sim.spendQuyId` / `sim.savingsQuyId` are the seeded ones; `sim.goalQuyId` is the first
// Quỹ the tester created in task 1.
export function simFunds(state) {
  const sim = state.sim || {}
  const quys = state.quys || []
  const spend = quys.find((q) => q.id === sim.spendQuyId) || quys.find((q) => !q.goal) || null
  const savings = quys.find((q) => q.id === sim.savingsQuyId) || null
  const goal = quys.find((q) => q.id === sim.goalQuyId) || null
  const others = quys.filter((q) => q !== spend && q !== goal && q !== savings)
  return { spend, savings, goal, others }
}

// Balances by role, for the per-task snapshots in the data.
export function simBalances(state) {
  const { spend, savings, goal, others } = simFunds(state)
  return {
    wallet: state.wallet || 0,
    spend: spend?.balance || 0,
    savings: savings?.balance || 0,
    goal: goal?.balance || 0,
    other: others.reduce((t, q) => t + (q.balance || 0), 0),
  }
}

// Which role a Quỹ id plays ('spend' | 'goal' | 'savings' | 'other' | 'wallet').
export function fundRole(state, id) {
  if (id === 'wallet') return 'wallet'
  const sim = state.sim || {}
  if (id === sim.goalQuyId) return 'goal'
  if (id === sim.savingsQuyId) return 'savings'
  if (id === sim.spendQuyId) return 'spend'
  return 'other'
}
