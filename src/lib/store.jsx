import React, { createContext, useContext, useEffect, useReducer } from 'react'
import { USER, START_WALLET, SEED_QUYS } from './config.js'

// ---------------------------------------------------------------------------
// App state for the MoMo-look prototype. Everything is simulated locally.
// `variant`: 'A' = MVP with budget visualization bar & <20% low-balance alert;
//            'B' = today's Quỹ (faithful control in A/B user tests).
// `refBalance`: cycle high-water mark so 20% threshold stays anchored across
//            multiple sequential withdrawals.
// `events`: analytics log for user tests (CSV export in the demo panel).
// ---------------------------------------------------------------------------

const KEY = 'quy-momo-ui-v2'
export const uid = () => Math.random().toString(36).slice(2, 9)
const nowISO = () => new Date().toISOString()

function seedQuy(q) {
  const created = new Date(Date.now() - (q.daysAgo || 0) * 86_400_000).toISOString()
  const id = uid()
  const bal = q.balance || 0
  return {
    id, name: q.name, desc: q.desc || '', type: q.type, art: q.art,
    balance: bal, refBalance: bal, goal: q.goal || null,
    category: q.category || (q.goal ? 'Quỹ tiết kiệm' : 'Quỹ chi tiêu'),
    members: q.members || [USER], role: 'Chủ quỹ', createdAt: created,
    tx: bal ? [{ id: uid(), at: created, kind: 'in', amount: bal, note: 'Góp quỹ', by: USER.name }] : [],
    activity: [{ id: uid(), at: created, kind: 'created', by: USER.name, likes: 0, liked: false }],
  }
}

export function seed(variant = 'A') {
  return {
    variant,
    participant: '',
    session: uid(),
    wallet: START_WALLET,
    quys: SEED_QUYS.map(seedQuy),
    dismissed: {}, // banners the user closed, by key
    starred: false,
    toast: null,
    events: [],
  }
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      const quys = (parsed.quys || []).map((q) => ({
        ...q,
        refBalance: typeof q.refBalance === 'number' ? q.refBalance : q.balance,
        category: q.goal ? 'Quỹ tiết kiệm' : (q.category || 'Quỹ chi tiêu'),
      }))
      return { ...seed(parsed.variant || 'A'), ...parsed, quys, toast: null }
    }
  } catch { /* storage unavailable */ }
  return seed('A')
}

const log = (s, name, props = {}) => ({
  ...s,
  events: [...s.events, { t: nowISO(), pid: s.participant || '', session: s.session, variant: s.variant, name, ...props }],
})

const mapQuy = (s, id, fn) => ({ ...s, quys: s.quys.map((q) => (q.id === id ? fn(q) : q)) })
const act = (kind, extra = {}) => ({ id: uid(), at: nowISO(), kind, by: USER.name, likes: 0, liked: false, ...extra })

const OUT_LABELS = {
  wallet: { tx: 'Rút về Ví MoMo', act: 'đã rút về Ví MoMo', toast: 'Rút về Ví MoMo thành công' },
  bank: { tx: 'Rút về Ngân hàng', act: 'đã rút về Ngân hàng', toast: 'Rút về Ngân hàng thành công' },
  transfer: { tx: 'Chuyển tiền từ quỹ', act: 'đã chuyển tiền', toast: 'Chuyển tiền thành công' },
}

