import React, { createContext, useContext, useEffect, useReducer } from 'react'
import { DEMO_TODAY } from './kits.js'
import { nextPayday, perPaySuggestion, toDate, toISO } from './money.js'

// ---------------------------------------------------------------------------
// App state. Everything is simulated locally: no real money moves.
// The `events` array is a lightweight analytics log for user testing
// (export it as CSV from the demo panel).
// ---------------------------------------------------------------------------

const KEY = 'quy-mvp-v1'

const uid = () => Math.random().toString(36).slice(2, 9)

function seed(variant = 'kit') {
  return {
    variant, // 'kit' = starter kit (treatment), 'blank' = plain create form (control)
    participant: '', // tester ID typed by the facilitator (e.g. P01); stamped on every event
    session: uid(), // new on every reset, so repeat attempts by one tester stay distinguishable
    today: DEMO_TODAY,
    wallet: 10_450_000,
    profile: null, // { kit, income, fixed, payday }
    showBadges: false,
    toast: null,
    quys: [
      {
        id: 'dalat', name: 'Đi Đà Lạt', emoji: '🏔️', kind: 'group', type: 'goal',
        target: 6_000_000, saved: 3_200_000, due: '2027-01-15', perPay: null,
        members: ['Bạn', 'Minh', 'Thảo', 'Huy'], reminder: true, auto: false, status: 'active',
        history: [{ date: '2026-11-20', type: 'in', amount: 800_000, note: 'Thảo góp quỹ' }],
      },
      {
        id: 'cafe', name: 'Cà phê trà sữa', emoji: '🧋', kind: 'personal', type: 'spend',
        target: 0, saved: 420_000, due: null, perPay: null,
        members: ['Bạn'], reminder: false, auto: false, status: 'active',
        history: [{ date: '2026-12-02', type: 'pay', amount: 45_000, note: 'Quét QR · Highlands' }],
      },
    ],
    notifications: [],
    events: [],
  }
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...seed(), ...JSON.parse(raw) } // fill fields added in later versions
  } catch { /* storage unavailable: start fresh */ }
  return seed()
}

const log = (s, name, props = {}) => ({
  ...s,
  events: [
    ...s.events,
    { t: new Date().toISOString(), pid: s.participant || '', session: s.session, variant: s.variant, simDate: s.today, name, ...props },
  ],
})

const milestone = (before, after, target) => {
  if (!target) return null
  for (const p of [100, 75, 50, 25]) {
    const m = (target * p) / 100
    if (before < m && after >= m) return p
  }
  return null
}

function contribute(s, list, source) {
  let wallet = s.wallet
  let toast = null
  let best = 0
  const quys = s.quys.map((q) => {
    const item = list.find((x) => x.quyId === q.id)
    if (!item || item.amount <= 0) return q
    wallet -= item.amount
    const after = q.saved + item.amount
    const ms = milestone(q.saved, after, q.target)
    if (ms && ms > best) { best = ms; toast = ms === 100 ? `🎉 ${q.name} đã đủ tiền!` : `✨ ${q.name} đạt ${ms}% mục tiêu` }
    return {
      ...q,
      saved: after,
      history: [
        { date: s.today, type: 'in', amount: item.amount, note: source === 'auto' ? 'Tự động góp theo quy tắc bạn đặt' : source === '1tap' ? 'Góp 1 chạm ngày lương' : 'Góp thêm' },
        ...q.history,
      ],
    }
  })
  const total = list.reduce((a, b) => a + b.amount, 0)
  return log({ ...s, wallet, quys, toast: toast || s.toast }, 'contribute', { source, total, count: list.filter((x) => x.amount > 0).length })
}

