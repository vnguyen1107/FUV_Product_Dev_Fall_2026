import React, { useEffect, useState } from 'react'
import { StoreProvider, useStore, LOCKED_VARIANT } from './lib/store.jsx'
import { Toast } from './components/ui.jsx'
import { nowTime } from './lib/format.js'
import QuyHome from './screens/QuyHome.jsx'
import CreateQuy from './screens/CreateQuy.jsx'
import QuyDetail from './screens/QuyDetail.jsx'
import SetGoal from './screens/SetGoal.jsx'
import IOSWidgetPreview from './components/IOSWidgetPreview.jsx'

const SCREENS = { home: QuyHome, create: CreateQuy, quy: QuyDetail, goal: SetGoal, widgets: IOSWidgetPreview }

// On a real phone (narrow screen) the prototype fills the screen with no frame and no demo panel,
// so testers see something that feels like the app. On a computer it sits in a phone frame.
const isPhone = () => window.matchMedia('(max-width: 520px)').matches

function Phone({ framed, resetKey, widgetJumpKey }) {
  const { state, dispatch } = useStore()
  const [stack, setStack] = useState([{ name: 'home', params: {} }])
  useEffect(() => setStack([{ name: 'home', params: {} }]), [resetKey])
  useEffect(() => {
    if (widgetJumpKey > 0 && state.variant === 'A') {
      setStack((s) => (s[s.length - 1]?.name === 'widgets' ? s : [...s, { name: 'widgets', params: {} }]))
    }
  }, [widgetJumpKey, state.variant])
  const nav = {
    go: (name, params = {}) => setStack((s) => [...s, { name, params }]),
    replace: (name, params = {}) => setStack((s) => [...s.slice(0, -1), { name, params }]),
    toRootThen: (name, params = {}) => setStack([{ name: 'home', params: {} }, { name, params }]),
    back: () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)),
    home: () => setStack([{ name: 'home', params: {} }]),
  }
  const top = stack[stack.length - 1]
  useEffect(() => { dispatch({ type: 'LOG', name: 'screen_view', props: { screen: top.name } }) }, [top.name, stack.length]) // eslint-disable-line
  const Screen = SCREENS[top.name] || QuyHome
  const isDarkStatus = top.name === 'widgets'
  return (
    <div className={`phone ${framed ? 'framed' : 'bare'}`}>
      {framed && <StatusBar light={isDarkStatus} />}
      <div className="screen" key={stack.length + top.name + JSON.stringify(top.params)}>
        <Screen nav={nav} params={top.params} />
      </div>
      <Toast />
      {framed && <div className={`home-indicator ${isDarkStatus ? 'light' : ''}`} />}
    </div>
  )
}

function StatusBar({ light = false }) {
  const [t, setT] = useState(nowTime())
  useEffect(() => { const i = setInterval(() => setT(nowTime()), 20_000); return () => clearInterval(i) }, [])
  return (
    <div className={`statusbar ${light ? 'light' : ''}`}>
      <span className="sb-time">{t}</span>
      <span className="sb-icons" aria-hidden="true">
        <svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
        <svg width="16" height="12" viewBox="0 0 16 12"><path d="M8 11.5l2.2-2.6a3.2 3.2 0 00-4.4 0zM3.4 6.3a6.8 6.8 0 019.2 0l1.4-1.6a8.9 8.9 0 00-12 0zM.4 3.2a11 11 0 0115.2 0L17 1.6A13.1 13.1 0 00-1 1.6z" /></svg>
        <span className="sb-batt"><span>71</span></span>
      </span>
    </div>
  )
}

