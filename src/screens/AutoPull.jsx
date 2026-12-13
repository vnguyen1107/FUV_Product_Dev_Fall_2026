import React, { useEffect, useRef, useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { Header, Field, Chip, Btn, Keypad, applyKey, Toggle } from '../components/ui.jsx'
import { IClearCircle } from '../components/icons.jsx'
import { MoneyBadge } from '../components/art.jsx'
import { digits, vnd, fmtDate } from '../lib/format.js'
import { FREQS, WEEKDAYS, firstRun, suggestAmount, describe, projectGoal, perMonth, SOURCES, sourceLabel } from '../lib/autopull.js'
import { IBankSrc, ITuiThanTai } from '../components/icons.jsx'

// "Tự động góp" setup (version A only). Styled like "Đặt mục tiêu" so it feels native to Quỹ.
export default function AutoPull({ nav, params }) {
  const { state, dispatch } = useStore()
  const q = state.quys.find((x) => x.id === params.id)
  const cur = q?.autoPull
  const [freq, setFreq] = useState(cur?.freq || 'monthly')
  const [day, setDay] = useState(cur?.day || 5)
  const initialSug = !cur && q ? suggestAmount(q, { amount: 0, freq: cur?.freq || 'monthly', day: cur?.day || 5 }) : null
  const [amount, setAmountRaw] = useState(cur?.amount || initialSug?.amount || 0)
  const [followPlan, setFollowPlan] = useState(!cur && !!initialSug)
  const setAmount = (v) => { setFollowPlan(false); setAmountRaw(typeof v === 'function' ? v(amount) : v) }
  const [untilGoal, setUntilGoal] = useState(cur ? !!cur.untilGoal : true)
  const [remind, setRemind] = useState(cur ? !!cur.remind : true)
  const [from, setFrom] = useState(cur?.from || 'wallet')
  const [focus, setFocus] = useState(false)
  const amountRef = useRef(null)
  useEffect(() => { dispatch({ type: 'LOG', name: 'auto_pull_open', props: { quyId: params.id, existing: !!cur } }) }, []) // eslint-disable-line
  useEffect(() => { if (focus) setTimeout(() => amountRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30) }, [focus])
  if (!q) return null

  const sched = { amount, freq, day }
  const sug = suggestAmount(q, sched)
  const first = firstRun(sched)
  const proj = q.goal && amount ? projectGoal(q, sched, first) : null
  const others = state.quys.filter((x) => x.id !== q.id && x.autoPull?.active).reduce((t, x) => t + perMonth(x.autoPull), 0)
  const monthlyAll = others + (amount ? perMonth(sched) : 0)
  const follow = (f, d) => {
    if (!followPlan) return
    const s2 = suggestAmount(q, { amount: 0, freq: f, day: d })
    if (s2) setAmountRaw(s2.amount)
  }
  const pickFreq = (f) => { const d = f === 'monthly' ? 5 : 1; setFreq(f); setDay(d); follow(f, d) }
  const pickDay = (d) => { setDay(d); follow(freq, d) }
  const save = () => {
    dispatch({ type: 'AUTO_PULL_SAVE', id: q.id, schedule: { amount, freq, day, untilGoal: !!q.goal && untilGoal, remind, from } })
    nav.back()
  }

  return (
    <div className="page page-goal has-top" onClick={() => setFocus(false)}>
      <div className={`fixed-top goal-top ${focus ? 'flat' : ''}`}>
        <Header title="Tự động góp" onBack={nav.back} nav={nav} />
      </div>
      <div className="page-scroll">
        <div className="pad goal-body">
          <div className="card goal-card ap-intro">
            <div className="ap-icon" aria-hidden="true">🔁</div>
            {params.fromCreate && <div className="ap-step">✓ Đã tạo quỹ và mục tiêu · Bước cuối</div>}
            <div className="ap-title">Tự chuyển tiền từ {sourceLabel(from)} vào <b>{q.name}</b></div>
            <div className="muted small">Không cần chia tiền thủ công mỗi lần nhận lương. Bạn có thể tạm dừng hoặc tắt bất cứ lúc nào.</div>
          </div>

          <div className="card goal-card">
            <Field label="Số tiền mỗi lần" required focused={focus}
              onClick={(e) => { e.stopPropagation(); setFocus(true) }}
              right={focus && amount > 0 && (
                <button className="clear-btn" onClick={(e) => { e.stopPropagation(); setAmount(0) }} aria-label="Xoá số tiền"><IClearCircle size={24} /></button>
              )}>
              <div ref={amountRef} className={`amount-display ${amount ? '' : 'ph'}`} role="textbox" aria-label="Số tiền mỗi lần">
                {amount ? digits(amount) : '0'}<span className="amount-d">đ</span>
                {focus && <span className="caret" />}
              </div>
            </Field>
            {sug && (
              <button className={`ap-suggest ${amount === sug.amount ? 'on' : ''}`} onClick={(e) => { e.stopPropagation(); setAmountRaw(sug.amount); setFollowPlan(true) }}>
                💡 Góp <b>{vnd(sug.amount)}</b> × {sug.runs} lần để đủ {vnd(q.goal.amount)} trước {fmtDate(q.goal.due)}
              </button>
            )}
            <div className="chip-wrap mt12">
              {[200_000, 500_000, 1_000_000].map((v) => (
                <Chip key={v} on={amount === v} onClick={(e) => { e.stopPropagation(); setAmount(v) }}>{digits(v)}</Chip>
              ))}
            </div>
          </div>

          <div className="card goal-card">
            <div className="sub-h">Tần suất</div>
            <div className="chip-wrap">
              {FREQS.map((f) => <Chip key={f.key} on={freq === f.key} onClick={(e) => { e.stopPropagation(); pickFreq(f.key) }}>{f.label}</Chip>)}
            </div>
            <div className="sub-h mt20">{freq === 'monthly' ? 'Ngày chuyển hằng tháng' : 'Thứ trong tuần'}</div>
            {freq === 'monthly' ? (
              <div className="ap-days" onClick={(e) => e.stopPropagation()}>
                {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
                  <button key={d} className={`ap-day ${day === d ? 'on' : ''}`} onClick={() => pickDay(d)}>{d}</button>
                ))}
              </div>
            ) : (
              <div className="chip-wrap">
                {WEEKDAYS.map((w, i) => <Chip key={w} on={day === i + 1} onClick={(e) => { e.stopPropagation(); pickDay(i + 1) }}>{w}</Chip>)}
              </div>
            )}
            <div className="muted small mt12">Mẹo: chọn ngày ngay sau ngày bạn nhận lương.</div>
          </div>

          <div className="card goal-card ap-settings" onClick={(e) => e.stopPropagation()}>
            <div className="ap-src">
              <div className="bold">Nguồn tiền</div>
              <div className="ap-src-list" role="radiogroup" aria-label="Nguồn tiền">
                {SOURCES.map((src) => {
                  const on = from === src.key
                  const sub = src.key === 'wallet' ? `Số dư ${vnd(state.wallet)}`
                    : src.key === 'ttt' ? `Số dư ${vnd(state.ttt ?? 0)}`
                      : 'Trừ thẳng từ tài khoản đã liên kết'
                  return (
                    <button key={src.key} type="button" role="radio" aria-checked={on} className={`ap-src-opt ${on ? 'on' : ''}`}
                      onClick={() => { setFrom(src.key); dispatch({ type: 'LOG', name: 'auto_pull_source_pick', props: { quyId: q.id, from: src.key } }) }}>
                      <span className={`ap-src-ico is-${src.key}`} aria-hidden="true">
                        {src.key === 'wallet' ? <MoneyBadge size={22} /> : src.key === 'bank' ? <IBankSrc size={20} /> : <ITuiThanTai size={20} />}
                      </span>
                      <span className="grow"><span className="ap-src-name">{src.label}</span><span className="ap-src-sub">{sub}</span></span>
                      <span className="ap-radio" aria-hidden="true" />
                    </button>
                  )
                })}
              </div>
            </div>
            {q.goal && (
              <div className="ap-row">
                <div className="grow"><div className="bold">Dừng khi đủ mục tiêu</div><div className="muted small">Tự tắt khi quỹ đạt {vnd(q.goal.amount)}</div></div>
                <Toggle on={untilGoal} onChange={setUntilGoal} label="Dừng khi đủ mục tiêu" />
              </div>
            )}
            <div className="ap-row">
              <div className="grow"><div className="bold">Nhắc trước 1 ngày</div><div className="muted small">Nhận thông báo trước mỗi lần chuyển</div></div>
              <Toggle on={remind} onChange={setRemind} label="Nhắc trước 1 ngày" />
            </div>
          </div>

          {amount > 0 && (
            <div className="ap-summary">
              Mỗi lần <b>{describe(sched).when}</b>, chuyển <b>{vnd(amount)}</b> từ <b>{sourceLabel(from)}</b> vào <b>{q.name}</b>.
              Lần đầu: <b>{fmtDate(first)}</b>. Nếu {sourceLabel(from)} không đủ tiền, lần đó sẽ được bỏ qua và bạn sẽ nhận thông báo.
              {proj && (
                <div className={`ap-proj ${proj.onTime ? 'ok' : 'warn'}`}>
                  {proj.onTime
                    ? <>✓ Dự kiến đủ {vnd(q.goal.amount)} vào <b>{fmtDate(proj.reachDate)}</b>{q.goal.due ? `, kịp hạn ${fmtDate(q.goal.due)}` : ''}.</>
                    : <>⚠ Theo lịch này còn thiếu <b>{vnd(proj.shortfall)}</b> vào hạn. {sug ? <>Thử <b>{vnd(sug.amount)}</b> hoặc góp thường xuyên hơn.</> : null}</>}
                </div>
              )}
              <div className="ap-all">Tổng tự động góp của bạn: khoảng <b>{vnd(monthlyAll)}</b>/tháng{others ? ' (tính cả các quỹ khác)' : ''}.</div>
            </div>
          )}

          {cur?.active && (
            <button className="ap-skip" onClick={(e) => { e.stopPropagation(); dispatch({ type: 'AUTO_PULL_SKIP_NEXT', id: q.id }); nav.back() }}>
              ⏭ Bỏ qua lần tới ({fmtDate(cur.nextRun)}) · tháng này eo hẹp?
            </button>
          )}
          {cur && (
            <div className="ap-manage" onClick={(e) => e.stopPropagation()}>
              <Btn kind="outline" onClick={() => { dispatch({ type: 'AUTO_PULL_PAUSE', id: q.id }); nav.back() }}>
                {cur.active ? 'Tạm dừng' : 'Tiếp tục'}
              </Btn>
              <Btn kind="outline" className="ap-off" onClick={() => { dispatch({ type: 'AUTO_PULL_DELETE', id: q.id }); nav.back() }}>Tắt tự động góp</Btn>
            </div>
          )}
          <div style={{ height: 12 }} />
        </div>
      </div>
      <div className="page-footer" onClick={(e) => e.stopPropagation()}>
        <Btn className="w100" disabled={!amount} onClick={save}>{cur ? 'Lưu thay đổi' : 'Bật tự động góp'}</Btn>
        {params.fromCreate && !cur && (
          <button className="ap-later" onClick={() => { dispatch({ type: 'LOG', name: 'auto_pull_later', props: { quyId: q.id } }); nav.back() }}>Để sau</button>
        )}
      </div>
      {focus && (
        <div onClick={(e) => e.stopPropagation()}>
          <Keypad onKey={(k) => setAmount((v) => applyKey(v, k))} />
        </div>
      )}
    </div>
  )
}
