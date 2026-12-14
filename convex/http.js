import { httpRouter, httpActionGeneric, anyApi } from 'convex/server'

// Public endpoints on https://<deployment>.convex.site
//   POST /sessions                 the prototype sends a session snapshot (JSON, sent as text/plain to skip CORS preflight)
//   GET  /export.csv?key=…         one row per session (open in Excel / Google Sheets)
//   GET  /events.csv?key=…         one row per event, every session
//   GET  /survey.csv?key=…         one row per answered end-of-test questionnaire (ratings 1–10 + comment)
//   GET  /export.json?key=…        everything, including each session's events
// The exports need the EXPORT_KEY environment variable (Convex dashboard → Settings → Environment Variables).

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
}
const MAX_BYTES = 800_000 // Convex documents are capped at 1 MB

const SESSION_COLUMNS = [
  'sessionId', 'pid', 'variant', 'simMode', 'testDesign', 'scriptId', 'runOrder', 'pairOrder', 'pairId', 'status',
  'startedAt', 'updatedAt', 'durationMs', 'lastDayReached',
  // Round 3 test ("3 tháng trước một khoản lớn", testDesign = bigexp-3m-v2; first-draft rows are bigexp-3m)
  'hintOpenCount', 'hintOpenAtSetup', 'hintOpenAtPayday', 'notesOpenCount',
  'setupMs', 'goalQuyCreated', 'goalSet', 'goalAmount', 'goalDue', 'quickStartUsed', 'quickStartTemplate',
  'autoOnAtSetup', 'autoAmount', 'autoFreq', 'autoDay', 'autoFrom', 'autoRemind',
  'payday1Ms', 'payday1Steps', 'payday1GoalIn', 'payday2Ms', 'payday2Steps', 'payday2GoalIn', 'payday3Ms', 'payday3Steps', 'payday3GoalIn',
  'goalContribTotal', 'autoSplitUsedCount', 'splitPlanUsedCount', 'autoEverOn', 'autoOnAtEnd', 'autoRunCount', 'autoNoticeCount', 'autoSkipCount', 'autoSkippedTightMonth', 'autoShortCount',
  'temptRank', 'temptAmount', 'temptPaidFrom', 'temptSpendBefore', 'temptAlertShown', 'temptDowngraded', 'temptDowngradedAfterAlert',
  'emergencyPaidFrom', 'raidCount', 'raidAmount', 'livingShortTotal', 'livingShortTimes', 'debtAtEnd', 'savingsDrop',
  'goalBeforeLastPayday', 'behindAtLastPayday', 'caughtUpByDue', 'catchUpOffered', 'catchUpUsed',
  'goalAtDue', 'goalReadyPct', 'dueRequiredPaid', 'dueGiftRank', 'dueGiftAmount', 'duePaidTotal', 'dueFromGoal', 'dueFromSpend', 'dueFromSavings', 'dueAsPlanned', 'dueCleanlyCovered', 'bigExpenseCovered', 'outcomeClean',
  'spendingEndBalance', 'savingsEndBalance', 'goalEndBalance', 'walletEndBalance', 'totalEndBalance',
  'downgradeCount', 'downgradeAfterAlertCount', 'checkoutBackoutCount',
  'alertShownCount', 'alertCancelledCount', 'alertProceededCount', 'selfCorrectedCount', 'alertDontShowAgain', 'alertSuppressedCount', 'alertSettingsSaved', 'alertsOffAtEnd',
  'streakEndCount', 'streakFreezeUsed', 'streakTurnedOff', 'widgetOpened',
  'actionCount', 'avgActionMs', 'medianActionMs', 'deadEndTaps', 'receiptViewedCount', 'eventCount', 'page',
  'surveySubmitted', 'rateStartEasy', 'ratePaydayEase', 'rateKnowOnTrack', 'rateWeighUnplanned', 'rateReadyBigExpense', 'rateTrustMoneyMoves', 'rateKeepInQuy', 'surveyComment', 'surveySubmittedAt',
  // Round 2 test (the 1-week test, before 14/12/2026): only filled on those older rows
  'day1SpendingAlloc', 'day1SavingAlloc', 'savingEndBalance', 'spendingEndPct', 'bufferSurvivedDay6',
  'savingsRaided', 'savingsRaidCount', 'savingsRaidAmount', 'totalChoiceSpend', 'avgChoiceRank', 'choicesSummary', 'flashSaleOutcome',
  'streakStartCount', 'streakQuickContributeCount', 'widgetPinned',
  // Round 2's five questions (no longer asked; a different wording, so never read them together with the Round 3 ratings)
  'rateTaskSupport', 'rateKnowLeft', 'rateSpendWisely', 'rateProtectSavings', 'rateManageBetter',
]