function DemoPanel({ onReset, onSwitchVariant, onOpenWidgets }) {
  const { state, dispatch } = useStore()
  const exportCsv = () => {
    const keys = Array.from(new Set(state.events.flatMap((e) => Object.keys(e))))
    const rows = [keys.join(','), ...state.events.map((e) => keys.map((k) => JSON.stringify(e[k] ?? '')).join(','))]
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv' }))
    a.download = `quy-momo-ui-events-${new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')}.csv`
    a.click()
  }
  return (
    <div className="panel">
      <div className="dim tiny">Fulbright × MoMo · Final Project</div>
      <h1>Bản mẫu Quỹ (giao diện MoMo)</h1>
      <p className="dim tiny">Bản mẫu cho lớp học, không phải ứng dụng MoMo thật. Không có tài khoản hay tiền thật; đừng nhập thông tin cá nhân thật.</p>

      {LOCKED_VARIANT ? (
        <>
          <h2>Phiên bản</h2>
          <div className="plock">{LOCKED_VARIANT === 'A' ? 'Bản MVP · có tính năng mới' : 'Bản MoMo gốc · chưa có tính năng mới'}</div>
        </>
      ) : (
      <>
      <h2>Phiên bản thử nghiệm (A/B)</h2>
      <div className="pseg">
        <button className={state.variant === 'A' ? 'on' : ''} onClick={() => onSwitchVariant('A')}>
          Bản A · MVP mới
        </button>
        <button className={state.variant === 'B' ? 'on' : ''} onClick={() => onSwitchVariant('B')}>
          Bản B · MoMo gốc
        </button>
      </div>
      <div className="dim tiny mt8">
        {state.variant === 'A'
          ? 'Có thanh ngân sách + cảnh báo <20%, Chuỗi kỳ giữ nhịp & Xem trước Widget iOS (4×2, 2×2).'
          : 'Bản đối chứng giống MoMo Quỹ hiện tại (chỉ hiển thị số dư).'}
      </div>
      </>
      )}
      {state.variant === 'A' && (
        <button className="pbtn pbtn-accent" onClick={onOpenWidgets}>
          📱 Mở xem trước Widget iOS
        </button>
      )}

      <h2>Người thử</h2>
      <input className="pinput" value={state.participant} placeholder="Mã người thử, VD: P01" aria-label="Mã người thử"
        onChange={(e) => dispatch({ type: 'PARTICIPANT', id: e.target.value.trim() })} />
      <button className="pbtn" onClick={onReset}>↺ Bắt đầu phiên mới</button>
      <div className="dim tiny mt8">Phiên mới đưa điện thoại về trạng thái ban đầu. Event log được giữ lại.</div>

      <h2>Event log ({state.events.length})</h2>
      <div className="log">
        {state.events.length === 0 && <span className="dim">Chưa có sự kiện</span>}
        {[...state.events].reverse().slice(0, 40).map((e, i) => (
          <div key={i}>
            <span className="dim">[{e.variant}] {e.pid ? e.pid + ' · ' : ''}{e.t.slice(11, 19)}</span> {e.name}
            {e.screen ? ` · ${e.screen}` : ''}
            {e.feature ? ` · ${e.feature}` : ''}
            {e.stage ? ` · ${e.stage}` : ''}
            {e.dest ? ` · ${e.dest}` : ''}
            {e.amount ? ` · ${e.amount.toLocaleString('vi-VN')}đ` : ''}
            {typeof e.remainPct === 'number' ? ` (${e.remainPct}%)` : ''}
          </div>
        ))}
      </div>
      <button className="pbtn" onClick={exportCsv} disabled={!state.events.length}>⬇ Tải CSV</button>
      <button className="pbtn" disabled={!state.events.length}
        onClick={() => window.confirm('Xoá toàn bộ event log? Hãy tải CSV trước nếu cần giữ dữ liệu.') && dispatch({ type: 'CLEAR_LOG' })}>🗑 Xoá event log</button>
      <p className="dim tiny mt12">Trên điện thoại thật, bản mẫu hiện toàn màn hình. Dùng <code>?variant=A&amp;pid=P01&amp;reset=1</code> để cấu hình nhanh cho người thử.</p>
    </div>
  )
}

function Stage() {
  const { dispatch } = useStore()
  const [phone, setPhone] = useState(isPhone())
  const [resetKey, setResetKey] = useState(0)
  const [widgetJumpKey, setWidgetJumpKey] = useState(0)
  useEffect(() => {
    const m = window.matchMedia('(max-width: 520px)')
    const f = () => setPhone(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  const reset = () => { dispatch({ type: 'RESET' }); setResetKey((k) => k + 1) }
  const switchVariant = (v) => { dispatch({ type: 'SET_VARIANT', variant: v }); setResetKey((k) => k + 1) }
  const openWidgets = () => {
    dispatch({ type: 'LOG', name: 'widget_preview_open', props: { source: 'demo_panel' } })
    setWidgetJumpKey((k) => k + 1)
  }
  if (phone) return <Phone framed={false} resetKey={resetKey} widgetJumpKey={widgetJumpKey} />
  return (
    <div className="stage">
      <Phone framed resetKey={resetKey} widgetJumpKey={widgetJumpKey} />
      <DemoPanel onReset={reset} onSwitchVariant={switchVariant} onOpenWidgets={openWidgets} />
    </div>
  )
}

export default function App() {
  return <StoreProvider><Stage /></StoreProvider>
}
