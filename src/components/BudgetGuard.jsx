import React, { useState } from 'react'
import { vnd } from '../lib/format.js'
import { Btn } from './ui.jsx'
import { MASCOTS } from './StreakAssets.js'

export const LOW_THRESHOLD_PCT = 20
export const IMPULSE_THRESHOLD_PCT = 25

export function calcBudgetMetrics(balance, refBalance, amount) {
  const ref = Math.max(refBalance || 0, balance || 0)
  const over = amount > balance
  const clampedAmt = Math.max(0, Math.min(amount, balance))
  const after = Math.max(0, balance - clampedAmt)
  const remainPct = ref > 0 ? Math.round((after / ref) * 100) : 0
  const txPct = ref > 0 ? Math.round((clampedAmt / ref) * 100) : 0
  const floorAmt = Math.ceil(ref * (LOW_THRESHOLD_PCT / 100))
  const isAlreadyLow = ref > 0 && balance > 0 && (balance / ref) * 100 < LOW_THRESHOLD_PCT
  const isLowAfter = ref > 0 && amount > 0 && !over && (after / ref) * 100 < LOW_THRESHOLD_PCT
  const isBigSpend = ref > 0 && amount > 0 && !over && (clampedAmt / ref) * 100 >= IMPULSE_THRESHOLD_PCT
  const shouldAlert = isBigSpend || isLowAfter
  const maxSafeAmt = Math.max(0, balance - floorAmt)
  return {
    ref,
    over,
    clampedAmt,
    after,
    remainPct,
    txPct,
    floorAmt,
    isAlreadyLow,
    isLowAfter,
    isBigSpend,
    shouldAlert,
    maxSafeAmt,
  }
}

// Version A "Cảnh báo số dư" (Tiện ích, 13/12/2026, Liam): every Quỹ has an alert rule, on by default.
// mode 'default': the original rule the 7-day test runs on: left under 20% of the period budget (refBalance, the most the
//   Quỹ held this period), or one spend of ≥25% of it.
// mode 'pctBase': left under pct% of a number: the Quỹ's live balance at the moment of paying (base 0), or a typed amount (base).
// mode 'pctCurrent': one payment/withdrawal takes pct% or more of the live balance.
// mode 'amount': left under a fixed amount.
// Every number is read from the Quỹ (`q.balance`, `q.refBalance`) at the moment it's shown, so all of a Quỹ's features follow it.
export const ALERT_MODES = ['default', 'pctBase', 'pctCurrent', 'amount']
export const DEFAULT_ALERT = { on: true, mode: 'default', pct: LOW_THRESHOLD_PCT, base: 0, amount: 0, custom: false }
export function alertRule(q) {
  const r = { ...DEFAULT_ALERT, ...(q?.lowAlert || {}) }
  if (!r.custom || !ALERT_MODES.includes(r.mode)) r.mode = 'default'
  r.custom = r.mode !== 'default'
  return r
}
export const fundBudget = (q) => Math.max(q?.refBalance || 0, q?.balance || 0)

// Floor in đồng for the floor-type rules (null for 'pctCurrent').
export function alertFloor(rule, q) {
  const balance = q?.balance || 0
  if (rule.mode === 'default') return Math.ceil((fundBudget(q) * LOW_THRESHOLD_PCT) / 100)
  if (rule.mode === 'amount') return Math.max(0, rule.amount || 0)
  if (rule.mode === 'pctBase') return Math.ceil(((rule.base || balance) * (rule.pct || 0)) / 100)
  return null
}

// One-line plain description of a rule.
export function describeAlert(rule, q) {
  if (!rule.on) return 'Đang tắt'
  if (rule.mode === 'default') return `Khi quỹ còn dưới ${LOW_THRESHOLD_PCT}% ngân sách kỳ này, hoặc một lần chi từ ${IMPULSE_THRESHOLD_PCT}% ngân sách`
  if (rule.mode === 'pctCurrent') return `Khi một lần chi từ ${rule.pct}% số dư hiện tại`
  if (rule.mode === 'amount') return `Khi quỹ còn dưới ${vnd(rule.amount || 0)}`
  return rule.base
    ? `Khi quỹ còn dưới ${rule.pct}% của ${vnd(rule.base)} (${vnd(alertFloor(rule, q))})`
    : `Khi quỹ còn dưới ${rule.pct}% số dư hiện tại (${vnd(alertFloor(rule, q))})`
}

