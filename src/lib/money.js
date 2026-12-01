// Money + date helpers. All amounts are integers in VND.

export const vnd = (n) =>
  (Math.round(n) || 0).toLocaleString('vi-VN').replace(/,/g, '.') + 'đ'

export const short = (n) => {
  if (n >= 1_000_000) return (n / 1_000_000).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + 'tr'
  if (n >= 1_000) return Math.round(n / 1_000) + 'k'
  return String(n)
}

export const parseMoney = (s) => parseInt(String(s).replace(/\D/g, ''), 10) || 0

// Round up to the nearest 10.000đ so suggested amounts look "human".
export const roundUp10k = (n) => Math.ceil(n / 10_000) * 10_000

// --- dates (ISO yyyy-mm-dd strings, no timezone surprises) ---
export const toDate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}
export const toISO = (dt) => dt.toISOString().slice(0, 10)

export const fmtDate = (iso) => {
  const d = toDate(iso)
  return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`
}

export const daysBetween = (a, b) => Math.round((toDate(b) - toDate(a)) / 86_400_000)

// Payday dates (day-of-month `payday`) from `from` (inclusive) to `to` (inclusive).
export function paydaysBetween(from, to, payday) {
  const out = []
  const start = toDate(from)
  let y = start.getUTCFullYear()
  let m = start.getUTCMonth()
  const end = toDate(to)
  for (let i = 0; i < 60; i++) {
    const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
    const d = new Date(Date.UTC(y, m, Math.min(payday, lastDay)))
    if (d > end) break
    if (d >= start) out.push(toISO(d))
    m++
    if (m > 11) { m = 0; y++ }
  }
  return out
}

export function nextPayday(today, payday) {
  const t = toDate(today)
  const tomorrow = toISO(new Date(t.getTime() + 86_400_000))
  const far = toISO(new Date(t.getTime() + 70 * 86_400_000))
  return paydaysBetween(tomorrow, far, payday)[0]
}

// How much to put in each payday so the goal is reached by its due date.
// This is the core "new" calculation the MVP adds on top of Quỹ's existing goal + deadline.
export function perPaySuggestion({ target, saved = 0, due, today, payday }) {
  const remaining = Math.max(0, target - saved)
  if (!due) return null
  const n = Math.max(1, paydaysBetween(today, due, payday).length)
  return { perPay: roundUp10k(remaining / n), periods: n }
}
