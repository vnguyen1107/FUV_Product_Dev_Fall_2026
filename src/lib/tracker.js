// Per-session automated telemetry engine.
// - Tracks 1 live summary per session (handles mid-session drop-offs cleanly).
// - Captures the tester test's outcomes (sim.js): setup of the goal Quỹ, each payday, leaks, the due date, Tự động góp, streak, UI speed.
// - Persists locally in localStorage ('quy-momo-sessions-v1') and auto-syncs to an endpoint (see resolveTelemetryEndpoint):
//   ?endpoint=… > window.__TELEMETRY_URL__ > VITE_TELEMETRY_URL > Convex (VITE_CONVEX_URL, set by the Vercel build) > /api/sessions.
// - Only sessions where the tester saw the recording notice are sent: the 7-day simulation (?sim=1, start screen) or a
//   session with a tester ID typed in the demo panel. Everything else stays in this browser only.

import { SURVEY_QUESTIONS, SIM_DESIGN, SIM_GOAL_AMOUNT, SIM_SEED_QUYS, simFunds, simBalances } from './sim.js'

const ARCHIVE_KEY = 'quy-momo-sessions-v1'

function pairOrderFromPath() {
  try { const m = window.location.pathname.match(/^\/([12])\/?$/); return m ? (m[1] === '1' ? 'BA' : 'AB') : '' } catch { return '' }
}

export function resolveTelemetryEndpoint() {
  try {
    const qs = new URLSearchParams(window.location.search)
    const fromQs = qs.get('endpoint')?.trim()
    if (fromQs) return fromQs
    if (typeof window !== 'undefined' && window.__TELEMETRY_URL__) {
      return String(window.__TELEMETRY_URL__).trim()
    }
    const envUrl = import.meta.env.VITE_TELEMETRY_URL
    if (envUrl) return String(envUrl).trim()
    // Hosted on Vercel: `npx convex deploy` sets VITE_CONVEX_URL (https://x.convex.cloud); HTTP routes live on .convex.site
    const convexUrl = import.meta.env.VITE_CONVEX_URL
    if (convexUrl) return String(convexUrl).trim().replace(/\/+$/, '').replace(/\.convex\.cloud$/, '.convex.site') + '/sessions'
    if (typeof window !== 'undefined' && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
      const port = window.location.port
      if (port !== '5173' && port !== '4173') {
        return '/api/sessions'
      }
    }
  } catch { /* ignore */ }
  return ''
}

function median(nums) {
  if (!nums.length) return 0
  const sorted = [...nums].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2)
}

