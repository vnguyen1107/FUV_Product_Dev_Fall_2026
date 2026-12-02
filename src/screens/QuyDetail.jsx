import React, { useEffect, useState } from 'react'
import { useStore, notYet } from '../lib/store.jsx'
import { Header, Sheet, BottomNav, Keypad, applyKey, Chip, Btn } from '../components/ui.jsx'
import {
  IEdit, IImage, IChevron, IGopRut, ITransfer, IGrid, IClose, IDots, IChat, IHeartChat, ILike,
  IFunds, IHistory, IGift, ISettings, UReminder, UWithdrawReq, UGoal, UQR, UList, UPay, UPerk,
} from '../components/icons.jsx'
import { QuyArt, MoneyBadge, Avatar, PinArt } from '../components/art.jsx'
import { vnd, digits, shortVN, ago, fmtDate } from '../lib/format.js'
import { SPEND_SUGGESTIONS } from '../lib/config.js'

// Quỹ detail (screenshots: quy_interface_1, quy_interface_2, danh_sach_tien_ich).
export default function QuyDetail({ nav, params }) {
  const { state, dispatch } = useStore()
  const q = state.quys.find((x) => x.id === params.id)
  const [tab, setTab] = useState(params.tab || 'home')
  const [sheet, setSheet] = useState(null) // 'tienich' | 'gop' | 'rut'
  if (!q) return null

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
              <div className="card balance-card">
                <div className="muted">Số dư quỹ</div>
                <div className="balance"><MoneyBadge size={22} /> {vnd(q.balance)}</div>
                <button className="green-chip" onClick={() => notYet(dispatch, 'Loại quỹ')}>{q.category} <IChevron size={16} sw={2.4} /></button>
                <div className="act-row">
                  <button className="act act-pink" onClick={() => setSheet('gop')}><IGopRut size={22} /> Góp/Rút</button>
                  <button className="act act-pink" onClick={() => notYet(dispatch, 'Chuyển tiền')}><ITransfer size={22} /> Chuyển tiền</button>
                  <button className="act act-gray" onClick={() => { dispatch({ type: 'LOG', name: 'open_utilities' }); setSheet('tienich') }}><IGrid size={20} /> Tiện ích</button>
                </div>
              </div>

              {!q.goal && !state.dismissed['pin-' + q.id] && (
                <div className="card pin-card" onClick={() => setSheet('tienich')}>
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
                  <div className="sec-head"><h3>Theo dõi quỹ</h3><button onClick={() => notYet(dispatch, 'Tuỳ chỉnh theo dõi')} aria-label="Thêm"><IDots size={22} /></button></div>
                  <div className="track-row">
                    <button className="card goal-widget" onClick={() => nav.go('goal', { id: q.id })}>
                      <div className="gw-head"><span className="gw-emoji">{q.goal.emoji}</span> <b>{q.goal.name}</b></div>
                      <Gauge pct={Math.min(100, Math.round((q.balance / q.goal.amount) * 100))} />
                      <div className="gw-target">Mục tiêu: <b>{shortVN(q.goal.amount)}</b></div>
                    </button>
                    <div className="pin-more">
                      <IGrid size={44} sw={1.3} color="#c9c9cf" />
                      <div>Thêm tiện ích để xem nhanh ngay tại đây.</div>
                      <button onClick={() => setSheet('tienich')}>Ghim thêm</button>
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

      <Sheet open={sheet === 'tienich'} onClose={() => setSheet(null)} title="Danh sách tiện ích" className="sheet-gray">
        <div className="util-grid">
          {[
            ['Nhắc\ngóp quỹ', UReminder], ['Yêu cầu\nrút quỹ', UWithdrawReq], ['Đặt\nmục tiêu', UGoal], ['QR\ngóp quỹ', UQR],
            ['Danh sách\ngóp quỹ', UList], ['Thanh toán,\nChuyển tiền', UPay], ['Đặc\nquyền', UPerk],
          ].map(([label, Icon]) => (
            <button key={label} className="util" onClick={() => openUtil(label.replace('\n', ' '))}>
              <Icon size={44} sw={1.5} color="#EA379B" />
              <span>{label}</span>
            </button>
          ))}
        </div>
        <button className="pin-banner" onClick={() => notYet(dispatch, 'Ghim tiện ích')}>
          <PinArt /><span className="grow">Chọn và ghim các tính năng hay dùng để theo dõi nhanh chóng hơn</span><IChevron size={22} />
        </button>
      </Sheet>

      <GopRutSheet q={q} open={sheet === 'gop'} onClose={() => setSheet(null)} />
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
    in: `đã góp ${vnd(a.amount)}`,
    out: `đã rút ${vnd(a.amount)}`,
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

// Góp / Rút sheet. NOTE: no screenshot of this screen yet, so this layout is our best guess.
// Replace it once someone screenshots the real Góp/Rút flow.
function GopRutSheet({ q, open, onClose }) {
  const { state, dispatch } = useStore()
  const [mode, setMode] = useState('gop')
  const [amt, setAmt] = useState(0)
  useEffect(() => { if (open) { setMode('gop'); setAmt(0) } }, [open])
  const max = mode === 'gop' ? state.wallet : q.balance
  const submit = () => {
    dispatch({ type: mode === 'gop' ? 'GOP' : 'RUT', id: q.id, amount: amt })
    onClose()
  }
  return (
    <Sheet open={open} onClose={onClose} title="Góp/Rút quỹ" className="sheet-gray">
      <div className="seg2">
        <button className={mode === 'gop' ? 'on' : ''} onClick={() => setMode('gop')}>Góp quỹ</button>
        <button className={mode === 'rut' ? 'on' : ''} onClick={() => setMode('rut')}>Rút quỹ</button>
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
