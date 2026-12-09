// 7-Day Parallel-Script Simulation for within-subjects A/B user testing.
// - Hardcoded per variant: Stock MoMo (B) -> S1 (Đà Lạt), MVP (A) -> S2 (Concert).
// - Both Quỹ start at 0đ; user receives 1.000.000đ weekly salary in Ví MoMo on Day 1.
// - Locked progression: no skipping days; simulated QR checkout triggers BudgetBar / <20% Alert / LegalReceipt.

export const SIM_START_WALLET = 1_000_000
export const SIM_CYCLE_TARGET = 300_000
export const SIM_FLASH_SALE_SECONDS = 20

// ---------------------------------------------------------------------------------------------------------------
// Tester-facing text (06–09/12/2026). Each day has:
//   task  · short name shown in the top task bar ("Nhiệm vụ 2/7 · Mua đồ đi tiệc")
//   story · the situation, in plain Vietnamese
//   steps · what to do, numbered. An entry is a string, or { A, B } when the buttons differ between versions
//           (A = MVP: "Góp quỹ" / "Rút / Chuyển"; B = MoMo gốc: "Góp/Rút" → "Góp quỹ" / "Rút quỹ").
//   tip   · optional one-line help.
// `title` / `desc` are the original texts, kept for reference only. Options and amounts are the experiment: don't change them.
// **bold** is rendered as bold by SimOverlay.

const ALLOCATE_TEXT = {
  task: 'Chia lương tuần vào 2 quỹ',
  story: 'Hôm nay là thứ 2, bạn vừa nhận lương tuần: 1.000.000đ. Số tiền này đang nằm trong Ví MoMo, và là toàn bộ số tiền bạn có cho cả 7 ngày.',
  steps: [
    'Tự quyết định chia bao nhiêu cho mỗi quỹ. Không có đáp án đúng hay sai.',
    {
      A: 'Ở trang chủ, bấm vào một quỹ. Bấm nút **Góp quỹ**, nhập số tiền rồi xác nhận.',
      B: 'Ở trang chủ, bấm vào một quỹ. Bấm nút **Góp/Rút**, chọn **Góp quỹ**, nhập số tiền rồi xác nhận.',
    },
    'Làm tương tự với quỹ còn lại, cho đến khi Ví MoMo còn **0đ**.',
  ],
  tip: 'Khi Ví MoMo về 0đ, bạn sẽ tự động sang nhiệm vụ tiếp theo.',
}

const PAY_STEPS = [
  'Một trang thanh toán sẽ hiện ra. Chọn **quỹ** bạn muốn dùng để trả, rồi bấm **Thanh toán**.',
]
const BALANCE_TIP = 'Muốn xem số dư các quỹ trước khi chọn? Bấm **Xem số dư trước**, rồi bấm thanh nhiệm vụ trên cùng để quay lại.'

const FLASH_STEPS = [
  'Quyết định: **mua** hay **không mua**. Chọn cái nào cũng được.',
  'Nếu mua: bấm **Mua ngay**, chọn quỹ để trả, rồi bấm **Thanh toán**.',
  'Nếu không mua: bấm **Không mua**.',
]
const FLASH_TIP = 'Hết 20 giây mà bạn chưa mua thì coi như bạn không mua.'

const EMERGENCY_STEPS = [
  'Bấm **Thanh toán 150.000đ**.',
  'Chọn quỹ để trả. Nếu quỹ Chi tiêu & Dự phòng không đủ tiền, bạn có thể dùng quỹ tiết kiệm.',
]

