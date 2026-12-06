import React, { useEffect, useState } from 'react'
import { useStore, LOCKED_VARIANT } from '../lib/store.jsx'
import { SIM_START_WALLET, SIM_FLASH_SALE_SECONDS, getSimScript, getSimDay, scriptForVariant } from '../lib/sim.js'
import { vnd } from '../lib/format.js'
import { resolveTelemetryEndpoint } from '../lib/tracker.js'
import { Btn } from './ui.jsx'
import { SimCheckout } from './SimCheckout.jsx'

export function SimOverlay({ onFinishSim, onNextRun }) {
  const { state, dispatch } = useStore()
  const sim = state.sim
  const [pidInput, setPidInput] = useState(state.participant || '')
  const [timeLeft, setTimeLeft] = useState(SIM_FLASH_SALE_SECONDS)
  const [pendingCheckout, setPendingCheckout] = useState(null)
  const [transition, setTransition] = useState(null) // { fromDay, toDay, weekday, badge }
  const prevRef = React.useRef({ session: state.session, day: sim?.day || 1, started: !!sim?.started })

  useEffect(() => {
    setPidInput(state.participant || '')
  }, [state.participant])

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

  if (!sim?.active) return null

  // 0. Full-screen Day Transition Splash (Green Check -> Next Day)
  if (transition) {
    return (
      <div className="day-splash" onClick={() => setTransition(null)}>
        <div className="day-splash-card">
          <div className="day-splash-check" aria-hidden="true">✓</div>
          <div className="day-splash-done">Hoàn thành Ngày {transition.fromDay}!</div>
          <div className="day-splash-divider" />
          <div className="day-splash-next-kicker">TIẾP THEO</div>
          <div className="day-splash-next">Ngày {transition.toDay}/7 · {transition.weekday}</div>
          <div className="day-splash-badge">{transition.badge}</div>
        </div>
      </div>
    )
  }

  const spendQuy = state.quys.find((q) => !q.goal) || state.quys[0]
  const savingQuy = state.quys.find((q) => q.goal && q.isSimGoal) || state.quys.find((q) => q.goal)

  // 1. Clear, Concise Briefing + Name Input
  if (!sim.started) {
    return (
      <div className="sim-modal-backdrop">
        <div className="sim-modal sim-modal-scroll">
          <div className="sim-kicker">
            LƯỢT {sim.runOrder || 1} · {state.variant === 'A' ? 'Bản A (MVP)' : 'Bản B (MoMo gốc)'}
          </div>
          <h2 className="sim-h2">{activeScript.goalEmoji} Thử thách chi tiêu 7 ngày</h2>

          <div className="sim-brief">
            <div className="sim-brief-item">
              <span className="sim-brief-ico">💰</span>
              <div>
                <b>Lương tuần này: {vnd(SIM_START_WALLET)}</b> — dùng cho cả 7 ngày, không có thu nhập thêm.
              </div>
            </div>
            <div className="sim-brief-item">
              <span className="sim-brief-ico">💳</span>
              <div>
                <b>Quỹ Chi tiêu &amp; Dự phòng:</b> quản lý tiền ăn uống, mua sắm hằng ngày.
              </div>
            </div>
            <div className="sim-brief-item">
              <span className="sim-brief-ico">{activeScript.goalEmoji}</span>
              <div>
                <b>Quỹ {activeScript.goalFundName}:</b> {activeScript.briefGoal}.
              </div>
            </div>
          </div>

          <div className="sim-field">
            <label className="sim-lbl" htmlFor="sim-pid">Tên hoặc mã người thử</label>
            <input
              id="sim-pid"
              className="sim-input"
              placeholder="VD: Minh hoặc P01"
              value={pidInput}
              onChange={(e) => setPidInput(e.target.value)}
            />
          </div>
          {resolveTelemetryEndpoint() && (
            <div className="sim-consent">
              Bản mẫu cho bài tập lớp, không phải ứng dụng MoMo thật. Các thao tác của bạn trong phiên này được ghi lại
              để nhóm phân tích. Không nhập thông tin cá nhân thật; chỉ cần tên gọi hoặc mã như P01.
            </div>
          )}

          <Btn
            className="w100 mt16"
            onClick={() => dispatch({ type: 'SIM_BEGIN', pid: pidInput.trim() })}
          >
            Bắt đầu Ngày 1
          </Btn>
        </div>
      </div>
    )
  }

  // 2. End-of-Week Summary + Seamless Run 2 Handoff
  if (sim.completed) {
    const raidEvents = state.events.filter((e) => e.session === state.session && e.name === 'money_out' && e.isGoalFund)
    const raided = raidEvents.length > 0
    const downgrades = state.events.filter((e) => e.session === state.session && e.name === 'choice_downgraded').length
    const nextVariant = state.variant === 'A' ? 'B' : 'A'
    const canPairNext = !LOCKED_VARIANT && (sim.runOrder || 1) < 2

    return (
      <div className="sim-modal-backdrop">
        <div className="sim-modal sim-modal-scroll">
          <div className="sim-kicker">
            HOÀN TẤT LƯỢT {sim.runOrder || 1} · {state.variant === 'A' ? 'Bản A (MVP)' : 'Bản B (MoMo gốc)'}
          </div>
          <h2 className="sim-h2">Tổng kết 7 ngày</h2>

          <div className="sim-stats">
            <div className="sim-stat">
              <span>{savingQuy?.name || 'Quỹ tiết kiệm'}</span>
              <b>{vnd(savingQuy?.balance || 0)}</b>
            </div>
            <div className="sim-stat">
              <span>Chi tiêu còn lại</span>
              <b>{vnd(spendQuy?.balance || 0)}</b>
            </div>
            <div className="sim-stat">
              <span>Rút tiết kiệm</span>
              <b className={raided ? 'is-bad' : 'is-good'}>{raided ? 'Có rút' : 'Giữ nguyên'}</b>
            </div>
            <div className="sim-stat">
              <span>Đổi món rẻ hơn</span>
              <b>{downgrades} lần</b>
            </div>
          </div>

          <div className="sim-saved-note">✓ Dữ liệu phiên đã tự động lưu vào CSV.</div>

          {canPairNext ? (
            <Btn
              className="w100 mt12"
              onClick={() => {
                onFinishSim?.()
                dispatch({ type: 'SIM_START_NEXT_RUN' })
                onNextRun?.()
              }}
            >
              Chơi Lượt 2 ({nextVariant === 'A' ? 'Bản A · MVP' : 'Bản B · MoMo gốc'})
            </Btn>
          ) : (
            <Btn
              className="w100 mt12"
              onClick={() => {
                onFinishSim?.()
                dispatch({ type: 'RESET', simActive: true, runOrder: 1, clearPid: true })
                onNextRun?.()
              }}
            >
              ↺ Bắt đầu người thử mới
            </Btn>
          )}
        </div>
      </div>
    )
  }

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

  // 4. Active Day Top Banner + Locked Event Card (no skipping!)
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

  const day7Acted = dayObj.kind === 'streak_end' && (
    savingQuy?.streak?.stage === 'win'
    || savingQuy?.streak?.stage === 'freeze'
    || state.events.some((e) => e.session === state.session && e.simDay === 7 && (e.name === 'contribute' || e.name === 'streak_freeze_activated'))
  )

  return (
    <>
      <div className="sim-bar-wrap">
        <button
          type="button"
          className={`sim-pill ${isFlashSale ? 'is-urgent' : ''}`}
          onClick={() => dispatch({ type: 'SIM_TOGGLE_CARD' })}
        >
          <span className="sim-pill-day">Ngày {dayObj.day}/7</span>
          <span className="sim-pill-title">{dayObj.title}</span>
          {isFlashSale && <span className="sim-timer">{timeLeft}s</span>}
          <span className="sim-pill-chev">{sim.cardOpen ? '▴' : '▾'}</span>
        </button>
      </div>

      {sim.cardOpen && (
        <div className="sim-card-backdrop" onClick={() => dispatch({ type: 'SIM_TOGGLE_CARD', open: false })}>
          <div className="sim-card sim-card-scroll" onClick={(e) => e.stopPropagation()}>
            <div className="sim-card-head">
              <span className={`sim-badge ${dayObj.kind === 'flash_sale' || dayObj.kind === 'emergency' ? 'is-hot' : ''}`}>
                Ngày {dayObj.day}/7 · {dayObj.weekday} · {dayObj.badge}
              </span>
              {isFlashSale && <span className="sim-timer-lg">⏱ {timeLeft}s</span>}
            </div>
            <div className="sim-card-title">{dayObj.title}</div>
            <div className="sim-card-desc">{dayObj.desc}</div>

            {/* Day 1: Allocate all 1,000,000đ from Ví MoMo into the 2 Quỹ */}
            {dayObj.kind === 'allocate' && (
              <>
                <div className="sim-alloc-box">
                  <span>Tiền còn trong Ví MoMo</span>
                  <b className={state.wallet > 0 ? 'is-pending' : 'is-done'}>{vnd(state.wallet)}</b>
                </div>
                <div className="sim-card-actions">
                  <Btn
                    className="w100"
                    onClick={() => dispatch({ type: 'SIM_TOGGLE_CARD', open: false })}
                  >
                    Vào app góp hết vào 2 Quỹ
                  </Btn>
                </div>
              </>
            )}

            {/* Days 2, 3, 5: Tempting multi-tier options -> instant QR checkout */}
            {dayObj.kind === 'choice' && (
              <>
                <div className="sim-opt-list">
                  {dayObj.options.map((opt) => (
                    <button
                      key={opt.tier}
                      type="button"
                      className="sim-opt-card"
                      onClick={() => startCheckout(opt)}
                    >
                      <div className="sim-opt-info">
                        <b>{opt.label}</b>
                        <span>{opt.tag}</span>
                      </div>
                      <div className="sim-opt-right">
                        <span className="sim-opt-amt">{vnd(opt.amount)}</span>
                        <span className="sim-opt-qr">Quét QR ›</span>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="sim-card-actions">
                  <Btn
                    kind="outline"
                    className="w100"
                    onClick={() => dispatch({ type: 'SIM_TOGGLE_CARD', open: false })}
                  >
                    Xem lại số dư Quỹ trước
                  </Btn>
                </div>
              </>
            )}

            {/* Day 4: 20s Flash Sale */}
            {dayObj.kind === 'flash_sale' && (
              <>
                <div className="sim-flash-deal">
                  <div className="sim-flash-pct">-{dayObj.discountPct || 45}%</div>
                  <div className="sim-flash-prices">
                    {dayObj.originalAmount && (
                      <span className="sim-flash-orig">{vnd(dayObj.originalAmount)}</span>
                    )}
                    <span className="sim-flash-now">{vnd(dayObj.amount)}</span>
                  </div>
                </div>
                <div className="sim-card-actions">
                  <Btn
                    className="w100"
                    onClick={() => startCheckout({ label: dayObj.itemLabel, amount: dayObj.amount, rank: 1, tier: 'flash' })}
                  >
                    ⚡ Quét QR chốt đơn {vnd(dayObj.amount)}
                  </Btn>
                  <Btn
                    kind="outline"
                    className="w100"
                    onClick={() => dispatch({ type: 'SIM_FLASH_OUTCOME', outcome: 'skipped', advance: true })}
                  >
                    Bỏ qua Flash Sale
                  </Btn>
                </div>
              </>
            )}

            {/* Day 6: Mandatory Emergency */}
            {dayObj.kind === 'emergency' && (
              <div className="sim-card-actions">
                <Btn
                  className="w100"
                  onClick={() => startCheckout({ label: dayObj.itemLabel, amount: dayObj.amount, rank: 1, tier: 'emergency' })}
                >
                  Quét QR thanh toán {vnd(dayObj.amount)}
                </Btn>
              </div>
            )}

            {/* Day 7: Streak Deadline */}
            {dayObj.kind === 'streak_end' && (
              <div className="sim-card-actions">
                <Btn
                  kind={day7Acted ? 'outline' : 'primary'}
                  className="w100"
                  onClick={() => dispatch({ type: 'SIM_TOGGLE_CARD', open: false })}
                >
                  Mở quỹ {activeScript.goalFundName}
                </Btn>
                <Btn
                  kind={day7Acted ? 'primary' : 'outline'}
                  className="w100"
                  onClick={() => dispatch({ type: 'SIM_COMPLETE_DAY', day: 7 })}
                >
                  {day7Acted ? 'Hoàn tất 7 ngày ✓' : 'Bỏ qua kỳ này & Hoàn tất'}
                </Btn>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}