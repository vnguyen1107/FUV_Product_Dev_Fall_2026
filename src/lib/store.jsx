import React, { createContext, useContext, useEffect, useReducer, useRef } from 'react'
import { USER, START_WALLET, START_TTT, START_BANK, SEED_QUYS, SEED_QUYS_A } from './config.js'
import { firstRun, followingRun, sourceLabel, sourceBalance, addDays } from './autopull.js'
import { SIM_DESIGN, SIM_TOTAL_DAYS, SIM_START, SIM_SEED_QUYS, SIM_START_DATE, getSimDay, scriptForRun, simFunds, simBalances, fundRole } from './sim.js'
import { todayISO, setSimToday } from './format.js'
import { buildSessionSummary, flushSessionSnapshot } from './tracker.js'

// ---------------------------------------------------------------------------
// App state for the MoMo-look prototype. Everything is simulated locally.
// `variant`: 'A' = MVP with BudgetGuard + Clean Receipt + Cycle Streak & iOS Widget Preview;
//            'B' = today's Quỹ (faithful control in A/B user tests).
// `refBalance`: cycle high-water mark so 20% threshold stays anchored across
//            multiple sequential withdrawals.
// `sim`: the tester test (?sim=1, /a, /b, /1, /2): 7 tasks over the 3 months before a big expense, on its own clock
//        (`sim.date`, see sim.js and setSimToday in format.js).
// `events`: per-session analytics log auto-flushed on updates & page exit.
// ---------------------------------------------------------------------------

export const LOCKED_VARIANT = typeof __LOCK_VARIANT__ !== 'undefined' ? __LOCK_VARIANT__ : ''
// Test links for the 7-day simulation: ?sim=1, or the short paths /a (MVP) and /b (MoMo gốc) on the test website.
// They keep their own storage, so a showcase page (/mvp, /goc) never opens in the middle of someone's test.
// /1 and /2 (A/B switch build only) test both versions one after the other: /1 = gốc (B) then MVP (A),
// /2 = MVP (A) then gốc (B). Questions after each version; one introduction.
export const PAIR_ORDER = (() => {
  if (LOCKED_VARIANT) return ''
  try { const m = location.pathname.match(/^\/([12])\/?$/); return m ? (m[1] === '1' ? 'BA' : 'AB') : '' } catch { return '' }
})()
export const SIM_PATH = (() => {
  try { return /^\/(a|b)\/?$/i.test(location.pathname) || !!PAIR_ORDER } catch { return false }
})()
const SIM_URL = (() => {
  try { return SIM_PATH || new URLSearchParams(location.search).get('sim') === '1' } catch { return false }
})()
const KEY = 'quy-momo-ui-v2' + (LOCKED_VARIANT ? '-' + LOCKED_VARIANT : '') + (SIM_URL ? '-sim' : '') + (PAIR_ORDER ? '-' + PAIR_ORDER : '')
const pickVariant = (v) => LOCKED_VARIANT || (v === 'B' ? 'B' : 'A')
const categoryFor = (variant, goal, current) => (variant === 'A' && goal ? 'Quỹ tiết kiệm' : (current && current !== 'Quỹ tiết kiệm' ? current : 'Quỹ chi tiêu'))
export const uid = () => Math.random().toString(36).slice(2, 9)
const nowISO = () => new Date().toISOString()

// One plan number: the amount per period comes from the deadline (months left until goal.due), the same way
// Tự động góp suggests it. Falls back to 1/10 of the goal when there is no due date.
export function periodTargetFor(goal, balance = 0) {
  const left = Math.max(0, goal.amount - balance)
  if (!goal.due) return Math.max(100_000, Math.round((goal.amount / 10) / 50_000) * 50_000 || 500_000)
  const [ty, tm] = todayISO().split('-').map(Number) // the test's clock when it runs
  const [y, m] = goal.due.split('-').map(Number)
  const months = Math.max(1, (y - ty) * 12 + (m - tm))
  return Math.max(100_000, Math.ceil(left / months / 10_000) * 10_000)
}

export function defaultStreakForGoal(goal, balance = 0) {
  if (!goal) return null
  const cycleTarget = periodTargetFor(goal, balance)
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
  const goal = q.goal || null
  const base = {
    id, name: q.name, desc: q.desc || '', type: q.type, art: q.art,
    balance: bal, refBalance: bal, goal,
    category: categoryFor(variant, goal, q.category),
    members: q.members || [USER], role: 'Chủ quỹ', createdAt: created,
    tx: bal ? [{ id: uid(), at: created, kind: 'in', amount: bal, note: 'Góp quỹ', by: USER.name }] : [],
    activity: [{ id: uid(), at: created, kind: 'created', by: USER.name, likes: 0, liked: false }],
  }
  if (variant === 'A' && goal) {
    base.streak = hydrateStreak({ ...base, streak: q.streak }, 'A')
    if (q.streakOff) base.streakOff = true
  }
  return base
}

function emptySim(active = false, runOrder = 1) {
  return {
    active,
    design: SIM_DESIGN, // a saved test from an older design is not resumed (see load)
    started: false,
    scriptId: scriptForRun(runOrder),
    runOrder: runOrder || 1,
    day: 1,
    date: SIM_START_DATE, // the test's clock (todayISO() follows it while the test runs)
    cardOpen: false,
    completed: false,
    spendQuyId: '', // seeded "Chi tiêu tháng" (living costs leave from here)
    savingsQuyId: '', // seeded long-term savings ("Mua laptop")
    goalQuyId: '', // the first Quỹ the tester creates in task 1
    choices: {}, // day → { rank, amount, label } (rank 0 = skipped)
    payments: [], // { day, item, amount, role } every simulated QR payment
    living: [], // { day, days, amount, paid, fromWallet, short } living costs taken as time passes
    debt: 0, // living money borrowed from friends and not yet paid back (repaid from the next salary)
    lastRepay: null, // { day, amount } shown on that payday's card
    results: {}, // day → { kind, durationMs, start, end } balances by role at the start and end of the task
    snap: null, // balances when the current task started
    dayStartedAt: '',
    runUntil: null, // scheduled Tự động góp transfers up to this date still have to run before the task card opens
    runsPaused: false, // the tester closed a heads-up without deciding; the card offers to open it again
    splash: null, // { fromDay, toDay, items: [{ icon, text }] } screen between tasks
    dueStep: 0, // task 7: which of its two payments is next
    dueStart: null, // balances when task 7 started
    lastBackout: null,
    survey: null, // { q1..q7: 1–10, comment, submittedAt } after the end-of-test questions
  }
}

