import React, { useEffect, useState } from 'react'
import { StoreProvider, useStore, LOCKED_VARIANT, PAIR_ORDER } from './lib/store.jsx'
import { Toast } from './components/ui.jsx'
import { SimOverlay } from './components/SimOverlay.jsx'
import { buildSessionSummary, loadLocalSessions, flushSessionSnapshot, resolveTelemetryEndpoint } from './lib/tracker.js'
import { nowTime, vnd } from './lib/format.js'
import QuyHome from './screens/QuyHome.jsx'
import CreateQuy from './screens/CreateQuy.jsx'
import QuyDetail from './screens/QuyDetail.jsx'
import SetGoal from './screens/SetGoal.jsx'
import IOSWidgetPreview from './components/IOSWidgetPreview.jsx'
import AutoPull from './screens/AutoPull.jsx'
import { Celebration } from './components/Mascot.jsx'
import { AutoNoticeSheet } from './components/AutoSheets.jsx'

const SCREENS = { home: QuyHome, create: CreateQuy, quy: QuyDetail, goal: SetGoal, widgets: IOSWidgetPreview, autopull: AutoPull }

const isPhone = () => window.matchMedia('(max-width: 520px)').matches

function Phone({ framed, resetKey, widgetJumpKey, onResetNav }) {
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
  const simTopActive = !!(state.sim?.active && state.sim?.started && !state.sim?.completed)

  return (
    <div className={`phone ${framed ? 'framed' : 'bare'} ${simTopActive ? 'has-sim-bar' : ''}`}>
      {framed && <StatusBar light={isDarkStatus} />}
      {framed && <span className="sb-island" aria-hidden="true" />}
      <div className="screen" key={stack.length + top.name + JSON.stringify(top.params)}>
        <Screen nav={nav} params={top.params} />
      </div>
      <SimOverlay
        onFinishSim={() => {
          const summary = buildSessionSummary(state, 'completed')
          flushSessionSnapshot(summary, { beacon: false })
        }}
        onNextRun={() => {
          setStack([{ name: 'home', params: {} }])
          onResetNav?.()
        }}
      />
      <AutoNoticeSheet nav={nav} />
      <Toast />
      <Celebration />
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

function DemoPanel({ onReset, onSwitchVariant, onOpenWidgets, onToggleSim, onToggleFullscreen }) {
  const { state, dispatch } = useStore()
  const summary = buildSessionSummary(state)
  const localSessions = loadLocalSessions()
  const endpoint = resolveTelemetryEndpoint()

  const exportCsv = () => {
    const keys = Array.from(new Set(state.events.flatMap((e) => Object.keys(e))))
    const rows = [keys.join(','), ...state.events.map((e) => keys.map((k) => JSON.stringify(e[k] ?? '')).join(','))]
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv' }))
    a.download = `quy-momo-ui-events-${new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')}.csv`
    a.click()
  }

  const exportSessionsJson = () => {
    const all = loadLocalSessions()
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(all, null, 2)], { type: 'application/json' }))
    a.download = `quy-momo-sessions-${new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')}.json`
    a.click()
  }

  return (
    <div className="panel">
      <div className="dim tiny">Fulbright × MoMo · Final Project</div>
      <h1>Bản mẫu Quỹ (giao diện MoMo)</h1>
      <p className="dim tiny">Bản mẫu cho lớp học, không phải ứng dụng MoMo thật. Không có tài khoản hay tiền thật; đừng nhập thông tin cá nhân thật.</p>

      {LOCKED_VARIANT || PAIR_ORDER ? (
        <>
          <h2>Phiên bản{PAIR_ORDER ? ` (lượt ${state.sim?.runOrder || 1}/2)` : ''}</h2>
          <div className="plock">{state.variant === 'A' ? 'Bản MVP · có tính năng mới' : 'Bản MoMo gốc · chưa có tính năng mới'}</div>
          {PAIR_ORDER && <div className="dim tiny mt8">Link thử cả 2 bản: {PAIR_ORDER === 'BA' ? 'gốc → MVP' : 'MVP → gốc'}.</div>}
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
          ? 'Có thanh ngân sách + cảnh báo chi ≥25% / <20%, Biên lai tên pháp lý, Chuỗi góp & Widget iOS.'
          : 'Bản đối chứng giống MoMo Quỹ hiện tại (chỉ hiển thị số dư).'}
      </div>
      </>
      )}

      <button className={`pbtn ${state.sim?.active ? 'pbtn-sim-on' : ''}`} onClick={onToggleSim}>
        {state.sim?.active ? '🧪 Đang bật thử nghiệm 7 nhiệm vụ (Tắt)' : '🧪 Bật thử nghiệm 7 nhiệm vụ (?sim=1)'}
      </button>

      <button className="pbtn" onClick={onToggleFullscreen}>
        ⛶ Chế độ Toàn màn hình (chỉ hiện điện thoại)
      </button>

      {state.variant === 'A' && (
        <button className="pbtn pbtn-accent" onClick={onOpenWidgets}>
          📱 Mở xem trước Widget iOS
        </button>
      )}
      {state.variant === 'A' && (
        <button className="pbtn" onClick={() => dispatch({ type: 'AUTO_PULL_RUN_NEXT' })}>
          ⏩ Chạy lần tự động góp tiếp theo
        </button>
      )}

      <h2>Phiên hiện tại · {summary.sessionId}</h2>
      <div className="pmetrics">
        <div><span>Kịch bản / Lượt</span><b>{summary.scriptId} · Lượt {summary.runOrder}</b></div>
        <div><span>Quỹ cho khoản lớn</span><b>{summary.goalQuyCreated ? `${vnd(summary.goalEndBalance)}${summary.goalSet ? ` / ${vnd(summary.goalAmount)}` : ' · chưa đặt mục tiêu'}` : 'Chưa tạo'}</b></div>
        <div><span>Đã góp cho khoản lớn</span><b>{vnd(summary.goalContribTotal)}{summary.goalAtDue != null ? ` · có ${summary.goalReadyPct}% lúc đến hạn` : ''}</b></div>
        <div><span>Tự động góp</span><b>{summary.autoEverOn ? `${summary.autoRunCount} lần chạy · ${summary.autoSkipCount} lần bỏ qua` : 'Chưa bật'}</b></div>
        <div><span>Chi tiêu / Tiết kiệm còn</span><b>{vnd(summary.spendingEndBalance)} · {vnd(summary.savingsEndBalance)}</b></div>
        <div><span>Thiếu tiền sinh hoạt</span><b>{summary.livingShortTotal ? `${vnd(summary.livingShortTotal)} (${summary.livingShortMonths} tháng)` : 'Không'}</b></div>
        <div><span>Lấy tiền tiết kiệm</span><b>{summary.savingsDrop ? vnd(summary.savingsDrop) : 'Không'}{summary.raidCount ? ` · ${summary.raidCount} lần trả khoản khác` : ''}</b></div>
        <div><span>Cảnh báo số dư</span><b>{summary.alertCancelledCount}/{summary.alertShownCount} lần dừng lại</b></div>
        <div><span>Chuỗi / Bảo vệ</span><b>Chuỗi {summary.streakEndCount} · {summary.streakFreezeUsed ? 'Đã bảo vệ' : 'Chưa'}</b></div>
        <div><span>Tốc độ thao tác</span><b>{summary.avgActionMs ? `${(summary.avgActionMs / 1000).toFixed(1)}s` : '—'} ({summary.actionCount} lần)</b></div>
        <div><span>Lưu trữ phiên</span><b>{endpoint ? `Auto → ${endpoint}` : `Local (${localSessions.length} phiên)`}</b></div>
      </div>

      <h2>Người thử</h2>
      <input className="pinput" value={state.participant} placeholder="Mã người thử, VD: P01" aria-label="Mã người thử"
        onChange={(e) => dispatch({ type: 'PARTICIPANT', id: e.target.value.trim() })} />
      <button className="pbtn" onClick={onReset}>↺ Bắt đầu phiên mới</button>
      <div className="dim tiny mt8">Phiên cũ tự động lưu (kể cả khi dừng giữa chừng) trước khi tạo phiên mới.{endpoint ? ' Có mã người thử thì phiên được gửi về máy chủ của nhóm; báo trước cho người thử.' : ''}</div>

      <h2>Event log ({state.events.length})</h2>
      <div className="log">
        {state.events.length === 0 && <span className="dim">Chưa có sự kiện</span>}
        {[...state.events].reverse().slice(0, 30).map((e, i) => (
          <div key={i}>
            <span className="dim">[{e.variant}] {e.pid ? e.pid + ' · ' : ''}{e.t.slice(11, 19)}</span> {e.name}
            {e.screen ? ` · ${e.screen}` : ''}
            {e.feature ? ` · ${e.feature}` : ''}
            {e.stage ? ` · ${e.stage}` : ''}
            {e.dest ? ` · ${e.dest}` : ''}
            {e.amount ? ` · ${e.amount.toLocaleString('vi-VN')}đ` : ''}
            {typeof e.durationMs === 'number' ? ` · ${(e.durationMs / 1000).toFixed(1)}s` : ''}
            {typeof e.remainPct === 'number' ? ` (${e.remainPct}%)` : ''}
          </div>
        ))}
      </div>
      <button className="pbtn" onClick={exportSessionsJson} disabled={!localSessions.length}>⬇ Tải JSON tất cả phiên ({localSessions.length})</button>
      <button className="pbtn" onClick={exportCsv} disabled={!state.events.length}>⬇ Tải CSV sự kiện</button>
      <button className="pbtn" disabled={!state.events.length}
        onClick={() => window.confirm('Xoá toàn bộ event log? Hãy tải CSV trước nếu cần giữ dữ liệu.') && dispatch({ type: 'CLEAR_LOG' })}>🗑 Xoá event log</button>
      <p className="dim tiny mt12">Link test: <code>?variant=B&amp;sim=1&amp;fullscreen=1&amp;reset=1</code></p>
    </div>
  )
}

