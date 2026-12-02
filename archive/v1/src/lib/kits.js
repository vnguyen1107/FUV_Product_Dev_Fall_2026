// Starter kits ("Bộ khởi đầu theo hoàn cảnh").
// Amounts and dates are editable defaults, not fixed ratios: the user confirms each one.
// Edit this file to change the scenarios your testers see.

export const DEMO_TODAY = '2026-12-05' // a payday: the moment the JTBD starts ("Khi nhận lương...")

export const KITS = [
  {
    id: 'student',
    emoji: '🎒',
    title: 'Sinh viên',
    subtitle: 'Nhận trợ cấp / làm thêm mỗi tháng',
    income: 5_000_000,
    fixed: 1_800_000,
    payday: 5,
    items: [
      { id: 'tet', emoji: '🧧', name: 'Tết 2027', note: 'Vé xe về quê, lì xì, quà', type: 'goal', target: 1_200_000, due: '2027-01-31', on: true },
      { id: 'hocphi', emoji: '🎓', name: 'Học phí HK1 (phần tự lo)', note: 'Đóng đầu năm học tới', type: 'goal', target: 4_000_000, due: '2027-08-10', on: true },
      { id: 'dem', emoji: '🛟', name: 'Quỹ đệm phát sinh', note: 'Ốm, hỏng xe, đám tiệc bất ngờ', type: 'buffer', target: 1_000_000, perPay: 200_000, on: true },
      { id: 'laptop', emoji: '💻', name: 'Laptop mới', note: 'Tuỳ chọn', type: 'goal', target: 6_000_000, due: '2027-09-01', on: false },
    ],
  },
  {
    id: 'newgrad',
    emoji: '💼',
    title: 'Mới đi làm',
    subtitle: 'Lương cố định mỗi tháng',
    income: 10_000_000,
    fixed: 3_500_000,
    payday: 5,
    items: [
      { id: 'tet', emoji: '🧧', name: 'Tết 2027', note: 'Lì xì, biếu bố mẹ, vé xe', type: 'goal', target: 3_000_000, due: '2027-01-31', on: true },
      { id: 'cuoi', emoji: '💐', name: 'Đám cưới bạn thân', note: 'Mừng cưới + đi lại', type: 'goal', target: 1_000_000, due: '2027-03-20', on: true },
      { id: 'dem', emoji: '🛟', name: 'Quỹ đệm phát sinh', note: 'Khoản bất ngờ trong tháng', type: 'buffer', target: 3_000_000, perPay: 500_000, on: true },
      { id: 'dulich', emoji: '🏖️', name: 'Du lịch hè', note: 'Tuỳ chọn', type: 'goal', target: 5_000_000, due: '2027-06-30', on: false },
    ],
  },
  {
    id: 'variable',
    emoji: '🎧',
    title: 'Thu nhập không đều',
    subtitle: 'Freelance, bán hàng, nhiều nguồn thu',
    income: 7_000_000,
    fixed: 2_500_000,
    payday: 5,
    tip: 'Thu nhập lên xuống? Tháng nhiều tiền góp nhiều hơn, tháng ít tiền vẫn giữ Quỹ đệm trước.',
    items: [
      { id: 'dem', emoji: '🛟', name: 'Quỹ đệm phát sinh', note: 'Ưu tiên số 1 khi thu nhập không đều', type: 'buffer', target: 3_000_000, perPay: 600_000, on: true },
      { id: 'tet', emoji: '🧧', name: 'Tết 2027', note: 'Lì xì, quà, vé xe', type: 'goal', target: 2_000_000, due: '2027-01-31', on: true },
      { id: 'tro', emoji: '🏠', name: 'Dự phòng 1 tháng tiền trọ', note: 'Phòng khi tháng sau ít việc', type: 'goal', target: 2_500_000, due: '2027-03-05', on: true },
    ],
  },
]

export const EMOJIS = ['🧧', '🎓', '💐', '🛟', '🏖️', '🏠', '💻', '🎁', '🏍️', '📱', '🎯']