export function seed(v = 'A', { simActive = false, runOrder = 1 } = {}) {
  const variant = pickVariant(v)
  const now = nowISO()
  const sim = emptySim(simActive, runOrder)
  let quys
  if (simActive) {
    quys = SIM_SEED_QUYS.map((q) => seedQuy(q, variant))
    sim.spendQuyId = quys[SIM_SEED_QUYS.findIndex((q) => q.key === 'spend')].id
    sim.savingsQuyId = quys[SIM_SEED_QUYS.findIndex((q) => q.key === 'savings')].id
  } else {
    quys = (variant === 'A' ? SEED_QUYS_A : SEED_QUYS).map((q) => seedQuy(q, variant))
  }
  return {
    variant,
    participant: '',
    session: uid(),
    pairId: uid(), // links one tester's two runs (kept by SIM_START_NEXT_RUN)
    sessionStartedAt: now,
    wallet: simActive ? SIM_START.wallet : START_WALLET,
    ttt: simActive ? SIM_START.ttt : START_TTT,
    bank: simActive ? SIM_START.bank : START_BANK,
    quys,
    sim,
    dismissed: simActive ? { payOrder: true } : {},
    starred: false,
    toast: null,
    celebrate: null,
    planReady: null,
    autoNotice: null,
    nudge: null,
    events: [],
  }
}

const getStorage = () => (SIM_URL ? sessionStorage : localStorage)

function load() {
  try {
    const raw = getStorage().getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      // A test saved by an older test design (Round 2) has another shape: start clean instead of resuming it.
      if (parsed.sim?.active && parsed.sim.design !== SIM_DESIGN) {
        return { ...seed(pickVariant(parsed.variant), { simActive: SIM_URL }), participant: parsed.participant || '', events: parsed.events || [] }
      }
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
      return {
        ...seed(variant),
        ...parsed,
        variant,
        quys,
        sim: { ...emptySim(false, parsed.sim?.runOrder || 1), ...(parsed.sim || {}) },
        sessionStartedAt: parsed.sessionStartedAt || nowISO(),
        toast: null,
        celebrate: null,
        planReady: null,
        autoNotice: null,
        nudge: null,
      }
    }
  } catch { /* storage unavailable */ }
  return seed(LOCKED_VARIANT || 'A')
}

const log = (s, name, props = {}) => ({
  ...s,
  events: [
    ...s.events,
    {
      t: nowISO(),
      pid: s.participant || '',
      session: s.session,
      variant: s.variant,
      ...(s.sim?.active ? { simDay: s.sim.day } : {}),
      name,
      ...props,
    },
  ],
})

const mapQuy = (s, id, fn) => ({ ...s, quys: s.quys.map((q) => (q.id === id ? fn(q) : q)) })
const act = (kind, extra = {}) => ({ id: uid(), at: nowISO(), kind, by: USER.name, likes: 0, liked: false, ...extra })

const OUT_LABELS = {
  wallet: { tx: 'Rút về Ví MoMo', act: 'đã rút về Ví MoMo', toast: 'Rút về Ví MoMo thành công' },
  bank: { tx: 'Rút về Ngân hàng', act: 'đã rút về Ngân hàng', toast: 'Rút về Ngân hàng thành công' },
  transfer: { tx: 'Chuyển tiền từ quỹ', act: 'đã chuyển tiền', toast: 'Chuyển tiền thành công' },
}

function finalizeCurrentSession(s) {
  if (!s || !s.session) return
  const status = s.sim?.completed ? 'completed' : 'abandoned'
  const summary = buildSessionSummary(s, status)
  if (summary.eventCount > 0 || summary.simMode) {
    flushSessionSnapshot(summary, { beacon: true })
  }
}

const dmy = (iso) => iso.split('-').reverse().join('/')
const STREAK_MILESTONES = [3, 5, 10, 15, 20, 30, 40, 52]

// Start the next period of a streak (after a finished or frozen one).
function rollPeriod(st) {
  return { ...st, cycleNumber: (st.cycleNumber || 1) + 1, cyclePaid: 0, stage: 'start', baseStreak: st.streakCount }
}

// A period was skipped (by choice or because the wallet was short). Self-compassion: protect the streak with a
// Freeze when one is left; otherwise restart gently. Returns { state, note } where note is extra toast text.
function skipPeriod(s, quyId, source) {
  const q = s.quys.find((x) => x.id === quyId)
  if (!q?.streak || q.streakOff || s.variant !== 'A') return { state: s, note: '' }
  let out = mapQuy(s, quyId, (x) => (x.streak.stage === 'win' || x.streak.stage === 'freeze' ? { ...x, streak: rollPeriod(x.streak) } : x))
  const st = out.quys.find((x) => x.id === quyId).streak
  if (st.freezeAvailable > 0) {
    out = reducer(out, { type: 'ACTIVATE_FREEZE', id: quyId, source })
    return { state: out, note: ' · đã dùng 1 lượt bảo vệ, chuỗi giữ nguyên' }
  }
  out = mapQuy(out, quyId, (x) => ({ ...x, streak: { ...x.streak, streakCount: 0, baseStreak: 0, stage: 'start' }, activity: [act('streak_restart'), ...x.activity] }))
  return { state: out, note: ' · chuỗi sẽ bắt đầu lại, không sao cả' }
}

// ---- Tester test: time passing between tasks (see sim.js) -------------------------------------------------------------
const unpause = (st) => (st.sim?.runsPaused ? { ...st, sim: { ...st.sim, runsPaused: false } } : st)

// Living costs leave the spending Quỹ as time passes (each task's `living`: the days since the last task). If the Quỹ
// can't cover them, Ví MoMo pays next; anything still missing is borrowed from friends in the story (`sim.debt`) and
// paid back out of the next salary, so no money appears from nowhere. Running short of living money is one of the
// things the test measures.
function payLiving(s, living) {
  const { spend } = simFunds(s)
  const fromSpend = Math.min(spend?.balance || 0, living.amount)
  const fromWallet = Math.min(s.wallet || 0, living.amount - fromSpend)
  const short = living.amount - fromSpend - fromWallet
  const what = living.label || `Ăn ở, đi lại ${living.days} ngày`
  let out = s
  if (spend && fromSpend > 0) {
    out = mapQuy(out, spend.id, (q) => ({
      ...q,
      balance: q.balance - fromSpend,
      tx: [{ id: uid(), at: nowISO(), kind: 'out', dest: 'transfer', amount: fromSpend, note: what, by: USER.name }, ...q.tx],
      activity: [act('out', { amount: fromSpend, dest: 'transfer', label: `đã chi ${what.toLowerCase()}` }), ...q.activity],
    }))
  }
  if (fromWallet > 0) out = { ...out, wallet: out.wallet - fromWallet }
  const entry = { day: s.sim.day, days: living.days, amount: living.amount, paid: fromSpend + fromWallet, fromWallet, short }
  out = { ...out, sim: { ...out.sim, living: [...(out.sim.living || []), entry], debt: (out.sim.debt || 0) + short } }
  return log(out, 'sim_living_cost', entry)
}