// Applies the Quỹ's rule to a payment/withdrawal of `amount`. `wouldAlert` ignores on/off (for the "suppressed" log).
export function checkAlert(q, amount) {
  const m = calcBudgetMetrics(q?.balance || 0, q?.refBalance || 0, amount)
  const rule = alertRule(q)
  const balance = q?.balance || 0
  const valid = amount > 0 && !m.over
  let wouldAlert = false
  let reason = null
  let floor = null
  if (rule.mode === 'default') {
    wouldAlert = m.shouldAlert
    reason = m.isBigSpend && !m.isLowAfter ? 'big_spend_25pct' : 'low_balance_20pct'
    floor = m.floorAmt
  } else if (rule.mode === 'pctCurrent') {
    wouldAlert = valid && balance > 0 && (m.clampedAmt / balance) * 100 >= rule.pct
    reason = 'custom_pct_current'
  } else {
    floor = alertFloor(rule, q)
    wouldAlert = valid && floor > 0 && m.after < floor
    reason = rule.mode === 'amount' ? 'custom_amount' : 'custom_pct_base'
  }
  const curPct = balance > 0 ? Math.round((m.clampedAmt / balance) * 100) : 0
  // The Quỹ is already under its floor before this spend (floor-type rules only), so the pop-up says so instead of "sẽ làm … còn dưới".
  const alreadyLow = wouldAlert && floor != null && floor > 0 && balance < floor
  const tickPct = floor != null && m.ref > 0 && floor > 0 && floor <= m.ref ? (floor / m.ref) * 100 : null
  return { ...m, rule, wouldAlert, shouldAlert: wouldAlert && rule.on, reason: wouldAlert ? reason : null, floor, curPct, tickPct, alreadyLow }
}

// Where the bars draw their marker: the Quỹ's floor when its rule has one, else the usual 20%.
export function barTickPct(q) {
  if (!q) return LOW_THRESHOLD_PCT
  const r = alertRule(q)
  if (!r.on || r.mode === 'default') return LOW_THRESHOLD_PCT
  const ref = fundBudget(q)
  const f = alertFloor(r, q)
  return f != null && ref > 0 && f > 0 && f <= ref ? (f / ref) * 100 : null
}

function Tick({ pct }) {
  if (pct == null) return null
  return <><div className="bg-tick" style={{ left: `${pct}%` }} /></>
}
function TickLabel({ pct }) {
  if (pct == null) return null
  return <span className="bg-tick-lbl" style={{ left: `${Math.min(pct, 93)}%` }}>{Math.round(pct)}%</span>
}

// Passive remaining-budget bar for spending funds on Home & Detail cards (Variant A only).
export function BudgetStatusBar({ balance, refBalance, compact = false, q = null }) {
  const ref = Math.max(refBalance || 0, balance || 0)
  if (ref <= 0) return null
  const pct = Math.max(0, Math.min(100, Math.round((balance / ref) * 100)))
  const tick = barTickPct(q)
  const low = pct < (tick ?? LOW_THRESHOLD_PCT)

  if (compact) {
    return (
      <div className={`bstat-compact ${low ? 'is-low' : ''}`}>
        <div className="bstat-track bstat-track-sm">
          {pct > 0 && <div className={`bstat-fill ${low ? 'low' : ''}`} style={{ width: `${pct}%` }} />}
          <Tick pct={tick} />
        </div>
        <span className="bstat-pct">{pct}%</span>
      </div>
    )
  }

  return (
    <div className={`bstat ${low ? 'is-low' : ''}`}>
      <div className="bstat-meta">
        <span className="bstat-lbl">
          {low && <span className="bg-dot" aria-hidden="true" />}
          {low ? 'Sắp hết ngân sách' : 'Ngân sách còn lại'}
        </span>
        <span className="bstat-val">{pct}%</span>
      </div>
      <div className="bg-track-wrap">
        <div className="bstat-track">
          {pct > 0 && <div className={`bstat-fill ${low ? 'low' : ''}`} style={{ width: `${pct}%` }} />}
          <Tick pct={tick} />
        </div>
        <TickLabel pct={tick} />
      </div>
    </div>
  )
}

