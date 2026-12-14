#!/usr/bin/env node
// Zero-dependency Node.js server for hosting the prototype + collecting per-session telemetry
// on a university server. Handles mid-session drop-offs cleanly via upsert-by-sessionId.
//
// Usage:
//   npm run build:all
//   node server/telemetry-server.mjs            # listens on PORT=8080 by default
//   PORT=3000 node server/telemetry-server.mjs
//
// Endpoints:
//   GET  /                  -> serves dist/index.html (or prototype.html fallback)
//   POST /api/sessions      -> upserts a session snapshot (supports sendBeacon & fetch keepalive)
//   GET  /api/sessions      -> JSON array of all latest session snapshots
//   GET  /api/export.csv    -> 1-row-per-session CSV summary ready for Excel / R / Python

import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const DIST_DIR = path.join(ROOT, 'dist')
const DATA_DIR = path.join(ROOT, 'data')
const JSONL_PATH = path.join(DATA_DIR, 'sessions.jsonl')
const SUMMARY_JSON_PATH = path.join(DATA_DIR, 'sessions-summary.json')
const SUMMARY_CSV_PATH = path.join(DATA_DIR, 'sessions-summary.csv')
const PORT = Number(process.env.PORT || 8080)

fs.mkdirSync(DATA_DIR, { recursive: true })

// In-memory index of latest snapshot per sessionId (rehydrated from disk on boot)
const sessionsMap = new Map()
if (fs.existsSync(SUMMARY_JSON_PATH)) {
  try {
    const arr = JSON.parse(fs.readFileSync(SUMMARY_JSON_PATH, 'utf8'))
    for (const s of arr) {
      if (s?.sessionId) sessionsMap.set(s.sessionId, s)
    }
  } catch { /* ignore corrupt file */ }
}

const CSV_COLUMNS = [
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

function csvCell(val) {
  if (val === null || val === undefined) return ''
  const s = String(val)
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return '"' + s.replace(/"/g, '""') + '"'
  }
  return s
}

function buildCsv(list) {
  const header = CSV_COLUMNS.join(',')
  const rows = list.map((item) => CSV_COLUMNS.map((c) => csvCell(item[c])).join(','))
  return [header, ...rows].join('\n') + '\n'
}

function persistSummaries() {
  const list = Array.from(sessionsMap.values()).sort((a, b) =>
    String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')),
  )
  fs.writeFileSync(SUMMARY_JSON_PATH, JSON.stringify(list, null, 2))
  fs.writeFileSync(SUMMARY_CSV_PATH, buildCsv(list))
  return list
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json; charset=utf-8',
}

function sendJson(res, code, obj) {
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  })
  res.end(JSON.stringify(obj))
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    })
    return res.end()
  }

  if (url.pathname === '/api/sessions' && req.method === 'POST') {
    let body = ''
    req.on('data', (chunk) => {
      body += chunk
      if (body.length > 2_000_000) req.destroy()
    })
    req.on('end', () => {
      try {
        const snap = JSON.parse(body)
        if (!snap || !snap.sessionId) return sendJson(res, 400, { ok: false, error: 'missing sessionId' })
        // Keep full audit trail in append-only JSONL
        fs.appendFileSync(JSONL_PATH, JSON.stringify(snap) + '\n')
        // Upsert latest snapshot for this sessionId (so partial -> completed updates cleanly)
        const prev = sessionsMap.get(snap.sessionId)
        if (!prev || prev.status !== 'completed' || snap.status === 'completed') {
          sessionsMap.set(snap.sessionId, snap)
        }
        persistSummaries()
        return sendJson(res, 200, { ok: true, sessionId: snap.sessionId, totalSessions: sessionsMap.size })
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: 'invalid_json' })
      }
    })
    return
  }

  if (url.pathname === '/api/sessions' && req.method === 'GET') {
    const list = Array.from(sessionsMap.values()).sort((a, b) =>
      String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')),
    )
    return sendJson(res, 200, { count: list.length, sessions: list })
  }

  if (url.pathname === '/api/export.csv' && req.method === 'GET') {
    const list = Array.from(sessionsMap.values()).sort((a, b) =>
      String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')),
    )
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="quy-momo-sessions.csv"',
      'Access-Control-Allow-Origin': '*',
    })
    return res.end(buildCsv(list))
  }

  // Serve static files from dist/ (or root prototype*.html)
  const reqPath = url.pathname === '/' ? '/index.html' : url.pathname
  const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '')
  let filePath = path.join(DIST_DIR, safePath)
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    const rootCandidate = path.join(ROOT, safePath)
    if (fs.existsSync(rootCandidate) && !fs.statSync(rootCandidate).isDirectory()) {
      filePath = rootCandidate
    } else if (fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
      filePath = path.join(DIST_DIR, 'index.html')
    } else if (fs.existsSync(path.join(ROOT, 'prototype.html'))) {
      filePath = path.join(ROOT, 'prototype.html')
    } else {
      res.writeHead(404)
      return res.end('Not found. Run npm run build:all first.')
    }
  }

  const ext = path.extname(filePath).toLowerCase()
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' })
  fs.createReadStream(filePath).pipe(res)
})

server.listen(PORT, () => {
  console.log(`[Quỹ MoMo Telemetry Server] Running at http://localhost:${PORT}`)
  console.log(`  Prototype: http://localhost:${PORT}/?variant=A&sim=1`)
  console.log(`  Sessions:  http://localhost:${PORT}/api/sessions`)
  console.log(`  CSV:       http://localhost:${PORT}/api/export.csv`)
})