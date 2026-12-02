import React, { useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { TopBar, Button, Cap, Sheet, Progress, Chip } from '../components/ui.jsx'
import { vnd } from '../lib/money.js'
import { planQuys, dueThisCycle, contributedThisCycle } from '../lib/cycle.js'

// Payday "Góp 1 chạm": the split is pre-filled from the plan; the user reviews
// and confirms once. Nothing moves without this confirmation, except Quỹ the
// user explicitly switched to auto-contribute.
export default function PaydaySplit({ nav }) {
  const { state, dispatch } = useStore()
  const payday = state.profile?.payday || 5
  const qs = planQuys(state.quys)
  const pending = qs.filter((q) => dueThisCycle(q, state.today, payday) > 0)
  const autoDone = qs.filter((q) => q.auto && contributedThisCycle(q, state.today, payday) > 0)
  const [amounts, setAmounts] = useState(() => Object.fromEntries(pending.map((q) => [q.id, dueThisCycle(q, state.today, payday)])))
  const [on, setOn] = useState(() => Object.fromEntries(pending.map((q) => [q.id, true])))
  const [confirm, setConfirm] = useState(false)
  const [done, setDone] = useState(0)

  const list = pending.filter((q) => on[q.id]).map((q) => ({ quyId: q.id, amount: amounts[q.id] || 0 }))
  const total = list.reduce((a, b) => a + b.amount, 0)
  const enough = total <= state.wallet

  const submit = () => {
    dispatch({ type: 'CONTRIBUTE', list, source: '1tap' })
    state.notifications.filter((n) => n.kind === 'payday' && !n.read).forEach((n) => dispatch({ type: 'READ', id: n.id }))
    setConfirm(false)
    setDone(total)
  }

  if (done) {
    return (
      <>
        <TopBar title="Góp theo kế hoạch" onBack={nav.home} />
        <div className="screen-pad">
          <div className="celebrate">✅</div>
          <h2 className="center" style={{ margin: '8px 0 4px' }}>Đã góp {vnd(done)}</h2>
          <div className="center muted small">Tiền đã nằm đúng ngăn. Tiến độ mới của bạn:</div>
          <div className="card mt24">
            {qs.map((q) => (
              <div key={q.id} style={{ padding: '10px 0' }}>
                <div className="row between small">
                  <span className="bold">{q.emoji} {q.name}</span>
                  <span>{vnd(q.saved)} / {vnd(q.target)}</span>
                </div>
                <div className="mt8"><Progress value={q.saved} max={q.target} /></div>
              </div>
            ))}
          </div>
          <Button block className="mt24" onClick={nav.home}>Về Quỹ của tôi</Button>
        </div>
      </>
    )
  }

  return (
    <>
      <TopBar title="Góp theo kế hoạch" onBack={nav.back} right={<Cap kind="new" />} />
      <div className="screen-pad">
        <div className="card" style={{ background: 'linear-gradient(135deg,#fff0f6,#fff)' }}>
          <div className="small muted">Kỳ lương ngày {payday}</div>
          <div className="bold" style={{ fontSize: 22 }}>Chia {vnd(total)} vào {list.length} Quỹ</div>
          <div className="small muted mt8">Từ Ví MoMo · số dư {vnd(state.wallet)}</div>
        </div>

        {autoDone.length > 0 && (
          <div className="callout good mt12">
            🔁 Đã tự góp theo quy tắc bạn đặt: {autoDone.map((q) => q.name).join(', ')}.
          </div>
        )}

        {pending.length === 0 ? (
          <div className="card mt16 center">
            <div style={{ fontSize: 40 }}>🙌</div>
            <div className="bold">Kỳ này bạn đã góp đủ</div>
            <Button block variant="soft" className="mt16" onClick={nav.home}>Về Quỹ của tôi</Button>
          </div>
        ) : (
          <div className="card mt16" style={{ paddingTop: 4, paddingBottom: 4 }}>
            {pending.map((q) => (
              <div key={q.id} className="row" style={{ padding: '12px 0', borderBottom: '1px solid var(--line)' }}>
                <button className={`check ${on[q.id] ? 'on' : ''}`} onClick={() => setOn({ ...on, [q.id]: !on[q.id] })} aria-label={`Chọn ${q.name}`}>
                  {on[q.id] ? '✓' : ''}
                </button>
                <div className="emoji-tile" style={{ width: 38, height: 38, fontSize: 19 }}>{q.emoji}</div>
                <div className="grow">
                  <div className="bold small ellipsis">{q.name}</div>
                  <div className="tiny muted">{vnd(q.saved)} / {vnd(q.target)}</div>
                </div>
                <div className="money-input sm" style={{ width: 120, opacity: on[q.id] ? 1 : 0.4 }}>
                  <input
                    inputMode="numeric"
                    value={(amounts[q.id] || 0).toLocaleString('vi-VN').replace(/,/g, '.')}
                    onChange={(e) => setAmounts({ ...amounts, [q.id]: parseInt(e.target.value.replace(/\D/g, ''), 10) || 0 })}
                    disabled={!on[q.id]}
                    aria-label={`Số tiền góp ${q.name}`}
                  />
                  <span>đ</span>
                </div>
              </div>
            ))}
            <div className="tiny muted" style={{ padding: '10px 0' }}>Bỏ chọn hoặc sửa số tiền nếu tháng này eo hẹp. Kế hoạch sẽ tự tính lại.</div>
          </div>
        )}
        {!enough && <div className="callout warn mt12">Ví MoMo không đủ. Giảm số tiền hoặc bỏ chọn bớt Quỹ.</div>}
      </div>
      {pending.length > 0 && (
        <div className="footer-cta">
          <Button block disabled={!total || !enough} onClick={() => setConfirm(true)}>Góp 1 chạm · {vnd(total)}</Button>
          <Button block variant="ghost" className="mt8" onClick={() => { dispatch({ type: 'LOG', name: 'split_skipped' }); nav.back() }}>Nhắc lại sau</Button>
        </div>
      )}

      <Sheet open={confirm} onClose={() => setConfirm(false)} title="Xác nhận góp Quỹ">
        {list.map((x) => {
          const q = qs.find((y) => y.id === x.quyId)
          return (
            <div key={x.quyId} className="row between small" style={{ padding: '6px 0' }}>
              <span>{q.emoji} {q.name}</span><b>{vnd(x.amount)}</b>
            </div>
          )
        })}
        <div className="row between mt12" style={{ borderTop: '1px solid var(--line)', paddingTop: 12 }}>
          <span className="bold">Tổng từ Ví MoMo</span><span className="bold brand" style={{ fontSize: 18 }}>{vnd(total)}</span>
        </div>
        <div className="tiny muted mt8">Bạn có thể rút lại về Ví MoMo bất cứ lúc nào.</div>
        <Button block className="mt16" onClick={submit}>Xác nhận</Button>
      </Sheet>
    </>
  )
}
