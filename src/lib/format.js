// Formatting helpers. Amounts are integers in VND; dates are ISO 'yyyy-mm-dd' strings.

export const vnd = (n) => (Math.round(n) || 0).toLocaleString('vi-VN').replace(/,/g, '.') + 'đ'
export const digits = (n) => (n ? Math.round(n).toLocaleString('vi-VN').replace(/,/g, '.') : '')

// "100 triệu", "1,5 triệu", "500 nghìn" (as in the real app's goal widget)
export function shortVN(n) {
  const f = (x) => x.toLocaleString('vi-VN', { maximumFractionDigits: 1 })
  if (n >= 1e9) return f(n / 1e9) + ' tỷ'
  if (n >= 1e6) return f(n / 1e6) + ' triệu'
  if (n >= 1e3) return f(n / 1e3) + ' nghìn'
  return vnd(n)
}

const pad = (x) => String(x).padStart(2, '0')
// The tester test runs on its own clock (state.sim.date, set by the store): every "today" in the app (Tự động góp
// schedules, Đặt mục tiêu, Bắt đầu nhanh due dates) then follows the story's date instead of the real one.
let simToday = null
export const setSimToday = (iso) => { simToday = iso || null }
export const todayISO = () => {
  if (simToday) return simToday
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
export const fmtDate = (iso) => {
  if (!iso) return ''
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}
export function addMonths(iso, n) {
  const [y, m, d] = iso.split('-').map(Number)
  const last = new Date(y, m - 1 + n + 1, 0).getDate()
  const dt = new Date(y, m - 1 + n, Math.min(d, last))
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`
}

// "vài giây trước", "2 phút trước", "3 giờ trước", "12 ngày trước"
export function ago(isoTime) {
  const s = Math.max(0, (Date.now() - new Date(isoTime).getTime()) / 1000)
  if (s < 60) return 'vài giây trước'
  if (s < 3600) return `${Math.floor(s / 60)} phút trước`
  if (s < 86400) return `${Math.floor(s / 3600)} giờ trước`
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} ngày trước`
  return fmtDate(isoTime.slice(0, 10))
}

export const nowTime = () => {
  const d = new Date()
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}
