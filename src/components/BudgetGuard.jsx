import React from 'react'
import { vnd } from '../lib/format.js'
import { Btn } from './ui.jsx'

export const LOW_THRESHOLD_PCT = 20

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
    maxSafeAmt,
  }
}

// Live horizontal 3-segment budget visualization bar (Variant A only).
// Fixed height, zero layout shift while typing on the keypad.
export function BudgetBar({ balance, refBalance, amount }) {
  const m = calcBudgetMetrics(balance, refBalance, amount)
  if (m.ref <= 0) return null

  const remWidth = (m.after / m.ref) * 100
  const txWidth = (m.clampedAmt / m.ref) * 100
  const danger = m.over || m.isLowAfter || (amount === 0 && m.isAlreadyLow)

  let leftText = `Khả dụng ${vnd(balance)} · Đệm 20%: ${vnd(m.floorAmt)}`
  let rightText = `${Math.round((balance / m.ref) * 100)}%`

  if (m.over) {
    leftText = `Vượt số dư quỹ (${vnd(balance)})`
    rightText = 'Không đủ'
  } else if (amount > 0) {
    leftText = m.isLowAfter
      ? `Còn ${vnd(m.after)} (${m.remainPct}% · dưới 20%)`
      : `Còn ${vnd(m.after)} (${m.remainPct}%)`
    rightText = `GD này −${m.txPct}%`
  } else if (m.isAlreadyLow) {
    leftText = `Số dư đang dưới 20% (${vnd(balance)})`
    rightText = `${m.remainPct}%`
  }

  return (
    <div className={`bg-wrap ${danger ? 'is-low' : ''}`} aria-live="polite">
      <div className="bg-meta">
        <span className="bg-left">
          {danger && <span className="bg-dot" aria-hidden="true" />}
          {leftText}
        </span>
        <span className="bg-right">{rightText}</span>
      </div>
      <div className="bg-track" role="img" aria-label={`Còn lại ${m.remainPct} phần trăm, giao dịch này chiếm ${m.txPct} phần trăm`}>
        {remWidth > 0 && (
          <div
            className={`bg-rem ${danger ? 'low' : ''}`}
            style={{ width: `${remWidth}%` }}
          />
        )}
        {txWidth > 0 && (
          <div
            className={`bg-tx ${danger ? 'low' : ''}`}
            style={{ width: `${txWidth}%` }}
          />
        )}
        <div className="bg-tick" style={{ left: `${LOW_THRESHOLD_PCT}%` }} title="Ngưỡng đệm 20%" />
      </div>
    </div>
  )
}

// In-place bottom sheet confirmation when remaining balance drops below 20% (Variant A only).
export function LowBalanceConfirm({
  quyName,
  balance,
  refBalance,
  amount,
  destLabel,
  onEdit,
  onAdjustSafe,
  onProceed,
}) {
  const m = calcBudgetMetrics(balance, refBalance, amount)
  const remWidth = m.ref > 0 ? (m.after / m.ref) * 100 : 0
  const txWidth = m.ref > 0 ? (m.clampedAmt / m.ref) * 100 : 0

  return (
    <div className="lba-box">
      <div className="lba-head">
        <span className="lba-ico" aria-hidden="true">!</span>
        <div className="grow">
          <div className="lba-title">Số dư quỹ sẽ còn dưới 20%</div>
          <div className="muted small">
            {quyName} · {destLabel}
          </div>
        </div>
      </div>

      <p className="lba-copy">
        Sau giao dịch <b>{vnd(amount)}</b>, quỹ còn{' '}
        <b className="lba-red">{vnd(m.after)} ({m.remainPct}%)</b> — thấp hơn ngưỡng đệm 20% ({vnd(m.floorAmt)}).
      </p>

      <div className="lba-bar-card">
        <div className="lba-nums">
          <div>
            <div className="tiny muted">Hiện tại</div>
            <div className="bold">{vnd(balance)}</div>
          </div>
          <span className="lba-arrow" aria-hidden="true">→</span>
          <div className="lba-num-right">
            <div className="tiny muted">Sau giao dịch</div>
            <div className="bold lba-red">{vnd(m.after)} ({m.remainPct}%)</div>
          </div>
        </div>
        <div className="bg-track bg-track-lg">
          {remWidth > 0 && <div className="bg-rem low" style={{ width: `${remWidth}%` }} />}
          {txWidth > 0 && <div className="bg-tx low" style={{ width: `${txWidth}%` }} />}
          <div className="bg-tick" style={{ left: `${LOW_THRESHOLD_PCT}%` }} />
        </div>
        <div className="lba-legend tiny muted">
          <span><i className="lg-swatch lg-rem" /> Còn lại</span>
          <span><i className="lg-swatch lg-tx" /> Giao dịch này (−{m.txPct}%)</span>
          <span><i className="lg-swatch lg-tick" /> Mức 20%</span>
        </div>
      </div>

      <div className="lba-actions">
        <Btn className="w100" onClick={onEdit}>Quay lại chỉnh số tiền</Btn>
        {m.maxSafeAmt >= 10_000 && (
          <button className="lba-safe-link" onClick={() => onAdjustSafe(m.maxSafeAmt)}>
            Giữ lại 20% — đổi thành <b>{vnd(m.maxSafeAmt)}</b>
          </button>
        )}
        <Btn kind="outline" className="w100" onClick={onProceed}>
          Vẫn tiếp tục ({vnd(amount)})
        </Btn>
      </div>
    </div>
  )
}