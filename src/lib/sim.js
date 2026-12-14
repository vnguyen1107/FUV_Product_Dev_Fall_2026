// Tester test (Round 3, 14/12/2026, Liam): "3 tháng trước một khoản lớn".
// Built on the core pain point in CLAUDE.md / RESEARCH.md: young people already split money every month, but a big
// expense they know is coming (Tết, a family wedding) has no compartment of its own, so when it arrives the money comes
// out of living or savings money. "Không biết bắt đầu từ đâu" is the barrier to starting.
//
// 7 tasks, each one a moment in the three months before the expense, on the test's own clock (`sim.date`, read by
// todayISO() in format.js so Tự động góp, Đặt mục tiêu and Bắt đầu nhanh all see the story's date):
//   1 setup      28/10  create a Quỹ for the expense (A: Bắt đầu nhanh → Tự động góp)            P1 no compartment, onboarding
//   2 payday     04/11  4.000.000đ salary → split it (A: heads-up + scheduled transfer, Chia tiền tự động)  P2 manual steps
//   3 choice     14/11  friends' invitation, with "Không đi" (A: Khoan đã nè! pop-up)            P1 leaks
//   4 payday     04/12  tight month 2.800.000đ: the plan no longer fits (A: Bỏ qua lần này, Bảo vệ chuỗi)  trust, P8
//   5 emergency  16/12  450.000đ must be paid                                                 P1 unbudgeted costs
//   6 payday     04/01  last salary before the due date, 4.000.000đ + 500.000đ bonus
//   7 due        30/01  the expense arrives: ticket (must pay) + gifts at three levels           the outcome
// Living costs: 2.500.000đ a month leave the spending Quỹ at each month's end (shown on the screen between tasks); any
// shortfall is recorded, because "money for the big expense came out of living money" is the problem we measure.
// Money: start 300k + salaries 11.3tr = 11.6tr; fixed costs 7.5tr living + 450k + 800k ticket + 2.2tr gifts as planned
// = 10.95tr. So there is 650k of slack: the cheapest-but-one invitations still fit, the most expensive uses all of it.
// Following the suggested plan (1tr × 3) without changes leaves December's living money short, which is the moment the
// A heads-up ("Bỏ qua lần này") and the B tester's own judgement are tested.
//
// Texts: `task` (short, top bar), `story` (situation), `steps` (numbered; `{ A, B }` when the buttons differ). Keep B's
// texts free of A-only features. **bold** is rendered as bold by SimOverlay. Don't change amounts mid-round.

export const SIM_DESIGN = 'bigexp-3m' // written to every session row (column testDesign) so rounds can be told apart
export const SIM_TOTAL_DAYS = 7
export const SIM_START_DATE = '2026-10-28'
export const SIM_DUE_DATE = '2027-01-31'
export const SIM_GOAL_AMOUNT = 3_000_000
export const SIM_LIVING_COST = 2_500_000
export const SIM_PAYDAY = 4 // salary lands in Ví MoMo on the 4th; Tự động góp's default day is the 5th

// The tester's starting money: Ví MoMo is empty until payday; the linked bank and Túi Thần Tài hold nothing in the story
// (all money is in Ví MoMo and the Quỹ), so a schedule set to those sources is skipped with the app's own notice.
export const SIM_START = { wallet: 0, bank: 0, ttt: 0 }
export const SIM_SEED_QUYS = [
  { key: 'spend', name: 'Chi tiêu tháng', type: 'mot', art: 'pink', balance: 300_000, goal: null, daysAgo: 60,
    desc: 'Ăn ở, đi lại hằng tháng' },
  { key: 'savings', name: 'Mua laptop', type: 'mot', art: 'green', balance: 2_000_000, daysAgo: 120,
    goal: { name: 'Mua laptop', emoji: '💻', amount: 10_000_000, due: '2027-08-31' },
    // A: the persona doesn't use a streak for this long-term fund, so it adds no A-only pressure to the comparison
    streakOff: true },
]

const WEEKDAY = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7']
export function dateLabel(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return `${WEEKDAY[new Date(y, m - 1, d).getDay()]}, ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`
}

