import React, { useEffect, useRef, useState } from 'react'
import { useStore, notYet } from '../lib/store.jsx'
import { Header, Sheet, BottomNav, Keypad, applyKey, Chip, Btn } from '../components/ui.jsx'
import { BudgetBar, BudgetStatusBar, LowBalanceDialog, checkAlert, alertRule } from '../components/BudgetGuard.jsx'
import LowAlertSheet from '../components/LowAlertSheet.jsx'
import { LegalReceipt } from '../components/LegalReceipt.jsx'
import { StreakStagePills, StreakHero } from '../components/StreakWidget.jsx'
import { PlanReadySheet } from '../components/AutoSheets.jsx'
import { describe as describeAuto, sourceLabel } from '../lib/autopull.js'
import { shortK } from '../components/StreakAssets.js'
import {
  IEdit, IImage, IChevron, IGopRut, ITransfer, IMoneyIn, IMoneyOut, IGrid, IClose, IDots, IChat, IHeartChat, ILike,
  IFunds, IHistory, IGift, ISettings, UReminder, UWithdrawReq, UGoal, UQR, UList, UPay, UPerk, UAuto, UWidget, UStreak, UAlert,
} from '../components/icons.jsx'
import { QuyArt, MoneyBadge, Avatar, PinArt } from '../components/art.jsx'
import { vnd, digits, shortVN, ago, fmtDate } from '../lib/format.js'
import { USER, SPEND_SUGGESTIONS, TRANSFER_NOTES } from '../lib/config.js'

const DESTS = [
  { key: 'wallet', label: 'Ví MoMo', title: 'Rút về Ví MoMo', cta: 'Rút về Ví MoMo' },
  { key: 'bank', label: 'Ngân hàng', title: 'Rút về Ngân hàng (0đ phí)', cta: 'Rút về Ngân hàng' },
  { key: 'transfer', label: 'Chuyển trả', title: 'Chuyển tiền / Thanh toán', cta: 'Chuyển tiền' },
]