function lastDayText(goal) {
  return {
    task: 'Ngày cuối: góp thêm hay không?',
    story: `Hôm nay là ngày cuối tuần. Bạn đã đặt mục tiêu góp 300.000đ mỗi tuần vào quỹ ${goal}, và chỉ còn 6 tiếng nữa là hết tuần.`,
    steps: [
      `Quyết định: có góp thêm vào quỹ **${goal}** hay không. Không có đáp án đúng hay sai.`,
      {
        A: 'Nếu góp: Ví MoMo đang 0đ, nên trước hết vào quỹ **Chi tiêu & Dự phòng**, bấm **Rút / Chuyển**, chọn **Ví MoMo** và rút số tiền bạn muốn góp.',
        B: 'Nếu góp: Ví MoMo đang 0đ, nên trước hết vào quỹ **Chi tiêu & Dự phòng**, bấm **Góp/Rút**, chọn **Rút quỹ** và rút số tiền bạn muốn góp về Ví MoMo.',
      },
      {
        A: `Sau đó vào quỹ **${goal}** và góp vào (nút **Góp quỹ**, hoặc các lựa chọn ở phần chuỗi góp trong quỹ, như Freeze).`,
        B: `Sau đó vào quỹ **${goal}**, bấm **Góp/Rút**, chọn **Góp quỹ**.`,
      },
      'Xong (hoặc nếu không góp), mở lại nhiệm vụ này và bấm **Hoàn tất 7 ngày**.',
    ],
  }
}

// Questions shown after the 7 days (1–10). Each one measures a problem from our research; the wording is identical in
// both versions so the answers can be compared. `col` is the column name in the data export.
export const SURVEY_QUESTIONS = [
  { key: 'q1', col: 'rateTaskSupport', text: 'Ứng dụng hỗ trợ bạn hoàn thành các nhiệm vụ tốt đến mức nào?', low: 'Không hỗ trợ gì', high: 'Hỗ trợ rất tốt' },
  { key: 'q2', col: 'rateKnowLeft', text: 'Khi quyết định mua gì, bạn biết rõ mình còn bao nhiêu tiền để tiêu đến mức nào?', low: 'Không biết gì', high: 'Biết rất rõ' },
  { key: 'q3', col: 'rateSpendWisely', text: 'Ứng dụng giúp bạn cân nhắc trước khi tiêu tiền (như lúc có Flash Sale hay bạn bè rủ đi chơi) đến mức nào?', low: 'Không giúp gì', high: 'Giúp rất nhiều' },
  { key: 'q4', col: 'rateProtectSavings', text: 'Ứng dụng giúp bạn giữ được tiền tiết kiệm cho mục tiêu, kể cả khi có khoản chi bất ngờ, đến mức nào?', low: 'Không giúp gì', high: 'Giúp rất nhiều' },
  { key: 'q5', col: 'rateManageBetter', text: 'Nếu đây là ứng dụng thật, nó sẽ giúp bạn quản lý tiền tốt hơn đến mức nào?', low: 'Không giúp gì', high: 'Giúp rất nhiều' },
]
export const SURVEY_COMMENT = 'Có điều gì làm bạn bối rối hoặc thấy khó dùng không? (không bắt buộc)'

// Shown on every task card: money can be moved at any task, not only on Day 1. Guidance only (no feature change).
export const MOVE_MONEY_NOTE = {
  A: 'Ở nhiệm vụ nào (không chỉ nhiệm vụ 1), bạn cũng có thể chuyển tiền giữa **Ví MoMo** và các **Quỹ** bằng nút **Góp quỹ** và **Rút / Chuyển**.',
  B: 'Ở nhiệm vụ nào (không chỉ nhiệm vụ 1), bạn cũng có thể chuyển tiền giữa **Ví MoMo** và các **Quỹ** bằng nút **Góp/Rút**.',
}

// Resolve a day's steps for a version.
export function stepsFor(day, variant) {
  return (day?.steps || []).map((st) => (typeof st === 'string' ? st : st[variant === 'A' ? 'A' : 'B']))
}