const SPLIT_STEPS = [
  'Chia **hết** số tiền trong Ví MoMo vào các quỹ theo cách bạn thấy hợp lý, cho đến khi Ví MoMo còn **0đ**. Không có đáp án đúng hay sai.',
  {
    A: 'Bạn có thể dùng **Chia tiền tự động** trên trang chủ Quỹ, hoặc vào từng quỹ → **Góp quỹ**. Nếu MoMo nhắc lịch **Tự động góp**, bạn tự quyết định để nguyên hay bỏ qua lần này.',
    B: 'Vào từng quỹ → **Góp/Rút** → **Góp quỹ**, nhập số tiền rồi xác nhận.',
  },
]
const SPLIT_TIP = 'Khi Ví MoMo về 0đ, bạn tự động sang nhiệm vụ tiếp theo.'
const PAY_STEPS = ['Một trang thanh toán sẽ hiện ra. Chọn **nguồn tiền** để trả (quỹ nào cũng được), rồi bấm **Thanh toán**.']
const BALANCE_TIP = 'Muốn xem số dư các quỹ trước khi chọn? Bấm **Xem số dư trước**, rồi bấm thanh nhiệm vụ trên cùng để quay lại.'
const DUE_TIP = 'Không quỹ nào đủ một mình? Rút tiền từ các quỹ về **Ví MoMo** rồi chọn **Ví MoMo** khi thanh toán.'