// Live horizontal budget visualization bar (Variant A only).
// High-contrast, glanceable, zero layout shift while typing on the keypad.
export function BudgetBar({ balance, refBalance, amount, q = null }) {
  const m = q ? checkAlert(q, amount) : calcBudgetMetrics(balance, refBalance, amount)
  if (m.ref <= 0) return null
  const tick = q ? barTickPct(q) : LOW_THRESHOLD_PCT
  const lowAfter = q ? (m.wouldAlert && m.reason !== 'big_spend_25pct' && m.reason !== 'custom_pct_current') : m.isLowAfter
  const bigSpend = q ? (m.wouldAlert && !lowAfter) : m.isBigSpend

  const remWidth = (m.after / m.ref) * 100
  const txWidth = (m.clampedAmt / m.ref) * 100
  const danger = m.over || (q ? m.wouldAlert : m.shouldAlert) || (amount === 0 && m.isAlreadyLow)

  let leftText = `Còn ${vnd(balance)}`
  let rightText = `${Math.round((balance / m.ref) * 100)}%`

  if (m.over) {
    leftText = 'Vượt số dư'
    rightText = ''
  } else if (amount > 0) {
    leftText = lowAfter
      ? `Còn ${vnd(m.after)} (${m.remainPct}%)`
      : bigSpend
        ? `Khoản chi lớn · còn ${vnd(m.after)}`
        : `Còn ${vnd(m.after)}`
    rightText = `−${m.txPct}%`
  }

  return (
    <div className={`bg-wrap ${danger ? 'is-low' : ''}`} aria-live="polite">
      <div className="bg-meta">
        <span className="bg-left">
          {danger && <span className="bg-dot" aria-hidden="true" />}
          {leftText}
        </span>
        {rightText && <span className="bg-right">{rightText}</span>}
      </div>
      <div className="bg-track-wrap">
        <div
          className="bg-track"
          role="img"
          aria-label={`Còn lại ${m.remainPct} phần trăm, giao dịch này chiếm ${m.txPct} phần trăm`}
        >
          {remWidth > 0 && (
            <div
              className={`bg-rem ${danger ? 'low' : ''}`}
              style={{ width: `${remWidth}%` }}
            />
          )}
          {txWidth > 0 && (
            <div
              className={`bg-tx ${danger ? 'low' : ''} ${remWidth > 0 ? 'has-sep' : ''}`}
              style={{ width: `${txWidth}%` }}
            />
          )}
          <Tick pct={tick} />
        </div>
        <TickLabel pct={tick} />
      </div>
    </div>
  )
}