function reducer(s, a) {
  switch (a.type) {
    case 'RESET': // new session; tester ID, variant, and event log survive
      return log({ ...seed(s.variant), participant: s.participant, events: s.events }, 'session_start')
    case 'SET_VARIANT': {
      const v = a.variant === 'B' ? 'B' : 'A'
      if (v === s.variant) return s
      return log({ ...seed(v), participant: s.participant, events: s.events }, 'variant_switch', { to: v })
    }
    case 'PARTICIPANT':
      return { ...s, participant: a.id }
    case 'CLEAR_LOG':
      return { ...s, events: [] }
    case 'LOG':
      return log(s, a.name, a.props)
    case 'TOAST':
      return { ...s, toast: a.text }
    case 'DISMISS':
      return log({ ...s, dismissed: { ...s.dismissed, [a.key]: true } }, 'dismiss', { key: a.key })
    case 'STAR':
      return { ...s, starred: !s.starred }

    case 'CREATE_QUY': {
      const q = {
        id: a.id, name: a.name, desc: a.desc, type: a.qtype, art: a.art, balance: 0, refBalance: 0, goal: null,
        category: 'Quỹ chi tiêu', members: [USER], role: 'Chủ quỹ', createdAt: nowISO(), tx: [],
        activity: [act('created')],
      }
      return log({ ...s, quys: [q, ...s.quys] }, 'quy_created', { quyType: a.qtype, art: a.art, nameLen: a.name.length })
    }

    case 'SET_GOAL': {
      const next = mapQuy(s, a.id, (q) => ({
        ...q,
        goal: a.goal,
        category: 'Quỹ tiết kiệm',
        activity: [act('goal', { text: a.goal.name }), ...q.activity],
      }))
      return log({ ...next, toast: 'Đặt mục tiêu thành công' }, 'goal_set', { quyId: a.id, amount: a.goal.amount, due: a.goal.due })
    }

    case 'GOP': {
      if (a.amount > s.wallet) return { ...s, toast: 'Số dư Ví MoMo không đủ' }
      const next = mapQuy(s, a.id, (q) => {
        const nextBal = q.balance + a.amount
        const nextRef = q.balance === 0 ? nextBal : Math.max(q.refBalance || 0, nextBal)
        return {
          ...q, balance: nextBal, refBalance: nextRef,
          tx: [{ id: uid(), at: nowISO(), kind: 'in', amount: a.amount, note: 'Góp quỹ từ Ví MoMo', by: USER.name }, ...q.tx],
          activity: [act('in', { amount: a.amount }), ...q.activity],
        }
      })
      return log({ ...next, wallet: s.wallet - a.amount, toast: 'Góp quỹ thành công' }, 'contribute', { quyId: a.id, amount: a.amount })
    }

    case 'MONEY_OUT':
    case 'RUT': {
      const q0 = s.quys.find((q) => q.id === a.id)
      if (!q0 || a.amount > q0.balance) return { ...s, toast: 'Số dư quỹ không đủ' }
      const dest = a.dest || 'wallet'
      const meta = OUT_LABELS[dest] || OUT_LABELS.wallet
      const txNote = dest === 'transfer' && a.note ? `Chuyển trả · ${a.note}` : meta.tx
      const actLabel = dest === 'transfer' && a.note ? `đã chuyển (${a.note})` : meta.act
      const next = mapQuy(s, a.id, (q) => ({
        ...q,
        balance: q.balance - a.amount,
        tx: [{ id: uid(), at: nowISO(), kind: 'out', dest, amount: a.amount, note: txNote, by: USER.name }, ...q.tx],
        activity: [act('out', { amount: a.amount, dest, label: actLabel }), ...q.activity],
      }))
      const nextWallet = dest === 'wallet' ? s.wallet + a.amount : s.wallet
      const ref = Math.max(q0.refBalance || q0.balance, q0.balance, 1)
      const remainPct = Math.round(((q0.balance - a.amount) / ref) * 100)
      return log(
        { ...next, wallet: nextWallet, toast: meta.toast },
        'money_out',
        { quyId: a.id, amount: a.amount, dest, note: a.note || '', remainPct },
      )
    }

    case 'LIKE':
      return mapQuy(s, a.id, (q) => ({
        ...q,
        activity: q.activity.map((x) => (x.id === a.actId ? { ...x, liked: !x.liked, likes: x.likes + (x.liked ? -1 : 1) } : x)),
      }))

    default:
      return s
  }
}

const Ctx = createContext(null)

function initState() {
  const qs = new URLSearchParams(location.search)
  const vParam = qs.get('variant')?.toUpperCase()
  const pidParam = qs.get('pid')?.trim()
  const shouldReset = qs.has('reset')

  let st = shouldReset ? seed(vParam === 'B' ? 'B' : 'A') : load()
  if (vParam === 'A' || vParam === 'B') st = { ...st, variant: vParam }
  if (pidParam) st = { ...st, participant: pidParam }

  if (shouldReset && typeof history !== 'undefined' && history.replaceState) {
    qs.delete('reset')
    const clean = `${location.pathname}${qs.toString() ? '?' + qs.toString() : ''}${location.hash}`
    history.replaceState(null, '', clean)
  }
  return st
}

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, initState)
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ }
  }, [state])
  useEffect(() => {
    if (!state.toast) return
    const t = setTimeout(() => dispatch({ type: 'TOAST', text: null }), 2200)
    return () => clearTimeout(t)
  }, [state.toast])
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>
}

export const useStore = () => useContext(Ctx)

// Things the real app has but this prototype doesn't simulate yet:
// show a toast and log what the tester tried to open.
export const notYet = (dispatch, feature) => {
  dispatch({ type: 'LOG', name: 'tap_not_simulated', props: { feature } })
  dispatch({ type: 'TOAST', text: `${feature}: chưa có trong bản mẫu` })
}