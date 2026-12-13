import React, { useEffect, useRef, useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { USER } from '../lib/config.js'
import { vnd } from '../lib/format.js'
import { Btn } from './ui.jsx'
import { BudgetBar, LowBalanceDialog, calcBudgetMetrics } from './BudgetGuard.jsx'
import { LegalReceipt } from './LegalReceipt.jsx'

// Simulated MoMo QR Checkout Sheet for the 7-day game.
// Flow: 0.45s animated QR scan -> Checkout Sheet (Variant A shows Live BudgetBar + <20% Alert + Clean Legal Receipt;
// Variant B shows plain Stock MoMo balance text) -> auto-advances to next day on payment.
export function SimCheckout({ pending, onBackToOptions, onComplete }) {
  const { state, dispatch } = useStore()
  const isA = state.variant === 'A'
  const openedAtRef = useRef(Date.now())

  const spendQuy = state.quys.find((q) => !q.goal) || state.quys[0]
  const savingQuy = state.quys.find((q) => q.goal && q.isSimGoal) || state.quys.find((q) => q.goal)
  const orderedQuys = [spendQuy, savingQuy].filter(Boolean)

  // Always default to Spending fund so users must explicitly choose to raid Savings if Spending is short
  const defaultFund = spendQuy || orderedQuys[0]

  const [phase, setPhase] = useState('scan') // 'scan' | 'pay' | 'confirm_low' | 'receipt'
  const [selectedId, setSelectedId] = useState(defaultFund?.id || '')
  const [receipt, setReceipt] = useState(null)

  useEffect(() => {
    openedAtRef.current = Date.now()
    setPhase('scan')
    const t = setTimeout(() => setPhase('pay'), 1500)
    return () => clearTimeout(t)
  }, [pending])

  const fund = orderedQuys.find((q) => q.id === selectedId) || orderedQuys[0]
  const metrics = fund ? calcBudgetMetrics(fund.balance, fund.refBalance, pending.amount) : null
  const canPay = !!fund && fund.balance >= pending.amount
  const canSwitchOption = pending.kind === 'choice'

  const finishPayment = (afterAlert = false) => {
    if (!fund || !canPay) return
    const elapsedMs = Math.max(0, Date.now() - openedAtRef.current)
    dispatch({
      type: 'MONEY_OUT',
      id: fund.id,
      amount: pending.amount,
      dest: 'transfer',
      note: pending.category || 'Mua sắm',
      afterAlert,
      silentToast: isA,
    })
    dispatch({
      type: 'LOG',
      name: 'action_completed',
      props: {
        action: 'qr_checkout',
        day: pending.day,
        amount: pending.amount,
        quyId: fund.id,
        isGoalFund: !!fund.goal,
        durationMs: elapsedMs,
      },
    })

    if (isA) {
      const now = new Date()
      const pad = (n) => String(n).padStart(2, '0')
      const timeText = `${pad(now.getHours())}:${pad(now.getMinutes())} · ${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`
      const txCode = `MM${String(Date.now()).slice(-8)}`
      setReceipt({
        amount: pending.amount,
        legalName: USER.legalName || USER.name.toUpperCase(),
        fundName: fund.name,
        note: `${pending.merchant} · ${pending.itemLabel}`,
        timeText,
        txCode,
      })
      dispatch({ type: 'LOG', name: 'receipt_viewed', props: { amount: pending.amount, legalNameShown: true } })
      setPhase('receipt')
    } else {
      onComplete({ fund, afterAlert })
    }
  }

  const alertReason = metrics?.isBigSpend ? 'big_spend_25pct' : 'low_balance_20pct'

  const handlePayClick = () => {
    if (!fund || !canPay) return
    if (isA && metrics?.shouldAlert && state.lowWarnOff) {
      dispatch({ type: 'LOG', name: 'low_balance_alert_suppressed', props: { quyId: fund.id, amount: pending.amount, remainPct: metrics.remainPct, txPct: metrics.txPct, alertReason, day: pending.day } })
    }
    if (isA && metrics?.shouldAlert && !state.lowWarnOff) {
      dispatch({
        type: 'LOG',
        name: 'low_balance_alert_shown',
        props: {
          quyId: fund.id,
          amount: pending.amount,
          remainPct: metrics.remainPct,
          txPct: metrics.txPct,
          alertReason,
          day: pending.day,
        },
      })
      setPhase('confirm_low')
      return
    }
    finishPayment(false)
  }

  const handleBackFromBar = () => {
    dispatch({
      type: 'LOG',
      name: 'checkout_backed_out',
      props: { day: pending.day, amount: pending.amount, rank: pending.rank || 0, afterAlert: false },
    })
    onBackToOptions({ afterAlert: false })
  }

  const handleCancelAlert = (dontShow) => {
    if (dontShow) dispatch({ type: 'LOW_WARN_OFF', id: fund?.id, choice: 'edit' })
    dispatch({
      type: 'LOG',
      name: 'low_balance_alert_cancelled',
      props: {
        quyId: fund?.id,
        amount: pending.amount,
        remainPct: metrics?.remainPct || 0,
        txPct: metrics?.txPct || 0,
        alertReason,
        day: pending.day,
      },
    })
    if (pending.kind === 'flash_sale') {
      dispatch({ type: 'SIM_FLASH_OUTCOME', outcome: 'cancelled_at_alert' })
    }
    onBackToOptions({ afterAlert: true })
  }

  const handleProceedAlert = (dontShow) => {
    if (dontShow) dispatch({ type: 'LOW_WARN_OFF', id: fund?.id, choice: 'proceed' })
    dispatch({
      type: 'LOG',
      name: 'low_balance_alert_proceeded',
      props: {
        quyId: fund?.id,
        amount: pending.amount,
        remainPct: metrics?.remainPct || 0,
        txPct: metrics?.txPct || 0,
        alertReason,
        day: pending.day,
      },
    })
    finishPayment(true)
  }

  // Phase 1: 0.42s Animated QR Scan
  if (phase === 'scan') {
    return (
      <div className="qr-scan-backdrop">
        <div className="qr-scan-box">
          <div className="qr-frame">
            <div className="qr-grid" aria-hidden="true">
              <span /><span /><span /><span />
            </div>
            <div className="qr-laser" />
          </div>
          <div className="qr-scan-lbl">Đang quét mã QR thanh toán...</div>
          <div className="qr-scan-sub">{pending.merchant} · {vnd(pending.amount)}</div>
        </div>
      </div>
    )
  }

  // Phase 4 (Variant A): Clean Legal-Name Merchant Receipt
  if (phase === 'receipt' && receipt) {
    return (
      <div className="sim-modal-backdrop">
        <div className="sim-modal sim-modal-scroll">
          <LegalReceipt
            receipt={receipt}
            onTogglePrivacy={(hidden) =>
              dispatch({ type: 'LOG', name: 'receipt_action', props: { action: hidden ? 'hide_fund_name' : 'show_fund_name' } })
            }
            onDone={() => {
              dispatch({ type: 'LOG', name: 'receipt_action', props: { action: 'done' } })
              onComplete({ fund, afterAlert: false })
            }}
          />
        </div>
      </div>
    )
  }

  // Phase 3 (Variant A): >=25% Impulse / <20% Low Balance Soft-Friction Alert
  if (phase === 'confirm_low' && fund) {
    const editLabel = pending.kind === 'flash_sale'
      ? '← Bỏ qua Flash Sale, giữ tiền'
      : canSwitchOption
        ? '← Quay lại chọn món rẻ hơn'
        : '← Quay lại kiểm tra'
    return (
      <LowBalanceDialog
        fundName={fund.name}
        balance={fund.balance}
        refBalance={fund.refBalance}
        amount={pending.amount}
        actionNoun="Khoản thanh toán này"
        proceedVerb="Vẫn thanh toán"
        editLabel={editLabel}
        onEdit={handleCancelAlert}
        onProceed={handleProceedAlert}
      />
    )
  }

  // Phase 2: QR Checkout Sheet (Variant A vs. Variant B)
  return (
    <div className="sim-modal-backdrop">
      <div className="sim-modal sim-modal-scroll">
        <div className="qr-head">
          <div>
            <div className="sim-kicker">QUÉT MÃ QR · THANH TOÁN</div>
            <div className="qr-merchant">{pending.merchant}</div>
            <div className="qr-item">{pending.itemLabel}</div>
          </div>
          <div className="qr-amt">{vnd(pending.amount)}</div>
        </div>

        <div className="qr-sec-lbl">Chọn nguồn tiền thanh toán</div>
        <div className="qr-fund-list">
          {orderedQuys.map((q) => {
            const enough = q.balance >= pending.amount
            const active = fund?.id === q.id
            return (
              <button
                key={q.id}
                type="button"
                className={`qr-fund-row ${active ? 'on' : ''} ${!enough ? 'is-short' : ''}`}
                onClick={() => setSelectedId(q.id)}
              >
                <div className="qr-fund-main">
                  <b>
                    {isA ? (q.goal ? '🎯 ' : '💳 ') : ''}
                    {q.name}
                  </b>
                  <span className={!enough ? 'qr-short-txt' : ''}>
                    Số dư: {vnd(q.balance)}{!enough ? ' · Không đủ' : ''}
                  </span>
                </div>
                <span className={`qr-radio ${active ? 'on' : ''}`} />
              </button>
            )
          })}
        </div>

        {isA && fund && (
          <div className="mt12">
            <BudgetBar balance={fund.balance} refBalance={fund.refBalance} amount={pending.amount} />
          </div>
        )}

        {fund?.goal && canPay && (
          <div className="qr-raid-warn">
            ⚠️ Bạn đang thanh toán từ <b>Quỹ tiết kiệm ({fund.name})</b>.
          </div>
        )}

        {!canPay && (
          <div className="qr-raid-warn">
            Quỹ này không đủ {vnd(pending.amount)}. Hãy chọn quỹ còn lại hoặc chọn món rẻ hơn.
          </div>
        )}

        <div className="qr-actions">
          <Btn className="w100" disabled={!canPay} onClick={handlePayClick}>
            Thanh toán {vnd(pending.amount)}
          </Btn>
          {(canSwitchOption || pending.kind === 'flash_sale') && (
            <Btn kind="outline" className="w100" onClick={handleBackFromBar}>
              {canSwitchOption ? '← Chọn món khác' : '← Quay lại Flash Sale'}
            </Btn>
          )}
        </div>
      </div>
    </div>
  )
}