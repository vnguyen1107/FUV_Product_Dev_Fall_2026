import React, { createContext, useContext, useEffect, useReducer } from 'react'
import { USER, START_WALLET, SEED_QUYS, SEED_QUYS_A } from './config.js'

// ---------------------------------------------------------------------------
// App state for the MoMo-look prototype. Everything is simulated locally.
// `variant`: 'A' = MVP with BudgetGuard + Cycle Streak & iOS Widget Preview;
//            'B' = today's Quỹ (faithful control in A/B user tests).
// `refBalance`: cycle high-water mark so 20% threshold stays anchored across
//            multiple sequential withdrawals.
// `events`: analytics log for user tests (CSV export in the demo panel).
// ---------------------------------------------------------------------------

// Set at build time (vite.config.js): '' = switchable build, 'A' = MVP build, 'B' = MoMo gốc build.
// Locked builds keep their own storage so both files can be open in one browser without mixing data.
export const LOCKED_VARIANT = typeof __LOCK_VARIANT__ !== 'undefined' ? __LOCK_VARIANT__ : ''
const KEY = 'quy-momo-ui-v2' + (LOCKED_VARIANT ? '-' + LOCKED_VARIANT : '')
const pickVariant = (v) => LOCKED_VARIANT || (v === 'B' ? 'B' : 'A')
// Fund-type chip. The real app shows "Quỹ chi tiêu" even when a goal is set (screenshot quy_interface_2),
// so "Quỹ tiết kiệm" is a version A label only.
const categoryFor = (variant, goal, current) => (variant === 'A' && goal ? 'Quỹ tiết kiệm' : (current && current !== 'Quỹ tiết kiệm' ? current : 'Quỹ chi tiêu'))
export const uid = () => Math.random().toString(36).slice(2, 9)
const nowISO = () => new Date().toISOString()

export function defaultStreakForGoal(goal, balance = 0) {
  if (!goal) return null
  const rawTarget = Math.round((goal.amount / 10) / 50_000) * 50_000
  const cycleTarget = Math.max(100_000, rawTarget || 500_000)
  return {
    streakCount: 0,
    baseStreak: 0,
    cycleNumber: 1,
    cycleTarget,
    cyclePaid: 0,
    baseBalance: balance,
    freezeAvailable: 1,
    stage: 'start',
    theme: 'meadow',
    widgetPinned: null,
  }
}

function hydrateStreak(q, variant) {
  if (variant !== 'A' || !q.goal) return q.streak || null
  const base = defaultStreakForGoal(q.goal, q.balance)
  const st = q.streak || {}
  return {
    ...base,
    ...st,
    baseStreak: typeof st.baseStreak === 'number' ? st.baseStreak : (st.stage === 'win' ? Math.max(0, (st.streakCount || 0) - 1) : (st.streakCount || 0)),
    baseBalance: typeof st.baseBalance === 'number' ? st.baseBalance : Math.max(0, (q.balance || 0) - (st.cyclePaid || 0)),
  }
}

function seedQuy(q, variant) {
  const created = new Date(Date.now() - (q.daysAgo || 0) * 86_400_000).toISOString()
  const id = uid()
  const bal = q.balance || 0
  const base = {
    id, name: q.name, desc: q.desc || '', type: q.type, art: q.art,
    balance: bal, refBalance: bal, goal: q.goal || null,
    category: categoryFor(variant, q.goal, q.category),
    members: q.members || [USER], role: 'Chủ quỹ', createdAt: created,
    tx: bal ? [{ id: uid(), at: created, kind: 'in', amount: bal, note: 'Góp quỹ', by: USER.name }] : [],
    activity: [{ id: uid(), at: created, kind: 'created', by: USER.name, likes: 0, liked: false }],
  }
  if (variant === 'A' && q.goal) {
    base.streak = hydrateStreak({ ...base, streak: q.streak }, 'A')
  }
  return base
}

