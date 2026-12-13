// "Tự động góp" (version A): scheduled transfers from Ví MoMo into a Quỹ.
// A schedule lives on the Quỹ as q.autoPull:
//   { amount, freq: 'monthly' | 'weekly' | 'biweekly', day, untilGoal, remind, active, nextRun: 'yyyy-mm-dd', createdAt }
//   monthly: day = 1–28 (day of month); weekly / biweekly: day = 1–7 (1 = Thứ 2 … 7 = Chủ nhật)
// Nothing moves without the user turning it on, every transfer is logged with its reason, and a transfer
// is skipped (with a notice) when the wallet is short. See CLAUDE.md "trust constraint".

import { todayISO, fmtDate, vnd, digits } from './format.js'

const pad = (x) => String(x).padStart(2, '0')
const toDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d) }
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const addDays = (iso, n) => { const d = toDate(iso); d.setDate(d.getDate() + n); return toISO(d) }

export const FREQS = [
  { key: 'monthly', label: 'Hằng tháng' },
  { key: 'biweekly', label: '2 tuần một lần' },
  { key: 'weekly', label: 'Hằng tuần' },
]
export const WEEKDAYS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật']
const isoWeekday = (iso) => ((toDate(iso).getDay() + 6) % 7) + 1 // 1 = Monday … 7 = Sunday

// First run strictly after `from` (default: today). Monthly days stop at 28 so every month has them.
export function firstRun({ freq, day }, from = todayISO()) {
  if (freq === 'monthly') {
    const [y, m, d] = from.split('-').map(Number)
    const thisMonth = `${y}-${pad(m)}-${pad(day)}`
    if (day > d) return thisMonth
    const next = new Date(y, m, day) // month index m = next month
    return toISO(next)
  }
  let gap = (day - isoWeekday(from) + 7) % 7
  if (gap === 0) gap = 7
  return addDays(from, gap)
}

export function followingRun({ freq, day }, last) {
  if (freq === 'monthly') { const d = toDate(last); return toISO(new Date(d.getFullYear(), d.getMonth() + 1, day)) }
  return addDays(last, freq === 'weekly' ? 7 : 14)
}

// Number of runs from the first run up to and including `due`.
export function runsUntil(schedule, due, from = todayISO()) {
  if (!due) return 0
  let n = 0
  let r = firstRun(schedule, from)
  while (r <= due && n < 400) { n++; r = followingRun(schedule, r) }
  return n
}

// Amount per transfer so a goal Quỹ is full by its due date (rounded up to 10.000đ).
export function suggestAmount(q, schedule) {
  if (!q.goal?.due) return null
  const left = Math.max(0, q.goal.amount - q.balance)
  const n = runsUntil(schedule, q.goal.due)
  if (!left || !n) return null
  return { amount: Math.ceil(left / n / 10_000) * 10_000, runs: n }
}

export function describe({ amount, freq, day }) {
  const when = freq === 'monthly' ? `ngày ${day} hằng tháng`
    : freq === 'weekly' ? `${WEEKDAYS[day - 1]} hằng tuần`
      : `${WEEKDAYS[day - 1]}, 2 tuần một lần`
  return { amount: vnd(amount), when, short: `${digits(amount)}đ · ${when}` }
}

export const nextLabel = (iso) => fmtDate(iso)

// Where a scheduled transfer takes money from. `wallet` is the default (and what older schedules mean).
export const SOURCES = [
  { key: 'wallet', label: 'Ví MoMo' },
  { key: 'bank', label: 'Ngân hàng liên kết' },
  { key: 'ttt', label: 'Túi Thần Tài' },
]
export const sourceLabel = (key) => (SOURCES.find((x) => x.key === key) || SOURCES[0]).label
export const sourceBalance = (state, key) => (key === 'ttt' ? state.ttt ?? 0 : key === 'bank' ? state.bank ?? 0 : state.wallet)

// Monthly cost of a schedule, for the home summary.
// Rounded to 10.000đ because it is shown as an estimate ("khoảng …/tháng").
export const perMonth = ({ amount, freq }) => (freq === 'monthly' ? amount : Math.round(((freq === 'weekly' ? amount * 52 : amount * 26) / 12) / 10_000) * 10_000)

// Projection for "am I on track?": walk the schedule forward from its next run.
// Returns { reachDate, onTime, shortfall } — reachDate: first run that fills the goal (null if never within ~3 years);
// onTime: reached on or before goal.due; shortfall: how much would still be missing on the due date.
export function projectGoal(q, schedule, startRun) {
  if (!q?.goal || !schedule?.amount) return null
  let bal = q.balance
  let r = startRun || schedule.nextRun || firstRun(schedule)
  let reachDate = bal >= q.goal.amount ? todayISO() : null
  let atDue = bal
  for (let i = 0; i < 160 && !reachDate; i++) {
    bal += schedule.amount
    if (!q.goal.due || r <= q.goal.due) atDue = bal
    if (bal >= q.goal.amount) reachDate = r
    r = followingRun(schedule, r)
  }
  const due = q.goal.due
  return {
    reachDate,
    onTime: !!reachDate && (!due || reachDate <= due),
    shortfall: due ? Math.max(0, q.goal.amount - atDue) : 0,
  }
}