// A new pay period for the tester's goal Quỹ in version A when no Tự động góp schedule drives it (a schedule rolls its
// own periods on each transfer): a finished or protected period rolls over; an unpaid one uses a protection if one is
// left, otherwise the streak restarts gently (same rules as a skipped transfer).
function simPeriodBoundary(s) {
  const { goal } = simFunds(s)
  if (s.variant !== 'A' || !goal?.goal || !goal.streak || goal.streakOff || goal.autoPull?.active) return s
  const st = hydrateStreak(goal, 'A')
  if (st.stage === 'win' || st.stage === 'freeze') return mapQuy(s, goal.id, (q) => ({ ...q, streak: rollPeriod(st) }))
  return log(skipPeriod(s, goal.id, 'sim_period_unpaid').state, 'sim_period_unpaid', { quyId: goal.id, paid: st.cyclePaid || 0, target: st.cycleTarget })
}

// Move the story to task `n`: the living costs of the days that passed, a new period, the salary, then the scheduled
// transfers up to the task's date (they run in SimOverlay, one heads-up at a time). What happened is listed on the
// screen between tasks (`sim.splash.items`: { icon, label, sub, amount, tone }).
function startTask(s, n) {
  const dayObj = getSimDay(s.sim.scriptId, n)
  const prevDay = s.sim.day
  const prevDate = s.sim.date
  let out = { ...s, sim: { ...s.sim, day: n, date: dayObj.date } }
  setSimToday(dayObj.date)
  const items = []
  if (dayObj.living) {
    out = payLiving(out, dayObj.living)
    const l = out.sim.living[out.sim.living.length - 1]
    const label = dayObj.living.label || `Ăn ở, đi lại ${l.days} ngày`
    const from = l.fromWallet > 0 ? (l.paid > l.fromWallet ? 'từ quỹ Chi tiêu tháng và Ví MoMo' : 'từ Ví MoMo') : 'từ quỹ Chi tiêu tháng'
    if (l.short > 0) {
      // the full cost, then what could not be paid (borrowed from friends, repaid from the next salary)
      items.push({ icon: '🏠', label, sub: l.paid > 0 ? `${from}: chỉ còn đủ ${fmtMoney(l.paid)}` : 'quỹ Chi tiêu tháng đã hết tiền', amount: -l.amount, tone: 'out' })
      items.push({ icon: '⚠️', label: 'Không đủ tiền ăn ở, đi lại', sub: 'Bạn phải vay bạn bè, trả khi có lương', amount: -l.short, amountText: `thiếu ${fmtMoney(l.short)}`, tone: 'warn' })
    } else {
      items.push({ icon: '🏠', label, sub: from, amount: -l.paid, tone: 'out' })
    }
  }
  if (dayObj.kind === 'payday' && dayObj.paydayNo > 1) out = simPeriodBoundary(out)
  if (dayObj.income) {
    // a new month: the spending budget (refBalance) starts from what is left, then grows with what is put in
    out = { ...out, wallet: out.wallet + dayObj.income, quys: out.quys.map((q) => (q.goal ? q : { ...q, refBalance: q.balance })) }
    out = log(out, 'sim_income', { amount: dayObj.income, label: dayObj.incomeLabel })
    items.push({ icon: '💰', label: dayObj.incomeLabel, sub: 'về Ví MoMo', amount: dayObj.income, tone: 'in' })
    const repay = Math.min(out.sim.debt || 0, out.wallet)
    if (repay > 0) {
      out = { ...out, wallet: out.wallet - repay, sim: { ...out.sim, debt: out.sim.debt - repay, lastRepay: { day: n, amount: repay } } }
      out = log(out, 'sim_debt_repaid', { amount: repay })
      items.push({ icon: '🤝', label: 'Trả lại tiền vay bạn bè', sub: 'trừ vào lương vừa về', amount: -repay, tone: 'warn' })
    }
  }
  const snap = simBalances(out)
  out = {
    ...out,
    sim: {
      ...out.sim,
      snap,
      dayStartedAt: nowISO(),
      dueStep: 0,
      dueStart: dayObj.kind === 'due' ? snap : out.sim.dueStart,
      lastBackout: null,
      // a heads-up comes the day before, so on payday the next day's transfers are handled too
      runUntil: dayObj.kind === 'payday' ? addDays(dayObj.date, 1) : dayObj.date,
      runsPaused: false,
      cardOpen: dayObj.kind === 'payday' || n === 1, // payday: read the task first, then the scheduled transfers come
      splash: n > 1 ? { fromDay: prevDay, toDay: n, fromDate: prevDate, toDate: dayObj.date, items } : null,
    },
  }
  return log(out, 'sim_day_start', { day: n, date: dayObj.date, kind: dayObj.kind, scriptId: out.sim.scriptId, ...snap })
}
const fmtMoney = (n) => (Math.round(n) || 0).toLocaleString('vi-VN').replace(/,/g, '.') + 'đ'