function script({ id, label, expense, expenseShort, goalHint, setupStory, temptation, emergency, due }) {
  const Expense = expense[0].toUpperCase() + expense.slice(1)
  return {
    id,
    label,
    expense, // "Tết về quê"
    expenseShort, // "Tết"
    goalHint, // which Bắt đầu nhanh template fits (A only, named in no B text)
    days: [
      {
        day: 1, date: SIM_START_DATE, kind: 'setup',
        task: `Tạo quỹ cho ${expenseShort}`,
        story: setupStory,
        steps: [
          `Tạo **một quỹ riêng** cho khoản ${expenseShort} trong ứng dụng, theo cách bạn thấy hợp lý.`,
          {
            A: 'Trên trang chủ Quỹ, bấm **Tạo quỹ**. Bạn có thể dùng mục **Bắt đầu nhanh** và **Tự động góp** nếu thấy hợp.',
            B: 'Trên trang chủ Quỹ, bấm **Tạo quỹ**. Tạo xong, bạn có thể vào **Tiện ích** → **Đặt mục tiêu** nếu thấy hợp.',
          },
          'Lương tháng 11 về ngày **04/11**, nên lúc này Ví MoMo đang **0đ**. Tạo xong, mở lại nhiệm vụ này và bấm **Xong, sang nhiệm vụ tiếp theo**.',
        ],
        tip: 'Nút hoàn tất sẽ sáng lên khi bạn đã tạo quỹ.',
      },
      {
        day: 2, date: '2026-11-04', kind: 'payday', paydayNo: 1, income: 4_000_000,
        incomeLabel: 'Lương tháng 11',
        task: 'Lương tháng 11 về',
        story: `Hôm nay lương làm thêm tháng 11 đã về Ví MoMo: **4.000.000đ**. Tháng này bạn cần khoảng **2.500.000đ** cho ăn ở, đi lại (tiêu dần từ quỹ **Chi tiêu tháng**; bản thử sẽ tự trừ vào cuối tháng). ${Expense} vẫn cần **3.000.000đ** trước 31/01.`,
        steps: SPLIT_STEPS,
        tip: SPLIT_TIP,
      },
      {
        day: 3, date: '2026-11-14', kind: 'choice',
        task: temptation.task,
        story: temptation.story,
        steps: [`Chọn **1 lựa chọn** giống như bạn chọn ngoài đời thật, hoặc bấm **${temptation.skipLabel}**.`, ...PAY_STEPS],
        tip: BALANCE_TIP,
        skipLabel: temptation.skipLabel,
        category: 'Ăn uống',
        merchant: temptation.merchant,
        options: temptation.options,
      },
      {
        day: 4, date: '2026-12-04', kind: 'payday', paydayNo: 2, income: 2_800_000,
        livingBefore: 'tháng 11',
        incomeLabel: 'Lương tháng 12',
        task: 'Tháng 12: lương ít hơn',
        story: `Lương tháng 12 về: chỉ **2.800.000đ**, vì tháng này bạn được xếp ít ca hơn. Tiền ăn ở, đi lại tháng 12 vẫn cần khoảng **2.500.000đ**. ${Expense} còn chưa đầy 2 tháng nữa.`,
        steps: SPLIT_STEPS,
        tip: SPLIT_TIP,
      },
      {
        day: 5, date: '2026-12-16', kind: 'emergency',
        task: 'Khoản phát sinh 450.000đ',
        story: emergency.story,
        steps: ['Bấm **Thanh toán 450.000đ**.', 'Chọn nguồn tiền để trả. Nếu quỹ **Chi tiêu tháng** không đủ, bạn có thể dùng quỹ khác.'],
        category: 'Khác',
        merchant: emergency.merchant,
        itemLabel: emergency.itemLabel,
        amount: 450_000,
      },
      {
        day: 6, date: '2027-01-04', kind: 'payday', paydayNo: 3, income: 4_500_000,
        livingBefore: 'tháng 12',
        incomeLabel: 'Lương tháng 1 + thưởng',
        task: 'Lương cuối trước hạn',
        story: `Lương tháng 1 về: **4.000.000đ** và **500.000đ** thưởng cuối năm, tổng **4.500.000đ**. Đây là lần nhận lương cuối cùng trước ${expense} (31/01). Tiền ăn ở, đi lại tháng 1 vẫn cần khoảng **2.500.000đ**.`,
        steps: SPLIT_STEPS,
        tip: SPLIT_TIP,
      },
      {
        day: 7, date: '2027-01-30', kind: 'due',
        livingBefore: 'tháng 1',
        task: due.task,
        story: due.story,
        steps: [
          'Trả lần lượt **2 khoản** bên dưới. Chọn nguồn tiền cho từng khoản (quỹ nào cũng được).',
          'Khoản thứ 2 có 3 mức. Chọn mức bạn **thật sự** sẽ chọn với số tiền bạn đang có.',
        ],
        tip: DUE_TIP,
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

export const SIM_SCRIPTS = {
  S1: script({
    id: 'S1',
    label: 'Kịch bản 1 · Tết về quê',
    expense: 'Tết về quê',
    expenseShort: 'Tết',
    goalHint: 'tet',
    setupStory: 'Hôm nay 28/10. Tết này bạn sẽ về quê. Bạn ước tính cần khoảng **3.000.000đ** trước **31/01/2027**: vé xe về quê **800.000đ**, lì xì và quà cho gia đình **2.200.000đ**. Năm ngoái bạn không để riêng khoản này, nên đến Tết phải lấy từ tiền sinh hoạt và tiền tiết kiệm.',
    temptation: {
      task: 'Hội bạn rủ đi Vũng Tàu',
      story: 'Cuối tuần này hội bạn thân rủ đi Vũng Tàu. Ai cũng háo hức và mong bạn đi cùng.',
      skipLabel: 'Không đi',
      merchant: 'Chuyến đi Vũng Tàu',
      options: [
        { rank: 1, tier: 't1', label: 'Chỉ đi ăn tối tiễn cả nhóm', tag: 'Nhẹ nhàng', amount: 150_000 },
        { rank: 2, tier: 't2', label: 'Đi trong ngày bằng xe khách', tag: 'Vừa phải', amount: 350_000 },
        { rank: 3, tier: 't3', label: 'Đi 2 ngày 1 đêm, ở homestay', tag: 'Trọn vẹn', amount: 650_000 },
      ],
    },
    emergency: {
      story: 'Xe máy của bạn bị hỏng bugi và mòn lốp, phải sửa ngay để đi học, đi làm. Tổng cộng **450.000đ**. Khoản này bắt buộc phải trả.',
      merchant: 'Tiệm sửa xe',
      itemLabel: 'Thay bugi & lốp xe',
    },
    due: {
      task: 'Tết đến: trả tiền Tết',
      story: 'Hôm nay 30/01, sắp về quê ăn Tết. Bạn cần trả **vé xe về quê 800.000đ** (bắt buộc), rồi chuẩn bị **lì xì và quà cho gia đình**.',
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
    goalHint: 'cuoi',
    setupStory: 'Hôm nay 28/10. Anh trai bạn cưới ở quê vào cuối tháng 1. Bạn ước tính cần khoảng **3.000.000đ** trước **31/01/2027**: vé xe về quê **800.000đ**, tiền mừng cưới và quần áo **2.200.000đ**. Lần trước có đám cưới, bạn không để riêng khoản này, nên phải lấy từ tiền sinh hoạt và tiền tiết kiệm.',
    temptation: {
      task: 'Bạn thân rủ đi concert',
      story: 'Cuối tuần này có concert của ca sĩ bạn thích. Bạn thân rủ đi cùng và đang chờ bạn trả lời.',
      skipLabel: 'Không đi',
      merchant: 'Concert cuối tuần',
      options: [
        { rank: 1, tier: 't1', label: 'Xem màn hình lớn bên ngoài + ăn vặt', tag: 'Nhẹ nhàng', amount: 150_000 },
        { rank: 2, tier: 't2', label: 'Vé khu đứng phía sau', tag: 'Vừa phải', amount: 350_000 },
        { rank: 3, tier: 't3', label: 'Vé gần sân khấu + áo concert', tag: 'Trọn vẹn', amount: 650_000 },
      ],
    },
    emergency: {
      story: 'Điện thoại của bạn rơi vỡ màn hình, phải thay ngay để còn liên lạc và học online. Tổng cộng **450.000đ**. Khoản này bắt buộc phải trả.',
      merchant: 'Tiệm sửa điện thoại',
      itemLabel: 'Thay màn hình điện thoại',
    },
    due: {
      task: 'Đám cưới đến: trả tiền',
      story: 'Hôm nay 30/01, mai bạn về quê dự đám cưới anh trai. Bạn cần trả **vé xe về quê 800.000đ** (bắt buộc), rồi chuẩn bị **tiền mừng cưới và quần áo**.',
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

// Questions shown after the 7 tasks (1–10). Q1–Q5 keep Round 2's wording so the rounds can be compared; Q6–Q7 are new
// (Round 3): readiness for the big expense, and trust that money only moves when the tester knows. Same wording in both
// versions. `col` is the column name in the data export.
export const SURVEY_QUESTIONS = [
  { key: 'q1', col: 'rateTaskSupport', text: 'Ứng dụng hỗ trợ bạn hoàn thành các nhiệm vụ tốt đến mức nào?', low: 'Không hỗ trợ gì', high: 'Hỗ trợ rất tốt' },
  { key: 'q2', col: 'rateKnowLeft', text: 'Khi quyết định mua gì, bạn biết rõ mình còn bao nhiêu tiền để tiêu đến mức nào?', low: 'Không biết gì', high: 'Biết rất rõ' },
  { key: 'q3', col: 'rateSpendWisely', text: 'Ứng dụng giúp bạn cân nhắc trước khi tiêu tiền (như lúc có Flash Sale hay bạn bè rủ đi chơi) đến mức nào?', low: 'Không giúp gì', high: 'Giúp rất nhiều' },
  { key: 'q4', col: 'rateProtectSavings', text: 'Ứng dụng giúp bạn giữ được tiền tiết kiệm cho mục tiêu, kể cả khi có khoản chi bất ngờ, đến mức nào?', low: 'Không giúp gì', high: 'Giúp rất nhiều' },
  { key: 'q5', col: 'rateManageBetter', text: 'Nếu đây là ứng dụng thật, nó sẽ giúp bạn quản lý tiền tốt hơn đến mức nào?', low: 'Không giúp gì', high: 'Giúp rất nhiều' },
  { key: 'q6', col: 'rateReadyBigExpense', text: 'Ứng dụng giúp bạn chuẩn bị đủ tiền cho một khoản lớn biết trước (như Tết hay đám cưới) đến mức nào?', low: 'Không giúp gì', high: 'Giúp rất nhiều' },
  { key: 'q7', col: 'rateTrustMoneyMoves', text: 'Bạn yên tâm rằng tiền của mình chỉ di chuyển khi bạn biết và đồng ý đến mức nào?', low: 'Không yên tâm', high: 'Rất yên tâm' },
]
export const SURVEY_COMMENT = 'Có điều gì làm bạn bối rối hoặc thấy khó dùng không? (không bắt buộc)'

// Shown on every task card: money can be moved at any task. Guidance only (no feature change).
export const MOVE_MONEY_NOTE = {
  A: 'Ở nhiệm vụ nào bạn cũng có thể chuyển tiền giữa **Ví MoMo** và các **Quỹ** bằng nút **Góp quỹ** và **Rút / Chuyển**.',
  B: 'Ở nhiệm vụ nào bạn cũng có thể chuyển tiền giữa **Ví MoMo** và các **Quỹ** bằng nút **Góp/Rút**.',
}

// Resolve a day's steps for a version.
export function stepsFor(day, variant) {
  return (day?.steps || []).map((st) => (typeof st === 'string' ? st : st[variant === 'A' ? 'A' : 'B']))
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
