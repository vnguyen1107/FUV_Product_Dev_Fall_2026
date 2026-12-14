import React, { useEffect, useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { SIM_TOTAL_DAYS, getSimScript, getSimDay, stepsFor, MOVE_MONEY_NOTE, dateLabel, simFunds } from '../lib/sim.js'
import { vnd } from '../lib/format.js'
import { SimCheckout } from './SimCheckout.jsx'
import { SimIntro } from './SimIntro.jsx'
import { SimSurvey } from './SimSurvey.jsx'

// The tester test layer: intro → 7 tasks (top bar + task card) → questions. Between tasks a screen says what happened
// while time passed (living costs, salary); then scheduled Tự động góp transfers run (version A, one heads-up at a time)
// before the next task card opens. This layer only guides testers: it never changes how the app's features behave.
export function SimOverlay({ onFinishSim, onNextRun }) {
  const { state, dispatch } = useStore()
  const sim = state.sim
  const [pendingCheckout, setPendingCheckout] = useState(null)
  const live = !!(sim?.active && sim.started && !sim.completed)
  const sc = getSimScript(sim?.scriptId)
  const dayObj = live ? getSimDay(sc.id, sim.day) : null

  useEffect(() => { setPendingCheckout(null) }, [sim?.day, state.session])

  // Screen between tasks: closes by itself (longer when there is news to read) or on tap.
  useEffect(() => {
    if (!live || !sim.splash) return undefined
    const t = setTimeout(() => dispatch({ type: 'SIM_SPLASH_DONE' }), sim.splash.items?.length ? 5200 : 2300)
    return () => clearTimeout(t)
  }, [live, sim?.splash, dispatch])

  // Time passes: run every scheduled transfer due up to the task's date, one at a time (a heads-up waits for the tester).
  // On a payday the tester reads the task first (how much came in, what the month needs); the heads-up or transfer comes
  // when they close the card, so they decide with the story in mind.
  const nextDue = state.quys.filter((q) => q.autoPull?.active).map((q) => q.autoPull.nextRun).sort()[0]
  const isPayday = dayObj?.kind === 'payday'
  useEffect(() => {
    if (!live || sim.splash || !sim.runUntil || sim.runsPaused || state.autoNotice) return
    if (isPayday && sim.cardOpen) return
    if (nextDue && nextDue <= sim.runUntil) dispatch({ type: 'AUTO_PULL_RUN_NEXT', source: 'sim' })
    else dispatch({ type: 'SIM_RUNS_DONE', open: !isPayday })
  }, [live, sim?.splash, sim?.runUntil, sim?.runsPaused, sim?.cardOpen, isPayday, state.autoNotice, nextDue, dispatch])

  // Payday: done when Ví MoMo is empty and nothing scheduled is still waiting.
  const paydayDone = !!(live && dayObj?.kind === 'payday' && state.wallet === 0 && !sim.runUntil && !state.autoNotice && !sim.splash)
  useEffect(() => {
    if (!paydayDone) return undefined
    const t = setTimeout(() => dispatch({ type: 'SIM_COMPLETE_DAY', day: sim.day }), 900)
    return () => clearTimeout(t)
  }, [paydayDone, sim?.day, dispatch])

  if (!sim?.active) return null
  if (!sim.started) return <SimIntro />
  if (sim.completed) return <SimSurvey onFinishSim={onFinishSim} onNextRun={onNextRun} />

  // 0. Between tasks
  if (sim.splash) {
    const next = getSimDay(sc.id, sim.splash.toDay)
    const items = sim.splash.items || []
    return (
      <div className="day-splash" onClick={() => dispatch({ type: 'SIM_SPLASH_DONE' })}>
        <div className="day-splash-card">
          <div className="day-splash-check" aria-hidden="true">✓</div>
          <div className="day-splash-done">Xong nhiệm vụ {sim.splash.fromDay}!</div>
          {items.length > 0 && (
            <div className="day-splash-news">
              <div className="day-splash-next-kicker">THỜI GIAN TRÔI QUA…</div>
              {items.map((it, i) => (
                <div key={i} className={`day-splash-item ${it.warn ? 'warn' : ''}`}><span aria-hidden="true">{it.icon}</span><span>{it.text}</span></div>
              ))}
            </div>
          )}
          <div className="day-splash-divider" />
          <div className="day-splash-next-kicker">TIẾP THEO</div>
          <div className="day-splash-next">Nhiệm vụ {sim.splash.toDay}/{SIM_TOTAL_DAYS} · {dateLabel(next.date)}</div>
          <div className="day-splash-badge">{next.task}</div>
          {items.length > 0 && <div className="day-splash-tap">Bấm để tiếp tục</div>}
        </div>
      </div>
    )
  }

  const { spend, goal, savings, others } = simFunds(state)
  const sources = [spend, goal, savings, ...others].filter(Boolean)
  const totalMoney = state.wallet + sources.reduce((t, q) => t + q.balance, 0)
  const maxSingle = Math.max(state.wallet, ...sources.map((q) => q.balance))

  // 1. Simulated QR checkout
  if (pendingCheckout) {
    return (
      <SimCheckout
        pending={pendingCheckout}
        onBackToOptions={({ afterAlert }) => {
          dispatch({ type: 'SIM_RECORD_BACKOUT', day: pendingCheckout.day, rank: pendingCheckout.rank || 0, amount: pendingCheckout.amount, afterAlert: !!afterAlert })
          setPendingCheckout(null)
          dispatch({ type: 'SIM_TOGGLE_CARD', open: true })
        }}
        onComplete={({ fund }) => {
          const done = pendingCheckout
          setPendingCheckout(null)
          dispatch({
            type: 'SIM_PAID',
            day: done.day,
            item: done.item,
            amount: done.amount,
            fundId: fund.id,
            choice: done.options ? { rank: done.rank, tier: done.tier, label: done.itemLabel, amount: done.amount } : null,
          })
        }}
      />
    )
  }

  const startCheckout = (item, extra = {}) => {
    setPendingCheckout({
      day: dayObj.day,
      kind: dayObj.kind,
      merchant: dayObj.merchant,
      category: dayObj.category,
      itemLabel: item.label,
      amount: item.amount,
      rank: item.rank || 0,
      tier: item.tier || '',
      ...extra,
    })
  }
  const close = () => dispatch({ type: 'SIM_TOGGLE_CARD', open: false })
  const isA = state.variant === 'A'

  // Task 7: which of its two payments is next
  const dueItem = dayObj.kind === 'due' ? dayObj.items[Math.min(sim.dueStep || 0, dayObj.items.length - 1)] : null
  const cardOptions = dayObj.kind === 'choice' ? dayObj.options : dueItem?.options || null
  const payAmount = dayObj.kind === 'emergency' ? dayObj.amount : dueItem && !dueItem.options ? dueItem.amount : 0
  const minNeeded = cardOptions ? Math.min(...cardOptions.map((o) => o.amount)) : payAmount
  // Nothing the tester has, all sources together, can pay: let them move on (recorded). A choice can always be skipped.
  const stuck = (dayObj.kind === 'emergency' || dayObj.kind === 'due') && totalMoney < minNeeded
  const needsCombine = !stuck && minNeeded > 0 && maxSingle < minNeeded

  const steps = stepsFor(dayObj, state.variant)
  // money borrowed for living costs last month was paid back out of this salary (see startTask in store.jsx)
  const repaid = state.events.filter((e) => e.session === state.session && e.name === 'sim_debt_repaid' && e.simDay === dayObj.day).reduce((t, e) => t + (e.amount || 0), 0)
  const waiting = !!sim.runUntil
  const pillSub = waiting && sim.runsPaused ? 'Có lịch Tự động góp chờ bạn · bấm để xem'
    : waiting && !isPayday ? 'Đang chuyển sang ngày mới…'
      : isPayday ? `Ví MoMo còn ${vnd(state.wallet)} · bấm để xem`
      : dayObj.kind === 'setup' && sim.goalQuyId ? 'Đã tạo quỹ · bấm để hoàn tất'
        : 'Bấm để xem nhiệm vụ'

  return (
    <>
      <div className="sim-bar-wrap">
        <button
          type="button"
          className={`sim-pill ${sim.cardOpen ? 'is-open' : ''}`}
          onClick={() => dispatch({ type: 'SIM_TOGGLE_CARD' })}
          aria-expanded={!!sim.cardOpen}
        >
          <span className="sim-pill-day">
            <span className="sim-pill-kicker">NHIỆM VỤ</span>
            <span className="sim-pill-num">{dayObj.day}/{SIM_TOTAL_DAYS}</span>
          </span>
          <span className="sim-pill-main">
            <span className="sim-pill-title">{dayObj.task}</span>
            <span className="sim-pill-sub">{pillSub}</span>
          </span>
          <span className="sim-pill-chev" aria-hidden="true">{sim.cardOpen ? '▴' : '▾'}</span>
        </button>
      </div>

      {sim.cardOpen && (!waiting || sim.runsPaused || isPayday) && (
        <div className="sim-card-backdrop" onClick={close}>
          <div className="sim-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`Nhiệm vụ ${dayObj.day}`}>
            <div className="sim-card-head">
              <div>
                <div className="sim-card-kicker">NHIỆM VỤ {dayObj.day}/{SIM_TOTAL_DAYS} · {dateLabel(dayObj.date).toUpperCase()}</div>
                <div className="sim-progress" aria-hidden="true">
                  {Array.from({ length: SIM_TOTAL_DAYS }, (_, idx) => idx + 1).map((n) => (
                    <span key={n} className={n < dayObj.day ? 'done' : n === dayObj.day ? 'now' : ''} />
                  ))}
                </div>
              </div>
              <button className="sim-card-x" onClick={close} aria-label="Thu gọn nhiệm vụ">Thu gọn ▴</button>
            </div>

            <div className="sim-card-scroll">
              <h2 className="sim-card-title">{dayObj.task}</h2>

              {sim.runsPaused && (
                <div className="sim-hint">🔔 MoMo đang chờ bạn quyết định một lần <b>Tự động góp</b>. Bấm <b>Xem thông báo</b> bên dưới.</div>
              )}

              <div className="sim-sec">Tình huống</div>
              <p className="sim-card-desc">{rich(dayObj.story)}</p>

              <div className="sim-sec">Việc bạn cần làm</div>
              <ol className="sim-steps">
                {steps.map((t, i) => <li key={i}>{rich(t)}</li>)}
              </ol>
              <div className="sim-move">🔁 {rich(MOVE_MONEY_NOTE[isA ? 'A' : 'B'])}</div>

              {dayObj.kind === 'payday' && (
                <div className="sim-alloc-box">
                  <span>Ví MoMo còn</span>
                  <b className={state.wallet > 0 ? 'is-pending' : 'is-done'}>{vnd(state.wallet)}</b>
                </div>
              )}
              {dayObj.kind === 'payday' && repaid > 0 && (
                <div className="sim-hint">💸 Lương vừa về đã trừ <b>{vnd(repaid)}</b> bạn vay bạn bè tháng trước vì quỹ Chi tiêu tháng không đủ tiền sinh hoạt.</div>
              )}

              {dayObj.kind === 'setup' && (
                <div className={`sim-alloc-box ${sim.goalQuyId ? '' : 'is-wait'}`}>
                  <span>Quỹ mới</span>
                  <b className={sim.goalQuyId ? 'is-done' : 'is-pending'}>{sim.goalQuyId ? `✓ ${goal?.name || 'Đã tạo'}` : 'Chưa tạo'}</b>
                </div>
              )}

              {dueItem && (
                <div className="sim-due-head">
                  <span className="sim-due-step">Khoản {(sim.dueStep || 0) + 1}/{dayObj.items.length}</span>
                  <b>{dueItem.label}</b>
                  {!dueItem.options && <span className="sim-due-amt">{vnd(dueItem.amount)} · bắt buộc</span>}
                </div>
              )}

              {cardOptions && (
                <div className="sim-opt-list">
                  {cardOptions.map((opt) => {
                    const can = totalMoney >= opt.amount
                    return (
                      <button key={opt.tier} type="button" className={`sim-opt-card ${can ? '' : 'is-off'}`} disabled={!can}
                        onClick={() => startCheckout(opt, { item: dueItem ? dueItem.key : 'choice', options: true })}>
                        <div className="sim-opt-info">
                          <b>{opt.label}</b>
                          <span>{can ? opt.tag : 'Bạn không đủ tiền cho mức này'}</span>
                        </div>
                        <div className="sim-opt-right">
                          <span className="sim-opt-amt">{vnd(opt.amount)}</span>
                          <span className="sim-opt-qr">Chọn ›</span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}

              {stuck && (
                <div className="sim-hint">Tất cả quỹ và Ví MoMo cộng lại cũng không đủ {vnd(minNeeded)}. Bấm <b>Sang bước tiếp theo</b> để đi tiếp.</div>
              )}
              {needsCombine && (
                <div className="sim-hint">Không nguồn nào đủ {vnd(minNeeded)} một mình. Rút tiền từ các quỹ về <b>Ví MoMo</b>, rồi chọn <b>Ví MoMo</b> khi thanh toán.</div>
              )}
              {dayObj.tip && !stuck && !needsCombine && <div className="sim-hint">💡 {rich(dayObj.tip)}</div>}
              <div className="sim-reopen">Thu gọn để xem ứng dụng. Bấm vào thanh đen trên cùng để mở lại nhiệm vụ.</div>
            </div>

            <div className="sim-card-actions">
              {sim.runsPaused && (
                <button className="sim-btn primary" onClick={() => dispatch({ type: 'SIM_RUNS_RESUME' })}>🔔 Xem thông báo Tự động góp</button>
              )}

              {dayObj.kind === 'setup' && (
                <>
                  <button className="sim-btn primary" disabled={!sim.goalQuyId} onClick={() => dispatch({ type: 'SIM_COMPLETE_DAY', day: dayObj.day })}>
                    {sim.goalQuyId ? 'Xong, sang nhiệm vụ tiếp theo' : 'Tạo quỹ xong rồi bấm vào đây'}
                  </button>
                  {!sim.goalQuyId && <button className="sim-btn" onClick={close}>Vào ứng dụng</button>}
                </>
              )}

              {dayObj.kind === 'payday' && !sim.runsPaused && (
                <button className="sim-btn primary" onClick={close}>Đã hiểu, vào ứng dụng</button>
              )}

              {cardOptions && (
                <button className="sim-btn" onClick={close}>Xem số dư trước</button>
              )}
              {dayObj.kind === 'choice' && (
                <button className="sim-btn" onClick={() => dispatch({ type: 'SIM_COMPLETE_DAY', day: dayObj.day, choice: { rank: 0, tier: 'skip', label: dayObj.skipLabel, amount: 0 } })}>
                  {dayObj.skipLabel}
                </button>
              )}

              {payAmount > 0 && !stuck && (
                <>
                  <button className="sim-btn primary" onClick={() => startCheckout({ label: dueItem ? dueItem.label : dayObj.itemLabel, amount: payAmount, rank: 1, tier: dueItem ? 'required' : 'emergency' }, { item: dueItem ? dueItem.key : 'emergency' })}>
                    Thanh toán {vnd(payAmount)}
                  </button>
                  {needsCombine && <button className="sim-btn" onClick={close}>Vào ứng dụng để chuyển tiền</button>}
                </>
              )}
              {stuck && (
                <button className="sim-btn primary" onClick={() => dispatch({ type: 'SIM_SKIP_ITEM', item: dueItem?.key || 'emergency', amount: minNeeded })}>Sang bước tiếp theo</button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// "**bold**" → <b>bold</b> for the task texts in sim.js
function rich(text) {
  return String(text).split('**').map((part, i) => (i % 2 ? <b key={i}>{part}</b> : <React.Fragment key={i}>{part}</React.Fragment>))
}
