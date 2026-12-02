import React, { useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { TopBar, Button, Cap, Progress, MoneyInput } from '../components/ui.jsx'
import { vnd, fmtDate } from '../lib/money.js'

// Due date: "góp vào, giữ lại, chi đúng việc". Pay straight from the Quỹ,
// or top up a shortfall from the buffer, then close or repeat for next year.
export default function DuePay({ nav, params }) {
  const { state, dispatch } = useStore()
  const q = state.quys.find((x) => x.id === params.id)
  const [method, setMethod] = useState('qr')
  const [amt, setAmt] = useState(q ? q.saved : 0)
  const [paid, setPaid] = useState(false)
  if (!q) return null
  const short = Math.max(0, q.target - q.saved)
  const buffer = state.quys.find((x) => x.type === 'buffer' && x.status === 'active' && x.saved > 0)
  const methods = [
    { id: 'qr', icon: '📷', label: 'Quét mã QR' },
    { id: 'bill', icon: '🧾', label: 'Thanh toán hoá đơn' },
    { id: 'transfer', icon: '💸', label: 'Chuyển tiền' },
    { id: 'wallet', icon: '👛', label: 'Rút về Ví để tiêu dần' },
  ]

  if (paid) {
    return (
      <div className="screen-pad">
        <div className="celebrate">🏁</div>
        <h2 className="center" style={{ margin: '8px 0 4px' }}>Xong việc {q.name}!</h2>
        <div className="center muted small">Khoản lớn đã được chi từ đúng ngăn của nó, không đụng tới tiền sinh hoạt.</div>
        <div className="card mt24">
          <div className="bold small">Năm sau vẫn có {q.name.replace(/\s*\d{4}/, '')}?</div>
          <div className="tiny muted">Tạo lại Quỹ với cùng mục tiêu, hệ thống tính lại số góp mỗi kỳ.</div>
          <Button block variant="soft" className="mt12" onClick={() => { dispatch({ type: 'REPEAT', quyId: q.id }); nav.home() }}>Tạo lại cho năm sau</Button>
        </div>
        <Button block className="mt16" onClick={nav.home}>Về Quỹ của tôi</Button>
      </div>
    )
  }

  const pay = () => {
    const m = methods.find((x) => x.id === method)
    if (method === 'wallet') dispatch({ type: 'WITHDRAW', quyId: q.id, amount: amt })
    else dispatch({ type: 'PAY', quyId: q.id, amount: amt, label: `${m.label} · ${q.name}` })
    if (amt >= q.saved) dispatch({ type: 'COMPLETE', quyId: q.id })
    setPaid(true)
  }

  return (
    <>
      <TopBar title="Đến hạn chi" onBack={nav.back} right={<Cap kind="new" />} />
      <div className="screen-pad">
        <div className="card center">
          <div className="emoji-tile lg" style={{ margin: '0 auto' }}>{q.emoji}</div>
          <div className="bold mt12" style={{ fontSize: 18 }}>{q.name}</div>
          <div className="small muted">Hạn {fmtDate(q.due)}</div>
          <div className="mt12" style={{ fontSize: 26, fontWeight: 800 }}>{vnd(q.saved)}</div>
          <div className="mt8"><Progress value={q.saved} max={q.target} tone={short ? 'warn' : 'good'} /></div>
          <div className="small mt8">{short ? <span style={{ color: 'var(--warn)' }}>Còn thiếu {vnd(short)} so với mục tiêu</span> : <span style={{ color: 'var(--good)' }}>Đủ tiền rồi 🎉</span>}</div>
        </div>

        {short > 0 && buffer && (
          <div className="card mt12">
            <div className="small">Bù phần thiếu từ <b>{buffer.name}</b> (còn {vnd(buffer.saved)}) thay vì lấy tiền sinh hoạt?</div>
            <Button block variant="soft" className="mt12" onClick={() => {
              const m = Math.min(short, buffer.saved)
              dispatch({ type: 'MOVE', from: buffer.id, to: q.id, amount: m, fromName: buffer.name, toName: q.name })
              setAmt(q.saved + m)
            }}>Lấy {vnd(Math.min(short, buffer.saved))} từ Quỹ đệm</Button>
          </div>
        )}

        <div className="section-title"><span>Chi thế nào? <Cap kind="existing">Nguồn tiền thanh toán</Cap></span></div>
        {methods.map((x) => (
          <button key={x.id} className={`kit-card ${method === x.id ? 'sel' : ''}`} style={{ padding: 12 }} onClick={() => setMethod(x.id)}>
            <div style={{ fontSize: 22 }}>{x.icon}</div>
            <div className="grow bold small">{x.label}</div>
          </button>
        ))}
        <div className="field"><label>Số tiền</label><MoneyInput value={amt} onChange={(v) => setAmt(Math.min(v, q.saved))} /></div>
      </div>
      <div className="footer-cta">
        <Button block disabled={!amt} onClick={pay}>{method === 'wallet' ? 'Rút' : 'Thanh toán'} {vnd(amt)} từ Quỹ</Button>
      </div>
    </>
  )
}