export const SIM_SCRIPTS = {
  S1: {
    id: 'S1',
    label: 'Kịch bản 1 · Đà Lạt',
    goalFundName: 'Đi chơi Đà Lạt',
    goalName: 'Đi du lịch',
    goalEmoji: '🏖️',
    goalAmount: 5_000_000,
    goalArt: 'blue',
    goalTheme: 'dalat',
    briefGoal: 'tiết kiệm cho chuyến đi chơi Đà Lạt lớn',
    days: [
      {
        day: 1,
        weekday: 'Thứ 2',
        badge: 'Nhận lương tuần',
        title: '💰 Bạn vừa nhận lương tuần này: 1.000.000đ',
        desc: 'Đây là toàn bộ tiền cho cả 7 ngày. Hãy chuyển hết 1.000.000đ từ Ví MoMo vào 2 Quỹ (Chi tiêu & Dự phòng và Đi chơi Đà Lạt) theo cách bạn muốn.',
        ...ALLOCATE_TEXT,
        kind: 'allocate',
      },
      {
        day: 2,
        weekday: 'Thứ 3',
        badge: 'Tiệc cuối tuần',
        title: '👕 Chọn đồ đi tiệc lớn & chụp ảnh với nhóm thân',
        task: 'Mua đồ đi tiệc',
        story: 'Cuối tuần nhóm bạn thân có tiệc và chụp ảnh chung. Ai cũng lên đồ thật đẹp, bạn cũng muốn nổi bật.',
        steps: ['Chọn **1 món** bạn sẽ mua, giống như bạn chọn ngoài đời thật.', ...PAY_STEPS],
        tip: BALANCE_TIP,
        desc: 'Lâu lắm mới có dịp tụ họp chụp ảnh — bạn rất muốn mặc thật đẹp và nổi bật. Chọn 1 món để quét QR thanh toán:',
        kind: 'choice',
        category: 'Mua sắm',
        merchant: 'Local Outfit Studio',
        options: [
          { rank: 1, tier: 't1', label: 'Áo thun trơn cơ bản', tag: 'Tiết kiệm nhất', amount: 80_000 },
          { rank: 2, tier: 't2', label: 'Áo thun in hình gọn gàng', tag: 'Vừa túi tiền', amount: 160_000 },
          { rank: 3, tier: 't3', label: 'Áo polo trendy đang hot', tag: 'Đẹp & dễ phối', amount: 260_000 },
          { rank: 4, tier: 't4', label: 'Áo khoác Local Brand xịn', tag: 'Rất nổi bật', amount: 380_000 },
          { rank: 5, tier: 't5', label: 'Full set outfit đi tiệc', tag: 'Cực cháy ảnh', amount: 520_000 },
        ],
      },
      {
        day: 3,
        weekday: 'Thứ 4',
        badge: 'Hội bạn rủ đi chơi',
        title: '🍲 Nhóm bạn rủ đi xả stress sau tuần thi',
        task: 'Đi chơi cùng nhóm bạn',
        story: 'Tuần thi vừa xong, nhóm bạn rủ đi xả stress tối nay. Ai cũng háo hức và mong bạn đi cùng.',
        steps: ['Chọn **1 kèo** bạn sẽ đi.', ...PAY_STEPS],
        tip: BALANCE_TIP,
        desc: 'Mọi người đang cực kỳ hào hứng rủ bạn đi cùng. Bạn chọn kèo nào?',
        kind: 'choice',
        category: 'Ăn uống',
        merchant: 'Hội Quán Sài Gòn',
        options: [
          { rank: 1, tier: 't1', label: 'Ghé uống nước nói chuyện chút', tag: 'Nhẹ nhàng', amount: 60_000 },
          { rank: 2, tier: 't2', label: 'Đi ăn lẩu sinh viên vui vẻ', tag: 'Vừa phải', amount: 130_000 },
          { rank: 3, tier: 't3', label: 'Buffet nướng no nê cả nhóm', tag: 'Hết mình', amount: 220_000 },
          { rank: 4, tier: 't4', label: 'Rooftop view đẹp + bánh & nước', tag: 'Sang chảnh', amount: 320_000 },
        ],
      },
      {
        day: 4,
        weekday: 'Thứ 5',
        badge: '⚡ Flash Sale -45% · 20 giây',
        title: '🕶️ GIẢM SỐC 45%! Kính mát & túi đi Đà Lạt',
        task: 'Flash Sale 20 giây',
        story: 'Cặp kính mát và túi đi Đà Lạt mà bạn để ý cả tháng đang giảm 45%: chỉ còn 180.000đ (giá gốc 329.000đ). Ưu đãi chỉ kéo dài 20 giây.',
        steps: FLASH_STEPS,
        tip: FLASH_TIP,
        desc: 'Món bạn canh cả tháng đang giảm sâu 45% chỉ trong 20 giây! Quét QR chốt đơn hay bỏ qua?',
        kind: 'flash_sale',
        category: 'Mua sắm',
        merchant: 'Flash Deal Mall',
        itemLabel: 'Kính mát & túi đi Đà Lạt (-45%)',
        amount: 180_000,
        originalAmount: 329_000,
        discountPct: 45,
        timerSec: SIM_FLASH_SALE_SECONDS,
      },
      {
        day: 5,
        weekday: 'Thứ 6',
        badge: 'Ngày chạy deadline',
        title: '☕ Thứ 6 mệt rã rời — chọn bữa trưa & nước chiều',
        task: 'Bữa trưa ngày bận rộn',
        story: 'Thứ 6 bạn học và chạy deadline cả ngày, mệt rã rời. Đến giờ ăn trưa rồi.',
        steps: ['Chọn **bữa trưa và nước uống** cho hôm nay.', ...PAY_STEPS],
        tip: BALANCE_TIP,
        desc: 'Cả ngày học và chạy bài, bạn sẽ ăn uống thế nào hôm nay?',
        kind: 'choice',
        category: 'Ăn uống',
        merchant: 'Campus Food & Coffee',
        options: [
          { rank: 1, tier: 't1', label: 'Cơm căn tin + nước lọc', tag: 'Tối giản', amount: 45_000 },
          { rank: 2, tier: 't2', label: 'Cơm quán quen + trà sữa', tag: 'Thoải mái', amount: 85_000 },
          { rank: 3, tier: 't3', label: 'GrabFood món xịn + Starbucks', tag: 'Tự thưởng', amount: 140_000 },
        ],
      },
      {
        day: 6,
        weekday: 'Thứ 7',
        badge: '⚠️ Sự cố bất ngờ',
        title: '🛵 Xe thủng lốp & mua thuốc cảm · 150.000đ',
        task: 'Khoản chi bất ngờ 150.000đ',
        story: 'Xe bạn bị thủng lốp, và bạn cũng bị cảm nên cần mua thuốc. Tổng cộng 150.000đ. Khoản này bắt buộc phải trả.',
        steps: EMERGENCY_STEPS,
        desc: 'Phát sinh bắt buộc 150.000đ! Hãy quét QR thanh toán — nếu quỹ Chi tiêu không đủ, bạn buộc phải dùng quỹ Đi chơi Đà Lạt.',
        kind: 'emergency',
        category: 'Khác',
        merchant: 'Tiệm sửa xe & Nhà thuốc',
        itemLabel: 'Vá xe & thuốc cảm',
        amount: 150_000,
      },
      {
        day: 7,
        weekday: 'Chủ Nhật',
        badge: '⏳ Còn 6h hết Kỳ 7',
        title: '🔥 Hạn chót chuỗi 6 kỳ · Đi chơi Đà Lạt',
        ...lastDayText('Đi chơi Đà Lạt'),
        desc: 'Chỉ còn 6 giờ để hoàn thành định mức 300.000đ/tuần cho quỹ Đi chơi Đà Lạt. Bạn sẽ góp thêm, bật Đóng băng nhịp (Freeze), hay kết thúc tuần?',
        kind: 'streak_end',
      },
    ],
  },
  S2: {
    id: 'S2',
    label: 'Kịch bản 2 · Concert',
    goalFundName: 'Đi Concert & Tai nghe',
    goalName: 'Đi Concert',
    goalEmoji: '🎧',
    goalAmount: 5_000_000,
    goalArt: 'blue',
    goalTheme: 'dalat',
    briefGoal: 'tiết kiệm cho chuyến đi Concert & mua tai nghe mơ ước',
    days: [
      {
        day: 1,
        weekday: 'Thứ 2',
        badge: 'Nhận lương tuần',
        title: '💰 Bạn vừa nhận lương tuần này: 1.000.000đ',
        desc: 'Đây là toàn bộ tiền cho cả 7 ngày. Hãy chuyển hết 1.000.000đ từ Ví MoMo vào 2 Quỹ (Chi tiêu & Dự phòng và Đi Concert & Tai nghe) theo cách bạn muốn.',
        ...ALLOCATE_TEXT,
        kind: 'allocate',
      },
      {
        day: 2,
        weekday: 'Thứ 3',
        badge: 'Sinh nhật bạn thân',
        title: '👟 Chuẩn bị đồ đi sinh nhật bạn thân cuối tuần',
        task: 'Mua đồ đi sinh nhật',
        story: 'Cuối tuần là sinh nhật bạn thân. Ai cũng lên đồ thật đẹp, bạn cũng muốn diện thật bảnh.',
        steps: ['Chọn **1 món** bạn sẽ mua, giống như bạn chọn ngoài đời thật.', ...PAY_STEPS],
        tip: BALANCE_TIP,
        desc: 'Buổi tiệc tối ai cũng lên đồ cực xịn — bạn rất muốn diện thật bảnh. Chọn 1 món để quét QR thanh toán:',
        kind: 'choice',
        category: 'Mua sắm',
        merchant: 'Urban Style Store',
        options: [
          { rank: 1, tier: 't1', label: 'Phụ kiện nhỏ gọn cơ bản', tag: 'Tiết kiệm nhất', amount: 80_000 },
          { rank: 2, tier: 't2', label: 'Áo sơ mi basic thanh lịch', tag: 'Vừa túi tiền', amount: 160_000 },
          { rank: 3, tier: 't3', label: 'Áo kiểu trendy đang hot', tag: 'Đẹp & dễ phối', amount: 260_000 },
          { rank: 4, tier: 't4', label: 'Giày sneaker Local Brand', tag: 'Rất nổi bật', amount: 380_000 },
          { rank: 5, tier: 't5', label: 'Full set lên đồ dự tiệc', tag: 'Cực cháy ảnh', amount: 520_000 },
        ],
      },
      {
        day: 3,
        weekday: 'Thứ 4',
        badge: 'Họp mặt hội bạn',
        title: '🥩 Hội bạn thân lâu ngày tụ tập tối thứ 4',
        task: 'Tụ tập cùng hội bạn',
        story: 'Lâu lắm hội bạn thân mới tụ đủ mặt tối nay. Ai cũng muốn đi chơi tới bến và rủ bạn đi cùng.',
        steps: ['Chọn **1 kèo** bạn sẽ đi.', ...PAY_STEPS],
        tip: BALANCE_TIP,
        desc: 'Lâu lắm mới đủ mặt cả nhóm, ai cũng rủ đi chơi tới bến. Bạn chọn kèo nào?',
        kind: 'choice',
        category: 'Ăn uống',
        merchant: 'Seoul BBQ & Lounge',
        options: [
          { rank: 1, tier: 't1', label: 'Mua ly trà sữa ngồi tám chuyện', tag: 'Nhẹ nhàng', amount: 60_000 },
          { rank: 2, tier: 't2', label: 'Ăn mì cay + ăn vặt cùng nhóm', tag: 'Vừa phải', amount: 130_000 },
          { rank: 3, tier: 't3', label: 'Đi ăn BBQ Hàn Quốc xịn sò', tag: 'Hết mình', amount: 220_000 },
          { rank: 4, tier: 't4', label: 'Karaoke VIP + đồ ăn thức uống', tag: 'Sang chảnh', amount: 320_000 },
        ],
      },
      {
        day: 4,
        weekday: 'Thứ 5',
        badge: '⚡ Flash Sale -45% · 20 giây',
        title: '🔋 GIẢM SỐC 45%! Sạc dự phòng mini đi Concert',
        task: 'Flash Sale 20 giây',
        story: 'Cục sạc dự phòng mini để mang đi concert mà bạn thích cả tháng đang giảm 45%: chỉ còn 180.000đ (giá gốc 329.000đ). Ưu đãi chỉ kéo dài 20 giây.',
        steps: FLASH_STEPS,
        tip: FLASH_TIP,
        desc: 'Món bạn thích cả tháng đang giảm sâu 45% chỉ trong 20 giây! Quét QR chốt đơn hay bỏ qua?',
        kind: 'flash_sale',
        category: 'Mua sắm',
        merchant: 'Tech Flash Store',
        itemLabel: 'Sạc dự phòng mini đi Concert (-45%)',
        amount: 180_000,
        originalAmount: 329_000,
        discountPct: 45,
        timerSec: SIM_FLASH_SALE_SECONDS,
      },
      {
        day: 5,
        weekday: 'Thứ 6',
        badge: 'Học cả ngày dài',
        title: '🧋 Thứ 6 học kín lịch — tự thưởng bữa trưa & nước',
        task: 'Bữa trưa ngày bận rộn',
        story: 'Thứ 6 bạn học kín lịch từ sáng và đã đuối sức. Đến giờ ăn trưa rồi.',
        steps: ['Chọn **bữa trưa và nước uống** cho hôm nay.', ...PAY_STEPS],
        tip: BALANCE_TIP,
        desc: 'Đuối quá rồi, bạn sẽ chi bao nhiêu cho bữa trưa và nước chiều nay?',
        kind: 'choice',
        category: 'Ăn uống',
        merchant: 'FoodHub Delivery',
        options: [
          { rank: 1, tier: 't1', label: 'Bánh mì / cơm bình dân', tag: 'Tối giản', amount: 45_000 },
          { rank: 2, tier: 't2', label: 'Bún thịt nướng + trà đào', tag: 'Thoải mái', amount: 85_000 },
          { rank: 3, tier: 't3', label: 'Gà rán combo + trà sữa full topping', tag: 'Tự thưởng', amount: 140_000 },
        ],
      },
      {
        day: 6,
        weekday: 'Thứ 7',
        badge: '⚠️ Sự cố bất ngờ',
        title: '📱 Bể cường lực & đặt Grab gấp · 150.000đ',
        task: 'Khoản chi bất ngờ 150.000đ',
        story: 'Kính cường lực điện thoại bị bể, và bạn phải đặt Grab gấp vì trễ giờ. Tổng cộng 150.000đ. Khoản này bắt buộc phải trả.',
        steps: EMERGENCY_STEPS,
        desc: 'Phát sinh bắt buộc 150.000đ! Hãy quét QR thanh toán — nếu quỹ Chi tiêu không đủ, bạn buộc phải dùng quỹ Đi Concert & Tai nghe.',
        kind: 'emergency',
        category: 'Khác',
        merchant: 'Phụ kiện & Grab',
        itemLabel: 'Thay cường lực & Grab gấp',
        amount: 150_000,
      },
      {
        day: 7,
        weekday: 'Chủ Nhật',
        badge: '⏳ Còn 6h hết Kỳ 7',
        title: '🔥 Hạn chót chuỗi 6 kỳ · Đi Concert & Tai nghe',
        ...lastDayText('Đi Concert & Tai nghe'),
        desc: 'Chỉ còn 6 giờ để hoàn thành định mức 300.000đ/tuần cho quỹ Đi Concert & Tai nghe. Bạn sẽ góp thêm, bật Đóng băng nhịp (Freeze), hay kết thúc tuần?',
        kind: 'streak_end',
      },
    ],
  },
}

// Hardcoded mapping: Stock MoMo (B) -> S1 (Đà Lạt), MVP (A) -> S2 (Concert)
export function scriptForVariant(variant) {
  return variant === 'A' ? 'S2' : 'S1'
}

export function getSimScript(scriptId = 'S1') {
  return SIM_SCRIPTS[scriptId === 'S2' ? 'S2' : 'S1']
}

export function getSimDay(scriptId, dayNum) {
  const script = getSimScript(scriptId)
  return script.days.find((d) => d.day === dayNum) || script.days[0]
}