function cell(val) {
  if (val === null || val === undefined) return ''
  const s = typeof val === 'object' ? JSON.stringify(val) : String(val)
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
}
const toCsv = (cols, rows) => '﻿' + [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\n') + '\n'

function keyOk(req) {
  const want = process.env.EXPORT_KEY
  const got = new URL(req.url).searchParams.get('key')
  return !!want && got === want
}
const denied = () => new Response('Missing or wrong ?key= (set EXPORT_KEY in the Convex dashboard first).', { status: 401 })
const file = (body, type, name) =>
  new Response(body, { status: 200, headers: { 'Content-Type': type, 'Content-Disposition': `attachment; filename="${name}"` } })

const http = httpRouter()

http.route({ path: '/sessions', method: 'OPTIONS', handler: httpActionGeneric(async () => new Response(null, { status: 204, headers: CORS })) })

http.route({
  path: '/sessions',
  method: 'POST',
  handler: httpActionGeneric(async (ctx, req) => {
    const text = await req.text()
    if (text.length > MAX_BYTES) return new Response('Too large', { status: 413, headers: CORS })
    let summary
    try { summary = JSON.parse(text) } catch { return new Response('Bad JSON', { status: 400, headers: CORS }) }
    if (!summary || typeof summary.sessionId !== 'string' || !summary.sessionId || summary.sessionId.length > 120) {
      return new Response('Missing sessionId', { status: 400, headers: CORS })
    }
    await ctx.runMutation(anyApi.sessions.upsert, { summary })
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { ...CORS, 'Content-Type': 'application/json' } })
  }),
})

http.route({
  path: '/export.csv',
  method: 'GET',
  handler: httpActionGeneric(async (ctx, req) => {
    if (!keyOk(req)) return denied()
    const rows = await ctx.runQuery(anyApi.sessions.all, {})
    return file(toCsv(SESSION_COLUMNS, rows.map((r) => r.summary)), 'text/csv; charset=utf-8', 'sessions.csv')
  }),
})

http.route({
  path: '/events.csv',
  method: 'GET',
  handler: httpActionGeneric(async (ctx, req) => {
    if (!keyOk(req)) return denied()
    const rows = await ctx.runQuery(anyApi.sessions.all, {})
    const events = rows.flatMap((r) => (r.summary.events || []).map((e) => ({ sessionId: r.sessionId, ...e })))
    const cols = ['sessionId', 't', 'pid', 'variant', 'simDay', 'name']
    for (const e of events) for (const k of Object.keys(e)) if (!cols.includes(k)) cols.push(k)
    return file(toCsv(cols, events), 'text/csv; charset=utf-8', 'events.csv')
  }),
})

const SURVEY_COLUMNS = ['sessionId', 'pid', 'variant', 'page', 'pairOrder', 'pairId', 'runOrder', 'status', 'surveySubmittedAt',
  'testDesign', 'scriptId',
  'rateStartEasy', 'ratePaydayEase', 'rateKnowOnTrack', 'rateWeighUnplanned', 'rateReadyBigExpense', 'rateTrustMoneyMoves', 'rateKeepInQuy', 'surveyComment',
  'goalAtDue', 'goalReadyPct', 'dueAsPlanned', 'bigExpenseCovered', 'outcomeClean', 'livingShortTotal', 'savingsDrop', 'autoEverOn', 'spendingEndBalance', 'durationMs',
  'savingEndBalance', 'savingsRaided', 'flashSaleOutcome',
  'rateTaskSupport', 'rateKnowLeft', 'rateSpendWisely', 'rateProtectSavings', 'rateManageBetter']

http.route({
  path: '/survey.csv',
  method: 'GET',
  handler: httpActionGeneric(async (ctx, req) => {
    if (!keyOk(req)) return denied()
    const rows = await ctx.runQuery(anyApi.sessions.all, {})
    const answered = rows.map((r) => r.summary).filter((s) => s.surveySubmitted)
    return file(toCsv(SURVEY_COLUMNS, answered), 'text/csv; charset=utf-8', 'survey.csv')
  }),
})

http.route({
  path: '/export.json',
  method: 'GET',
  handler: httpActionGeneric(async (ctx, req) => {
    if (!keyOk(req)) return denied()
    const rows = await ctx.runQuery(anyApi.sessions.all, {})
    return file(JSON.stringify(rows.map((r) => r.summary), null, 2), 'application/json; charset=utf-8', 'sessions.json')
  }),
})

export default http
