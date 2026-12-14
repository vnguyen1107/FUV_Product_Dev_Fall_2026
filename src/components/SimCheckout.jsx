import React, { useEffect, useRef, useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { USER } from '../lib/config.js'
import { simFunds } from '../lib/sim.js'
import { vnd, fmtDate } from '../lib/format.js'
import { Btn } from './ui.jsx'
import { BudgetBar, LowBalanceDialog, checkAlert } from './BudgetGuard.jsx'
import { LegalReceipt } from './LegalReceipt.jsx'

// Simulated MoMo QR checkout for the tester test.
// Flow: animated QR scan -> checkout sheet with every Quỹ (and Ví MoMo when it holds money) as a source. Version A shows
// what its own Rút / Chuyển sheet shows: the live BudgetBar, the low-balance pop-up, the "chậm khoảng N lần góp" line
// when a goal Quỹ pays for something else, and the clean receipt; version B shows plain balances like today's app.
// One difference from that sheet: when the Quỹ made for the expense pays for that expense on its due date (task 7),
// there is no overspending pop-up, bar or delay line, because the money is doing what it was saved for.
export function SimCheckout({ pending, onBackToOptions, onComplete }) {
  const { state, dispatch } = useStore()
  const isA = state.variant === 'A'
  const openedAtRef = useRef(Date.now())

  const { spend: spendQuy, goal: goalQuy, savings: savingsQuy, others } = simFunds(state)
  // Ví MoMo is offered like in the real app, but only when it holds money (it is empty after each payday split)
  const walletSrc = state.wallet > 0 ? { id: 'wallet', name: 'Ví MoMo', balance: state.wallet, isWallet: true } : null
  const orderedQuys = [spendQuy, goalQuy, savingsQuy, ...others, walletSrc].filter(Boolean)

  // The spending Quỹ is preselected, so paying from a savings Quỹ is always the tester's own choice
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
  // the tester's goal Quỹ paying for its own expense
  const onPurpose = !!fund && pending.kind === 'due' && fund.id === state.sim?.goalQuyId
  const metrics = fund && !fund.isWallet && !onPurpose ? checkAlert(fund, pending.amount) : null
  // a goal Quỹ paying for something else: the same consequence line as the app's Rút / Chuyển sheet
  const delayRuns = fund?.goal && !onPurpose ? Math.max(1, Math.ceil(pending.amount / Math.max(1, fund.streak?.cycleTarget || pending.amount))) : 0
  const canPay = !!fund && fund.balance >= pending.amount
  const canSwitchOption = !!pending.options

  const finishPayment = (afterAlert = false) => {
    if (!fund || !canPay) return
    const elapsedMs = Math.max(0, Date.now() - openedAtRef.current)
    if (fund.isWallet) {
      dispatch({ type: 'SIM_WALLET_PAY', amount: pending.amount, note: pending.itemLabel })
    } else {
      dispatch({
        type: 'MONEY_OUT',
        id: fund.id,
        amount: pending.amount,
        dest: 'transfer',
        note: pending.category || 'Mua sắm',
        afterAlert,
        silentToast: isA,
        checkout: true,
      })
    }
    dispatch({
      type: 'LOG',
      name: 'action_completed',
      props: {
        action: 'qr_checkout',
        day: pending.day,
        amount: pending.amount,
        quyId: fund.id,
        isGoalFund: !!fund.goal,
        onPurpose,
        delayShown: isA && delayRuns > 0,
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

  const alertReason = metrics?.reason || null

  const handlePayClick = () => {
    if (!fund || !canPay) return
    if (isA && metrics?.wouldAlert && !metrics.rule.on) {
      dispatch({ type: 'LOG', name: 'low_balance_alert_suppressed', props: { quyId: fund.id, amount: pending.amount, remainPct: metrics.remainPct, txPct: metrics.txPct, alertReason, day: pending.day } })
    }
    if (isA && metrics?.shouldAlert) {
      dispatch({
        type: 'LOG',
        name: 'low_balance_alert_shown',
        props: {
          quyId: fund.id,
          amount: pending.amount,
          remainPct: metrics.remainPct,
          txPct: metrics.txPct,
          alertReason,
          alreadyLow: !!metrics?.alreadyLow,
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
    const editLabel = canSwitchOption ? '← Quay lại chọn mức khác' : '← Quay lại kiểm tra'
    return (
      <LowBalanceDialog
        q={fund}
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
                    {isA && !q.isWallet ? (q.goal ? `${q.goal.emoji || '🎯'} ` : '💳 ') : ''}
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

        {isA && fund && !fund.isWallet && !onPurpose && (
          <div className="mt12">
            <BudgetBar balance={fund.balance} refBalance={fund.refBalance} amount={pending.amount} q={fund} />
          </div>
        )}

        {isA && delayRuns > 0 && canPay && (
          <div className="goal-delay">
            ⏳ Trả {vnd(pending.amount)} từ quỹ này sẽ làm <b>{fund.goal.name}</b> chậm khoảng <b>{delayRuns} lần góp</b>.
            {fund.goal.due && <> Hạn {fmtDate(fund.goal.due)} vẫn giữ nguyên.</>}
          </div>
        )}

        {!canPay && (
          <div className="qr-raid-warn">
            {fund?.name || 'Nguồn này'} không đủ {vnd(pending.amount)}. Hãy chọn nguồn tiền khác{canSwitchOption ? ' hoặc chọn mức thấp hơn' : ''}.
          </div>
        )}

        <div className="qr-actions">
          <Btn className="w100" disabled={!canPay} onClick={handlePayClick}>
            Thanh toán {vnd(pending.amount)}
          </Btn>
          <Btn kind="outline" className="w100" onClick={handleBackFromBar}>
            {canSwitchOption ? '← Chọn mức khác' : '← Quay lại nhiệm vụ'}
          </Btn>
        </div>
      </div>
    </div>
  )
}