import React, { createContext, useContext, useEffect, useReducer, useRef } from 'react'
import { USER, START_WALLET, START_TTT, START_BANK, SEED_QUYS, SEED_QUYS_A } from './config.js'
import { firstRun, followingRun, sourceLabel, sourceBalance } from './autopull.js'
import { SIM_START_WALLET, SIM_CYCLE_TARGET, SIM_TOTAL_DAYS, getSimScript, getSimDay, scriptForVariant } from './sim.js'
import { buildSessionSummary, flushSessionSnapshot } from './tracker.js'

// ---------------------------------------------------------------------------
// App state for the MoMo-look prototype. Everything is simulated locally.
// `variant`: 'A' = MVP with BudgetGuard + Clean Receipt + Cycle Streak & iOS Widget Preview;
//            'B' = today's Quỹ (faithful control in A/B user tests).
// `refBalance`: cycle high-water mark so 20% threshold stays anchored across
//            multiple sequential withdrawals.
// `sim`: opt-in 7-day tight-budget A/B testing simulation (?sim=1).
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
  const now = new Date()
  const [y, m] = goal.due.split('-').map(Number)
  const months = Math.max(1, (y - now.getFullYear()) * 12 + (m - 1 - now.getMonth()))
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

function seedQuy(q, variant, simActive = false, scriptId = 'S1') {
  const created = new Date(Date.now() - (q.daysAgo || 0) * 86_400_000).toISOString()
  const id = uid()
  let name = q.name
  let bal = q.balance || 0
  let goal = q.goal || null
  let streakSeed = q.streak
  let isSimGoal = false

  // In simulation mode, both Quỹ start at 0đ while 1.000.000đ weekly salary sits in Ví MoMo for Day 1 split.
  if (simActive) {
    bal = 0
    if (q.name.includes('Đà Lạt')) {
      const sc = getSimScript(scriptId)
      isSimGoal = true
      name = sc.goalFundName
      goal = { name: sc.goalName, emoji: sc.goalEmoji, amount: sc.goalAmount, due: '2027-01-15' }
      if (variant === 'A') {
        streakSeed = {
          ...(q.streak || {}),
          streakCount: 6,
          baseStreak: 6,
          cycleNumber: 7,
          cycleTarget: SIM_CYCLE_TARGET,
          cyclePaid: 0,
          baseBalance: 0,
          freezeAvailable: 1,
          stage: 'start',
          theme: sc.goalTheme || 'dalat',
          widgetPinned: '4x2',
        }
      }
    }
  }

  const base = {
    id, name, desc: q.desc || '', type: q.type, art: q.art,
    balance: bal, refBalance: bal, goal, isSimGoal,
    category: categoryFor(variant, goal, q.category),
    members: q.members || [USER], role: 'Chủ quỹ', createdAt: created,
    tx: bal ? [{ id: uid(), at: created, kind: 'in', amount: bal, note: 'Góp quỹ', by: USER.name }] : [],
    activity: [{ id: uid(), at: created, kind: 'created', by: USER.name, likes: 0, liked: false }],
  }
  if (variant === 'A' && goal) {
    base.streak = hydrateStreak({ ...base, streak: streakSeed }, 'A')
  }
  return base
}

function emptySim(active = false, scriptId = 'S1', runOrder = 1) {
  return {
    active,
    started: false,
    scriptId: scriptId === 'S2' ? 'S2' : 'S1',
    runOrder: runOrder || 1,
    day: 1,
    cardOpen: false,
    completed: false,
    choices: {},
    day1Alloc: null,
    lastBackout: null,
    flashSaleOutcome: '',
    survey: null, // { q1..q5: 1–10, comment, submittedAt } after the end-of-test questions
  }
}