function Stage() {
  const { dispatch } = useStore()
  const [phone, setPhone] = useState(isPhone())
  // Desktop: shrink the framed phone so the whole device (852px + bezel) always fits the window height.
  const fitScale = () => Math.max(0.5, Math.min(1, (window.innerHeight - 32) / 878))
  const [phoneScale, setPhoneScale] = useState(fitScale)
  useEffect(() => { const on = () => setPhoneScale(fitScale()); window.addEventListener('resize', on); return () => window.removeEventListener('resize', on) }, [])
  const [fullscreen, setFullscreen] = useState(() => new URLSearchParams(location.search).get('fullscreen') === '1')
  const [resetKey, setResetKey] = useState(0)
  const [widgetJumpKey, setWidgetJumpKey] = useState(0)

  useEffect(() => {
    const m = window.matchMedia('(max-width: 520px)')
    const f = () => setPhone(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement && new URLSearchParams(location.search).get('fullscreen') !== '1') {
        setFullscreen(false)
      }
    }
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  const toggleFullscreen = () => {
    setFullscreen((prev) => {
      const next = !prev
      try {
        if (next && document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {})
        } else if (!next && document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {})
        }
      } catch { /* ignore */ }
      return next
    })
  }

  const reset = () => { dispatch({ type: 'RESET' }); setResetKey((k) => k + 1) }
  const switchVariant = (v) => { dispatch({ type: 'SET_VARIANT', variant: v }); setResetKey((k) => k + 1) }
  const toggleSim = () => { dispatch({ type: 'SIM_TOGGLE_MODE' }); setResetKey((k) => k + 1) }
  const openWidgets = () => {
    dispatch({ type: 'LOG', name: 'widget_preview_open', props: { source: 'demo_panel' } })
    setWidgetJumpKey((k) => k + 1)
  }

  if (phone) {
    return (
      <Phone
        framed={false}
        resetKey={resetKey}
        widgetJumpKey={widgetJumpKey}
        onResetNav={() => setResetKey((k) => k + 1)}
      />
    )
  }
  return (
    <div className={`stage ${fullscreen ? 'stage-fullscreen' : ''}`}>
      {fullscreen && (
        <button type="button" className="fs-exit-btn" onClick={toggleFullscreen}>
          ✕ Thoát toàn màn hình
        </button>
      )}
      <div className="phone-holder" style={{ zoom: phoneScale }}>
        <Phone
          framed
          resetKey={resetKey}
          widgetJumpKey={widgetJumpKey}
          onResetNav={() => setResetKey((k) => k + 1)}
        />
      </div>
      {!fullscreen && (
        <DemoPanel
          onReset={reset}
          onSwitchVariant={switchVariant}
          onOpenWidgets={openWidgets}
          onToggleSim={toggleSim}
          onToggleFullscreen={toggleFullscreen}
        />
      )}
    </div>
  )
}

export default function App() {
  return <StoreProvider><Stage /></StoreProvider>
}