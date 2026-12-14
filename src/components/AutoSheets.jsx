import React, { useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { Sheet, Btn, Chip } from './ui.jsx'
import { IChevron } from './icons.jsx'
import { vnd, digits, fmtDate } from '../lib/format.js'
import { describe, projectGoal, perMonth, sourceLabel, sourceBalance } from '../lib/autopull.js'

// Version A sheets for "Tự động góp", designed around the user's state of mind:
//  - PlanReadySheet: the end of setup should feel like a finish line (peak-end), restate the plan as a
//    promise (commitment) and offer a small first step so progress is not 0% (endowed progress).
//  - AutoNoticeSheet: the money moment. Say what will move, when and from where, the day before, and let the
//    user skip this time (trust: "trừ tiền không lí do" is the fear the research found).
//  - AutoOverviewSheet: every schedule in one place (control), with the demo trigger tucked away.

export function PlanReadySheet({ q, onClose }) {
  const { state, dispatch } = useStore()
  const [kick, setKick] = useState(100_000)
  const ap = q.autoPull
  const proj = q.goal && ap ? projectGoal(q, ap) : null
  const close = () => { dispatch({ type: 'PLAN_READY_DONE' }); onClose?.() }
  const start = () => {
    dispatch({ type: 'GOP', id: q.id, amount: kick, source: 'kickstart', note: 'Góp khởi động' })
    dispatch({ type: 'LOG', name: 'kickstart_contribute', props: { quyId: q.id, amount: kick } })
    close()
  }
  return (
    <Sheet open onClose={close} title={null} className="sheet-plain">
      <div className="pr">
        <div className="pr-badge" aria-hidden="true">✓</div>
        <div className="pr-title">Kế hoạch đã sẵn sàng!</div>
        <div className="pr-sub">Từ giờ {q.name} tự đầy dần, bạn không cần nhớ.</div>
        <div className="pr-lines">
          {q.goal && (
            <div className="pr-line"><span>{q.goal.emoji || '🎯'}</span><span className="grow">Mục tiêu <b>{vnd(q.goal.amount)}</b>{q.goal.due && <> trước <b>{fmtDate(q.goal.due)}</b></>}</span></div>
          )}
          {ap && (
            <div className="pr-line"><span>🔁</span><span className="grow">Tự động góp <b>{vnd(ap.amount)}</b> · {describe(ap).when}<span className="pr-dim">Lần đầu {fmtDate(ap.nextRun)}{ap.remind ? ' · nhắc trước 1 ngày' : ''}</span></span></div>
          )}
          {proj && (
            <div className={`pr-line ${proj.onTime ? 'ok' : 'warn'}`}>
              <span>{proj.onTime ? '📅' : '⚠️'}</span>
              <span className="grow">
                {proj.onTime
                  ? <>Dự kiến đủ vào <b>{fmtDate(proj.reachDate)}</b>{q.goal.due && proj.reachDate < q.goal.due ? ', kịp hạn' : ''}</>
                  : <>Theo lịch này còn thiếu <b>{vnd(proj.shortfall)}</b> vào hạn. Bạn có thể tăng số tiền sau.</>}
              </span>
            </div>
          )}
        </div>
        {q.goal && q.balance < q.goal.amount && (
          <div className="pr-kick">
            <div className="pr-kick-h">Khởi động ngay với một khoản nhỏ?</div>
            <div className="chip-wrap">
              {[50_000, 100_000, 200_000].filter((v) => v <= state.wallet).map((v) => (
                <Chip key={v} on={kick === v} onClick={() => setKick(v)}>{digits(v)}</Chip>
              ))}
            </div>
          </div>
        )}
        {q.goal && q.balance < q.goal.amount && kick <= state.wallet
          ? <Btn className="w100 mt16" onClick={start}>Góp {vnd(kick)} để khởi động</Btn>
          : <Btn className="w100 mt16" onClick={close}>Xong</Btn>}
        {q.goal && q.balance < q.goal.amount && <button className="pr-later" onClick={close}>Để sau</button>}
      </div>
    </Sheet>
  )
}

export function AutoNoticeSheet({ nav }) {
  const { state, dispatch } = useStore()
  const n = state.autoNotice
  if (!n || state.variant !== 'A') return null
  // money comes from each schedule's own source (Ví MoMo, linked bank, Túi Thần Tài)
  const bySrc = {}
  n.items.forEach((it) => { const k = it.from || 'wallet'; bySrc[k] = (bySrc[k] || 0) + it.amount })
  const srcKeys = Object.keys(bySrc)
  const shortKeys = srcKeys.filter((k) => bySrc[k] > sourceBalance(state, k))
  const short = shortKeys.length > 0
  return (
    <Sheet open onClose={() => dispatch({ type: 'AUTO_NOTICE_DISMISS' })} title="Nhắc trước · Tự động góp" className="sheet-gray">
      <div className="an">
        <div className="an-when">🔔 Ngày mai, <b>{fmtDate(n.date)}</b>, MoMo sẽ chuyển từ {srcKeys.map(sourceLabel).join(', ')}:</div>
        <div className="card an-list">
          {n.items.map((it) => (
            <button key={it.quyId} className="an-item" onClick={() => { dispatch({ type: 'AUTO_NOTICE_DISMISS' }); nav.go('autopull', { id: it.quyId }) }}>
              <span>{it.emoji}</span><span className="grow">{it.name}</span><b>{vnd(it.amount)}</b><IChevron size={16} />
            </button>
          ))}
          <div className="an-total"><span className="grow">Tổng</span><b>{vnd(n.total)}</b></div>
        </div>
        <div className={`an-wallet ${short ? 'warn' : ''}`}>
          {srcKeys.filter((k) => k !== 'bank').map((k) => `${sourceLabel(k)} hiện có ${vnd(sourceBalance(state, k))}. `).join('')}
          {short ? `Chưa đủ ở ${shortKeys.map(sourceLabel).join(', ')}: hãy nạp thêm trước ngày mai, nếu không lần này sẽ được bỏ qua và chuỗi được bảo vệ nếu còn lượt.` : 'Đủ cho lần chuyển này.'}
        </div>
        <Btn className="w100" onClick={() => dispatch({ type: 'AUTO_PULL_RUN_NEXT', confirmed: true })}>Để nguyên, chuyển như lịch</Btn>
        <Btn kind="outline" className="w100 mt8" onClick={() => dispatch({ type: 'AUTO_PULL_SKIP_DUE' })}>Bỏ qua lần này</Btn>
        <div className="an-foot">Bỏ qua không mất chuỗi nếu còn lượt bảo vệ chuỗi. Sửa hoặc tắt lịch bất cứ lúc nào.</div>
      </div>
    </Sheet>
  )
}

export function AutoOverviewSheet({ open, onClose, nav }) {
  const { state, dispatch } = useStore()
  const list = state.quys.filter((q) => q.autoPull)
  const monthly = list.filter((q) => q.autoPull.active).reduce((t, q) => t + perMonth(q.autoPull), 0)
  return (
    <Sheet open={open} onClose={onClose} title="Lịch tự động góp" className="sheet-gray">
      <div className="ao-total">Khoảng <b>{vnd(monthly)}</b> mỗi tháng sẽ tự chuyển vào {list.filter((q) => q.autoPull.active).length} quỹ.</div>
      <div className="card ao-list">
        {list.map((q) => {
          const proj = q.goal && q.autoPull.active ? projectGoal(q, q.autoPull) : null
          return (
            <button key={q.id} className="ao-item" onClick={() => { onClose(); nav.go('autopull', { id: q.id }) }}>
              <span className="ao-emoji">{q.goal?.emoji || '💰'}</span>
              <span className="grow">
                <span className="bold">{q.name}</span>
                <span className="ao-sub">{q.autoPull.active ? `${describe(q.autoPull).short} · lần tới ${fmtDate(q.autoPull.nextRun)}` : (q.autoPull.doneAt ? 'Đã đủ mục tiêu · đã dừng' : 'Đang tạm dừng')}</span>
                {proj && <span className={`ao-proj ${proj.onTime ? 'ok' : 'warn'}`}>{proj.onTime ? `✓ Dự kiến đủ ${fmtDate(proj.reachDate)}` : `⚠ Thiếu ${vnd(proj.shortfall)} vào hạn`}</span>}
              </span>
              <IChevron size={18} />
            </button>
          )
        })}
      </div>
      {/* in a tester test the story's clock runs the schedules, so the demo shortcut is hidden */}
      {!state.sim?.active && (
        <div className="demo-box">
          <div className="demo-label">Chế độ trình diễn · tua đến lần chuyển tiếp theo</div>
          <Btn kind="outline" className="w100" onClick={() => { onClose(); dispatch({ type: 'AUTO_PULL_RUN_NEXT' }) }}>⏩ Chạy lần tự động góp tiếp theo</Btn>
        </div>
      )}
    </Sheet>
  )
}