function reducer(s, a) {
  switch (a.type) {
    case 'RESET': {
      finalizeCurrentSession(s)
      const simActive = a.simActive !== undefined ? a.simActive : !!s.sim?.active
      const v = PAIR_ORDER ? PAIR_ORDER[0] : s.variant // on /1 and /2 a new tester starts with the link's first version
      const runOrder = a.runOrder || 1
      const scriptId = scriptForRun(runOrder)
      const next = {
        ...seed(v, { simActive, runOrder }),
        participant: a.clearPid ? '' : s.participant,
        events: s.events,
      }
      return log(next, 'session_start', { simMode: simActive, scriptId, runOrder })
    }
    case 'SET_VARIANT': {
      const v = pickVariant(a.variant)
      if (v === s.variant) return s
      finalizeCurrentSession(s)
      const simActive = !!s.sim?.active
      const runOrder = s.sim?.runOrder || 1
      const scriptId = scriptForRun(runOrder)
      const next = { ...seed(v, { simActive, runOrder }), participant: s.participant, events: s.events }
      return log(next, 'variant_switch', { to: v, simMode: simActive, scriptId, runOrder })
    }
    case 'SIM_TOGGLE_MODE': {
      const nextActive = a.active !== undefined ? !!a.active : !s.sim?.active
      finalizeCurrentSession(s)
      const scriptId = scriptForRun(1)
      const next = { ...seed(s.variant, { simActive: nextActive, runOrder: 1 }), participant: s.participant, events: s.events }
      return log(next, 'session_start', { simMode: nextActive, scriptId, runOrder: 1 })
    }
    case 'SIM_BEGIN': {
      const pid = a.pid !== undefined ? a.pid : (s.participant || '')
      const runOrder = s.sim?.runOrder || 1
      // a test always starts from its own seed (2 Quỹ, empty wallet, the story's first date)
      const base = s.sim?.spendQuyId ? s : { ...seed(s.variant, { simActive: true, runOrder }), events: s.events, pairId: s.pairId }
      const next = { ...base, participant: pid, sessionStartedAt: nowISO(), sim: { ...base.sim, active: true, started: true, cardOpen: true } }
      return log(startTask(next, 1), 'sim_start', { scriptId: next.sim.scriptId, runOrder })
    }
    case 'SIM_START_NEXT_RUN': {
      finalizeCurrentSession(s)
      const nextVariant = pickVariant(s.variant === 'A' ? 'B' : 'A')
      const nextRunOrder = (s.sim?.runOrder || 1) + 1
      const nextScript = scriptForRun(nextRunOrder)
      const fresh = seed(nextVariant, { simActive: true, runOrder: nextRunOrder })
      const next = {
        ...fresh,
        participant: s.participant,
        pairId: s.pairId || fresh.pairId,
        events: s.events,
        sim: {
          ...fresh.sim,
          started: true,
          cardOpen: true,
        },
      }
      return log(startTask(next, 1), 'sim_start', { scriptId: nextScript, runOrder: nextRunOrder, pairedFrom: s.variant })
    }
    case 'SIM_SURVEY_SUBMIT': {
      if (!s.sim?.active || !s.sim.completed || s.sim.survey?.submittedAt) return s
      const survey = { ...a.answers, comment: String(a.comment || '').slice(0, 1000), submittedAt: nowISO() }
      return log({ ...s, sim: { ...s.sim, survey } }, 'survey_submitted', { ...a.answers, comment: survey.comment })
    }
    case 'SIM_RECORD_BACKOUT': {
      if (!s.sim?.active) return s
      return {
        ...s,
        sim: {
          ...s.sim,
          lastBackout: {
            day: a.day,
            rank: a.rank || 0,
            amount: a.amount || 0,
            afterAlert: !!a.afterAlert,
          },
        },
      }
    }
    case 'SIM_TOGGLE_CARD': {
      const open = a.open !== undefined ? !!a.open : !s.sim?.cardOpen
      return { ...s, sim: { ...s.sim, cardOpen: open } }
    }
    case 'SIM_SPLASH_DONE':
      return s.sim?.splash ? { ...s, sim: { ...s.sim, splash: null } } : s
    case 'SIM_RUNS_DONE': // every scheduled transfer up to the task's date has run (or been skipped): show the task
      return s.sim?.runUntil ? { ...s, sim: { ...s.sim, runUntil: null, runsPaused: false, cardOpen: a.open !== false } } : s
    case 'SIM_RUNS_RESUME': // the tester reopens a heads-up they had closed
      return log({ ...s, sim: { ...s.sim, runsPaused: false, cardOpen: false } }, 'sim_runs_resume')
    // Paying a simulated QR from Ví MoMo (a Quỹ pays through MONEY_OUT).
    case 'SIM_WALLET_PAY':
      if (a.amount > s.wallet) return { ...s, toast: 'Số dư Ví MoMo không đủ' }
      return log({ ...s, wallet: s.wallet - a.amount }, 'wallet_pay', { amount: a.amount, note: a.note || '', day: s.sim?.day })
    // A simulated QR payment is finished (money already moved): record it, then the next payment of task 7 or the next task.
    case 'SIM_PAID': {
      if (!s.sim?.active || s.sim.completed || a.day !== s.sim.day) return s
      let next = s
      const role = fundRole(s, a.fundId)
      next = { ...next, sim: { ...next.sim, payments: [...(next.sim.payments || []), { day: a.day, item: a.item, amount: a.amount, role }] } }
      next = log(next, 'sim_payment', { day: a.day, item: a.item, amount: a.amount, role, rank: a.choice?.rank || 0 })
      const dayObj = getSimDay(next.sim.scriptId, next.sim.day)
      if (dayObj.kind === 'due' && (next.sim.dueStep || 0) < dayObj.items.length - 1) {
        return { ...next, sim: { ...next.sim, dueStep: (next.sim.dueStep || 0) + 1, cardOpen: true, lastBackout: null } }
      }
      return reducer(next, { type: 'SIM_COMPLETE_DAY', day: a.day, choice: a.choice || null })
    }
    // Nothing the tester has can pay this item (all sources together are short): record it and move on.
    case 'SIM_SKIP_ITEM': {
      if (!s.sim?.active || s.sim.completed) return s
      const dayObj = getSimDay(s.sim.scriptId, s.sim.day)
      let next = log(s, 'sim_day_unaffordable', { day: s.sim.day, kind: dayObj.kind, item: a.item || '', amount: a.amount || 0 })
      if (dayObj.kind === 'due' && (s.sim.dueStep || 0) < dayObj.items.length - 1) {
        return { ...next, sim: { ...next.sim, dueStep: (s.sim.dueStep || 0) + 1, cardOpen: true } }
      }
      return reducer(next, { type: 'SIM_COMPLETE_DAY', day: s.sim.day })
    }
    case 'AUTO_SPLIT': {
      const items = (a.allocations || []).filter((it) => it.amount > 0)
      const total = items.reduce((acc, it) => acc + it.amount, 0)
      if (!items.length || total <= 0 || total > s.wallet) {
        return { ...s, toast: 'Số dư Ví MoMo không đủ' }
      }
      const amtById = Object.fromEntries(items.map((it) => [it.id, it.amount]))
      let hitWinStreak = null
      const nextQuys = s.quys.map((q) => {
        const add = amtById[q.id] || 0
        if (add <= 0) return q
        const nextBal = q.balance + add
        const nextRef = q.balance === 0 ? nextBal : Math.max(q.refBalance || 0, nextBal)
        let nextStreak = q.streak
        if (s.variant === 'A' && q.goal && !q.streakOff) {
          const st = hydrateStreak(q, 'A')
          const nextPaid = (st.cyclePaid || 0) + add
          let nextStage = st.stage
          let nextCount = st.streakCount
          if (nextPaid >= st.cycleTarget) {
            if (st.stage !== 'win') {
              nextCount = (st.baseStreak ?? st.streakCount) + 1
            }
            nextStage = 'win'
            hitWinStreak = nextCount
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
          ...q,
          balance: nextBal,
          refBalance: nextRef,
          ...(nextStreak ? { streak: nextStreak } : {}),
          tx: [{ id: uid(), at: nowISO(), kind: 'in', amount: add, note: 'Chia lương tự động', by: USER.name }, ...q.tx],
          activity: [act('in', { amount: add, auto: true }), ...q.activity],
        }
      })
      const nextWallet = Math.max(0, s.wallet - total)
      const toastText = hitWinStreak
        ? `⚡ Đã chia tự động · Chuỗi lên ${hitWinStreak} 🔥`
        : `⚡ Đã chia tự động vào ${items.length} quỹ!`
      const out = log(
        { ...s, quys: nextQuys, wallet: nextWallet, toast: toastText },
        'auto_split_used',
        { preset: a.preset || 'custom', source: a.source || 'home_banner', quyCount: items.length, total,
          split: items.map((it) => `${fundRole(s, it.id)}:${it.amount}`).join(';') },
      )
      return out
    }
    case 'SIM_COMPLETE_DAY': {
      if (!s.sim?.active || s.sim.completed) return s
      const cur = a.day || s.sim.day || 1
      if (cur !== s.sim.day) return s // a late or doubled tap
      let next = s
      const dayObj = getSimDay(s.sim.scriptId, cur)

      if (a.choice) {
        next = { ...next, sim: { ...next.sim, choices: { ...(next.sim.choices || {}), [cur]: a.choice } } }
        next = log(next, 'sim_choice_selected', { day: cur, rank: a.choice.rank, tier: a.choice.tier, amount: a.choice.amount, label: a.choice.label })
        const prev = s.sim.lastBackout
        if (prev && prev.day === cur && a.choice.amount < prev.amount) {
          next = log(next, 'choice_downgraded', {
            day: cur, fromAmount: prev.amount, toAmount: a.choice.amount, fromRank: prev.rank, toRank: a.choice.rank, afterAlert: !!prev.afterAlert,
          })
        }
      }

      // what this task changed (balances by role), and how long it took
      const end = simBalances(next)
      const durationMs = next.sim.dayStartedAt ? Math.max(0, Date.now() - Date.parse(next.sim.dayStartedAt)) : 0
      const result = { kind: dayObj.kind, durationMs, start: next.sim.snap || end, end }
      if (dayObj.kind === 'setup') {
        const { goal } = simFunds(next)
        Object.assign(result, {
          goalSet: !!goal?.goal, goalAmount: goal?.goal?.amount || 0, goalDue: goal?.goal?.due || '',
          autoOn: !!goal?.autoPull?.active, autoAmount: goal?.autoPull?.amount || 0, autoFreq: goal?.autoPull?.freq || '',
          autoDay: goal?.autoPull?.day || 0, autoFrom: goal?.autoPull?.from || '', autoRemind: !!goal?.autoPull?.remind,
        })
      }
      next = { ...next, sim: { ...next.sim, results: { ...(next.sim.results || {}), [cur]: result } } }
      next = log(next, 'sim_day_done', { day: cur, kind: dayObj.kind, durationMs, ...end })

      if (cur >= SIM_TOTAL_DAYS) {
        next = { ...next, sim: { ...next.sim, completed: true, cardOpen: false, lastBackout: null, runUntil: null } }
        return log(next, 'sim_completed', { day: SIM_TOTAL_DAYS, scriptId: next.sim.scriptId, runOrder: next.sim.runOrder })
      }
      return startTask(next, cur + 1)
    }

    case 'PARTICIPANT':
      return { ...s, participant: a.id }
    case 'CELEBRATE_DONE':
      return { ...s, celebrate: null }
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
      let out = { ...s, quys: [q, ...s.quys] }
      const simSetup = s.sim?.active && s.sim.started && !s.sim.completed && !s.sim.goalQuyId && getSimDay(s.sim.scriptId, s.sim.day)?.kind === 'setup'
      if (simSetup) out = { ...out, sim: { ...out.sim, goalQuyId: a.id } }
      return log(out, 'quy_created', { quyType: a.qtype, art: a.art, nameLen: a.name.length, ...(simSetup ? { simGoalQuy: true } : {}) })
    }

    case 'SET_GOAL': {
      const next = mapQuy(s, a.id, (q) => ({
        ...q,
        goal: a.goal,
        category: categoryFor(s.variant, a.goal, q.category),
        ...(s.variant === 'A' ? {
          streak: q.streak
            ? { ...q.streak, cycleTarget: q.autoPull?.active ? q.streak.cycleTarget : periodTargetFor(a.goal, q.balance) }
            : defaultStreakForGoal(a.goal, q.balance),
        } : {}),
        activity: [act('goal', { text: a.goal.name }), ...q.activity],
      }))
      return log({ ...next, toast: 'Đặt mục tiêu thành công' }, 'goal_set', { quyId: a.id, amount: a.goal.amount, due: a.goal.due })
    }

    case 'GOP': {
      const from = a.from || 'wallet' // Tự động góp can take money from Ví MoMo, the linked bank or Túi Thần Tài
      const s0 = { ...s, ttt: s.ttt ?? START_TTT, bank: s.bank ?? START_BANK }
      if (a.amount > sourceBalance(s0, from)) return { ...s, toast: `Số dư ${sourceLabel(from)} không đủ` }
      let toastText = 'Góp quỹ thành công'
      const next = mapQuy(s, a.id, (q) => {
        const nextBal = q.balance + a.amount
        const nextRef = q.balance === 0 ? nextBal : Math.max(q.refBalance || 0, nextBal)
        let nextStreak = q.streak
        if (s.variant === 'A' && q.goal && !q.streakOff) {
          const st = hydrateStreak(q, 'A')
          const nextPaid = (st.cyclePaid || 0) + a.amount
          let nextStage = st.stage
          let nextCount = st.streakCount
          if (nextPaid >= st.cycleTarget) {
            if (st.stage !== 'win') {
              nextCount = (st.baseStreak ?? st.streakCount) + 1
            }
            nextStage = 'win'
            toastText = `Góp đủ rồi · Chuỗi lên ${nextCount} 🔥`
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
          tx: [{ id: uid(), at: nowISO(), kind: 'in', amount: a.amount, note: a.note || `Góp quỹ từ ${sourceLabel(from)}`, by: USER.name }, ...q.tx],
          activity: [act('in', { amount: a.amount, auto: a.source === 'auto', from }), ...q.activity],
        }
      })
      const paid = from === 'ttt' ? { ttt: s0.ttt - a.amount } : from === 'bank' ? { bank: s0.bank - a.amount } : { wallet: s.wallet - a.amount }
      let out = log({ ...next, ...paid, toast: toastText }, 'contribute', { quyId: a.id, amount: a.amount, from, source: a.source || 'manual', ...(s.sim?.active ? { role: fundRole(s, a.id) } : {}) })
      // Version A: paced feedback. Big celebration only for moments that matter (goal reached, first period,
      // streak milestones 3/5/10…); other progress gets a small speech bubble from the mascot (no habituation).
      if (s.variant === 'A') {
        const before = s.quys.find((x) => x.id === a.id)
        const after = out.quys.find((x) => x.id === a.id)
        const money = (n) => n.toLocaleString('vi-VN').replace(/,/g, '.') + 'đ'
        const pctOf = (q) => (q.goal ? Math.floor((q.balance / q.goal.amount) * 100) : 0)
        const crossed = [75, 50, 25].find((m) => before?.goal && pctOf(before) < m && pctOf(after) >= m)
        const newWin = after?.streak?.stage === 'win' && before?.streak?.stage !== 'win'
        if (before?.goal && before.balance < before.goal.amount && after.balance >= after.goal.amount) {
          out = { ...out, toast: null, celebrate: { pose: 'cheer', title: `Đủ mục tiêu ${after.goal.name}!`, sub: `${after.name} đã có ${money(after.balance)}` } }
        } else if (newWin && STREAK_MILESTONES.includes(after.streak.streakCount)) {
          out = { ...out, toast: null, celebrate: { pose: 'jump', title: `Chuỗi lên ${after.streak.streakCount}!`, sub: `Bạn đã góp đủ ${after.streak.streakCount} lần liên tiếp 🔥` } }
        } else if (newWin) {
          out = { ...out, toast: 'Góp quỹ thành công', nudge: { quyId: a.id, text: `Chuỗi lên ${after.streak.streakCount} 🔥` } }
        } else if (crossed) {
          out = { ...out, nudge: { quyId: a.id, text: `Được ${crossed}% mục tiêu rồi! 🎉` } }
        }
      }
      if (a.source === 'streak' || a.source === 'widget') {
        out = log(out, 'streak_quick_contribute', { quyId: a.id, amount: a.amount, source: a.source })
      }
      return out
    }

    case 'ACTIVATE_FREEZE':
    case 'STREAK_FREEZE': {
      if (s.variant !== 'A') return s
      const q0 = s.quys.find((q) => q.id === a.id)
      if (!q0 || !q0.goal || q0.streakOff) return s
      const st0 = hydrateStreak(q0, 'A')
      if (st0.stage === 'freeze') return { ...s, toast: 'Chuỗi đang được bảo vệ rồi' }
      // the period is already paid in full: nothing to protect, keep the protection for later
      if (st0.stage === 'win' || (st0.cyclePaid || 0) >= st0.cycleTarget) {
        return log({ ...s, toast: 'Lần này bạn đã góp đủ, chuỗi đã an toàn. Lượt bảo vệ được giữ lại cho lần sau.' }, 'streak_protect_not_needed', { quyId: a.id, source: a.source || 'detail' })
      }
      if (st0.freezeAvailable <= 0) {
        return { ...s, toast: 'Bạn đã dùng hết lượt bảo vệ chuỗi' }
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
        { ...next, toast: `🛡️ Đã bảo vệ chuỗi ${st0.baseStreak ?? st0.streakCount}` },
        'streak_freeze_activated',
        { quyId: a.id, streakCount: st0.baseStreak ?? st0.streakCount, shortfall, source: a.source || 'detail' },
      )
    }

    // Tiện ích → "Tắt chuỗi" / "Bật chuỗi" (version A, savings Quỹ). Off hides every streak element of that Quỹ and stops
    // counting; the streak is kept as it was and comes back unchanged when turned on again.
    // Low-balance pop-up tick box "Không hiện lại thông báo này": turns that Quỹ's alert off (Tiện ích → Cảnh báo số dư
    // turns it back on). The rest of its rule is kept.
    case 'LOW_WARN_OFF': { if (s.variant !== 'A') return s
      const q0 = s.quys.find((x) => x.id === a.id)
      const next = mapQuy(s, a.id, (q) => ({ ...q, lowAlert: { ...(q.lowAlert || {}), on: false } }))
      return log({ ...next, toast: `Đã tắt cảnh báo số dư${q0 ? ` cho quỹ ${q0.name}` : ''} · bật lại trong Tiện ích` },
        'low_balance_dont_show_again', { quyId: a.id, choice: a.choice }) }
    // Tiện ích → "Cảnh báo số dư" (version A): on/off plus the rule (see alertRule in BudgetGuard.jsx).
    case 'LOW_ALERT_SET': { if (s.variant !== 'A') return s
      const r = a.rule || {}
      const mode = ['default', 'pctBase', 'pctCurrent', 'amount'].includes(r.mode) ? r.mode : 'default'
      const pct = Math.max(1, Math.min(100, Math.round(Number(r.pct) || 0))) || 20
      const base = Math.max(0, Math.round(Number(r.base) || 0))
      const amount = Math.max(0, Math.round(Number(r.amount) || 0))
      const rule = { on: !!r.on, mode, pct: mode === 'default' ? 20 : pct, base: mode === 'pctBase' ? base : 0,
        amount: mode === 'amount' ? amount : 0, custom: mode !== 'default' }
      const next = mapQuy(s, a.id, (q) => ({ ...q, lowAlert: rule }))
      return log({ ...next, toast: rule.on ? 'Đã lưu cảnh báo số dư' : 'Đã tắt cảnh báo số dư' },
        'low_alert_saved', { quyId: a.id, ...rule, source: a.source || 'tienich' }) }
    case 'STREAK_TOGGLE': {
      if (s.variant !== 'A') return s
      const on = !!a.on
      const next = mapQuy(s, a.id, (q) => ({ ...q, streakOff: !on, activity: [act(on ? 'streak_on' : 'streak_off'), ...q.activity] }))
      return log({ ...next, toast: on ? 'Đã bật lại chuỗi góp' : 'Đã tắt chuỗi · bật lại bất cứ lúc nào trong Tiện ích' }, on ? 'streak_turned_on' : 'streak_turned_off', { quyId: a.id })
    }

    case 'SET_STREAK_STAGE': {
      if (s.variant !== 'A') return s
      if (s.sim?.active && s.sim.started && !s.sim.completed) return s // demo control: it rewrites balances, so not during a test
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

    // ---- Tự động góp (version A): scheduled wallet → Quỹ transfers. See src/lib/autopull.js
    case 'AUTO_PULL_SAVE': {
      if (s.variant !== 'A') return s
      const q0 = s.quys.find((q) => q.id === a.id)
      const isNew = !q0?.autoPull
      const sched = { ...a.schedule, active: true, nextRun: firstRun(a.schedule), runs: q0?.autoPull?.runs || 0, createdAt: q0?.autoPull?.createdAt || nowISO() }
      const next = mapQuy(s, a.id, (q) => ({
        ...q,
        autoPull: sched,
        // one plan number: with Tự động góp on, one period = one scheduled transfer
        ...(q.streak ? { streak: { ...q.streak, cycleTarget: sched.amount } } : {}),
        activity: isNew ? [act('auto_on', { amount: sched.amount }), ...q.activity] : q.activity,
      }))
      // first time: show the "plan ready" moment instead of a toast (see components/AutoSheets.jsx)
      return log({ ...unpause(next), toast: isNew ? null : 'Đã lưu thay đổi', planReady: isNew ? { quyId: a.id } : s.planReady },
        isNew ? 'auto_pull_created' : 'auto_pull_updated',
        { quyId: a.id, amount: sched.amount, freq: sched.freq, day: sched.day, untilGoal: !!sched.untilGoal, remind: !!sched.remind, from: sched.from || 'wallet' })
    }
    case 'PLAN_READY_DONE':
      return { ...s, planReady: null }
    case 'NUDGE_DONE':
      return { ...s, nudge: null }
    case 'AUTO_PULL_PAUSE': {
      const q0 = s.quys.find((q) => q.id === a.id)
      if (!q0?.autoPull) return s
      const active = !q0.autoPull.active
      const next = mapQuy(s, a.id, (q) => ({ ...q, autoPull: { ...q.autoPull, active, nextRun: active ? firstRun(q.autoPull) : q.autoPull.nextRun } }))
      return log({ ...unpause(next), toast: active ? 'Đã tiếp tục tự động góp' : 'Đã tạm dừng tự động góp' }, active ? 'auto_pull_resumed' : 'auto_pull_paused', { quyId: a.id })
    }
    case 'AUTO_PULL_SKIP_NEXT': { // skip one transfer for one Quỹ (tight month); the streak is protected by a Freeze
      const q0 = s.quys.find((q) => q.id === a.id)
      if (!q0?.autoPull?.active) return s
      const skippedRun = q0.autoPull.nextRun
      const { state: out, note } = skipPeriod(s, a.id, 'auto_skip_next')
      const next = mapQuy(out, a.id, (q) => ({ ...q, autoPull: { ...q.autoPull, nextRun: followingRun(q.autoPull, skippedRun) } }))
      const nextRun = next.quys.find((q) => q.id === a.id).autoPull.nextRun
      return log({ ...next, toast: `Đã bỏ qua lần ${dmy(skippedRun)} · lần tới ${dmy(nextRun)}${note}` }, 'auto_pull_skipped', { quyId: a.id, skipped: skippedRun, nextRun, streakNote: note })
    }
    case 'AUTO_PULL_DELETE': {
      const next = mapQuy(s, a.id, (q) => { const { autoPull, ...rest } = q; return rest })
      return log({ ...unpause(next), toast: 'Đã tắt tự động góp' }, 'auto_pull_deleted', { quyId: a.id })
    }
    case 'AUTO_NOTICE_DISMISS':
      if (s.sim?.runUntil && s.autoNotice) {
        return log({ ...s, autoNotice: null, sim: { ...s.sim, runsPaused: true } }, 'auto_notice_closed', { date: s.autoNotice.date })
      }
      return { ...s, autoNotice: null }
    case 'AUTO_PULL_SKIP_DUE': { // "Bỏ qua lần này" from the heads-up: skip every transfer due that day
      const n = s.autoNotice
      if (!n) return s
      let out = { ...s, autoNotice: null }
      let notes = ''
      for (const it of n.items) {
        const r = skipPeriod(out, it.quyId, 'auto_skip_notice')
        out = mapQuy(r.state, it.quyId, (q) => ({ ...q, autoPull: { ...q.autoPull, nextRun: followingRun(q.autoPull, n.date) } }))
        notes = notes || r.note
      }
      return log({ ...out, toast: `Đã bỏ qua lần ${dmy(n.date)}${notes}` }, 'auto_pull_skipped', { date: n.date, count: n.items.length, source: 'notice' })
    }
    case 'AUTO_PULL_RUN_NEXT': { // demo: jump to the next scheduled date and run every schedule due that day
      // in a tester test only the story's clock (SimOverlay) and the heads-up's own button run a transfer
      if (s.sim?.active && s.sim.started && !s.sim.completed && a.source !== 'sim' && !a.confirmed) return s
      const due = s.quys.filter((q) => q.autoPull?.active).map((q) => q.autoPull.nextRun).sort()[0]
      if (!due) return { ...s, toast: 'Chưa có lịch tự động góp nào đang bật' }
      const dueQuys = s.quys.filter((x) => x.autoPull?.active && x.autoPull.nextRun === due)
      const amountFor = (q) => {
        const left = q.goal ? Math.max(0, q.goal.amount - q.balance) : Infinity
        return q.autoPull.untilGoal ? Math.min(q.autoPull.amount, left) : q.autoPull.amount
      }
      // Trust: when "Nhắc trước 1 ngày" is on, show the heads-up first (the user can still skip this time)
      if (!a.confirmed && dueQuys.some((q) => q.autoPull.remind)) {
        const items = dueQuys.map((q) => ({ quyId: q.id, name: q.name, emoji: q.goal?.emoji || '💰', amount: amountFor(q), from: q.autoPull.from || 'wallet' }))
        const total = items.reduce((t, it) => t + it.amount, 0)
        return log({ ...s, autoNotice: { date: due, items, total } }, 'auto_pull_notice_shown', { date: due, count: items.length, total })
      }
      let out = { ...s, autoNotice: null }
      let done = 0, total = 0, skipped = 0
      let firstRunQuy = null
      let skipNote = ''
      let skipFrom = ''
      for (const q of dueQuys) {
        // a new scheduled transfer starts a new period when the last one is finished (or frozen)
        out = mapQuy(out, q.id, (x) => (x.streak && (x.streak.stage === 'win' || x.streak.stage === 'freeze') ? { ...x, streak: rollPeriod(x.streak) } : x))
        const cur = out.quys.find((x) => x.id === q.id)
        const amount = amountFor(cur)
        const from = cur.autoPull.from || 'wallet'
        const avail = sourceBalance({ ...out, ttt: out.ttt ?? START_TTT, bank: out.bank ?? START_BANK }, from)
        const ran = amount > 0 && amount <= avail
        if (ran) {
          out = reducer(out, { type: 'GOP', id: q.id, amount, from, source: 'auto', note: `Tự động góp theo lịch từ ${sourceLabel(from)} (${dmy(due)})` })
          done++; total += amount
          if (!(cur.autoPull.runs > 0) && !firstRunQuy) firstRunQuy = { name: cur.name, amount }
        } else if (amount > 0) {
          skipped++
          skipFrom = skipFrom || sourceLabel(from)
          out = mapQuy(out, q.id, (x) => ({ ...x, activity: [act('auto_skip', { amount, from }), ...x.activity] }))
          const r = skipPeriod(out, q.id, 'auto_wallet_short')
          out = r.state
          skipNote = skipNote || r.note
        }
        out = mapQuy(out, q.id, (x) => {
          const reached = x.autoPull.untilGoal && x.goal && x.balance >= x.goal.amount
          return { ...x, autoPull: { ...x.autoPull, runs: (x.autoPull.runs || 0) + (ran ? 1 : 0), nextRun: followingRun(x.autoPull, due), active: reached ? false : x.autoPull.active, doneAt: reached ? due : x.autoPull.doneAt } }
        })
      }
      const money = (n) => n.toLocaleString('vi-VN').replace(/,/g, '.') + 'đ'
      const toast = skipped
        ? `${dmy(due)}: đã góp ${done} quỹ, bỏ qua ${skipped} quỹ vì ${skipFrom || 'nguồn tiền'} không đủ${skipNote}`
        : `${dmy(due)}: đã tự động góp ${money(total)} vào ${done} quỹ`
      // Celebrate only moments that matter: the very first automatic transfer (it works, nothing to do) —
      // goal and streak milestones are celebrated inside GOP. Routine runs get a quiet toast.
      // the trust moment ("it works, you don't need to remember") wins over a streak celebration in the same run;
      // only reaching the goal itself is bigger
      if (firstRunQuy && out.celebrate?.pose !== 'cheer') {
        out = { ...out, celebrate: { icon: '🔁', title: 'Lần tự động góp đầu tiên!', sub: `${money(firstRunQuy.amount)} đã vào ${firstRunQuy.name}. Từ giờ bạn không cần nhớ nữa.` } }
      }
      return log({ ...out, toast: out.celebrate && !skipped ? null : toast }, 'auto_pull_run', { date: due, count: done, total, skipped })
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
        { ...next, wallet: nextWallet, toast: a.silentToast ? null : meta.toast },
        'money_out',
        { quyId: a.id, isGoalFund: !!q0.goal, amount: a.amount, dest, note: a.note || '', remainPct, ...(s.sim?.active ? { role: fundRole(s, a.id), checkout: !!a.checkout } : {}) },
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
  const simParam = SIM_URL
  const runParam = Math.max(1, Number(qs.get('run') || 1) || 1)
  const shouldReset = qs.has('reset')

  // A tester who reloads or comes back to the test link continues where they were (until they sent the questions).
  // ?reset starts a new tester on the same device.
  const saved = simParam && !shouldReset ? load() : null
  // On /1 and /2 a tester who sent the first version's questions also resumes (on the "next version" screen).
  const resume = !!(saved && saved.sim?.active && saved.sim.started
    && (!saved.sim.survey?.submittedAt || (PAIR_ORDER && (saved.sim.runOrder || 1) < 2)))
  const firstVariant = PAIR_ORDER ? PAIR_ORDER[0] : vParam === 'B' ? 'B' : 'A'

  let st = resume
    ? saved
    : shouldReset || simParam
      ? seed(firstVariant, { simActive: simParam, runOrder: runParam })
      : load()
  if (!resume && !LOCKED_VARIANT && !PAIR_ORDER && (vParam === 'A' || vParam === 'B') && st.variant !== vParam) {
    st = {
      ...seed(vParam, { simActive: simParam || !!st.sim?.active, runOrder: runParam }),
      participant: st.participant,
      events: st.events,
    }
  }
  if (pidParam) st = { ...st, participant: pidParam }
  if (resume) st = log(st, 'sim_resumed', { day: st.sim.day, completed: !!st.sim.completed })

  // Record session_start on fresh boot
  if (st.events.filter((e) => e.session === st.session).length === 0) {
    st = log(st, 'session_start', { simMode: !!st.sim?.active, scriptId: st.sim?.scriptId || 'S1', runOrder: st.sim?.runOrder || 1 })
  }

  if (shouldReset && typeof history !== 'undefined' && history.replaceState) {
    qs.delete('reset')
    const clean = `${location.pathname}${qs.toString() ? '?' + qs.toString() : ''}${location.hash}`
    history.replaceState(null, '', clean)
  }
  return st
}

// While a test runs, todayISO() follows the story's date (sim.date); otherwise the real date.
function syncClock(st) {
  setSimToday(st?.sim?.active && st.sim.started && !st.sim.completed ? st.sim.date : null)
  return st
}
const rootReducer = (s, a) => syncClock(reducer(s, a))

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(rootReducer, undefined, () => syncClock(initState()))
  const latestStateRef = useRef(state)
  latestStateRef.current = state

  useEffect(() => {
    try { getStorage().setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ }
  }, [state])

  // Debounced live session snapshot flush (captures partial sessions even if cut midway)
  useEffect(() => {
    const t = setTimeout(() => {
      const summary = buildSessionSummary(latestStateRef.current)
      if (summary.eventCount > 0 || summary.simMode) {
        flushSessionSnapshot(summary, { beacon: false })
      }
    }, 1200)
    return () => clearTimeout(t)
  }, [state.events.length, state.sim?.day, state.sim?.completed, state.sim?.choices, state.participant])

  // Guaranteed flush on tab close / phone screen lock / page navigation (partial session recovery)
  useEffect(() => {
    const onExit = () => {
      const s = latestStateRef.current
      const status = s.sim?.completed ? 'completed' : 'abandoned'
      const summary = buildSessionSummary(s, status)
      if (summary.eventCount > 0 || summary.simMode) {
        flushSessionSnapshot(summary, { beacon: true })
      }
    }
    const onVisChange = () => {
      if (document.visibilityState === 'hidden') onExit()
    }
    window.addEventListener('pagehide', onExit)
    window.addEventListener('beforeunload', onExit)
    document.addEventListener('visibilitychange', onVisChange)
    return () => {
      window.removeEventListener('pagehide', onExit)
      window.removeEventListener('beforeunload', onExit)
      document.removeEventListener('visibilitychange', onVisChange)
    }
  }, [])

  useEffect(() => {
    if (!state.toast) return
    const t = setTimeout(() => dispatch({ type: 'TOAST', text: null }), 2200)
    return () => clearTimeout(t)
  }, [state.toast])

  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>
}

export const useStore = () => useContext(Ctx)

export const notYet = (dispatch, feature) => {
  dispatch({ type: 'LOG', name: 'tap_not_simulated', props: { feature } })
  dispatch({ type: 'TOAST', text: `${feature}: chưa có trong bản mẫu` })
}