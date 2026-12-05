// 7-Day Parallel-Script Simulation for within-subjects A/B user testing.
// - Hardcoded per variant: Stock MoMo (B) -> S1 (Đà Lạt), MVP (A) -> S2 (Concert).
// - Both Quỹ start at 0đ; user receives 1.000.000đ weekly salary in Ví MoMo on Day 1.
// - Locked progression: no skipping days; simulated QR checkout triggers BudgetBar / <20% Alert / LegalReceipt.

export const SIM_START_WALLET = 1_000_000
export const SIM_CYCLE_TARGET = 300_000
export const SIM_FLASH_SALE_SECONDS = 20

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
        kind: 'allocate',
      },
      {
        day: 2,
        weekday: 'Thứ 3',
        badge: 'Tiệc cuối tuần',
        title: '👕 Chọn đồ đi tiệc lớn & chụp ảnh với nhóm thân',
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
        kind: 'allocate',
      },
      {
        day: 2,
        weekday: 'Thứ 3',
        badge: 'Sinh nhật bạn thân',
        title: '👟 Chuẩn bị đồ đi sinh nhật bạn thân cuối tuần',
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