export function buildSessionSummary(state, overrideStatus = null) {
  const sessionId = state.session
  const sessionEvents = (state.events || []).filter((e) => e.session === sessionId)
  const nowIso = new Date().toISOString()
  const startedAt = state.sessionStartedAt || sessionEvents[0]?.t || nowIso
  const durationMs = Math.max(0, Date.now() - Date.parse(startedAt))
  const sim = state.sim || {}
  const count = (name, test = () => true) => sessionEvents.filter((e) => e.name === name && test(e)).length
  const has = (name, test = () => true) => sessionEvents.some((e) => e.name === name && test(e))

  // The three Quỹ of the test by role (see simFunds): spending, long-term savings, and the one the tester created.
  const { spend, savings, goal } = simFunds(state)
  const bal = simBalances(state)
  const res = sim.results || {}
  const day = (n) => res[n] || null
  const delta = (n, role) => (day(n) ? (day(n).end[role] || 0) - (day(n).start[role] || 0) : null)
  const seedSavings = SIM_SEED_QUYS.find((q) => q.key === 'savings')?.balance || 0

  // Task 1: setting up a Quỹ for the big expense ("không biết bắt đầu từ đâu")
  const setup = day(1)
  const quickStart = sessionEvents.find((e) => e.name === 'quick_start_used')

  // Tasks 2, 4, 6: paydays. Manual steps = contributions the tester made by hand + uses of Chia tiền tự động.
  const payday = (n) => {
    const r = day(n)
    return {
      ms: r ? r.durationMs : null,
      steps: r ? count('contribute', (e) => e.simDay === n && e.source !== 'auto') + count('auto_split_used', (e) => e.simDay === n) : null,
      goalIn: delta(n, 'goal'),
    }
  }
  const p1 = payday(2), p2 = payday(4), p3 = payday(6)
  const goalContribTotal = [p1, p2, p3].reduce((t, p) => t + Math.max(0, p.goalIn || 0), 0)

  // Tự động góp (version A)
  const autoRunCount = sessionEvents.filter((e) => e.name === 'auto_pull_run').reduce((t, e) => t + (e.count || 0), 0)
  const autoShortCount = sessionEvents.filter((e) => e.name === 'auto_pull_run').reduce((t, e) => t + (e.skipped || 0), 0)
  const autoSkipCount = count('auto_pull_skipped')
  const autoNoticeCount = count('auto_pull_notice_shown')
  const autoSkippedTightMonth = has('auto_pull_skipped', (e) => e.simDay === 4)

  // Living costs (they leave as time passes): money neither the spending Quỹ nor Ví MoMo could cover, so it was borrowed
  const living = sim.living || []
  const livingShortTotal = living.reduce((t, l) => t + (l.short || 0), 0)
  const livingShortTimes = living.filter((l) => l.short > 0).length

  // Getting back on track: was the goal Quỹ behind the 1/3-per-payday pace when the last salary arrived, and full on the due date?
  const goalBeforeLastPayday = day(6) ? day(6).start.goal || 0 : null
  const behindAtLastPayday = goalBeforeLastPayday === null ? null : goalBeforeLastPayday < Math.round((SIM_GOAL_AMOUNT * 2) / 3)

  // Task 3 (invitation) and task 5 (unexpected cost): what was chosen and which Quỹ paid
  const pays = sim.payments || []
  const payOf = (item) => pays.find((x) => x.item === item) || null
  const tempt = sim.choices?.[3] || null
  const giftChoice = sim.choices?.[7] || null

  // Long-term savings: did the 3 months eat into them?
  const savingsDrop = Math.max(0, seedSavings - bal.savings)
  // Money that left a savings Quỹ (goal or long-term) for something else: the invitation or the unexpected cost
  const raidPays = pays.filter((x) => (x.item === 'choice' || x.item === 'emergency') && (x.role === 'goal' || x.role === 'savings'))

  // Task 7: the expense arrives
  const dueStart = sim.dueStart || null
  const due = day(7)
  const dueEnd = due ? due.end : (dueStart ? bal : null)
  const used = (role) => (dueStart && dueEnd ? Math.max(0, (dueStart[role] || 0) - (dueEnd[role] || 0)) : null)
  const duePays = pays.filter((x) => x.day === 7)
  const duePaidTotal = duePays.reduce((t, x) => t + x.amount, 0)
  const dueRequiredPaid = duePays.some((x) => x.item === 'required')

  const dueAsPlanned = due ? dueRequiredPaid && (giftChoice?.rank || 0) >= 2 : null
  const goalAtDue = sim.dueStart ? sim.dueStart.goal || 0 : null

  const status = overrideStatus || (sim.completed ? 'completed' : 'in_progress')
  const survey = sim.survey || null
  const surveyCols = Object.fromEntries(SURVEY_QUESTIONS.map((q) => [q.col, survey ? (survey[q.key] ?? null) : null]))

  // UI speed
  const actionDurations = sessionEvents.filter((e) => e.name === 'action_completed' && typeof e.durationMs === 'number').map((e) => e.durationMs)
  const avgActionMs = actionDurations.length ? Math.round(actionDurations.reduce((a, b) => a + b, 0) / actionDurations.length) : 0

  return {
    sessionId,
    pid: state.participant || '',
    variant: state.variant,
    simMode: !!sim.active,
    testDesign: sim.active ? SIM_DESIGN : '',
    scriptId: sim.scriptId || 'S1',
    runOrder: sim.runOrder || 1,
    // /1 = gốc then MVP ('BA'), /2 = MVP then gốc ('AB'); pairId is the same on both of one tester's runs.
    pairOrder: pairOrderFromPath(),
    pairId: state.pairId || '',
    status,
    startedAt,
    updatedAt: nowIso,
    durationMs,
    lastDayReached: sim.active ? (sim.day || 0) : 0,
    // Help the tester asked for on the task cards: "Gợi ý cách làm" (how to do it) and "Sổ tay" (the story's facts)
    hintOpenCount: count('sim_hint_open'),
    hintOpenAtSetup: has('sim_hint_open', (e) => e.day === 1),
    hintOpenAtPayday: has('sim_hint_open', (e) => e.kind === 'payday'),
    notesOpenCount: count('sim_notes_open'),
    // 1. Setup (task 1)
    setupMs: setup ? setup.durationMs : null,
    goalQuyCreated: !!sim.goalQuyId,
    goalSet: goal ? !!goal.goal : false,
    goalAmount: goal?.goal?.amount || 0,
    goalDue: goal?.goal?.due || '',
    quickStartUsed: !!quickStart,
    quickStartTemplate: quickStart?.template || '',
    autoOnAtSetup: setup ? !!setup.autoOn : !!goal?.autoPull?.active,
    autoAmount: setup?.autoAmount ?? (goal?.autoPull?.amount || 0),
    autoFreq: setup?.autoFreq ?? (goal?.autoPull?.freq || ''),
    autoDay: setup?.autoDay ?? (goal?.autoPull?.day || 0),
    autoFrom: setup?.autoFrom ?? (goal?.autoPull?.from || ''),
    autoRemind: setup ? !!setup.autoRemind : !!goal?.autoPull?.remind,
    // 2. Paydays (tasks 2, 4, 6): time, manual steps, money put into the goal Quỹ
    payday1Ms: p1.ms, payday1Steps: p1.steps, payday1GoalIn: p1.goalIn,
    payday2Ms: p2.ms, payday2Steps: p2.steps, payday2GoalIn: p2.goalIn,
    payday3Ms: p3.ms, payday3Steps: p3.steps, payday3GoalIn: p3.goalIn,
    goalContribTotal,
    autoSplitUsedCount: count('auto_split_used'),
    splitPlanUsedCount: count('auto_split_used', (e) => e.preset === 'plan'), // Chia tiền tự động left on "Theo kế hoạch"
    autoEverOn: has('auto_pull_created'),
    autoOnAtEnd: !!goal?.autoPull && (!!goal.autoPull.active || !!goal.autoPull.doneAt),
    autoRunCount,
    autoNoticeCount,
    autoSkipCount,
    autoSkippedTightMonth,
    autoShortCount,
    // 3. Leaks: the invitation (task 3), the unexpected cost (task 5), living costs
    temptRank: tempt ? tempt.rank : null,
    temptAmount: tempt ? tempt.amount : null,
    temptPaidFrom: payOf('choice')?.role || '',
    temptSpendBefore: day(3) ? day(3).start.spend : (sim.day === 3 ? sim.snap?.spend ?? null : null), // spending Quỹ balance when the invitation came
    temptAlertShown: has('low_balance_alert_shown', (e) => e.simDay === 3),
    temptDowngraded: has('choice_downgraded', (e) => e.day === 3),
    temptDowngradedAfterAlert: has('choice_downgraded', (e) => e.day === 3 && e.afterAlert),
    emergencyPaidFrom: payOf('emergency')?.role || '',
    raidCount: raidPays.length,
    raidAmount: raidPays.reduce((t, x) => t + x.amount, 0),
    livingShortTotal,
    livingShortTimes,
    debtAtEnd: sim.debt || 0,
    savingsDrop,
    // 4. Back on track before the due date (task 6)
    goalBeforeLastPayday,
    behindAtLastPayday,
    caughtUpByDue: behindAtLastPayday && goalAtDue !== null ? goalAtDue >= SIM_GOAL_AMOUNT : null,
    catchUpOffered: has('catchup_offered'), // version A: the Tự động góp heads-up said the Quỹ would be short on its due date
    catchUpUsed: has('catchup_contribute'), // … and the tester sent the difference with one tap
    // 5. The expense arrives (task 7)
    goalAtDue: dueStart ? dueStart.goal : null,
    goalReadyPct: dueStart ? Math.round((dueStart.goal / SIM_GOAL_AMOUNT) * 100) : null,
    dueRequiredPaid: dueStart ? dueRequiredPaid : null,
    dueGiftRank: giftChoice ? giftChoice.rank : null,
    dueGiftAmount: giftChoice ? giftChoice.amount : null,
    duePaidTotal: dueStart ? duePaidTotal : null,
    dueFromGoal: used('goal'),
    dueFromSpend: used('spend'),
    dueFromSavings: used('savings'),
    dueAsPlanned,
    // as planned, and neither living money nor long-term savings had to pay for it on the day
    dueCleanlyCovered: due ? dueAsPlanned && used('spend') === 0 && used('savings') === 0 : null,
    // Headline 1, what the MVP promises: the expense was paid as planned, all of it from its own Quỹ.
    bigExpenseCovered: due ? dueAsPlanned && used('goal') >= duePaidTotal : null,
    // Headline 2, and at no cost elsewhere: the tester also never had to borrow for living costs, and the long-term
    // savings are not lower than at the start.
    outcomeClean: due ? dueAsPlanned && used('goal') >= duePaidTotal && livingShortTotal === 0 && savingsDrop === 0 : null,
    // End balances
    spendingEndBalance: bal.spend,
    savingsEndBalance: bal.savings,
    goalEndBalance: bal.goal,
    walletEndBalance: bal.wallet,
    totalEndBalance: (state.wallet || 0) + (state.quys || []).reduce((acc, q) => acc + (q.balance || 0), 0),
    // 6. Checkout behaviour and the low-balance pop-up (version A)
    downgradeCount: count('choice_downgraded'),
    downgradeAfterAlertCount: count('choice_downgraded', (e) => e.afterAlert),
    checkoutBackoutCount: count('checkout_backed_out'),
    alertShownCount: count('low_balance_alert_shown'),
    alertCancelledCount: count('low_balance_alert_cancelled'),
    alertProceededCount: count('low_balance_alert_proceeded'),
    selfCorrectedCount: count('amount_adjusted_before_submit'),
    alertDontShowAgain: has('low_balance_dont_show_again') ? 1 : 0,
    alertSuppressedCount: count('low_balance_alert_suppressed'),
    // Tiện ích → Cảnh báo số dư: how often the rule was saved, and how many Quỹ end the session with the alert off.
    alertSettingsSaved: count('low_alert_saved'),
    alertsOffAtEnd: (state.quys || []).filter((q) => q.lowAlert && q.lowAlert.on === false).length,
    // 7. Streak (version A, the goal Quỹ)
    streakEndCount: goal?.streak?.streakCount ?? 0,
    streakFreezeUsed: has('streak_freeze_activated'),
    streakTurnedOff: has('streak_turned_off'),
    widgetOpened: has('widget_preview_open'),
    // UI speed
    actionCount: actionDurations.length,
    avgActionMs,
    medianActionMs: median(actionDurations),
    deadEndTaps: count('tap_not_simulated'),
    // End-of-test questions
    surveySubmitted: !!survey?.submittedAt,
    ...surveyCols,
    surveyComment: survey?.comment || '',
    surveySubmittedAt: survey?.submittedAt || '',
    // Extra
    receiptViewedCount: count('receipt_viewed'),
    eventCount: sessionEvents.length,
    page: typeof window !== 'undefined' ? window.location.pathname : '',
    events: sessionEvents,
  }
}