// Version A: the low-budget pop-up (13/12/2026). Shows when a payment/withdrawal pushes a spending fund under 20%
// of its budget (or takes ≥25% at once). "Để mình xem lại" is the easy, highlighted choice; continuing stays one tap away.
// It follows the Quỹ's own rule (Tiện ích → Cảnh báo số dư). The tick box "Không hiện lại thông báo này" turns that
// Quỹ's alert off (store: LOW_WARN_OFF → q.lowAlert.on = false); it can be turned back on in Tiện ích.
export function LowBalanceDialog({
  q,
  amount,
  actionNoun = 'Lần chuyển này',
  proceedVerb = 'Vẫn chuyển',
  editLabel = 'Để mình xem lại',
  onEdit,
  onProceed,
}) {
  const [dontShow, setDontShow] = useState(false)
  const m = checkAlert(q, amount)
  const fundName = q.name
  const r = m.rule
  const balance = q.balance || 0
  const verb = proceedVerb.replace(/^Vẫn\s*/, '')
  const lowLabel = r.mode === 'amount' ? vnd(m.floor)
    : r.mode === 'pctBase' ? (r.base ? `${r.pct}% của ${vnd(r.base)} (${vnd(m.floor)})` : `${r.pct}% số dư (${vnd(m.floor)})`)
      : `${LOW_THRESHOLD_PCT}% ngân sách (${vnd(m.floor)})`
  const remWidth = m.ref > 0 ? (m.after / m.ref) * 100 : 0
  const txWidth = m.ref > 0 ? (m.clampedAmt / m.ref) * 100 : 0
  const cleanEdit = editLabel.replace(/^←\s*/, '')

  return (
    <div className="lbd-backdrop">
      <div className="lbd" role="alertdialog" aria-modal="true" aria-labelledby="lbd-title" aria-describedby="lbd-msg">
        <div className="lbd-top" aria-hidden="true">
          <span className="lbd-spark s1">✦</span><span className="lbd-spark s2">✦</span><span className="lbd-spark s3">♥</span>
          <img className="lbd-mascot" src={MASCOTS.curious} alt="" />
        </div>
        <h3 id="lbd-title" className="lbd-title">Khoan đã nè!</h3>
        <p id="lbd-msg" className="lbd-msg">
          {m.alreadyLow
            ? <>Quỹ <b>{fundName}</b> đang ở mức thấp rồi: chỉ còn <b>{vnd(balance)}</b>, <b className="lbd-hl">dưới {lowLabel}</b>.
                {' '}Bạn vẫn muốn {verb} thêm <b>{vnd(amount)}</b> chứ?</>
            : m.reason === 'big_spend_25pct'
            ? <>{actionNoun} chiếm tới <b>{m.txPct}%</b> ngân sách của quỹ <b>{fundName}</b>.</>
            : m.reason === 'custom_pct_current'
              ? <>{actionNoun} lấy tới <b className="lbd-hl">{m.curPct}%</b> số dư hiện tại của quỹ <b>{fundName}</b>.</>
              : m.reason === 'custom_amount'
                ? <>{actionNoun} sẽ làm quỹ <b>{fundName}</b> còn <b className="lbd-hl">dưới {vnd(m.floor)}</b>.</>
                : m.reason === 'custom_pct_base'
                  ? (r.base
                      ? <>{actionNoun} sẽ làm quỹ <b>{fundName}</b> còn <b className="lbd-hl">dưới {r.pct}% của {vnd(r.base)}</b> ({vnd(m.floor)}).</>
                      : <>{actionNoun} sẽ làm quỹ <b>{fundName}</b> còn <b className="lbd-hl">dưới {r.pct}% số dư hiện tại</b> ({vnd(m.floor)}).</>)
                  : <>{actionNoun} sẽ làm quỹ <b>{fundName}</b> còn <b className="lbd-hl">dưới {LOW_THRESHOLD_PCT}%</b> ngân sách.</>}
          {!m.alreadyLow && <>{' '}Giữ lại một chút cho những ngày tới nha 💗</>}
        </p>

        <div className="lbd-left">
          <div className="lbd-left-row">
            <span>Còn lại sau đó</span>
            <b>{vnd(m.after)} · {m.remainPct}%</b>
          </div>
          <div className="bg-track-wrap">
            <div className="bg-track">
              {remWidth > 0 && <div className="bg-rem low" style={{ width: `${remWidth}%` }} />}
              {txWidth > 0 && <div className={`bg-tx low ${remWidth > 0 ? 'has-sep' : ''}`} style={{ width: `${txWidth}%` }} />}
              <Tick pct={m.tickPct} />
            </div>
            <TickLabel pct={m.tickPct} />
          </div>
        </div>

        <label className="lbd-check">
          <input type="checkbox" checked={dontShow} onChange={(e) => setDontShow(e.target.checked)} />
          <span className="lbd-box" aria-hidden="true">
            <svg viewBox="0 0 16 16" width="12" height="12"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
          Không hiện lại thông báo này
        </label>

        <Btn className="w100" onClick={() => onEdit(dontShow)}>{cleanEdit}</Btn>
        <button type="button" className="lbd-go" onClick={() => onProceed(dontShow)}>
          {proceedVerb} {vnd(amount)}
        </button>
      </div>
    </div>
  )
}
