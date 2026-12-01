import React, { useState } from 'react'
import { StoreProvider, useStore } from './lib/store.jsx'
import { Toast } from './components/ui.jsx'
import { fmtDate } from './lib/money.js'
import Home from './screens/Home.jsx'
import StarterKit from './screens/StarterKit.jsx'
import PlanCreated from './screens/PlanCreated.jsx'
import PaydaySplit from './screens/PaydaySplit.jsx'
import QuyDetail from './screens/QuyDetail.jsx'
import DuePay from './screens/DuePay.jsx'
import ActionCenter from './screens/ActionCenter.jsx'
import BlankCreate from './screens/BlankCreate.jsx'

const SCREENS = {
  home: Home,
  kit: StarterKit,
  created: PlanCreated,
  split: PaydaySplit,
  quy: QuyDetail,
  due: DuePay,
  action: ActionCenter,
  blank: BlankCreate,
}

function Phone() {
  const { state } = useStore()
  const [stack, setStack] = useState([{ name: 'home' }])
  const nav = {
    go: (name, params = {}) => setStack((s) => [...s, { name, params }]),
    replace: (name, params = {}) => setStack((s) => [...s.slice(0, -1), { name, params }]),
    back: () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)),
    home: () => setStack([{ name: 'home' }]),
  }
  const top = stack[stack.length - 1]
  const Screen = SCREENS[top.name] || Home
  const d = new Date(state.today)
  return (
    <div className="phone">
      <div className="statusbar">
        <span>9:41</span>
        <span className="tiny muted" style={{ fontWeight: 600 }}>
          {String(d.getUTCDate()).padStart(2, '0')}/{String(d.getUTCMonth() + 1).padStart(2, '0')}
        </span>
        <span>5G ▮▮▮</span>
      </div>
      <div className="screen" key={top.name + JSON.stringify(top.params)}>
        <Screen nav={nav} params={top.params} />
      </div>
      <Toast />
      <PhoneResetBridge onReset={nav.home} />
    </div>
  )
}

// When the demo panel resets state, send the phone back to Home.
let resetListener = null
function PhoneResetBridge({ onReset }) {
  resetListener = onReset
  return null
}

function DemoPanel() {
  const { state, dispatch } = useStore()
  const exportCsv = () => {
    const keys = Array.from(new Set(state.events.flatMap((e) => Object.keys(e))))
    const rows = [keys.join(','), ...state.events.map((e) => keys.map((k) => JSON.stringify(e[k] ?? '')).join(','))]
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')
    a.download = `quy-mvp-events-${stamp}.csv`
    a.click()
  }
  const clearLog = () => {
    if (window.confirm('Xoá toàn bộ event log? Hãy tải CSV trước nếu cần giữ dữ liệu.')) dispatch({ type: 'CLEAR_LOG' })
  }
  const reset = (variant) => { dispatch({ type: 'RESET', variant }); resetListener?.() }
  return (
    <div className="panel">
      <div className="dim tiny">Fulbright × MoMo · Final Project · MVP prototype</div>
      <h1>Quỹ Việc Sắp Tới</h1>
      <div className="dim">Ngày mô phỏng: <b style={{ color: '#fff' }}>{fmtDate(state.today)}</b></div>

      <h2>Người thử</h2>
      <input
        className="pinput"
        value={state.participant}
        onChange={(e) => dispatch({ type: 'PARTICIPANT', id: e.target.value.trim() })}
        placeholder="Mã người thử, VD: P01"
        aria-label="Mã người thử"
      />
      <div className="dim tiny mt8">Nhập mã rồi bấm A hoặc B để bắt đầu một phiên mới. Mã được ghi vào mọi sự kiện.</div>

      <h2>Phiên bản thử nghiệm (A/B)</h2>
      <div className="seg">
        <button className={state.variant === 'kit' ? 'on' : ''} onClick={() => reset('kit')}>A · Bộ khởi đầu</button>
        <button className={state.variant === 'blank' ? 'on' : ''} onClick={() => reset('blank')}>B · Tạo Quỹ trống</button>
      </div>

      <h2>Điều khiển thời gian</h2>
      <button className="pbtn" onClick={() => dispatch({ type: 'ADVANCE_PAYDAY' })} disabled={!state.profile}>
        💰 Tua đến kỳ lương tiếp theo
      </button>
      <button className="pbtn" onClick={() => dispatch({ type: 'ADVANCE_DUE' })} disabled={!state.profile}>
        📅 Tua đến ngày đến hạn gần nhất
      </button>
      <button className="pbtn" onClick={() => reset()}>↺ Bắt đầu lại</button>
      {!state.profile && <div className="dim tiny mt8">Tạo kế hoạch trên điện thoại trước để mở khoá tua thời gian.</div>}

      <h2>Trình bày</h2>
      <label className="chk">
        <input type="checkbox" checked={state.showBadges} onChange={() => dispatch({ type: 'BADGES' })} />
        Hiện nhãn <span className="cap cap-existing" style={{ marginLeft: 0 }}>CÓ SẴN</span> /
        <span className="cap cap-new" style={{ marginLeft: 0 }}>MỚI</span>
      </label>

      <h2>Event log ({state.events.length})</h2>
      <div className="log">
        {state.events.length === 0 && <span className="dim">Chưa có sự kiện</span>}
        {[...state.events].reverse().slice(0, 40).map((e, i) => (
          <div key={i}>
            <span className="dim">{e.pid ? e.pid + ' · ' : ''}{e.variant === 'blank' ? 'B' : 'A'} · {e.simDate}</span> {e.name}
            {e.total ? ` · ${e.total.toLocaleString('vi-VN')}đ` : ''}
            {e.source ? ` · ${e.source}` : ''}
          </div>
        ))}
      </div>
      <button className="pbtn" onClick={exportCsv} disabled={!state.events.length}>⬇ Tải CSV cho validation report</button>
      <button className="pbtn" onClick={clearLog} disabled={!state.events.length}>🗑 Xoá event log</button>
      <p className="dim tiny mt12">
        Dữ liệu là mô phỏng, không có giao dịch thật. Trạng thái được lưu trong trình duyệt này.
        Đổi A/B hoặc bắt đầu lại không xoá event log.
      </p>
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <div className="stage">
        <Phone />
        <DemoPanel />
      </div>
    </StoreProvider>
  )
}
