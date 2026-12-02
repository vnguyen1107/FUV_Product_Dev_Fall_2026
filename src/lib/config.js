// Demo data for the MoMo-look prototype. EDIT HERE to change what testers start with.
// Everything is simulated in the browser: no real account, no real money.

// Name shown in the activity feed and avatars. Use a neutral demo name, not a tester's real name.
export const USER = { name: 'Minh Anh', initials: 'MA' }

// Simulated MoMo wallet balance that "Góp quỹ" takes money from.
export const START_WALLET = 5_000_000

// Quỹ the tester already has when a session starts. Fields:
//   type: 'mot' | 'hai' | 'nhieu'   (Quỹ một mình / hai mình / nhiều mình)
//   art:  'yellow' | 'green' | 'pink' | 'blue'   (background, see components/art.jsx)
//   goal: null or { name, emoji, amount, due: 'yyyy-mm-dd' }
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
