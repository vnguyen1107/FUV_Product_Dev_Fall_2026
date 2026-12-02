import React, { createContext, useContext, useEffect, useReducer } from 'react'
import { USER, START_WALLET, SEED_QUYS } from './config.js'

// ---------------------------------------------------------------------------
// App state for the MoMo-look prototype. Everything is simulated locally.
// `variant` is 'B' (today's Quỹ) for now. When the team adds new features,
// add variant 'A' and show the new things only when state.variant === 'A',
// so B stays a faithful copy of the real app (the control in user tests).
// `events` is the analytics log for user tests (CSV export in the demo panel).
// ---------------------------------------------------------------------------

const KEY = 'quy-momo-ui-v1'
export const uid = () => Math.random().toString(36).slice(2, 9)
const nowISO = () => new Date().toISOString()

function seedQuy(q) {
  const created = new Date(Date.now() - (q.daysAgo || 0) * 86_400_000).toISOString()
  const id = uid()
  return {
    id, name: q.name, desc: q.desc || '', type: q.type, art: q.art,
    balance: q.balance || 0, goal: q.goal || null, category: 'Quỹ chi tiêu',
    members: q.members || [USER], role: 'Chủ quỹ', createdAt: created,
    tx: q.balance ? [{ id: uid(), at: created, kind: 'in', amount: q.balance, note: 'Góp quỹ', by: USER.name }] : [],
    activity: [{ id: uid(), at: created, kind: 'created', by: USER.name, likes: 0, liked: false }],
  }
}

export function seed() {
  return {
    variant: 'B',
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
    if (raw) return { ...seed(), ...JSON.parse(raw), toast: null }
  } catch { /* storage unavailable */ }
  return seed()
}

const log = (s, name, props = {}) => ({
  ...s,
  events: [...s.events, { t: nowISO(), pid: s.participant || '', session: s.session, variant: s.variant, name, ...props }],
})

const mapQuy = (s, id, fn) => ({ ...s, quys: s.quys.map((q) => (q.id === id ? fn(q) : q)) })
const act = (kind, extra = {}) => ({ id: uid(), at: nowISO(), kind, by: USER.name, likes: 0, liked: false, ...extra })

function reducer(s, a) {
  switch (a.type) {
    case 'RESET': // new session; tester ID and event log survive (clear the log explicitly)
      return log({ ...seed(), participant: s.participant, events: s.events }, 'session_start')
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
        id: a.id, name: a.name, desc: a.desc, type: a.qtype, art: a.art, balance: 0, goal: null,
        category: 'Quỹ chi tiêu', members: [USER], role: 'Chủ quỹ', createdAt: nowISO(), tx: [],
        activity: [act('created')],
      }
      return log({ ...s, quys: [q, ...s.quys] }, 'quy_created', { quyType: a.qtype, art: a.art, nameLen: a.name.length })
    }

    case 'SET_GOAL': {
      const next = mapQuy(s, a.id, (q) => ({ ...q, goal: a.goal, activity: [act('goal', { text: a.goal.name }), ...q.activity] }))
      return log({ ...next, toast: 'Đặt mục tiêu thành công' }, 'goal_set', { quyId: a.id, amount: a.goal.amount, due: a.goal.due })
    }

    case 'GOP': {
      if (a.amount > s.wallet) return { ...s, toast: 'Số dư Ví MoMo không đủ' }
      const next = mapQuy(s, a.id, (q) => ({
        ...q, balance: q.balance + a.amount,
        tx: [{ id: uid(), at: nowISO(), kind: 'in', amount: a.amount, note: 'Góp quỹ từ Ví MoMo', by: USER.name }, ...q.tx],
        activity: [act('in', { amount: a.amount }), ...q.activity],
      }))
      return log({ ...next, wallet: s.wallet - a.amount, toast: 'Góp quỹ thành công' }, 'contribute', { quyId: a.id, amount: a.amount })
    }

    case 'RUT': {
      const q0 = s.quys.find((q) => q.id === a.id)
      if (!q0 || a.amount > q0.balance) return { ...s, toast: 'Số dư quỹ không đủ' }
      const next = mapQuy(s, a.id, (q) => ({
        ...q, balance: q.balance - a.amount,
        tx: [{ id: uid(), at: nowISO(), kind: 'out', amount: a.amount, note: 'Rút về Ví MoMo', by: USER.name }, ...q.tx],
        activity: [act('out', { amount: a.amount }), ...q.activity],
      }))
      return log({ ...next, wallet: s.wallet + a.amount, toast: 'Rút quỹ thành công' }, 'withdraw', { quyId: a.id, amount: a.amount })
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

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => {
    if (new URLSearchParams(location.search).has('reset')) return seed()
    return load()
  })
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