// Quỹ detail (screenshots: quy_interface_1, quy_interface_2, danh_sach_tien_ich).
export default function QuyDetail({ nav, params }) {
  const { state, dispatch } = useStore()
  const q = state.quys.find((x) => x.id === params.id)
  const [tab, setTab] = useState(params.tab || 'home')
  const [sheet, setSheet] = useState(null) // null | { kind: 'tienich' } | { kind: 'money', mode: 'gop' | 'out', dest: 'wallet' | 'bank' | 'transfer' }
  useEffect(() => { if (params.openOut) setSheet({ kind: 'money', mode: 'out', dest: 'wallet' }) }, []) // eslint-disable-line
  if (!q) return null

  const openMoney = (mode = 'gop', dest = 'wallet') => setSheet({ kind: 'money', mode, dest })

  const pickTab = (k) => {
    dispatch({ type: 'LOG', name: 'quy_tab', props: { tab: k } })
    if (k === 'perk') return notYet(dispatch, 'Đặc quyền')
    if (k === 'settings') return notYet(dispatch, 'Cài đặt quỹ')
    setTab(k)
  }
  const openUtil = (u) => {
    dispatch({ type: 'LOG', name: 'utility_tap', props: { utility: u } })
    if (u === 'Đặt mục tiêu') { setSheet(null); return nav.go('goal', { id: q.id }) }
    if (u === 'Danh sách góp quỹ') { setSheet(null); return setTab('history') }
    if (u === 'Thanh toán, Chuyển tiền' && state.variant === 'A') { return openMoney('out', 'transfer') }
    if (u === 'Tự động góp') { setSheet(null); return nav.go('autopull', { id: q.id }) }
    if (u === 'Cảnh báo số dư') return setSheet({ kind: 'lowAlert' })
    if (u === 'Tắt chuỗi') return setSheet({ kind: 'streakOff' })
    if (u === 'Bật chuỗi') { setSheet(null); return dispatch({ type: 'STREAK_TOGGLE', id: q.id, on: true }) }
    if (u === 'Widget iOS') { setSheet(null); dispatch({ type: 'LOG', name: 'widget_preview_open', props: { source: 'tienich', quyId: q.id } }); return nav.go('widgets') }
    notYet(dispatch, u)
  }

  return (
    <div className="page page-detail">
      <div className="page-scroll">
        {tab === 'home' ? (
          <>
            <div className="detail-hero">
              <QuyArt art={q.art} className="detail-hero-art" />
              <div className="detail-hero-fade" />
              <Header title={q.name} onBack={nav.back} nav={nav} dark titleClass="hero-title" />
              <div className="hero-row">
                <Avatar initials={q.members[0].initials} size={34} />
                {q.members.length > 1 && <span className="hero-members">+{q.members.length - 1}</span>}
                <div className="grow" />
                <button className="hero-btn" onClick={() => notYet(dispatch, 'Sửa thông tin quỹ')} aria-label="Sửa"><IEdit size={22} /></button>
                <button className="hero-btn" onClick={() => notYet(dispatch, 'Đổi hình nền')} aria-label="Hình nền"><IImage size={22} /></button>
              </div>
            </div>

            <div className="detail-body">
              <div className={`card balance-card ${state.variant === 'A' && q.goal && q.streak && !q.streakOff ? 'has-streak' : ''}`}>
                {state.variant === 'A' && q.goal && q.streak && !q.streakOff && (
                  <StreakHero
                    q={q}
                    onOpenAuto={() => nav.go('autopull', { id: q.id })}
                    onContribute={(amt) => dispatch({ type: 'GOP', id: q.id, amount: amt, source: 'streak', note: 'Góp giữ chuỗi' })}
                    onFreeze={() => dispatch({ type: 'ACTIVATE_FREEZE', id: q.id, source: 'detail' })}
                  />
                )}
                <div className="muted">Số dư quỹ</div>
                <div className="balance"><MoneyBadge size={22} /> {vnd(q.balance)}</div>
                <button
                  className={`green-chip ${state.variant === 'A' && q.goal ? 'saving-chip' : ''}`}
                  onClick={() => notYet(dispatch, 'Loại quỹ')}
                >
                  {state.variant === 'A' ? (q.goal ? '🎯 Quỹ tiết kiệm' : '💳 Quỹ chi tiêu') : q.category}{' '}
                  <IChevron size={16} sw={2.4} />
                </button>
                {state.variant === 'A' && !q.goal && (
                  <BudgetStatusBar balance={q.balance} refBalance={q.refBalance} q={q} />
                )}
                <div className="act-row">
                  {state.variant === 'A' ? (
                    <>
                      <button className="act act-pink" onClick={() => openMoney('gop', 'wallet')}><IMoneyIn size={20} /> Góp quỹ</button>
                      <button className="act act-pink" onClick={() => openMoney('out', 'transfer')}><IMoneyOut size={20} /> Rút / Chuyển</button>
                      <button className="act act-gray" onClick={() => { dispatch({ type: 'LOG', name: 'open_utilities' }); setSheet({ kind: 'tienich' }) }}><IGrid size={20} /> Tiện ích</button>
                    </>
                  ) : (
                    <>
                      <button className="act act-pink" onClick={() => setSheet({ kind: 'gopB' })}><IGopRut size={22} /> Góp/Rút</button>
                      <button className="act act-pink" onClick={() => notYet(dispatch, 'Chuyển tiền')}><ITransfer size={22} /> Chuyển tiền</button>
                      <button className="act act-gray" onClick={() => { dispatch({ type: 'LOG', name: 'open_utilities' }); setSheet({ kind: 'tienich' }) }}><IGrid size={20} /> Tiện ích</button>
                    </>
                  )}
                </div>
                {state.variant === 'A' && <AutoPullCard q={q} from="balance" onOpen={() => nav.go('autopull', { id: q.id })} />}
              </div>

              {!q.goal && !state.dismissed['pin-' + q.id] && state.variant !== 'A' && (
                <div className="card pin-card" onClick={() => setSheet({ kind: 'tienich' })}>
                  <PinArt />
                  <div className="grow">
                    <div className="pin-title">Ghim tiện ích hay dùng</div>
                    <div className="muted">Chọn và ghim các tính năng hay dùng để theo dõi nhanh chóng hơn</div>
                  </div>
                  <button className="pin-x" onClick={(e) => { e.stopPropagation(); dispatch({ type: 'DISMISS', key: 'pin-' + q.id }) }} aria-label="Đóng"><IClose size={22} /></button>
                </div>
              )}

              {q.goal && (
                <>
                  <div className="sec-head">
                    <h3>Theo dõi quỹ</h3>
                    {state.variant === 'A' ? (
                      <button onClick={() => setSheet({ kind: 'track' })} aria-label="Tuỳ chọn theo dõi quỹ"><IDots size={22} /></button>
                    ) : (
                      <button onClick={() => notYet(dispatch, 'Tuỳ chỉnh theo dõi')} aria-label="Thêm"><IDots size={22} /></button>
                    )}
                  </div>
                  {/* Same widgets as today's app in both versions; version A shows the streak at the top of the balance card. */}
                  <div className="track-row">
                      <button className="card goal-widget" onClick={() => nav.go('goal', { id: q.id })}>
                        <div className="gw-head"><span className="gw-emoji">{q.goal.emoji}</span> <b>{q.goal.name}</b></div>
                        <Gauge pct={Math.min(100, Math.round((q.balance / q.goal.amount) * 100))} />
                        <div className="gw-target">Mục tiêu: <b>{shortVN(q.goal.amount)}</b></div>
                      </button>
                      <div className="pin-more">
                        <IGrid size={44} sw={1.3} color="#c9c9cf" />
                        <div>Thêm tiện ích để xem nhanh ngay tại đây.</div>
                        <button onClick={() => setSheet({ kind: 'tienich' })}>Ghim thêm</button>
                      </div>
                    </div>
                </>
              )}

              <div className="sec-head"><h3>Hoạt động gần đây</h3></div>
              {q.activity.slice(0, 5).map((a) => <ActivityCard key={a.id} a={a} q={q} />)}

              <div className="card spend-card">
                <div className="row" onClick={() => notYet(dispatch, 'Tạo Quỹ chi tiêu')}>
                  <IFunds size={30} color="#EC2F95" />
                  <div className="grow">
                    <div className="bold big">Tạo Quỹ chi tiêu</div>
                    <div>Cho những sinh hoạt phí định kỳ!</div>
                  </div>
                  <span className="chev-pink"><IChevron size={18} sw={2.4} /></span>
                </div>
                <div className="hscroll-x spend-list">
                  {SPEND_SUGGESTIONS.map((s) => (
                    <button key={s.title} className="spend-item" onClick={() => notYet(dispatch, 'Tạo Quỹ chi tiêu')}>
                      <div className="small">{s.label}</div><div className="spend-title">{s.title}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ height: 16 }} />
            </div>
          </>
        ) : (
          <HistoryTab q={q} nav={nav} />
        )}
      </div>

      <BottomNav
        active={tab}
        items={[
          { key: 'home', label: 'Trang chủ', icon: <IFunds size={28} /> },
          { key: 'history', label: 'Lịch sử GD', icon: <IHistory size={28} /> },
          { key: 'perk', label: 'Đặc quyền', icon: <IGift size={28} /> },
          { key: 'settings', label: 'Cài đặt', icon: <ISettings size={28} /> },
        ]}
        onPick={pickTab}
      />

      <Sheet open={sheet?.kind === 'tienich'} onClose={() => setSheet(null)} title="Danh sách tiện ích" className="sheet-gray">
        <div className="util-grid">
          {[
            ['Nhắc\ngóp quỹ', UReminder], ['Yêu cầu\nrút quỹ', UWithdrawReq], ['Đặt\nmục tiêu', UGoal], ['QR\ngóp quỹ', UQR],
            ['Danh sách\ngóp quỹ', UList], ['Thanh toán,\nChuyển tiền', UPay], ['Đặc\nquyền', UPerk],
            ...(state.variant === 'A' ? [['Tự động\ngóp', UAuto, true], ['Cảnh báo\nsố dư', UAlert, true, !alertRule(q).on], ['Widget\niOS', UWidget, true]] : []),
            ...(state.variant === 'A' && q.goal && q.streak ? [[q.streakOff ? 'Bật\nchuỗi' : 'Tắt\nchuỗi', UStreak, true]] : []),
          ].map(([label, Icon, isNew, isOff]) => (
            <button key={label} className="util" onClick={() => openUtil(label.replace('\n', ' '))}>
              <span className="util-ico"><Icon size={44} sw={1.5} color="#EA379B" />{isNew && <span className={`util-new ${isOff ? 'is-off' : ''}`}>{isOff ? 'TẮT' : 'MỚI'}</span>}</span>
              <span>{label}</span>
            </button>
          ))}
        </div>
        <button className="pin-banner" onClick={() => notYet(dispatch, 'Ghim tiện ích')}>
          <PinArt /><span className="grow">Chọn và ghim các tính năng hay dùng để theo dõi nhanh chóng hơn</span><IChevron size={22} />
        </button>
      </Sheet>

      <Sheet open={sheet?.kind === 'track'} onClose={() => setSheet(null)} title="Theo dõi quỹ" className="sheet-gray">
        <div className="menu-list">
          <button onClick={() => { setSheet(null); nav.go('goal', { id: q.id }) }}><span>🎯</span><span className="grow">Sửa mục tiêu</span><IChevron size={18} /></button>
          <button onClick={() => { setSheet(null); nav.go('autopull', { id: q.id }) }}><span>🔁</span><span className="grow">Tự động góp</span><IChevron size={18} /></button>
          <button onClick={() => { setSheet(null); dispatch({ type: 'LOG', name: 'widget_preview_open', props: { source: 'detail', quyId: q.id } }); nav.go('widgets') }}><span>📱</span><span className="grow">Xem Widget iOS</span><IChevron size={18} /></button>
          <button onClick={() => dispatch({ type: 'TOGGLE_WIDGET_PIN', id: q.id })}><span>📌</span><span className="grow">{q.streak?.widgetPinned ? `Đã ghim Widget ${q.streak.widgetPinned} · bỏ ghim` : 'Ghim Widget lên màn hình chính'}</span></button>
        </div>
        {!q.streakOff && (
          <div className="demo-box">
            <div className="demo-label">Chế độ trình diễn · xem các trạng thái của chuỗi</div>
            <StreakStagePills activeStage={q.streak?.stage || 'start'} onSelect={(stage) => dispatch({ type: 'SET_STREAK_STAGE', id: q.id, stage, source: 'detail' })} />
          </div>
        )}
      </Sheet>

      <Sheet open={sheet?.kind === 'streakOff'} onClose={() => setSheet(null)} title="Tắt chuỗi cho quỹ này?">
        <div className="streak-off">
          <p>Phần chuỗi góp sẽ được ẩn khỏi quỹ <b>{q.name}</b> và không tính tiếp nữa.</p>
          <p>Chuỗi hiện tại{q.streak?.streakCount ? <> (<b>Chuỗi {q.streak.streakCount}</b>)</> : ''} được giữ nguyên. Bạn có thể bật lại bất cứ lúc nào trong <b>Tiện ích</b>.</p>
          <Btn className="w100 mt16" onClick={() => { setSheet(null); dispatch({ type: 'STREAK_TOGGLE', id: q.id, on: false }) }}>Tắt chuỗi</Btn>
          <button className="streak-off-cancel" onClick={() => setSheet(null)}>Để sau</button>
        </div>
      </Sheet>

      {state.variant === 'A' && <LowAlertSheet q={q} open={sheet?.kind === 'lowAlert'} onClose={() => setSheet(null)} />}
      <GopRutSheetB q={q} open={sheet?.kind === 'gopB'} onClose={() => setSheet(null)} />
      {state.variant === 'A' && state.planReady?.quyId === q.id && <PlanReadySheet q={q} />}
      <GopRutSheet
        q={q}
        onUseBuffer={(id) => { setSheet(null); dispatch({ type: 'LOG', name: 'raid_redirect_buffer', props: { from: q.id, to: id } }); nav.go('quy', { id, openOut: true }) }}
        open={sheet?.kind === 'money'}
        initialMode={sheet?.mode || 'gop'}
        initialDest={sheet?.dest || 'wallet'}
        onClose={() => setSheet(null)}
        onOpenAuto={() => { setSheet(null); nav.go('autopull', { id: q.id }) }}
      />
    </div>
  )
}

// Goal progress gauge (270° arc, emoji in the middle), like "Theo dõi quỹ".
function Gauge({ pct }) {
  const r = 46, c = 2 * Math.PI * r, arc = c * 0.75
  const face = pct >= 100 ? '🤩' : pct >= 50 ? '😄' : pct > 0 ? '🙂' : '😏'
  return (
    <div className="gauge">
      <svg viewBox="0 0 120 120" width="120" height="120">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#F2F2F4" strokeWidth="9" strokeDasharray={`${arc} ${c}`} transform="rotate(135 60 60)" strokeLinecap="round" />
        {pct > 0 && <circle cx="60" cy="60" r={r} fill="none" stroke="#1F7BF2" strokeWidth="9" strokeDasharray={`${(arc * pct) / 100} ${c}`} transform="rotate(135 60 60)" strokeLinecap="round" />}
        <circle cx={60 + r * Math.cos((135 * Math.PI) / 180)} cy={60 + r * Math.sin((135 * Math.PI) / 180)} r="5.5" fill="#1F7BF2" />
      </svg>
      <span className="gauge-face">{face}</span>
      <div className="gauge-pct">{pct}%</div>
    </div>
  )
}

function ActivityCard({ a, q }) {
  const { dispatch } = useStore()
  const text = {
    created: 'đã tạo quỹ',
    goal: `đã đặt mục tiêu "${a.text}"`,
    in: a.auto ? `đã tự động góp ${vnd(a.amount)} theo lịch${a.from && a.from !== 'wallet' ? ` từ ${sourceLabel(a.from)}` : ''}` : `đã góp ${vnd(a.amount)}`,
    auto_on: `đã bật tự động góp ${vnd(a.amount)} mỗi kỳ`,
    streak_restart: 'bắt đầu lại chuỗi góp · không sao cả',
    streak_off: 'đã tắt chuỗi góp',
    streak_on: 'đã bật lại chuỗi góp',
    auto_skip: `bỏ qua lần tự động góp ${vnd(a.amount)} vì ${sourceLabel(a.from || 'wallet')} không đủ`,
    out: `${a.label || 'đã rút'} ${vnd(a.amount)}`,
    freeze: `đã bảo vệ chuỗi ${a.streakCount || 0}${a.shortfall ? ` (dời ${shortK(a.shortfall)} sang lần góp sau)` : ''}`,
  }[a.kind]
  return (
    <div className="card activity">
      <div className="activity-top">
        <QuyArt art="pink" className="activity-bg" />
        <Avatar initials={q.members[0].initials} size={46} ring />
        <div className="grow">
          <div><b className="big">{a.by}</b> {text}</div>
          <div className="muted small">{ago(a.at)}</div>
        </div>
      </div>
      <div className="activity-bottom">
        <IHeartChat size={20} color="#4a4a4f" />
        <span className="grow muted">{a.likes ? `${a.likes} lượt thích` : 'Trở thành người đầu tiên tương tác'}</span>
        <button className="sq-btn" onClick={() => notYet(dispatch, 'Bình luận')} aria-label="Bình luận"><IChat size={20} /></button>
        <button className={`sq-btn ${a.liked ? 'liked' : ''}`} onClick={() => dispatch({ type: 'LIKE', id: q.id, actId: a.id })} aria-label="Thích"><ILike size={20} filled={a.liked} /></button>
      </div>
    </div>
  )
}

function HistoryTab({ q, nav }) {
  return (
    <>
      <div className="plain-top">
        <Header title="Lịch sử giao dịch" onBack={nav.back} nav={nav} />
      </div>
      <div className="pad">
        {q.tx.length === 0 && <div className="empty-funds">Chưa có giao dịch nào trong quỹ này.</div>}
        {q.tx.length > 0 && (
          <div className="card tx-card">
            {q.tx.map((t) => (
              <div key={t.id} className="tx">
                <span className={`tx-ico ${t.kind}`}>{t.kind === 'in' ? '↓' : '↑'}</span>
                <div className="grow">
                  <div className="bold">{t.note}</div>
                  <div className="muted small">{t.by} · {fmtDate(t.at.slice(0, 10))} {new Date(t.at).toTimeString().slice(0, 5)}</div>
                </div>
                <div className={t.kind === 'in' ? 'amt-in' : 'amt-out'}>{t.kind === 'in' ? '+' : '−'}{vnd(t.amount)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

// Unified Money In / Money Out sheet.
// In Variant A: Money Out shows the live 3-segment BudgetBar, a <20% LowBalanceDialog pop-up,
// and a Clean Legal-Name Merchant Receipt after `Chuyển trả`.
// Also logs objective action completion time and pre-submit amount self-corrections.
// Version A: the Tự động góp card (under the balance card's buttons and in the Góp quỹ / Rút / Chuyển sheets).
function AutoPullCard({ q, from, onOpen }) {
  const { dispatch } = useStore()
  const ap = q.autoPull
  return (
    <button className="card apr-card" onClick={() => { dispatch({ type: 'LOG', name: 'auto_pull_entry_tap', props: { quyId: q.id, from } }); onOpen?.() }}>
      <span className="apr-ico" aria-hidden="true"><UAuto size={22} /></span>
      <span className="apr-body">
        <span className="apr-title">
          Tự động góp
          {ap?.active && <span className="apr-pill on">Đang bật</span>}
          {ap && !ap.active && <span className="apr-pill paused">Tạm dừng</span>}
        </span>
        {!ap && <span className="apr-sub">{from === 'out' ? 'Tự góp bù lại theo lịch bạn đặt' : 'Góp theo lịch, không cần nhớ'}</span>}
        {ap?.active && <>
          <span className="apr-sub">{describeAuto(ap).short}</span>
          <span className="apr-next">Lần tới {fmtDate(ap.nextRun)} · từ {sourceLabel(ap.from || 'wallet')}</span>
        </>}
        {ap && !ap.active && <span className="apr-sub">{ap.doneAt ? 'Đã đủ mục tiêu' : 'Bật lại bất cứ lúc nào'}</span>}
      </span>
      <span className="chev-pink" aria-hidden="true"><IChevron size={18} sw={2.4} /></span>
    </button>
  )
}

function GopRutSheet({ q, open, initialMode = 'gop', initialDest = 'wallet', onClose, onUseBuffer, onOpenAuto }) {
  const { state, dispatch } = useStore()
  const isA = state.variant === 'A'
  const [mode, setMode] = useState(initialMode) // 'gop' | 'out'
  const [dest, setDest] = useState(initialDest) // 'wallet' | 'bank' | 'transfer'
  const [note, setNote] = useState(TRANSFER_NOTES[0])
  const [amt, setAmt] = useState(0)
  const [step, setStep] = useState('edit') // 'edit' | 'confirm' | 'receipt'
  const [receipt, setReceipt] = useState(null)
  const inlineLogged = useRef(false)
  const openedAtRef = useRef(0)
  const peakAmtRef = useRef(0)
  const cancelledAtAlertRef = useRef(false)

  useEffect(() => {
    if (open) {
      setMode(initialMode)
      setDest(initialDest)
      setNote(TRANSFER_NOTES[0])
      setAmt(0)
      setStep('edit')
      setReceipt(null)
      inlineLogged.current = false
      openedAtRef.current = Date.now()
      peakAmtRef.current = 0
      cancelledAtAlertRef.current = false
    }
  }, [open, initialMode, initialDest])

  useEffect(() => {
    if (amt > peakAmtRef.current) peakAmtRef.current = amt
  }, [amt])

  const metrics = checkAlert(q, amt)

  useEffect(() => {
    if (open && isA && mode === 'out' && metrics.isLowAfter && metrics.rule.on && !inlineLogged.current) {
      inlineLogged.current = true
      dispatch({
        type: 'LOG',
        name: 'low_balance_inline_shown',
        props: { quyId: q.id, amount: amt, remainPct: metrics.remainPct },
      })
    }
  }, [open, isA, mode, metrics.isLowAfter, metrics.remainPct, q.id, amt, dispatch])

  const max = mode === 'gop' ? state.wallet : q.balance
  const destMeta = DESTS.find((d) => d.key === dest) || DESTS[0]

  const logActionComplete = (kind) => {
    const durationMs = openedAtRef.current ? Math.max(0, Date.now() - openedAtRef.current) : 0
    dispatch({
      type: 'LOG',
      name: 'action_completed',
      props: { kind, dest: kind === 'gop' ? 'wallet' : dest, quyId: q.id, amount: amt, durationMs },
    })
  }

  const handleClose = () => {
    if (cancelledAtAlertRef.current && state.sim?.active && state.sim.day === 4 && !state.sim.flashSaleOutcome) {
      dispatch({ type: 'SIM_FLASH_OUTCOME', outcome: 'cancelled_at_alert' })
    }
    onClose()
  }

  const executeOut = (afterAlert = false) => {
    if (peakAmtRef.current > amt && amt > 0) {
      dispatch({
        type: 'LOG',
        name: 'amount_adjusted_before_submit',
        props: { quyId: q.id, peakAmt: peakAmtRef.current, finalAmt: amt },
      })
    }
    const showReceipt = isA && dest === 'transfer'
    dispatch({
      type: 'MONEY_OUT',
      id: q.id,
      amount: amt,
      dest,
      note: dest === 'transfer' ? note : '',
      afterAlert,
      silentToast: showReceipt,
    })
    logActionComplete('money_out')
    if (showReceipt) {
      const now = new Date()
      const txCode = 'MM' + String(now.getTime()).slice(-8)
      const timeText = `${now.toTimeString().slice(0, 5)} · ${fmtDate(now.toISOString().slice(0, 10))}`
      setReceipt({
        amount: amt,
        legalName: USER.legalName || USER.name.toUpperCase(),
        fundName: q.name,
        note,
        txCode,
        timeText,
      })
      dispatch({ type: 'LOG', name: 'receipt_viewed', props: { quyId: q.id, amount: amt } })
      setStep('receipt')
      return
    }
    onClose()
  }

  const submit = () => {
    if (!amt || amt > max) return
    if (mode === 'gop') {
      dispatch({ type: 'GOP', id: q.id, amount: amt })
      logActionComplete('gop')
      return onClose()
    }
    if (isA && metrics.wouldAlert && !metrics.rule.on) {
      dispatch({ type: 'LOG', name: 'low_balance_alert_suppressed', props: { quyId: q.id, amount: amt, dest, remainPct: metrics.remainPct, txPct: metrics.txPct, alertReason: metrics.reason } })
    }
    if (isA && metrics.shouldAlert) {
      dispatch({
        type: 'LOG',
        name: 'low_balance_alert_shown',
        props: {
          quyId: q.id,
          amount: amt,
          dest,
          remainPct: metrics.remainPct,
          txPct: metrics.txPct,
          alertReason: metrics.reason,
          alreadyLow: metrics.alreadyLow,
          alertMode: metrics.rule.custom ? metrics.rule.mode : 'default',
        },
      })
      setStep('confirm')
      return
    }
    executeOut(false)
  }

  const handleEditBack = (dontShow) => {
    if (dontShow) dispatch({ type: 'LOW_WARN_OFF', id: q.id, choice: 'edit' })
    cancelledAtAlertRef.current = true
    dispatch({
      type: 'LOG',
      name: 'low_balance_alert_cancelled',
      props: {
        quyId: q.id,
        amount: amt,
        dest,
        remainPct: metrics.remainPct,
        txPct: metrics.txPct,
        action: 'edit',
      },
    })
    setStep('edit')
  }

  const handleProceed = (dontShow) => {
    if (dontShow) dispatch({ type: 'LOW_WARN_OFF', id: q.id, choice: 'proceed' })
    cancelledAtAlertRef.current = false
    dispatch({
      type: 'LOG',
      name: 'low_balance_alert_proceeded',
      props: {
        quyId: q.id,
        amount: amt,
        dest,
        remainPct: metrics.remainPct,
        txPct: metrics.txPct,
      },
    })
    executeOut(true)
  }

  const sheetTitle = step === 'receipt'
    ? 'Biên lai giao dịch'
    : mode === 'gop'
        ? (isA ? 'Góp quỹ' : 'Góp/Rút quỹ')
        : 'Rút / Chuyển tiền'

  const proceedVerb = dest === 'transfer' ? 'Vẫn chuyển' : 'Vẫn rút'

  return (
    <>
    <Sheet open={open} onClose={handleClose} title={sheetTitle} className="sheet-gray">
      {step === 'receipt' ? (
        <LegalReceipt
          receipt={receipt}
          onDone={onClose}
          onTogglePrivacy={(hidden) => dispatch({ type: 'LOG', name: 'receipt_privacy_toggle', props: { hidden } })}
        />
      ) : (
        <>
          {!isA && (
            <div className="seg2">
              <button className={mode === 'gop' ? 'on' : ''} onClick={() => { setMode('gop'); setAmt(0) }}>Góp quỹ</button>
              <button className={mode === 'out' ? 'on' : ''} onClick={() => { setMode('out'); setAmt(0) }}>Rút quỹ</button>
            </div>
          )}

          <div className="card amt-card">
            <div className="amt-top">
              <span className="muted small">{mode === 'gop' ? 'Số tiền góp' : 'Số tiền'}</span>
              <span className="muted small">
                {mode === 'gop' ? `Ví: ${vnd(state.wallet)}` : `Số dư ${vnd(q.balance)}`}
              </span>
            </div>

            <div className={`amt-big ${amt ? '' : 'ph'} ${amt > max ? 'is-err' : ''}`}>
              {amt ? digits(amt) : '0'}<span>đ</span>
            </div>

            {mode === 'out' && isA ? (
              <>
                <BudgetBar balance={q.balance} refBalance={q.refBalance} amount={amt} q={q} />
                {q.goal && amt > 0 && amt <= q.balance && (
                  <div className="goal-delay">
                    ⏳ Rút {vnd(amt)} sẽ làm <b>{q.goal.name}</b> chậm khoảng <b>{Math.max(1, Math.ceil(amt / Math.max(1, q.streak?.cycleTarget || amt)))} lần góp</b>.
                    {q.goal.due && <> Hạn {fmtDate(q.goal.due)} vẫn giữ nguyên.</>}
                  </div>
                )}
                {q.goal && amt > 0 && (() => {
                  const buf = state.quys.find((x) => x.id !== q.id && !x.goal && x.status !== 'done' && x.balance > 0)
                  return buf ? (
                    <button className="buffer-tip" onClick={() => onUseBuffer?.(buf.id)}>
                      💡 Nếu là khoản phát sinh, dùng <b>{buf.name}</b> (còn {vnd(buf.balance)}) để giữ nguyên mục tiêu ›
                    </button>
                  ) : null
                })()}
              </>
            ) : (
              <div className="amt-status">
                {amt > max ? <span className="err-inline">Số dư không đủ</span> : <span className="muted tiny">&nbsp;</span>}
              </div>
            )}

            {mode === 'out' && dest === 'transfer' ? (
              <div className="hscroll-x note-row">
                {TRANSFER_NOTES.map((n) => (
                  <Chip key={n} on={note === n} onClick={() => setNote(n)}>{n}</Chip>
                ))}
              </div>
            ) : (
              <div className="chip-row">
                {[100_000, 200_000, 500_000].map((v) => (
                  <Chip key={v} on={amt === v} onClick={() => setAmt(v)}>{digits(v)}</Chip>
                ))}
              </div>
            )}

            {mode === 'gop' ? (
              <div className="src-row">
                <MoneyBadge size={20} />
                <span className="grow">Từ Ví MoMo</span>
                <span className="muted small">Miễn phí</span>
              </div>
            ) : (
              <div className="dest-row" role="radiogroup" aria-label="Nơi nhận">
                {DESTS.map((d) => (
                  <button
                    key={d.key}
                    type="button"
                    role="radio"
                    aria-checked={dest === d.key}
                    className={`dest-pill ${dest === d.key ? 'on' : ''}`}
                    onClick={() => setDest(d.key)}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {isA && (
            <AutoPullCard q={q} from={mode} onOpen={onOpenAuto} />
          )}

          <Btn
            className="w100 mt10"
            disabled={!amt || amt > max}
            onClick={submit}
          >
            {mode === 'gop' ? 'Góp quỹ' : destMeta.cta}
          </Btn>
          <Keypad onKey={(k) => setAmt((v) => applyKey(v, k))} />
        </>
      )}
    </Sheet>
    {open && step === 'confirm' && (
      <LowBalanceDialog
        q={q}
        amount={amt}
        actionNoun={dest === 'transfer' ? 'Lần chuyển này' : 'Lần rút này'}
        proceedVerb={proceedVerb}
        onEdit={handleEditBack}
        onProceed={handleProceed}
      />
    )}
    </>
  )
}
// Version B (MoMo gốc): the Góp/Rút sheet exactly as in the 2 Dec shell (Góp quỹ / Rút quỹ to the wallet only).
function GopRutSheetB({ q, open, onClose }) {
  const { state, dispatch } = useStore()
  const [mode, setMode] = useState('gop')
  const [amt, setAmt] = useState(0)
  const openedAtRef = useRef(0)
  useEffect(() => {
    if (open) {
      setMode('gop')
      setAmt(0)
      openedAtRef.current = Date.now()
    }
  }, [open])
  const max = mode === 'gop' ? state.wallet : q.balance
  const submit = () => {
    const durationMs = openedAtRef.current ? Math.max(0, Date.now() - openedAtRef.current) : 0
    dispatch(mode === 'gop' ? { type: 'GOP', id: q.id, amount: amt } : { type: 'RUT', id: q.id, amount: amt, dest: 'wallet' })
    dispatch({
      type: 'LOG',
      name: 'action_completed',
      props: { kind: mode === 'gop' ? 'gop' : 'money_out', dest: 'wallet', quyId: q.id, amount: amt, durationMs },
    })
    onClose()
  }
  return (
    <Sheet open={open} onClose={onClose} title="Góp/Rút quỹ" className="sheet-gray">
      <div className="seg2">
        <button className={mode === 'gop' ? 'on' : ''} onClick={() => { setMode('gop'); setAmt(0) }}>Góp quỹ</button>
        <button className={mode === 'rut' ? 'on' : ''} onClick={() => { setMode('rut'); setAmt(0) }}>Rút quỹ</button>
      </div>
      <div className="card amt-card">
        <div className="muted small">Số tiền {mode === 'gop' ? 'góp' : 'rút'}</div>
        <div className={`amt-big ${amt ? '' : 'ph'}`}>{amt ? digits(amt) : '0'}<span>đ</span></div>
        <div className="chip-row">
          {[100_000, 200_000, 500_000].map((v) => <Chip key={v} on={amt === v} onClick={() => setAmt(v)}>{digits(v)}</Chip>)}
        </div>
        <div className="src-row">
          <MoneyBadge size={20} />
          <span className="grow">{mode === 'gop' ? 'Từ Ví MoMo' : 'Về Ví MoMo'}</span>
          <span className="muted small">{mode === 'gop' ? `Số dư ví ${vnd(state.wallet)}` : `Số dư quỹ ${vnd(q.balance)}`}</span>
        </div>
        {amt > max && <div className="err small">Số dư không đủ</div>}
      </div>
      <Btn className="w100 mt12" disabled={!amt || amt > max} onClick={submit}>{mode === 'gop' ? 'Góp quỹ' : 'Rút quỹ'}</Btn>
      <Keypad onKey={(k) => setAmt((v) => applyKey(v, k))} />
    </Sheet>
  )
}