export function seed(v = 'A') {
  const variant = pickVariant(v)
  const src = variant === 'A' ? SEED_QUYS_A : SEED_QUYS
  return {
    variant,
    participant: '',
    session: uid(),
    wallet: START_WALLET,
    quys: src.map((q) => seedQuy(q, variant)),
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
      const variant = pickVariant(parsed.variant)
      const quys = (parsed.quys || []).map((q) => {
        const next = {
          ...q,
          refBalance: typeof q.refBalance === 'number' ? q.refBalance : q.balance,
          category: categoryFor(variant, q.goal, q.category),
        }
        if (variant === 'A' && next.goal) {
          next.streak = hydrateStreak(next, 'A')
        }
        return next
      })
      return { ...seed(variant), ...parsed, variant, quys, toast: null }
    }
  } catch { /* storage unavailable */ }
  return seed(LOCKED_VARIANT || 'A')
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
      const v = pickVariant(a.variant)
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
        category: categoryFor(s.variant, a.goal, q.category),
        ...(s.variant === 'A' ? { streak: q.streak || defaultStreakForGoal(a.goal, q.balance) } : {}),
        activity: [act('goal', { text: a.goal.name }), ...q.activity],
      }))
      return log({ ...next, toast: 'Đặt mục tiêu thành công' }, 'goal_set', { quyId: a.id, amount: a.goal.amount, due: a.goal.due })
    }

    case 'GOP': {
      if (a.amount > s.wallet) return { ...s, toast: 'Số dư Ví MoMo không đủ' }
      let toastText = 'Góp quỹ thành công'
      const next = mapQuy(s, a.id, (q) => {
        const nextBal = q.balance + a.amount
        const nextRef = q.balance === 0 ? nextBal : Math.max(q.refBalance || 0, nextBal)
        let nextStreak = q.streak
        if (s.variant === 'A' && q.goal) {
          const st = hydrateStreak(q, 'A')
          const nextPaid = (st.cyclePaid || 0) + a.amount
          let nextStage = st.stage
          let nextCount = st.streakCount
          if (nextPaid >= st.cycleTarget) {
            if (st.stage !== 'win') {
              nextCount = (st.baseStreak ?? st.streakCount) + 1
            }
            nextStage = 'win'
            toastText = `Tròn Kỳ ${st.cycleNumber} · Lên chuỗi ${nextCount} kỳ liên tiếp!`
          } else if (nextPaid > 0) {
            nextStage = 'mid'
          }
          nextStreak = {
            ...st,
            cyclePaid: nextPaid,
            stage: nextStage,
            streakCount: nextCount,
          }
        }
        return {
          ...q, balance: nextBal, refBalance: nextRef,
          ...(nextStreak ? { streak: nextStreak } : {}),
          tx: [{ id: uid(), at: nowISO(), kind: 'in', amount: a.amount, note: a.note || 'Góp quỹ từ Ví MoMo', by: USER.name }, ...q.tx],
          activity: [act('in', { amount: a.amount }), ...q.activity],
        }
      })
      let out = log({ ...next, wallet: s.wallet - a.amount, toast: toastText }, 'contribute', { quyId: a.id, amount: a.amount })
      if (a.source === 'streak' || a.source === 'widget') {
        out = log(out, 'streak_quick_contribute', { quyId: a.id, amount: a.amount, source: a.source })
      }
      return out
    }

    case 'ACTIVATE_FREEZE':
    case 'STREAK_FREEZE': {
      if (s.variant !== 'A') return s
      const q0 = s.quys.find((q) => q.id === a.id)
      if (!q0 || !q0.goal) return s
      const st0 = hydrateStreak(q0, 'A')
      if (st0.freezeAvailable <= 0) {
        return { ...s, toast: 'Bạn đã dùng hết lượt Đóng băng nhịp kỳ này' }
      }
      const shortfall = Math.max(0, st0.cycleTarget - (st0.cyclePaid || 0))
      const next = mapQuy(s, a.id, (q) => {
        const st = hydrateStreak(q, 'A')
        return {
          ...q,
          streak: {
            ...st,
            stage: 'freeze',
            freezeAvailable: Math.max(0, st.freezeAvailable - 1),
            streakCount: st.baseStreak ?? st.streakCount,
          },
          activity: [
            act('freeze', {
              streakCount: st.baseStreak ?? st.streakCount,
              shortfall,
            }),
            ...q.activity,
          ],
        }
      })
      return log(
        { ...next, toast: `Đã bật Đóng băng nhịp · Bảo lưu ${st0.baseStreak ?? st0.streakCount} kỳ` },
        'streak_freeze_activated',
        { quyId: a.id, streakCount: st0.baseStreak ?? st0.streakCount, shortfall, source: a.source || 'detail' },
      )
    }

    case 'SET_STREAK_STAGE': {
      if (s.variant !== 'A') return s
      const stage = a.stage
      const next = mapQuy(s, a.id, (q) => {
        if (!q.goal) return q
        const st = hydrateStreak(q, 'A')
        const target = st.cycleTarget || 500_000
        const half = Math.round(target / 2)
        const baseBal = st.baseBalance ?? Math.max(0, q.balance - (st.cyclePaid || 0))
        const baseStreak = st.baseStreak ?? (st.stage === 'win' ? Math.max(0, st.streakCount - 1) : st.streakCount)
        let nextPaid = 0
        let nextCount = baseStreak
        let nextFreeze = Math.max(1, st.freezeAvailable)
        if (stage === 'start') {
          nextPaid = 0
        } else if (stage === 'mid' || stage === 'urgent') {
          nextPaid = half
        } else if (stage === 'win') {
          nextPaid = target
          nextCount = baseStreak + 1
        } else if (stage === 'freeze') {
          nextPaid = half
          nextFreeze = 0
        }
        const nextBal = baseBal + nextPaid
        return {
          ...q,
          balance: nextBal,
          refBalance: Math.max(q.refBalance || 0, nextBal),
          streak: {
            ...st,
            baseBalance: baseBal,
            baseStreak,
            cyclePaid: nextPaid,
            streakCount: nextCount,
            freezeAvailable: nextFreeze,
            stage,
          },
        }
      })
      return log(next, 'streak_stage_select', { quyId: a.id, stage, source: a.source || 'detail' })
    }

    case 'TOGGLE_WIDGET_PIN': {
      if (s.variant !== 'A') return s
      let pinnedSize = null
      const next = mapQuy(s, a.id, (q) => {
        if (!q.goal) return q
        const st = hydrateStreak(q, 'A')
        const defaultSize = st.theme === 'tet' ? '2x2' : '4x2'
        pinnedSize = st.widgetPinned ? null : (a.size || defaultSize)
        return {
          ...q,
          streak: { ...st, widgetPinned: pinnedSize },
        }
      })
      return log(
        { ...next, toast: pinnedSize ? `Đã ghim Widget cỡ ${pinnedSize}` : 'Đã bỏ ghim khỏi Widget' },
        'widget_pin_toggle',
        { quyId: a.id, widgetPinned: pinnedSize || 'none' },
      )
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
  if (!LOCKED_VARIANT && (vParam === 'A' || vParam === 'B') && st.variant !== vParam) {
    st = { ...seed(vParam), participant: st.participant, events: st.events }
  }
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
