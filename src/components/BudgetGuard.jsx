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

// Passive remaining-budget bar for spending funds on Home & Detail cards (Variant A only).
export function BudgetStatusBar({ balance, refBalance, compact = false }) {
  const ref = Math.max(refBalance || 0, balance || 0)
  if (ref <= 0) return null
  const pct = Math.max(0, Math.min(100, Math.round((balance / ref) * 100)))
  const low = pct < LOW_THRESHOLD_PCT

  if (compact) {
    return (
      <div className={`bstat-compact ${low ? 'is-low' : ''}`}>
        <div className="bstat-track bstat-track-sm">
          {pct > 0 && <div className={`bstat-fill ${low ? 'low' : ''}`} style={{ width: `${pct}%` }} />}
          <div className="bg-tick" style={{ left: `${LOW_THRESHOLD_PCT}%` }} />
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
          <div className="bg-tick" style={{ left: `${LOW_THRESHOLD_PCT}%` }} />
        </div>
        <span className="bg-tick-lbl" style={{ left: `${LOW_THRESHOLD_PCT}%` }}>20%</span>
      </div>
    </div>
  )
}

// Live horizontal budget visualization bar (Variant A only).
// High-contrast, glanceable, zero layout shift while typing on the keypad.
export function BudgetBar({ balance, refBalance, amount }) {
  const m = calcBudgetMetrics(balance, refBalance, amount)
  if (m.ref <= 0) return null

  const remWidth = (m.after / m.ref) * 100
  const txWidth = (m.clampedAmt / m.ref) * 100
  const danger = m.over || m.shouldAlert || (amount === 0 && m.isAlreadyLow)

  let leftText = `Còn ${vnd(balance)}`
  let rightText = `${Math.round((balance / m.ref) * 100)}%`

  if (m.over) {
    leftText = 'Vượt số dư'
    rightText = ''
  } else if (amount > 0) {
    leftText = m.isLowAfter
      ? `Còn ${vnd(m.after)} (${m.remainPct}%)`
      : m.isBigSpend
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
          <div className="bg-tick" style={{ left: `${LOW_THRESHOLD_PCT}%` }} />
        </div>
        <span className="bg-tick-lbl" style={{ left: `${LOW_THRESHOLD_PCT}%` }}>20%</span>
      </div>
    </div>
  )
}

// Version A: the low-budget pop-up (13/12/2026). Shows when a payment/withdrawal pushes a spending fund under 20%
// of its budget (or takes ≥25% at once). "Để mình xem lại" is the easy, highlighted choice; continuing stays one tap away.
// The tick box "Không hiện lại thông báo này" turns these pop-ups off for the rest of the session (store: lowWarnOff).
export function LowBalanceDialog({
  fundName,
  balance,
  refBalance,
  amount,
  actionNoun = 'Lần chuyển này',
  proceedVerb = 'Vẫn chuyển',
  editLabel = 'Để mình xem lại',
  onEdit,
  onProceed,
}) {
  const [dontShow, setDontShow] = useState(false)
  const m = calcBudgetMetrics(balance, refBalance, amount)
  const remWidth = m.ref > 0 ? (m.after / m.ref) * 100 : 0
  const txWidth = m.ref > 0 ? (m.clampedAmt / m.ref) * 100 : 0
  const isImpulseOnly = m.isBigSpend && !m.isLowAfter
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
          {isImpulseOnly
            ? <>{actionNoun} chiếm tới <b>{m.txPct}%</b> ngân sách của quỹ <b>{fundName}</b>.</>
            : <>{actionNoun} sẽ làm quỹ <b>{fundName}</b> còn <b className="lbd-hl">dưới {LOW_THRESHOLD_PCT}%</b> ngân sách.</>}
          {' '}Giữ lại một chút cho những ngày tới nha 💗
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
              <div className="bg-tick" style={{ left: `${LOW_THRESHOLD_PCT}%` }} />
            </div>
            <span className="bg-tick-lbl" style={{ left: `${LOW_THRESHOLD_PCT}%` }}>{LOW_THRESHOLD_PCT}%</span>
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
