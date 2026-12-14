import React, { useEffect, useRef, useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { SIM_TOTAL_DAYS, getSimScript, getSimDay, hintFor, MOVE_MONEY_NOTE, dateLabel, daysBetween, simFunds } from '../lib/sim.js'
import { vnd } from '../lib/format.js'
import { SimCheckout } from './SimCheckout.jsx'
import { SimIntro } from './SimIntro.jsx'
import { SimSurvey } from './SimSurvey.jsx'
import { CalTile, rich } from './GameParts.jsx'

// The tester test layer ("the game"): intro → 7 tasks (top bar + event card) → questions → recap.
// Each task is a moment in the story, shown as what it would look like in life (a note to self, money arriving, a
// group chat, a repair bill, a checklist). Between tasks a screen shows the days that passed and what they cost.
// Then scheduled Tự động góp transfers run (version A, one heads-up at a time).
// The card says what happened and what to do, never how much to put where: that is the app's job in both versions.
// Button-by-button help is behind "Gợi ý cách làm" (logged). This layer never changes how the app's features behave.
export function SimOverlay({ onFinishSim, onNextRun }) {
  const { state, dispatch } = useStore()
  const sim = state.sim
  const [pendingCheckout, setPendingCheckout] = useState(null)
  const [hintOpen, setHintOpen] = useState(false)
  const [notesOpen, setNotesOpen] = useState(false)
  const live = !!(sim?.active && sim.started && !sim.completed)
  const sc = getSimScript(sim?.scriptId)
  const dayObj = live ? getSimDay(sc.id, sim.day) : null

  useEffect(() => { setPendingCheckout(null); setHintOpen(false); setNotesOpen(false) }, [sim?.day, sim?.dueStep, state.session])

  // Time passes: run every scheduled transfer due up to the task's date, one at a time (a heads-up waits for the tester).
  // On a payday the tester reads the card first; the heads-up or transfer comes when they close it.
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

  // 0. Between tasks: the days that passed
  if (sim.splash) return <TimePasses splash={sim.splash} sc={sc} onDone={() => dispatch({ type: 'SIM_SPLASH_DONE' })} />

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
  const dueStep = sim.dueStep || 0
  const dueItem = dayObj.kind === 'due' ? dayObj.items[Math.min(dueStep, dayObj.items.length - 1)] : null
  const cardOptions = dayObj.kind === 'choice' ? dayObj.options : dueItem?.options || null
  const payAmount = dayObj.kind === 'emergency' ? dayObj.amount : dueItem && !dueItem.options ? dueItem.amount : 0
  const minNeeded = cardOptions ? Math.min(...cardOptions.map((o) => o.amount)) : payAmount
  // Nothing the tester has, all sources together, can pay: let them move on (recorded). A choice can always be skipped.
  const stuck = (dayObj.kind === 'emergency' || dayObj.kind === 'due') && totalMoney < minNeeded
  const needsCombine = !stuck && minNeeded > 0 && maxSingle < minNeeded

  // a card whose options are the actions (invitation, gift level) needs no button bar: more room for the options
  const hasActions = !!sim.runsPaused || dayObj.kind === 'setup' || dayObj.kind === 'payday' || payAmount > 0 || stuck
  const hints = hintFor(dayObj, state.variant)
  const waiting = !!sim.runUntil
  const repaid = sim.lastRepay?.day === dayObj.day ? sim.lastRepay.amount : 0
  const toSplit = sim.snap?.wallet || 0
  const splitPct = toSplit > 0 ? Math.round(((toSplit - Math.min(state.wallet, toSplit)) / toSplit) * 100) : 0
  const hudAlert = (waiting && sim.runsPaused) || (dayObj.kind === 'setup' && !!sim.goalQuyId)
  const hudSub = waiting && sim.runsPaused ? 'Có thông báo Tự động góp chờ bạn'
    : waiting && !isPayday ? 'Đang chuyển sang ngày mới…'
      : isPayday ? `Ví MoMo còn ${vnd(state.wallet)}${sim.cardOpen ? '' : ' · bấm để xem'}`
        : sim.cardOpen ? 'Bấm để thu gọn'
          : dayObj.kind === 'setup' && sim.goalQuyId ? 'Đã tạo quỹ · bấm để hoàn tất'
            : 'Bấm để xem nhiệm vụ'

  const toggleHint = () => {
    if (!hintOpen) dispatch({ type: 'LOG', name: 'sim_hint_open', props: { day: dayObj.day, kind: dayObj.kind } })
    setHintOpen(!hintOpen)
  }
  const openNotes = () => {
    dispatch({ type: 'LOG', name: 'sim_notes_open', props: { day: dayObj.day, kind: dayObj.kind } })
    setNotesOpen(true)
  }
  const pick = (opt) => startCheckout(opt, { item: dueItem ? dueItem.key : 'choice', options: true })

  return (
    <>
      <div className={`g g-hud-wrap ${sim.cardOpen ? 'is-open' : ''}`}>
        <button type="button" className="g-hud" onClick={() => dispatch({ type: 'SIM_TOGGLE_CARD' })} aria-expanded={!!sim.cardOpen}>
          <CalTile iso={dayObj.date} />
          <span className="g-hud-main">
            <span className="g-hud-title">{dayObj.task}</span>
            <span className={`g-hud-sub ${hudAlert ? 'is-alert' : ''}`}>{hudSub}</span>
          </span>
          <span className="g-hud-step">{dayObj.day}/{SIM_TOTAL_DAYS}</span>
          <span className="g-hud-chev" aria-hidden="true">{sim.cardOpen ? '▴' : '▾'}</span>
        </button>
      </div>

      {sim.cardOpen && (!waiting || sim.runsPaused || isPayday) && (
        <div className="g g-veil" onClick={close}>
          <div className="g-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`Nhiệm vụ ${dayObj.day}`}>
            <div className="g-card-top">
              <div className="g-card-prog">
                <div className="g-kicker">Nhiệm vụ {dayObj.day}/{SIM_TOTAL_DAYS}</div>
                <div className="g-segs" aria-hidden="true">
                  {Array.from({ length: SIM_TOTAL_DAYS }, (_, idx) => idx + 1).map((n) => (
                    <span key={n} className={n < dayObj.day ? 'done' : n === dayObj.day ? 'now' : ''} />
                  ))}
                </div>
              </div>
              <button type="button" className="g-chip-btn g-notes-open" onClick={openNotes}>📒 Sổ tay</button>
              <button type="button" className="g-chip-btn dark g-card-x" onClick={close} aria-label="Thu gọn nhiệm vụ">Thu gọn ▴</button>
            </div>

            <CardBody watch={`${dayObj.day}-${dueStep}-${hintOpen}-${state.wallet}-${sim.goalQuyId}`}>
              <h2 className="g-title">{dayObj.task}</h2>
              <div className="g-when">{dateLabel(dayObj.date)}</div>

              {sim.runsPaused && (
                <div className="g-flag">🔔 MoMo đang chờ bạn quyết định một lần <b>Tự động góp</b>. Bấm <b>Xem thông báo</b> bên dưới.</div>
              )}

              {dayObj.note && <NoteScene note={dayObj.note} />}
              {dayObj.pay && <PayScene pay={dayObj.pay} />}
              {dayObj.bill && <BillScene bill={dayObj.bill} />}

              <p className="g-p">{rich(dayObj.story)}</p>

              {dayObj.chat && <ChatScene chat={dayObj.chat} />}
              {dayObj.list && <ListScene list={dayObj.list} items={dayObj.items} step={dueStep} payments={sim.payments} day={dayObj.day} />}

              {repaid > 0 && (
                <div className="g-flag warn">🤝 Lương vừa về đã trừ <b>{vnd(repaid)}</b> bạn vay bạn bè lúc quỹ Chi tiêu tháng không đủ tiền ăn ở.</div>
              )}

              <div className="g-label">Việc của bạn</div>
              <div className="g-todo">{rich(dayObj.goal)}</div>

              {dayObj.kind === 'payday' && (
                <div className="g-meter">
                  <div className="g-meter-row"><span>Ví MoMo còn</span><b className={state.wallet === 0 ? 'ok' : ''}>{vnd(state.wallet)}</b></div>
                  <div className="g-meter-bar"><i style={{ width: `${splitPct}%` }} /></div>
                </div>
              )}
              {dayObj.kind === 'setup' && (
                <div className="g-meter">
                  <div className="g-meter-row"><span>Quỹ mới</span><b className={sim.goalQuyId ? 'ok' : ''}>{sim.goalQuyId ? `✓ ${goal?.name || 'Đã tạo'}` : 'Chưa tạo'}</b></div>
                </div>
              )}

              {cardOptions && (
                <>
                  <div className="g-label">{dayObj.kind === 'choice' ? 'Bạn trả lời' : `Chọn mức cho: ${dueItem.label}`}</div>
                  <div className="g-replies">
                    {cardOptions.map((opt) => {
                      const can = totalMoney >= opt.amount
                      return (
                        <button key={opt.tier} type="button" className="g-reply" disabled={!can} onClick={() => pick(opt)}>
                          <span className="g-reply-main">
                            <b>{opt.label}</b>
                            <span>{can ? opt.tag : 'Bạn không đủ tiền cho mức này'}</span>
                          </span>
                          <span className="g-reply-amt">{vnd(opt.amount)}</span>
                          <span className="g-reply-go" aria-hidden="true">›</span>
                        </button>
                      )
                    })}
                    {dayObj.kind === 'choice' && (
                      <button type="button" className="g-reply skip"
                        onClick={() => dispatch({ type: 'SIM_COMPLETE_DAY', day: dayObj.day, choice: { rank: 0, tier: 'skip', label: dayObj.skipLabel, amount: 0 } })}>
                        <span className="g-reply-main">
                          <b>{dayObj.skipLabel}</b>
                          <span>“{dayObj.skipReply}”</span>
                        </span>
                        <span className="g-reply-amt">0đ</span>
                        <span className="g-reply-go" aria-hidden="true">›</span>
                      </button>
                    )}
                  </div>
                  <button type="button" className="g-link" onClick={close}>Xem ứng dụng trước ›</button>
                </>
              )}

              {stuck && (
                <div className="g-flag warn">Tất cả quỹ và Ví MoMo cộng lại cũng không đủ {vnd(minNeeded)}. Bấm <b>Sang bước tiếp theo</b> để đi tiếp.</div>
              )}
              {needsCombine && (
                <div className="g-flag">Không nguồn nào đủ {vnd(minNeeded)} một mình. Rút tiền từ các quỹ về <b>Ví MoMo</b>, rồi chọn <b>Ví MoMo</b> khi thanh toán.</div>
              )}

              {hints.length > 0 && (
                <>
                  <button type="button" className="g-hint-btn" onClick={toggleHint} aria-expanded={hintOpen}>
                    <span aria-hidden="true">💡</span><span>Gợi ý cách làm</span><span aria-hidden="true">{hintOpen ? '▴' : '▾'}</span>
                  </button>
                  {hintOpen && <ol className="g-hint">{hints.map((t, i) => <li key={i}>{rich(t)}</li>)}</ol>}
                </>
              )}
              <div className="g-foot">🔁 {rich(MOVE_MONEY_NOTE[isA ? 'A' : 'B'])} Thu gọn thẻ này để dùng ứng dụng; bấm thanh trên cùng để mở lại.</div>
            </CardBody>

            {hasActions && (
            <div className="g-card-actions">
              {sim.runsPaused && (
                <button className="g-btn primary" onClick={() => dispatch({ type: 'SIM_RUNS_RESUME' })}>🔔 Xem thông báo Tự động góp</button>
              )}

              {dayObj.kind === 'setup' && (
                <>
                  <button className="g-btn primary" disabled={!sim.goalQuyId} onClick={() => dispatch({ type: 'SIM_COMPLETE_DAY', day: dayObj.day })}>
                    {sim.goalQuyId ? 'Xong, sang ngày tiếp theo' : 'Tạo quỹ xong rồi bấm vào đây'}
                  </button>
                  {!sim.goalQuyId && <button className="g-btn" onClick={close}>Vào ứng dụng</button>}
                </>
              )}

              {dayObj.kind === 'payday' && !sim.runsPaused && (
                <button className="g-btn primary" onClick={close}>Vào ứng dụng chia lương</button>
              )}

              {payAmount > 0 && !stuck && (
                <>
                  <button className="g-btn primary" onClick={() => startCheckout({ label: dueItem ? dueItem.label : dayObj.itemLabel, amount: payAmount, rank: 1, tier: dueItem ? 'required' : 'emergency' }, { item: dueItem ? dueItem.key : 'emergency' })}>
                    Thanh toán {vnd(payAmount)}
                  </button>
                  <button className="g-btn" onClick={close}>{needsCombine ? 'Vào ứng dụng để chuyển tiền' : 'Xem ứng dụng trước'}</button>
                </>
              )}
              {stuck && (
                <button className="g-btn primary" onClick={() => dispatch({ type: 'SIM_SKIP_ITEM', item: dueItem?.key || 'emergency', amount: minNeeded })}>Sang bước tiếp theo</button>
              )}
            </div>
            )}

            {notesOpen && (
              <div className="g-notes" role="dialog" aria-label="Sổ tay">
                <div className="g-card-top">
                  <div className="g-card-prog"><div className="g-kicker">📒 Sổ tay của bạn</div></div>
                  <button type="button" className="g-chip-btn dark" onClick={() => setNotesOpen(false)}>Đóng ✕</button>
                </div>
                <div className="g-notes-list">
                  {sc.notes.map((n, i) => (
                    <div key={i} className="g-notes-row"><span className="g-notes-ico" aria-hidden="true">{n.icon}</span><span>{rich(n.text)}</span></div>
                  ))}
                  <div className="g-notes-row"><span className="g-notes-ico" aria-hidden="true">↔️</span><span>{rich(MOVE_MONEY_NOTE[isA ? 'A' : 'B'])}</span></div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}

// The card's scrolling part. When there is more below the fold, a pill says so (testers must not miss the options).
function CardBody({ children, watch }) {
  const ref = useRef(null)
  const [more, setMore] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    // "more" = something the tester must see (what to do, the options, a warning) is still below the fold
    const check = () => {
      const must = el.querySelectorAll('.g-todo, .g-replies, .g-meter, .g-flag')
      const last = must[must.length - 1]
      setMore(!!last && last.getBoundingClientRect().bottom > el.getBoundingClientRect().bottom + 6)
    }
    check()
    el.addEventListener('scroll', check, { passive: true })
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(check) : null
    ro?.observe(el)
    const t = setTimeout(check, 450) // after the scene's entrance animation
    return () => { el.removeEventListener('scroll', check); ro?.disconnect(); clearTimeout(t) }
  }, [watch])
  return (
    <div className={`g-card-scroll ${more ? 'has-more' : ''}`}>
      <div className="g-card-body" ref={ref}>{children}</div>
      {more && (
        <button type="button" className="g-more" onClick={() => ref.current?.scrollBy({ top: ref.current.clientHeight * 0.75, behavior: 'smooth' })}>
          Kéo xuống để xem tiếp ▾
        </button>
      )}
    </div>
  )
}

const signed = (n) => `${n > 0 ? '+' : '−'}${vnd(Math.abs(n))}`

// Between two tasks: the dates, how many days went by, and what those days did to the tester's money.
function TimePasses({ splash, sc, onDone }) {
  const next = getSimDay(sc.id, splash.toDay)
  const days = splash.fromDate && splash.toDate ? daysBetween(splash.fromDate, splash.toDate) : 0
  const items = splash.items || []
  return (
    <div className="g g-time" role="dialog" aria-label="Thời gian trôi qua">
      <div className="g-time-scroll">
        <div className="g-time-done">✓ Xong nhiệm vụ {splash.fromDay}</div>
        {days > 0 && (
          <div className="g-time-cal">
            <CalTile iso={splash.fromDate} lg className="dim" />
            <div className="g-time-arrow"><span>{days} ngày</span><i /></div>
            <CalTile iso={splash.toDate} lg className="to" />
          </div>
        )}
        {items.length > 0 && (
          <div className="g-ledger">
            <div className="g-ledger-h">TRONG {days} NGÀY ĐÓ</div>
            {items.map((it, i) => (
              <div key={i} className={`g-led ${it.tone || ''}`}>
                <span className="g-led-ico" aria-hidden="true">{it.icon}</span>
                <span className="g-led-main"><b>{it.label}</b>{it.sub && <span>{it.sub}</span>}</span>
                <span className="g-led-amt">{it.amountText || signed(it.amount)}</span>
              </div>
            ))}
          </div>
        )}
        <div className="g-time-next">
          <div className="g-kicker">Tiếp theo · nhiệm vụ {splash.toDay}/{SIM_TOTAL_DAYS}</div>
          <div className="g-time-next-t">{next.task}</div>
        </div>
      </div>
      <div className="g-time-foot">
        <button className="g-btn sun" onClick={onDone}>Tiếp tục</button>
      </div>
    </div>
  )
}

// ---- Scenes: what each moment looks like in life -----------------------------------------------------------------------
function Rows({ lines, total, totalLabel }) {
  return (
    <div className="g-rows">
      {lines.map((l) => <div key={l.label} className="g-row"><span>{l.label}</span><i /><b>{vnd(l.amount)}</b></div>)}
      <div className="g-row total"><span>{totalLabel}</span><i /><b>{vnd(total)}</b></div>
    </div>
  )
}

function NoteScene({ note }) {
  return (
    <div className="g-scene">
      <div className="g-note">
        <div className="g-note-title">{note.title}</div>
        <Rows lines={note.lines} total={note.total} totalLabel="Cần khoảng" />
        <span className="g-note-by">trước {note.by}</span>
        <div className="g-note-memo">{note.memo}</div>
      </div>
    </div>
  )
}

function PayScene({ pay }) {
  return (
    <div className="g-scene">
      <div className="g-notif">
        <span className="g-notif-ico" aria-hidden="true">💰</span>
        <div className="g-notif-main">
          <div className="g-notif-top"><span>Ví MoMo · vừa xong</span>{pay.tag && <span className="g-notif-tag">{pay.tag}</span>}</div>
          <div className="g-notif-amt">+{vnd(pay.amount)}</div>
          <div className="g-notif-lbl">{pay.label}</div>
        </div>
      </div>
    </div>
  )
}

function ChatScene({ chat }) {
  const people = [...new Set(chat.messages.map((m) => m.who))]
  return (
    <div className="g-scene">
      <div className="g-chat">
        <div className="g-chat-head">
          <span className="g-avas" aria-hidden="true">
            {people.map((p, i) => <span key={p} className={`g-ava c${i % 3}`}>{p[0]}</span>)}
          </span>
          <div>
            <div className="g-chat-name">{chat.group}</div>
            <div className="g-chat-sub">{people.join(', ')} đang chờ bạn trả lời</div>
          </div>
        </div>
        <div className="g-msgs">
          {chat.messages.map((m, i) => (
            <div key={i} className="g-msg">
              <span className={`g-ava c${people.indexOf(m.who) % 3}`} aria-hidden="true">{m.who[0]}</span>
              <div>
                <div className="g-msg-who">{m.who}</div>
                <div className="g-bubble">{m.text}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function BillScene({ bill }) {
  return (
    <div className="g-scene g-bill-wrap">
      <div className="g-bill">
        <div className="g-bill-shop">{bill.shop}</div>
        <div className="g-bill-sub">Phiếu sửa chữa</div>
        <Rows lines={bill.lines} total={bill.total} totalLabel="Tổng cộng" />
        <span className="g-stamp">Phải trả hôm nay</span>
      </div>
    </div>
  )
}

function ListScene({ list, items, step, payments, day }) {
  return (
    <div className="g-scene">
      <div className="g-list">
        <div className="g-list-title">{list.title}</div>
        {items.map((it, i) => {
          const paid = (payments || []).find((p) => p.day === day && p.item === it.key)
          const status = i < step ? 'done' : i === step ? 'now' : ''
          return (
            <div key={it.key} className={`g-item ${status}`}>
              <span className="g-check" aria-hidden="true">{i < step ? '✓' : ''}</span>
              <span className="g-item-main">
                <b>{it.label}</b>
                <span>{i < step ? (paid ? 'Đã trả' : 'Đã bỏ qua') : it.options ? 'Có 3 mức để chọn' : 'Bắt buộc'}</span>
              </span>
              <span className="g-item-amt">{paid ? vnd(paid.amount) : it.options ? '' : vnd(it.amount)}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