export function seed(v = 'A', { simActive = false, runOrder = 1 } = {}) {
  const variant = pickVariant(v)
  const scriptId = scriptForVariant(variant)
  const rawSrc = variant === 'A' ? SEED_QUYS_A : SEED_QUYS
  // In simulation mode, strictly keep 2 Quỹ (both start at 0đ; 1.000.000đ in Ví MoMo for Day 1 allocation)
  const src = simActive
    ? rawSrc.filter((q) => !q.goal || q.name.includes('Đà Lạt'))
    : rawSrc
  const now = nowISO()
  return {
    variant,
    participant: '',
    session: uid(),
    pairId: uid(), // links one tester's two runs (kept by SIM_START_NEXT_RUN)
    sessionStartedAt: now,
    wallet: simActive ? SIM_START_WALLET : START_WALLET,
    ttt: START_TTT,
    bank: START_BANK,
    quys: src.map((q) => seedQuy(q, variant, simActive, scriptId)),
    sim: emptySim(simActive, scriptId, runOrder),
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
        sim: { ...emptySim(false), ...(parsed.sim || {}) },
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

function reducer(s, a) {
  switch (a.type) {
    case 'RESET': {
      finalizeCurrentSession(s)
      const simActive = a.simActive !== undefined ? a.simActive : !!s.sim?.active
      const v = PAIR_ORDER ? PAIR_ORDER[0] : s.variant // on /1 and /2 a new tester starts with the link's first version
      const scriptId = scriptForVariant(v)
      const runOrder = a.runOrder || 1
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
      const scriptId = scriptForVariant(v)
      const runOrder = s.sim?.runOrder || 1
      const next = { ...seed(v, { simActive, runOrder }), participant: s.participant, events: s.events }
      return log(next, 'variant_switch', { to: v, simMode: simActive, scriptId, runOrder })
    }
    case 'SIM_TOGGLE_MODE': {
      const nextActive = a.active !== undefined ? !!a.active : !s.sim?.active
      finalizeCurrentSession(s)
      const scriptId = scriptForVariant(s.variant)
      const next = { ...seed(s.variant, { simActive: nextActive, runOrder: 1 }), participant: s.participant, events: s.events }
      return log(next, 'session_start', { simMode: nextActive, scriptId, runOrder: 1 })
    }
    case 'SIM_BEGIN': {
      const pid = a.pid !== undefined ? a.pid : (s.participant || '')
      const scriptId = scriptForVariant(s.variant)
      const runOrder = s.sim?.runOrder || 1
      const base = scriptId !== s.sim?.scriptId
        ? { ...seed(s.variant, { simActive: true, runOrder }), events: s.events }
        : s
      const next = {
        ...base,
        participant: pid,
        sessionStartedAt: nowISO(),
        sim: {
          ...base.sim,
          active: true,
          started: true,
          scriptId,
          runOrder,
          day: 1,
          cardOpen: true,
          completed: false,
          choices: {},
          flashSaleOutcome: '',
        },
      }
      return log(next, 'sim_start', { scriptId, runOrder })
    }
    case 'SIM_START_NEXT_RUN': {
      finalizeCurrentSession(s)
      const nextVariant = pickVariant(s.variant === 'A' ? 'B' : 'A')
      const nextScript = scriptForVariant(nextVariant)
      const nextRunOrder = (s.sim?.runOrder || 1) + 1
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
      return log(next, 'sim_start', { scriptId: nextScript, runOrder: nextRunOrder, pairedFrom: s.variant })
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
    case 'SIM_FLASH_OUTCOME': {
      if (!s.sim?.active || s.sim.flashSaleOutcome) return s
      let next = log({ ...s, sim: { ...s.sim, flashSaleOutcome: a.outcome } }, 'flash_sale_outcome', { outcome: a.outcome })
      if (a.advance) {
        const nextDay = Math.min(SIM_TOTAL_DAYS, (next.sim.day || 4) + 1)
        next = { ...next, sim: { ...next.sim, day: nextDay, cardOpen: true, lastBackout: null } }
        next = log(next, 'sim_day_start', { day: nextDay, scriptId: next.sim.scriptId })
      }
      return next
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
        ? `⚡ Đã chia tự động · Lên chuỗi ${hitWinStreak} tuần 🔥!`
        : `⚡ Đã chia tự động vào ${items.length} quỹ!`
      let out = log(
        { ...s, quys: nextQuys, wallet: nextWallet, toast: toastText },
        'auto_split_used',
        { preset: a.preset || 'custom', source: a.source || 'day1_card', quyCount: items.length, total },
      )
      if (out.sim?.active && out.sim.started && !out.sim.completed && getSimDay(out.sim.scriptId, out.sim.day)?.kind === 'allocate' && nextWallet === 0) {
        const spendQ = out.quys.find((q) => !q.goal) || out.quys[0]
        const saveQ = out.quys.find((q) => q.goal && q.isSimGoal) || out.quys.find((q) => q.goal)
        const alloc = { spending: spendQ?.balance || 0, saving: saveQ?.balance || 0 }
        out = {
          ...out,
          toast: hitWinStreak
            ? `⚡ Đã chia xong · Lên chuỗi ${hitWinStreak} tuần 🔥!`
            : '⚡ Đã chia xong lương tuần! Sang Ngày 2 ›',
          sim: { ...out.sim, day1Alloc: alloc, day: 2, cardOpen: true },
        }
        out = log(out, 'day1_allocated', { ...alloc, method: 'auto_split', preset: a.preset || 'custom' })
        out = log(out, 'sim_day_start', { day: 2, scriptId: out.sim.scriptId })
      }
      return out
    }
    case 'SIM_COMPLETE_DAY':
    case 'SIM_NEXT_DAY': {
      if (!s.sim?.active) return s
      const cur = a.day || s.sim.day || 1
      let next = s

      if (a.choice) {
        const nextChoices = { ...(next.sim.choices || {}), [cur]: a.choice }
        next = { ...next, sim: { ...next.sim, choices: nextChoices } }
        next = log(next, 'sim_choice_selected', {
          day: cur,
          rank: a.choice.rank,
          tier: a.choice.tier,
          amount: a.choice.amount,
          label: a.choice.label,
        })
        const prev = s.sim.lastBackout
        if (prev && prev.day === cur && a.choice.amount < prev.amount) {
          next = log(next, 'choice_downgraded', {
            day: cur,
            fromAmount: prev.amount,
            toAmount: a.choice.amount,
            fromRank: prev.rank,
            toRank: a.choice.rank,
            afterAlert: !!prev.afterAlert,
          })
        }
      }

      if (cur >= SIM_TOTAL_DAYS) {
        next = { ...next, sim: { ...next.sim, completed: true, cardOpen: false, lastBackout: null } }
        return log(next, 'sim_completed', { day: SIM_TOTAL_DAYS, scriptId: next.sim.scriptId, runOrder: next.sim.runOrder })
      }

      const nextDay = cur + 1
      let quys = next.quys
      if (nextDay === SIM_TOTAL_DAYS && next.variant === 'A') {
        quys = next.quys.map((q) => {
          if (!q.goal || !q.isSimGoal) return q
          const st = hydrateStreak(q, 'A')
          if (st.stage === 'win' || st.stage === 'freeze') return q
          return { ...q, streak: { ...st, stage: 'urgent' } }
        })
      }
      next = {
        ...next,
        quys,
        sim: { ...next.sim, day: nextDay, cardOpen: true, lastBackout: null },
      }
      return log(next, 'sim_day_start', { day: nextDay, scriptId: next.sim.scriptId })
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
      return log({ ...s, quys: [q, ...s.quys] }, 'quy_created', { quyType: a.qtype, art: a.art, nameLen: a.name.length })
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
      let out = log({ ...next, ...paid, toast: toastText }, 'contribute', { quyId: a.id, amount: a.amount, from })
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
      // Only auto-advance if the active task is an 'allocate' task (not used in pre-funded MVP 2)
      if (out.sim?.active && out.sim.started && !out.sim.completed && getSimDay(out.sim.scriptId, out.sim.day)?.kind === 'allocate' && nextWallet === 0) {
        const spendQ = out.quys.find((q) => !q.goal) || out.quys[0]
        const saveQ = out.quys.find((q) => q.goal && q.isSimGoal) || out.quys.find((q) => q.goal)
        const alloc = { spending: spendQ?.balance || 0, saving: saveQ?.balance || 0 }
        out = {
          ...out,
          toast: 'Đã chia xong lương tuần! Sang Ngày 2 ›',
          sim: { ...out.sim, day1Alloc: alloc, day: 2, cardOpen: true },
        }
        out = log(out, 'day1_allocated', alloc)
        out = log(out, 'sim_day_start', { day: 2, scriptId: out.sim.scriptId })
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
      return log({ ...next, toast: isNew ? null : 'Đã lưu thay đổi', planReady: isNew ? { quyId: a.id } : s.planReady },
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
      return log({ ...next, toast: active ? 'Đã tiếp tục tự động góp' : 'Đã tạm dừng tự động góp' }, active ? 'auto_pull_resumed' : 'auto_pull_paused', { quyId: a.id })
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
      return log({ ...next, toast: 'Đã tắt tự động góp' }, 'auto_pull_deleted', { quyId: a.id })
    }
    case 'AUTO_NOTICE_DISMISS':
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
      let nextSim = s.sim
      if (s.sim?.active && getSimDay(s.sim.scriptId, s.sim.day)?.kind === 'flash_sale' && !s.sim.flashSaleOutcome) {
        nextSim = { ...s.sim, flashSaleOutcome: a.afterAlert ? 'bought_after_alert' : 'bought_no_alert' }
      }
      return log(
        { ...next, sim: nextSim, wallet: nextWallet, toast: a.silentToast ? null : meta.toast },
        'money_out',
        { quyId: a.id, isGoalFund: !!q0.goal, amount: a.amount, dest, note: a.note || '', remainPct },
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

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, initState)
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