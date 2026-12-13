import React from 'react'
import { vnd } from '../lib/format.js'
import { Btn } from './ui.jsx'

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

// Calm impulse & low-balance pause confirmation (Variant A only):
// Fires when a single transaction takes >= 25% of budget OR pushes remaining balance < 20%.
export function LowBalanceConfirm({
  balance,
  refBalance,
  amount,
  proceedVerb = 'Vẫn chuyển',
  editLabel = '← Quay lại chọn mức thấp hơn',
  onEdit,
  onProceed,
}) {
  const m = calcBudgetMetrics(balance, refBalance, amount)
  const remWidth = m.ref > 0 ? (m.after / m.ref) * 100 : 0
  const txWidth = m.ref > 0 ? (m.clampedAmt / m.ref) * 100 : 0
  const isImpulseOnly = m.isBigSpend && !m.isLowAfter

  return (
    <div className="lba-box">
      <div className="lba-hero">
        <span className="lba-ico" aria-hidden="true">!</span>
        <div className="lba-title">
          {isImpulseOnly
            ? `Khoản chi lớn: chiếm ${m.txPct}% ngân sách`
            : `Quỹ chỉ còn ${vnd(m.after)} (${m.remainPct}%)`}
        </div>
        <div className="lba-conseq">
          {isImpulseOnly
            ? `Chi ${vnd(amount)} sẽ chỉ còn ${vnd(m.after)} (${m.remainPct}%) cho cả tuần — dễ thiếu tiền nếu có việc bất ngờ.`
            : `Khoản chi này chiếm ${m.txPct}% ngân sách và đẩy quỹ xuống dưới mức an toàn ${LOW_THRESHOLD_PCT}% — dễ phải rút quỹ tiết kiệm nếu có sự cố.`}
        </div>
      </div>

      <div className="lba-bar-card">
        <div className="bg-meta">
          <span className="bg-left lba-red">Còn {vnd(m.after)} ({m.remainPct}%)</span>
          <span className="bg-right lba-red">−{m.txPct}%</span>
        </div>
        <div className="bg-track-wrap">
          <div className="bg-track bg-track-lg">
            {remWidth > 0 && <div className="bg-rem low" style={{ width: `${remWidth}%` }} />}
            {txWidth > 0 && <div className={`bg-tx low ${remWidth > 0 ? 'has-sep' : ''}`} style={{ width: `${txWidth}%` }} />}
            <div className="bg-tick" style={{ left: `${LOW_THRESHOLD_PCT}%` }} />
          </div>
          <span className="bg-tick-lbl" style={{ left: `${LOW_THRESHOLD_PCT}%` }}>20%</span>
        </div>
      </div>

      <div className="lba-actions">
        <Btn className="w100" onClick={onEdit}>{editLabel}</Btn>
        <button type="button" className="lba-proceed-subtle" onClick={onProceed}>
          {proceedVerb} {vnd(amount)}
        </button>
      </div>
    </div>
  )
}