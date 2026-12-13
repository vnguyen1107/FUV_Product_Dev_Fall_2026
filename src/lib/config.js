// Demo data for the MoMo-look prototype. EDIT HERE to change what testers start with.
// Everything is simulated in the browser: no real account, no real money.

// Name shown in the activity feed and avatars. Use a neutral demo name, not a tester's real name.
export const USER = { name: 'Minh Anh', legalName: 'NGUYỄN MINH ANH', initials: 'MA' }

// Simulated MoMo wallet balance that "Góp quỹ" takes money from.
export const START_WALLET = 5_000_000

// Version A, Tự động góp sources (13/12/2026). Simulated balances only. The bank is generic ("Ngân hàng liên kết"):
// no bank name, account number or card is ever shown, and its balance stays hidden like in the real app.
export const START_TTT = 2_000_000 // Túi Thần Tài (shown)
export const START_BANK = 20_000_000 // linked bank (not shown, only used to decide if a run can go through)

// Variant B (faithful MoMo Quỹ control) seed funds — DO NOT ALTER.
export const SEED_QUYS = [
  {
    name: 'Chi tiêu & Dự phòng',
    type: 'mot',
    art: 'pink',
    balance: 500_000,
    goal: null,
    members: [USER],
    daysAgo: 5,
  },
  {
    name: 'Đi chơi Đà Lạt',
    type: 'nhieu',
    art: 'blue',
    balance: 1_200_000,
    goal: { name: 'Đi du lịch', emoji: '🏖️', amount: 4_000_000, due: '2027-01-15' },
    members: [
      { name: 'Minh Anh', initials: 'MA' },
      { name: 'Thảo', initials: 'TH' },
      { name: 'Huy', initials: 'HU' },
    ],
    daysAgo: 12,
  },
]

// Variant A (MVP with BudgetGuard + Cycle Streak & iOS Widget) seed funds.
export const SEED_QUYS_A = [
  {
    name: 'Chi tiêu & Dự phòng',
    type: 'mot',
    art: 'pink',
    balance: 500_000,
    goal: null,
    members: [USER],
    daysAgo: 5,
  },
  {
    name: 'Đi chơi Đà Lạt',
    type: 'nhieu',
    art: 'blue',
    balance: 2_000_000,
    goal: { name: 'Đi du lịch', emoji: '🏖️', amount: 5_000_000, due: '2027-01-15' },
    members: [
      { name: 'Minh Anh', initials: 'MA' },
      { name: 'Thảo', initials: 'TH' },
      { name: 'Huy', initials: 'HU' },
    ],
    daysAgo: 12,
    streak: {
      streakCount: 4,
      baseStreak: 4,
      cycleNumber: 5,
      cycleTarget: 500_000,
      cyclePaid: 0,
      baseBalance: 2_000_000,
      freezeAvailable: 1,
      stage: 'start',
      theme: 'dalat',
      widgetPinned: '4x2',
    },
  },
  {
    name: 'Tết về quê 2027',
    type: 'mot',
    art: 'yellow',
    balance: 1_500_000,
    goal: { name: 'Tết về quê', emoji: '🧧', amount: 5_000_000, due: '2027-02-05' },
    members: [USER],
    daysAgo: 20,
    streak: {
      streakCount: 3,
      baseStreak: 3,
      cycleNumber: 4,
      cycleTarget: 500_000,
      cyclePaid: 500_000,
      baseBalance: 1_000_000,
      freezeAvailable: 1,
      stage: 'start',
      theme: 'tet',
      widgetPinned: '2x2',
    },
  },
]

export const TRANSFER_NOTES = ['Ăn uống', 'Mua sắm', 'Đi lại', 'Khác']

// Suggestions shown in the real app (from screenshots taken 02/12/2026).
export const NAME_SUGGESTIONS = ['Chữa lành', 'Tự thưởng', 'Để dành', 'Nâng cấp bản thân']
export const GOAL_SUGGESTIONS = [
  { name: 'Sắm đồ mới', emoji: '🛍️' },
  { name: 'Ăn sang', emoji: '🍽️' },
  { name: 'Đi du lịch', emoji: '🏖️' },
  { name: 'Dự phòng', emoji: '🛟' },
  { name: 'Khóa học', emoji: '📚' },
  { name: 'Sinh hoạt phí', emoji: '🏠' },
]
export const SPEND_SUGGESTIONS = [
  { label: 'Sinh hoạt phí', title: 'Tiền điện nước' },
  { label: 'Cơm nhà 3 bữa', title: 'Tiền đi chợ' },
  { label: 'Chăm thú cưng', title: 'Tiền hạt, pate' },
]

// Version A "Bắt đầu nhanh": templates for big known expenses (research report: Tết, học phí, đám cưới, tiền trọ,
// khoản đệm). Picking one fills the name, background and goal; after "Tạo Quỹ" the user lands on Tự động góp.
// `months` = due date this many months from today; `due` = a fixed date (Tết). Amounts are editable defaults.
export const QUICK_STARTS = [
  { key: 'tet', emoji: '🧧', name: 'Tết 2027', art: 'yellow', amount: 3_000_000, due: '2027-01-31', note: 'Lì xì, quà, vé xe về quê' },
  { key: 'hocphi', emoji: '🎓', name: 'Học phí kỳ tới', art: 'blue', amount: 8_000_000, months: 8, note: 'Phần học phí tự lo' },
  { key: 'cuoi', emoji: '💐', name: 'Đám cưới bạn thân', art: 'pink', amount: 1_000_000, months: 4, note: 'Mừng cưới + đi lại' },
  { key: 'tro', emoji: '🏠', name: 'Dự phòng tiền trọ', art: 'green', amount: 3_000_000, months: 6, note: '1 tháng tiền nhà' },
  { key: 'dem', emoji: '🛟', name: 'Quỹ đệm phát sinh', art: 'green', amount: 2_000_000, months: 6, note: 'Ốm, hỏng xe, đám tiệc bất ngờ' },
]
