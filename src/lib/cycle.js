import { paydaysBetween, toDate, toISO } from './money.js'

// The most recent payday on or before today.
export function lastPayday(today, payday = 5) {
  const from = toISO(new Date(toDate(today).getTime() - 40 * 86_400_000))
  const list = paydaysBetween(from, today, payday)
  return list[list.length - 1] || today
}

// Personal Quỹ that take part in the payday plan.
// (A Quỹ stays in your plan after you invite someone to contribute.)
export const planQuys = (quys) =>
  quys.filter((q) => q.perPay && (q.type === 'goal' || q.type === 'buffer') && q.status === 'active')

// What's been put in since the last payday, per Quỹ.
export function contributedThisCycle(q, today, payday) {
  const since = lastPayday(today, payday)
  return q.history.filter((h) => h.type === 'in' && h.date >= since && h.date <= today).reduce((a, h) => a + h.amount, 0)
}

// Amount still planned for this cycle for a Quỹ.
export function dueThisCycle(q, today, payday) {
  if (!q.perPay) return 0
  const left = Math.max(0, q.target - q.saved)
  const done = contributedThisCycle(q, today, payday)
  return Math.min(left, Math.max(0, q.perPay - done))
}