function reducer(s, a) {
  switch (a.type) {
    case 'RESET': // new session; the event log and tester ID survive (clear the log explicitly)
      return log({ ...seed(a.variant ?? s.variant), participant: s.participant, events: s.events }, 'session_start')
    case 'PARTICIPANT':
      return { ...s, participant: a.id }
    case 'CLEAR_LOG':
      return { ...s, events: [] }
    case 'BADGES':
      return { ...s, showBadges: !s.showBadges }
    case 'TOAST':
      return { ...s, toast: a.text }
    case 'LOG':
      return log(s, a.name, a.props)

    case 'CREATE_PLAN': {
      const { profile, items } = a
      const newQuys = items.map((it) => ({
        id: uid(), name: it.name, emoji: it.emoji, kind: 'personal', type: it.type,
        target: it.target, saved: 0, due: it.due || null, perPay: it.perPay,
        members: ['Bạn'], reminder: true, auto: false, status: 'active', createdAt: s.today,
        history: [{ date: s.today, type: 'info', amount: 0, note: 'Tạo Quỹ từ Bộ khởi đầu' }],
      }))
      return log({ ...s, profile, quys: [...newQuys, ...s.quys] }, 'plan_created', {
        kit: profile.kit, quyCount: newQuys.length, monthlyTotal: newQuys.reduce((x, q) => x + q.perPay, 0),
      })
    }

    case 'CREATE_SINGLE': {
      const q = {
        id: uid(), kind: 'personal', members: ['Bạn'], saved: 0, auto: false, status: 'active', createdAt: s.today,
        history: [{ date: s.today, type: 'info', amount: 0, note: 'Tạo Quỹ' }], ...a.quy,
      }
      return log({ ...s, quys: [q, ...s.quys], profile: s.profile || { kit: 'blank', income: 0, fixed: 0, payday: 5 } }, 'quy_created_blank', { target: q.target })
    }

    case 'CONTRIBUTE':
      return contribute(s, a.list, a.source)

    case 'WITHDRAW': {
      const quys = s.quys.map((q) => q.id === a.quyId
        ? { ...q, saved: q.saved - a.amount, history: [{ date: s.today, type: 'out', amount: a.amount, note: 'Rút về Ví MoMo' }, ...q.history] }
        : q)
      return log({ ...s, quys, wallet: s.wallet + a.amount, toast: 'Đã rút về Ví MoMo' }, 'withdraw', { quyId: a.quyId, amount: a.amount })
    }

    case 'PAY': {
      const quys = s.quys.map((q) => q.id === a.quyId
        ? { ...q, saved: q.saved - a.amount, history: [{ date: s.today, type: 'pay', amount: a.amount, note: a.label }, ...q.history] }
        : q)
      return log({ ...s, quys, toast: 'Thanh toán thành công' }, 'pay_from_quy', { quyId: a.quyId, amount: a.amount })
    }

    case 'MOVE': { // move money between two Quỹ (e.g. top up a goal from the buffer)
      const quys = s.quys.map((q) => {
        if (q.id === a.from) return { ...q, saved: q.saved - a.amount, history: [{ date: s.today, type: 'out', amount: a.amount, note: `Chuyển sang ${a.toName}` }, ...q.history] }
        if (q.id === a.to) return { ...q, saved: q.saved + a.amount, history: [{ date: s.today, type: 'in', amount: a.amount, note: `Lấy từ ${a.fromName}` }, ...q.history] }
        return q
      })
      return log({ ...s, quys }, 'move_between_quy', { amount: a.amount })
    }

    case 'SET': {
      const quys = s.quys.map((q) => (q.id === a.quyId ? { ...q, ...a.patch } : q))
      return log({ ...s, quys }, 'quy_setting', { quyId: a.quyId, ...a.patch })
    }

    case 'INVITE': {
      const quys = s.quys.map((q) => q.id === a.quyId
        ? { ...q, kind: 'group', members: [...q.members, a.name], history: [{ date: s.today, type: 'info', amount: 0, note: `Đã mời ${a.name} cùng góp` }, ...q.history] }
        : q)
      return log({ ...s, quys, toast: `Đã gửi lời mời tới ${a.name}` }, 'invite_member', { quyId: a.quyId })
    }

    case 'COMPLETE': {
      const quys = s.quys.map((q) => (q.id === a.quyId ? { ...q, status: 'done' } : q))
      return log({ ...s, quys }, 'quy_completed', { quyId: a.quyId })
    }

    case 'REPEAT': {
      const src = s.quys.find((q) => q.id === a.quyId)
      const due = src.due ? toISO(new Date(toDate(src.due).getTime() + 365 * 86_400_000)) : null
      const name = src.name.replace(/(\d{4})/, (y) => String(Number(y) + 1))
      const payday = s.profile?.payday || 5
      const sug = perPaySuggestion({ target: src.target, due, today: s.today, payday })
      const q = { ...src, id: uid(), name, due, saved: 0, status: 'active', perPay: sug?.perPay ?? src.perPay, history: [{ date: s.today, type: 'info', amount: 0, note: `Tạo lại từ ${src.name}` }] }
      return log({ ...s, quys: [q, ...s.quys], toast: `Đã tạo ${name}` }, 'quy_repeated', {})
    }

    case 'ADVANCE_PAYDAY': {
      const payday = s.profile?.payday || 5
      const today = nextPayday(s.today, payday)
      const income = s.profile?.income || 0
      let next = { ...s, today, wallet: s.wallet + income }
      const autos = next.quys.filter((q) => q.auto && q.status === 'active' && q.perPay && q.saved < q.target)
      if (autos.length) {
        next = contribute(next, autos.map((q) => ({ quyId: q.id, amount: Math.min(q.perPay, q.target - q.saved) })), 'auto')
      }
      next = {
        ...next,
        notifications: [{ id: uid(), kind: 'payday', date: today, amount: income, read: false }, ...next.notifications],
      }
      return log(next, 'sim_payday', { income })
    }

    case 'ADVANCE_DUE': {
      const due = s.quys
        // planned Quỹ (A) and plain personal goal Quỹ (B); group Quỹ are not part of the test
        .filter((q) => q.status === 'active' && q.type === 'goal' && (q.perPay || q.kind === 'personal') && q.due && q.due > s.today)
        .sort((a, b) => (a.due < b.due ? -1 : 1))[0]
      if (!due) return { ...s, toast: 'Không còn Quỹ nào sắp đến hạn' }
      return log({
        ...s,
        today: due.due,
        notifications: [{ id: uid(), kind: 'due', quyId: due.id, date: due.due, read: false }, ...s.notifications],
      }, 'sim_due', { quyId: due.id })
    }

    case 'READ': {
      return { ...s, notifications: s.notifications.map((n) => (n.id === a.id ? { ...n, read: true } : n)) }
    }

    default:
      return s
  }
}

const Ctx = createContext(null)

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ }
  }, [state])
  useEffect(() => {
    if (!state.toast) return
    const t = setTimeout(() => dispatch({ type: 'TOAST', text: null }), 2600)
    return () => clearTimeout(t)
  }, [state.toast])
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>
}

export const useStore = () => useContext(Ctx)

// Derived status for a goal Quỹ: on track if the planned per-payday amount
// still covers what's left by the due date.
export function goalStatus(q, today, payday = 5) {
  if (q.type !== 'goal' || !q.due || !q.perPay) return null // no plan → no status
  if (q.saved >= q.target) return { tone: 'good', label: 'Đã đủ tiền' }
  if (today > q.due) return { tone: 'bad', label: 'Đã quá hạn' }
  const sug = perPaySuggestion({ target: q.target, saved: q.saved, due: q.due, today, payday })
  if (!q.perPay || sug.perPay <= q.perPay) return { tone: 'good', label: 'Đúng tiến độ', sug }
  return { tone: 'warn', label: `Cần góp ${Math.round(sug.perPay / 1000)}k/kỳ để kịp`, sug }
}
