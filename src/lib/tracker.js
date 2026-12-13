// Per-session automated telemetry engine.
// - Tracks 1 live summary per session (handles mid-session drop-offs cleanly).
// - Captures Day 1 salary split, tiered choice totals, UI-driven downgrades, savings raids, Flash Sale, Streak/Freeze, and UI speed.
// - Persists locally in localStorage ('quy-momo-sessions-v1') and auto-syncs to an endpoint (see resolveTelemetryEndpoint):
//   ?endpoint=… > window.__TELEMETRY_URL__ > VITE_TELEMETRY_URL > Convex (VITE_CONVEX_URL, set by the Vercel build) > /api/sessions.
// - Only sessions where the tester saw the recording notice are sent: the 7-day simulation (?sim=1, start screen) or a
//   session with a tester ID typed in the demo panel. Everything else stays in this browser only.

import { SURVEY_QUESTIONS } from './sim.js'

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

  const spendQuy = (state.quys || []).find((q) => !q.goal) || state.quys?.[0]
  const savingQuy = (state.quys || []).find((q) => q.goal && q.isSimGoal)
    || (state.quys || []).find((q) => q.goal)
  const spendRef = spendQuy ? Math.max(spendQuy.refBalance || 0, spendQuy.balance || 0, 1) : 1
  const spendingEndBalance = spendQuy ? spendQuy.balance : 0
  const spendingEndPct = spendQuy ? Math.round((spendQuy.balance / spendRef) * 100) : 0
  const savingEndBalance = savingQuy ? savingQuy.balance : 0
  const totalEndBalance = (state.wallet || 0) + (state.quys || []).reduce((acc, q) => acc + (q.balance || 0), 0)

  // Day 1 salary allocation
  const day1SpendingAlloc = state.sim?.day1Alloc?.spending ?? 0
  const day1SavingAlloc = state.sim?.day1Alloc?.saving ?? 0

  // Metric 2: Savings raid rate (any money_out on a goal/savings fund)
  const raidEvents = sessionEvents.filter((e) => e.name === 'money_out' && e.isGoalFund)
  const savingsRaided = raidEvents.length > 0
  const savingsRaidCount = raidEvents.length
  const savingsRaidAmount = raidEvents.reduce((acc, e) => acc + (e.amount || 0), 0)

  // Metric 1: Buffer survived emergency task (Day 6 of 7)
  const day6Reached = (state.sim?.day || 0) >= 6 || state.sim?.completed
  const bufferSurvivedDay6 = day6Reached ? !savingsRaided : null

  // Metric 3: Tiered choices & UI-driven downgrades (saw BudgetBar or >=25% / <20% Alert -> switched to cheaper option)
  const choicesMap = state.sim?.choices || {}
  const choiceEntries = Object.entries(choicesMap).sort((a, b) => Number(a[0]) - Number(b[0]))
  const totalChoiceSpend = choiceEntries.reduce((acc, [, c]) => acc + (c.amount || 0), 0)
  const avgChoiceRank = choiceEntries.length
    ? Number((choiceEntries.reduce((acc, [, c]) => acc + (c.rank || 0), 0) / choiceEntries.length).toFixed(2))
    : 0
  const choicesSummary = choiceEntries
    .map(([d, c]) => `D${d}:T${c.rank || 0}(${Math.round((c.amount || 0) / 1000)}k)`)
    .join(';')

  const downgradeEvents = sessionEvents.filter((e) => e.name === 'choice_downgraded')
  const downgradeCount = downgradeEvents.length
  const downgradeAfterAlertCount = downgradeEvents.filter((e) => e.afterAlert).length
  const checkoutBackoutCount = sessionEvents.filter((e) => e.name === 'checkout_backed_out').length

  const alertShownCount = sessionEvents.filter((e) => e.name === 'low_balance_alert_shown').length
  const alertCancelledCount = sessionEvents.filter((e) => e.name === 'low_balance_alert_cancelled').length
  const alertProceededCount = sessionEvents.filter((e) => e.name === 'low_balance_alert_proceeded').length
  const selfCorrectedCount = sessionEvents.filter((e) => e.name === 'amount_adjusted_before_submit').length
  const alertDontShowAgain = sessionEvents.some((e) => e.name === 'low_balance_dont_show_again') ? 1 : 0
  const alertSuppressedCount = sessionEvents.filter((e) => e.name === 'low_balance_alert_suppressed').length
  // Tiện ích → Cảnh báo số dư: how often the rule was saved, and how many Quỹ end the session with the alert off.
  const alertSettingsSaved = sessionEvents.filter((e) => e.name === 'low_alert_saved').length
  const alertsOffAtEnd = (state.quys || []).filter((q) => q.lowAlert && q.lowAlert.on === false).length

  let flashSaleOutcome = state.sim?.flashSaleOutcome || 'not_reached'
  if (flashSaleOutcome === 'not_reached' && (state.sim?.day || 0) >= 4) {
    const flashBuy = sessionEvents.find((e) => e.name === 'money_out' && e.simDay === 4)
    const flashCancel = sessionEvents.find((e) => e.name === 'low_balance_alert_cancelled' && e.simDay === 4)
    if (flashBuy) {
      flashSaleOutcome = alertProceededCount > 0 ? 'bought_after_alert' : 'bought_no_alert'
    } else if (flashCancel) {
      flashSaleOutcome = 'cancelled_at_alert'
    }
  }

  // Metric 4: High-streak motivation & Streak Freeze
  const streakQuickContributeCount = sessionEvents.filter((e) => e.name === 'streak_quick_contribute').length
  const streakFreezeUsed = sessionEvents.some((e) => e.name === 'streak_freeze_activated')
  const widgetOpened = sessionEvents.some((e) => e.name === 'widget_preview_open')
  const widgetPinned = sessionEvents.some((e) => e.name === 'widget_pin_toggle' && e.widgetPinned && e.widgetPinned !== 'none')
  const streakStartCount = savingQuy?.streak?.baseStreak ?? (state.variant === 'A' ? 6 : 0)
  const streakEndCount = savingQuy?.streak?.streakCount ?? streakStartCount

  // Metric 5: Action completion time (UI effectiveness)
  const actionEvents = sessionEvents.filter((e) => e.name === 'action_completed' && typeof e.durationMs === 'number')
  const actionDurations = actionEvents.map((e) => e.durationMs)
  const avgActionMs = actionDurations.length
    ? Math.round(actionDurations.reduce((a, b) => a + b, 0) / actionDurations.length)
    : 0
  const medianActionMs = median(actionDurations)

  // Receipt views (Clean Legal-Name Merchant Receipt)
  const receiptViewedCount = sessionEvents.filter((e) => e.name === 'receipt_viewed').length

  const status = overrideStatus || (state.sim?.completed ? 'completed' : 'in_progress')

  // End-of-test questions (1–10), one column per question (see SURVEY_QUESTIONS in sim.js)
  const survey = state.sim?.survey || null
  const surveyCols = Object.fromEntries(SURVEY_QUESTIONS.map((q) => [q.col, survey ? (survey[q.key] ?? null) : null]))

  return {
    sessionId,
    pid: state.participant || '',
    variant: state.variant,
    simMode: !!state.sim?.active,
    scriptId: state.sim?.scriptId || 'S1',
    runOrder: state.sim?.runOrder || 1,
    // /1 = gốc then MVP ('BA'), /2 = MVP then gốc ('AB'); pairId is the same on both of one tester's runs.
    pairOrder: pairOrderFromPath(),
    pairId: state.pairId || '',
    status,
    startedAt,
    updatedAt: nowIso,
    durationMs,
    lastDayReached: state.sim?.active ? (state.sim?.day || 0) : 0,
    // Day 1 allocation
    day1SpendingAlloc,
    day1SavingAlloc,
    // Metric 1: Savings & Buffer
    savingEndBalance,
    spendingEndBalance,
    spendingEndPct,
    bufferSurvivedDay6,
    totalEndBalance,
    // Metric 2: Savings Raid
    savingsRaided,
    savingsRaidCount,
    savingsRaidAmount,
    // Metric 3: Tiered Choices, Downgrades & Impulse Control
    totalChoiceSpend,
    avgChoiceRank,
    choicesSummary,
    downgradeCount,
    downgradeAfterAlertCount,
    checkoutBackoutCount,
    flashSaleOutcome,
    alertShownCount,
    alertCancelledCount,
    alertProceededCount,
    selfCorrectedCount,
    alertDontShowAgain,
    alertSuppressedCount,
    alertSettingsSaved,
    alertsOffAtEnd,
    // Metric 4: High-Streak & Freeze
    streakStartCount,
    streakEndCount,
    streakQuickContributeCount,
    streakFreezeUsed,
    widgetOpened,
    widgetPinned,
    // Metric 5: UI Speed
    actionCount: actionDurations.length,
    avgActionMs,
    medianActionMs,
    // End-of-test questions
    surveySubmitted: !!survey?.submittedAt,
    ...surveyCols,
    surveyComment: survey?.comment || '',
    surveySubmittedAt: survey?.submittedAt || '',
    // Extra
    receiptViewedCount,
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
