import React, { useEffect, useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { SIM_FLASH_SALE_SECONDS, SIM_TOTAL_DAYS, getSimScript, getSimDay, scriptForVariant, stepsFor, MOVE_MONEY_NOTE } from '../lib/sim.js'
import { vnd } from '../lib/format.js'
import { SimCheckout } from './SimCheckout.jsx'
import { SimIntro } from './SimIntro.jsx'
import { SimSurvey } from './SimSurvey.jsx'

export function SimOverlay({ onFinishSim, onNextRun }) {
  const { state, dispatch } = useStore()
  const sim = state.sim
  const [timeLeft, setTimeLeft] = useState(SIM_FLASH_SALE_SECONDS)
  const [pendingCheckout, setPendingCheckout] = useState(null)
  const [transition, setTransition] = useState(null) // { fromDay, toDay, weekday, badge }
  const prevRef = React.useRef({ session: state.session, day: sim?.day || 1, started: !!sim?.started })

  const activeScript = getSimScript(scriptForVariant(state.variant))
  const dayObj = sim?.day ? getSimDay(activeScript.id, sim.day) : null

  // Full-screen day transition splash (green check -> next day banner) whenever advancing days
  useEffect(() => {
    setPendingCheckout(null)
    const prev = prevRef.current
    const curDay = sim?.day || 1
    const sameSession = prev.session === state.session
    if (sameSession && prev.started && sim?.started && !sim?.completed && curDay > prev.day) {
      const nextInfo = getSimDay(activeScript.id, curDay)
      setTransition({
        fromDay: prev.day,
        toDay: curDay,
        weekday: nextInfo?.weekday || '',
        badge: nextInfo?.badge || '',
      })
      const t = setTimeout(() => setTransition(null), 2300)
      prevRef.current = { session: state.session, day: curDay, started: !!sim?.started }
      return () => clearTimeout(t)
    }
    setTransition(null)
    prevRef.current = { session: state.session, day: curDay, started: !!sim?.started }
    return undefined
  }, [state.session, sim?.day, sim?.started, sim?.completed, activeScript.id])

  const isFlashSale = sim?.started && !sim?.completed && dayObj?.kind === 'flash_sale' && !sim?.flashSaleOutcome

  // Reset countdown when entering Day 4 Flash Sale
  useEffect(() => {
    if (isFlashSale) {
      setTimeLeft(SIM_FLASH_SALE_SECONDS)
    }
  }, [isFlashSale, sim?.day, state.session])

  // Tick 20s countdown during Day 4 Flash Sale (pause during transition splash or Checkout Sheet)
  useEffect(() => {
    if (!isFlashSale || pendingCheckout || transition) return undefined
    if (timeLeft <= 0) {
      dispatch({ type: 'SIM_FLASH_OUTCOME', outcome: 'timeout_skipped', advance: true })
      return undefined
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000)
    return () => clearTimeout(id)
  }, [isFlashSale, timeLeft, pendingCheckout, transition, dispatch])

  // Final task: once the tester has acted on the savings fund (contribute or inline Freeze), bring the task card back
  const savingQuyForDay7 = state.quys.find((q) => q.goal && q.isSimGoal) || state.quys.find((q) => q.goal)
  const day7Acted = !!(sim?.started && !sim?.completed && dayObj?.kind === 'streak_end'
    && state.events.some((e) => e.session === state.session && e.simDay === dayObj.day && (e.name === 'contribute' || e.name === 'streak_freeze_activated')))
  const day7Frozen = !!(sim?.started && !sim?.completed && dayObj?.kind === 'streak_end'
    && state.events.some((e) => e.session === state.session && e.simDay === dayObj.day && e.name === 'streak_freeze_activated'))
  useEffect(() => {
    if (day7Acted) dispatch({ type: 'SIM_TOGGLE_CARD', open: true })
  }, [day7Acted, dispatch])

  if (!sim?.active) return null

  // 1. Introduction (3 screens) before the app
  if (!sim.started) return <SimIntro />

  // 2. Congratulations → questions → thank-you
  if (sim.completed) return <SimSurvey onFinishSim={onFinishSim} onNextRun={onNextRun} />

  // 0. Full-screen splash between tasks
  if (transition) {
    const nextInfo = getSimDay(activeScript.id, transition.toDay)
    return (
      <div className="day-splash" onClick={() => setTransition(null)}>
        <div className="day-splash-card">
          <div className="day-splash-check" aria-hidden="true">✓</div>
          <div className="day-splash-done">Xong nhiệm vụ {transition.fromDay}!</div>
          <div className="day-splash-divider" />
          <div className="day-splash-next-kicker">TIẾP THEO</div>
          <div className="day-splash-next">Nhiệm vụ {transition.toDay}/{SIM_TOTAL_DAYS} · {transition.weekday}</div>
          <div className="day-splash-badge">{nextInfo?.task}</div>
        </div>
      </div>
    )
  }

  const spendQuy = state.quys.find((q) => !q.goal) || state.quys[0]
  const savingQuy = savingQuyForDay7

  // 3. Simulated QR Checkout Sheet (when user taps an option / Flash Sale / Emergency)
  if (pendingCheckout) {
    return (
      <SimCheckout
        pending={pendingCheckout}
        onBackToOptions={({ afterAlert }) => {
          dispatch({
            type: 'SIM_RECORD_BACKOUT',
            day: pendingCheckout.day,
            rank: pendingCheckout.rank || 0,
            amount: pendingCheckout.amount,
            afterAlert: !!afterAlert,
          })
          setPendingCheckout(null)
          if (pendingCheckout.kind === 'flash_sale' && afterAlert) {
            // Stopped at <20% alert during Flash Sale -> auto-advance to Day 5
            dispatch({ type: 'SIM_COMPLETE_DAY', day: pendingCheckout.day })
          }
        }}
        onComplete={() => {
          const done = pendingCheckout
          setPendingCheckout(null)
          dispatch({
            type: 'SIM_COMPLETE_DAY',
            day: done.day,
            choice: done.kind === 'choice'
              ? { rank: done.rank, tier: done.tier, label: done.itemLabel, amount: done.amount }
              : null,
          })
        }}
      />
    )
  }

  // 4. Task bar (always on top) + task card
  const startCheckout = (item) => {
    setPendingCheckout({
      day: dayObj.day,
      kind: dayObj.kind,
      merchant: dayObj.merchant,
      category: dayObj.category,
      itemLabel: item.label,
      amount: item.amount,
      rank: item.rank || 0,
      tier: item.tier || '',
    })
  }
  const close = () => dispatch({ type: 'SIM_TOGGLE_CARD', open: false })

  // Dead ends (task flow only): nothing the tester could pay with. Let them move on, and record it.
  const funds = [spendQuy, savingQuy].filter(Boolean)
  const canAfford = (amt) => funds.some((q) => q.balance >= amt)
  const stuck = (dayObj.kind === 'emergency' && !canAfford(dayObj.amount))
    || (dayObj.kind === 'choice' && !dayObj.options.some((o) => canAfford(o.amount)))
  const skipStuck = () => {
    dispatch({ type: 'LOG', name: 'sim_day_unaffordable', props: { day: dayObj.day, kind: dayObj.kind } })
    dispatch({ type: 'SIM_COMPLETE_DAY', day: dayObj.day })
  }

  const steps = stepsFor(dayObj, state.variant)
  const pillSub = dayObj.kind === 'allocate'
    ? `Ví MoMo còn ${vnd(state.wallet)} · bấm để xem`
    : day7Acted ? 'Xong rồi? Bấm để hoàn tất' : 'Bấm để xem nhiệm vụ'

  return (
    <>
      <div className="sim-bar-wrap">
        <button
          type="button"
          className={`sim-pill ${isFlashSale ? 'is-urgent' : ''} ${sim.cardOpen ? 'is-open' : ''}`}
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
          {isFlashSale && <span className="sim-timer">{timeLeft}s</span>}
          <span className="sim-pill-chev" aria-hidden="true">{sim.cardOpen ? '▴' : '▾'}</span>
        </button>
      </div>

      {sim.cardOpen && (
        <div className="sim-card-backdrop" onClick={close}>
          <div className="sim-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`Nhiệm vụ ${dayObj.day}`}>
            <div className="sim-card-head">
              <div>
                <div className="sim-card-kicker">NHIỆM VỤ {dayObj.day}/{SIM_TOTAL_DAYS} · {dayObj.weekday.toUpperCase()}</div>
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
              {isFlashSale && <div className="sim-timer-lg">⏱ Còn {timeLeft} giây</div>}

              <div className="sim-sec">Tình huống</div>
              <p className="sim-card-desc">{dayObj.story}</p>

              {!stuck && (
                <>
                  <div className="sim-sec">Việc bạn cần làm</div>
                  <ol className="sim-steps">
                    {steps.map((t, i) => <li key={i}>{rich(t)}</li>)}
                  </ol>
                </>
              )}
              <div className="sim-move">🔁 {rich(MOVE_MONEY_NOTE[state.variant === 'A' ? 'A' : 'B'])}</div>

              {dayObj.kind === 'allocate' && (
                <div className="sim-alloc-box">
                  <span>Ví MoMo còn</span>
                  <b className={state.wallet > 0 ? 'is-pending' : 'is-done'}>{vnd(state.wallet)}</b>
                </div>
              )}

              {dayObj.kind === 'streak_end' && state.variant === 'A' && savingQuy?.streak && !savingQuy.streakOff && (() => {
                const st = savingQuy.streak
                const paid = st.cyclePaid || 0
                const target = st.cycleTarget || 400_000
                const pct = Math.min(100, Math.round((paid / Math.max(1, target)) * 100))
                const shortfall = Math.max(0, target - paid)
                const isWin = st.stage === 'win' || paid >= target
                const isFrozen = st.stage === 'freeze'
                const nextStreak = (st.baseStreak ?? st.streakCount) + 1
                return (
                  <div className={`sim-streak-box ${isWin ? 'is-win' : isFrozen ? 'is-freeze' : 'is-short'}`}>
                    <div className="sim-streak-top">
                      <span>{isWin ? `🎉 Lên chuỗi ${st.streakCount} tuần!` : isFrozen ? `🛡️ Chuỗi ${st.streakCount} tuần đang được bảo vệ` : `🔥 Chuỗi hiện tại: ${st.streakCount} tuần`}</span>
                      <b>{vnd(paid)} / {vnd(target)}</b>
                    </div>
                    <div className="sim-streak-track">
                      <div className="sim-streak-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="sim-streak-note">
                      {isWin
                        ? `Bạn đã đạt mục tiêu ${vnd(target)}/tuần — chuỗi tăng lên ${st.streakCount} tuần liên tiếp!`
                        : isFrozen
                          ? `Đã dùng 1 lượt bảo vệ chuỗi miễn phí — chuỗi ${st.streakCount} tuần được giữ nguyên.`
                          : `Góp thêm ${vnd(shortfall)} để đạt ${vnd(target)} và tăng chuỗi lên ${nextStreak} tuần 🔥.`}
                    </div>
                  </div>
                )
              })()}

              {dayObj.kind === 'choice' && !stuck && (
                <div className="sim-opt-list">
                  {dayObj.options.map((opt) => (
                    <button key={opt.tier} type="button" className="sim-opt-card" onClick={() => startCheckout(opt)}>
                      <div className="sim-opt-info">
                        <b>{opt.label}</b>
                        <span>{opt.tag}</span>
                      </div>
                      <div className="sim-opt-right">
                        <span className="sim-opt-amt">{vnd(opt.amount)}</span>
                        <span className="sim-opt-qr">Chọn ›</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {dayObj.kind === 'flash_sale' && (
                <div className="sim-flash-deal">
                  <div className="sim-flash-pct">-{dayObj.discountPct || 45}%</div>
                  <div className="sim-flash-prices">
                    {dayObj.originalAmount && <span className="sim-flash-orig">{vnd(dayObj.originalAmount)}</span>}
                    <span className="sim-flash-now">{vnd(dayObj.amount)}</span>
                  </div>
                </div>
              )}

              {stuck && (
                <div className="sim-hint">Không quỹ nào còn đủ tiền cho khoản này. Bấm <b>Sang nhiệm vụ tiếp theo</b> để đi tiếp.</div>
              )}
              {dayObj.tip && !stuck && <div className="sim-hint">💡 {rich(dayObj.tip)}</div>}
              <div className="sim-reopen">Thu gọn để xem ứng dụng. Bấm vào thanh đen trên cùng để mở lại nhiệm vụ.</div>
            </div>

            <div className="sim-card-actions">
              {stuck && <button className="sim-btn primary" onClick={skipStuck}>Sang nhiệm vụ tiếp theo</button>}

              {dayObj.kind === 'allocate' && (
                <button className="sim-btn primary" onClick={close}>Đã hiểu, vào ứng dụng</button>
              )}

              {dayObj.kind === 'choice' && !stuck && (
                <button className="sim-btn" onClick={close}>Xem số dư trước</button>
              )}

              {dayObj.kind === 'flash_sale' && (
                <>
                  <button
                    className="sim-btn primary"
                    onClick={() => startCheckout({ label: dayObj.itemLabel, amount: dayObj.amount, rank: 1, tier: 'flash' })}
                  >
                    ⚡ Mua ngay {vnd(dayObj.amount)}
                  </button>
                  <button className="sim-btn" onClick={() => dispatch({ type: 'SIM_FLASH_OUTCOME', outcome: 'skipped', advance: true })}>
                    Không mua
                  </button>
                </>
              )}

              {dayObj.kind === 'emergency' && !stuck && (
                <button
                  className="sim-btn primary"
                  onClick={() => startCheckout({ label: dayObj.itemLabel, amount: dayObj.amount, rank: 1, tier: 'emergency' })}
                >
                  Thanh toán {vnd(dayObj.amount)}
                </button>
              )}

              {dayObj.kind === 'streak_end' && (() => {
                const st = savingQuy?.streak
                const isWin = state.variant === 'A' && st && (st.stage === 'win' || (st.cyclePaid || 0) >= (st.cycleTarget || 400_000))
                const shortfall = st ? Math.max(0, (st.cycleTarget || 400_000) - (st.cyclePaid || 0)) : 0
                const done = day7Acted || isWin
                return (
                  <>
                    {day7Frozen && (
                      <div className="sim-freeze-done">
                        🛡️ Đã bảo vệ chuỗi {st?.streakCount ?? 6} tuần
                      </div>
                    )}
                    {!done && state.variant === 'A' && st?.freezeAvailable > 0 && !savingQuy?.streakOff && (
                      <button
                        className="sim-btn freeze"
                        onClick={() => dispatch({ type: 'ACTIVATE_FREEZE', id: savingQuy.id, source: 'sim_day_card' })}
                      >
                        🛡️ Bảo vệ chuỗi miễn phí (còn {st.freezeAvailable} lượt) · giữ chuỗi {st.streakCount} tuần
                      </button>
                    )}
                    {!done && (
                      <button className="sim-btn" onClick={close}>
                        {state.variant === 'A' && shortfall > 0
                          ? `💰 Vào ứng dụng góp thêm ${vnd(shortfall)}`
                          : 'Vào ứng dụng để góp thêm'}
                      </button>
                    )}
                    <button
                      className={`sim-btn ${done ? 'primary' : ''}`}
                      onClick={() => {
                        dispatch({ type: 'LOG', name: 'day7_decision', props: { toppedUp: (day7Acted && !day7Frozen) || isWin, frozen: day7Frozen } })
                        dispatch({ type: 'SIM_COMPLETE_DAY', day: dayObj.day })
                      }}
                    >
                      {done ? 'Hoàn tất tuần ✓' : 'Không góp thêm, hoàn tất'}
                    </button>
                  </>
                )
              })()}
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