export function saveSessionLocally(summary) {
  try {
    const raw = localStorage.getItem(ARCHIVE_KEY)
    const map = raw ? JSON.parse(raw) : {}
    map[summary.sessionId] = summary
    localStorage.setItem(ARCHIVE_KEY, JSON.stringify(map))
    return Object.keys(map).length
  } catch {
    return 0
  }
}

export function loadLocalSessions() {
  try {
    const raw = localStorage.getItem(ARCHIVE_KEY)
    const map = raw ? JSON.parse(raw) : {}
    return Object.values(map).sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))
  } catch {
    return []
  }
}

export function clearLocalSessions() {
  try {
    localStorage.removeItem(ARCHIVE_KEY)
  } catch { /* ignore */ }
}

export async function flushSessionSnapshot(summary, { beacon = false } = {}) {
  saveSessionLocally(summary)
  const endpoint = resolveTelemetryEndpoint()
  if (!endpoint) return { synced: false, reason: 'local_only' }
  if (!shouldRecord(summary)) return { synced: false, reason: 'no_consent' }

  const payload = JSON.stringify(summary)
  // text/plain is a "simple" request: no CORS preflight, and sendBeacon accepts it cross-origin (Convex is another domain).
  // Every receiver (Convex, server/telemetry-server.mjs, the Apps Script) parses the raw body as JSON.
  try {
    if (beacon && typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const blob = new Blob([payload], { type: 'text/plain;charset=UTF-8' })
      const ok = navigator.sendBeacon(endpoint, blob)
      if (ok) return { synced: true, via: 'beacon' }
    }
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: payload,
      keepalive: true,
    })
    return { synced: res.ok, status: res.status, via: 'fetch' }
  } catch {
    return { synced: false, reason: 'network_error' }
  }
}
// Send to the server only if the tester was told the session is recorded (simulation start screen or tester ID).
export function shouldRecord(summary) {
  return !!(summary && summary.eventCount > 0 && (summary.simMode || summary.pid))
}
