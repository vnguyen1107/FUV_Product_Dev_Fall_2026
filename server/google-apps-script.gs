// Optional Google Sheets Webhook fallback (1-paste Apps Script Web App).
// If you want to collect data directly into a Google Sheet before moving to the university server:
// 1. Open a Google Sheet -> Extensions -> Apps Script -> paste this file.
// 2. Deploy -> New deployment -> Web app -> Execute as: Me, Who has access: Anyone.
// 3. Copy the Web App URL and pass it via ?endpoint=YOUR_WEB_APP_URL (or VITE_TELEMETRY_URL).

const COLUMNS = [
  'sessionId', 'pid', 'variant', 'simMode', 'scriptId', 'runOrder', 'status',
  'startedAt', 'updatedAt', 'durationMs', 'lastDayReached',
  'day1SpendingAlloc', 'day1SavingAlloc',
  'savingEndBalance', 'spendingEndBalance', 'spendingEndPct', 'bufferSurvivedDay6', 'totalEndBalance',
  'savingsRaided', 'savingsRaidCount', 'savingsRaidAmount',
  'totalChoiceSpend', 'avgChoiceRank', 'choicesSummary',
  'downgradeCount', 'downgradeAfterAlertCount', 'checkoutBackoutCount',
  'flashSaleOutcome', 'alertShownCount', 'alertCancelledCount', 'alertProceededCount', 'selfCorrectedCount',
  'streakStartCount', 'streakEndCount', 'streakQuickContributeCount', 'streakFreezeUsed', 'widgetOpened', 'widgetPinned',
  'actionCount', 'avgActionMs', 'medianActionMs', 'receiptViewedCount', 'eventCount',
]

function doPost(e) {
  const lock = LockService.getScriptLock()
  lock.waitLock(10000)
  try {
    const snap = JSON.parse(e.postData.contents)
    const ss = SpreadsheetApp.getActiveSpreadsheet()
    const sheet = ss.getSheetByName('Sessions') || ss.insertSheet('Sessions')
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(COLUMNS)
    }
    const row = COLUMNS.map((k) => (snap[k] === undefined || snap[k] === null ? '' : snap[k]))
    // Upsert by sessionId (column A) so mid-session partial updates never create duplicate rows
    const ids = sheet.getRange(2, 1, Math.max(1, sheet.getLastRow() - 1), 1).getValues().flat()
    const idx = ids.indexOf(snap.sessionId)
    if (idx >= 0) {
      sheet.getRange(idx + 2, 1, 1, COLUMNS.length).setValues([row])
    } else {
      sheet.appendRow(row)
    }
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON)
  } finally {
    lock.releaseLock()
  }
}