import React, { useId, useState } from 'react'
import { useStore, notYet } from '../lib/store.jsx'
import { Header, BottomNav } from '../components/ui.jsx'
import { IStar, IClose, IManage, IPlusCircle, IScan, IFunds, ICommunity, IChevron, ISplit } from '../components/icons.jsx'
import { QuyArt, MoneyBadge, Avatar } from '../components/art.jsx'
import { BudgetStatusBar } from '../components/BudgetGuard.jsx'
import { MARKS, shortK } from '../components/StreakAssets.js'
import { perMonth } from '../lib/autopull.js'
import { AutoOverviewSheet } from '../components/AutoSheets.jsx'
import { AutoSplitSheet } from '../components/AutoSplitSheet.jsx'
import { vnd, fmtDate } from '../lib/format.js'

// "Quỹ" landing page (screenshot: quy_feature_homepage_interface).
export default function QuyHome({ nav }) {
  const { state, dispatch } = useStore()
  const isA = state.variant === 'A'
  const [overview, setOverview] = useState(false)
  const [splitOpen, setSplitOpen] = useState(false)
  return (
    <div className="page page-home">
      <div className="page-scroll">
        <div className="home-top">
          <Header
            title="Quỹ" nav={nav}
            onBack={() => notYet(dispatch, 'Về trang chủ MoMo')}
            right={
              <button className="hdr-circle" onClick={() => dispatch({ type: 'STAR' })} aria-label="Yêu thích">
                <IStar size={22} filled={state.starred} />
              </button>
            }
          />
          <div className="hello"><span className="script pink">Quỹ</span> chào bạn</div>

          {!state.dismissed.payOrder && (
            <div className="info-banner">
              <div className="grow">
                <b>Đặt quỹ lên Thứ tự thanh toán số 1</b>
                <div>Thanh toán nhanh chóng mà <b>không cần chọn lại nguồn tiền</b> khi quỹ ở vị trí #1.{' '}
                  <button className="link-blue" onClick={() => notYet(dispatch, 'Thứ tự thanh toán')}>Khám phá ngay</button>
                </div>
              </div>
              <div className="info-art" aria-hidden="true">
                <svg viewBox="0 0 60 70"><rect x="14" y="6" width="34" height="58" rx="6" fill="#F4F9FF" stroke="#2F6FD6" strokeWidth="1.8" />
                  <rect x="4" y="18" width="40" height="11" rx="3" fill="#fff" stroke="#EC2F95" strokeWidth="1.6" /><text x="8" y="27" fontSize="8" fill="#EC2F95" fontWeight="700">1</text>
                  <rect x="20" y="36" width="22" height="6" rx="2" fill="#B9D7F7" /><rect x="20" y="46" width="22" height="6" rx="2" fill="#B9D7F7" /></svg>
              </div>
              <button className="info-x" onClick={() => dispatch({ type: 'DISMISS', key: 'payOrder' })} aria-label="Đóng"><IClose size={20} /></button>
            </div>
          )}
        </div>

        <div className="pad">
          <div className="list-head">
            <h2>Danh sách quỹ</h2>
            <div className="seg-pill">
              <button onClick={() => notYet(dispatch, 'Quản lý quỹ')}><IManage size={20} /> Quản lý</button>
              <span className="seg-sep" />
              <button onClick={() => nav.go('create')}><IPlusCircle size={20} /> Tạo quỹ</button>
            </div>
          </div>

          {isA && state.quys.length > 0 && (
            <button
              type="button"
              className={`card home-split ${state.wallet <= 0 ? 'is-empty' : ''}`}
              disabled={state.wallet <= 0}
              onClick={() => setSplitOpen(true)}
            >
              <span className="apr-ico" aria-hidden="true"><ISplit size={22} /></span>
              <span className="apr-body">
                <span className="apr-title">Chia tiền tự động vào {state.quys.length} quỹ</span>
                <span className="apr-sub">
                  {state.wallet > 0 ? <>Ví MoMo đang có <b>{vnd(state.wallet)}</b></> : 'Ví MoMo đang 0đ · nạp tiền để chia'}
                </span>
              </span>
              <span className="chev-pink" aria-hidden="true"><IChevron size={18} sw={2.4} /></span>
            </button>
          )}

          {state.quys.length === 0 && (
            <div className="empty-funds">Bạn chưa có quỹ nào. Bấm <b>Tạo quỹ</b> để bắt đầu.</div>
          )}
          {state.quys.map((q) => {
            if (!isA) {
              return (
                <button key={q.id} className="fund-card" onClick={() => nav.go('quy', { id: q.id })}>
                  <QuyArt art={q.art} className="fund-card-art" />
                  <div className="fund-card-name">{q.name}</div>
                  {q.role && <span className="role-badge">★ {q.role}</span>}
                  <div className="fund-card-amt">
                    <MoneyBadge size={20} />
                    <span>{vnd(q.balance)}{q.goal ? ` / ${vnd(q.goal.amount)}` : ''}</span>
                  </div>
                </button>
              )
            }
            const isSaving = !!q.goal
            const goalPct = isSaving ? Math.min(100, Math.round((q.balance / q.goal.amount) * 100)) : 0
            const st = isSaving ? q.streak : null
            const stWin = st && (st.stage === 'win' || (st.cyclePaid || 0) >= (st.cycleTarget || 400_000))
            return (
              <button key={q.id} className="fund-card fc-v3" onClick={() => nav.go('quy', { id: q.id })}>
                <QuyArt art={q.art} className="fund-card-art" />
                <div className="fc-veil" />
                <div className="fc3-top">
                  <div className="fc3-name">{q.name}</div>
                  {q.role && (q.members?.length || 1) > 1 && <span className="fc3-role">★ {q.role}</span>}
                </div>
                <div className="fc3-bottom">
                  <div className="fc3-left">
                    <div className="fc3-amt">
                      <MoneyBadge size={19} />
                      <span className="fc3-bal">{vnd(q.balance)}</span>
                      {isSaving && <span className="fc3-of">/ {vnd(q.goal.amount)}</span>}
                    </div>
                    {!isSaving && <BudgetStatusBar balance={q.balance} refBalance={q.refBalance} compact q={q} />}
                    {isSaving && st && !q.streakOff && (
                      <div className={`fc3-streak-sub ${stWin ? 'is-win' : ''}`}>
                        {stWin
                          ? `🔥 Đã góp đủ ${shortK(st.cycleTarget)} · Chuỗi ${st.streakCount}`
                          : st.stage === 'freeze'
                            ? `🛡️ Chuỗi ${st.streakCount} đang được bảo vệ`
                            : (st.cyclePaid || 0) > 0
                              ? `Đã góp ${shortK(st.cyclePaid)}/${shortK(st.cycleTarget)} · sắp lên chuỗi ${(st.baseStreak ?? st.streakCount) + 1}`
                              : `Góp đủ ${shortK(st.cycleTarget)} để chuỗi lên ${(st.baseStreak ?? st.streakCount) + 1}`}
                      </div>
                    )}
                    {q.autoPull?.active && <div className="fc3-auto">🔁 Tự động góp đang bật</div>}
                  </div>
                  {isSaving && (
                    <div className="fc3-right">
                      <MiniGoalRing pct={goalPct} emoji={q.goal.emoji} />
                      {st && !q.streakOff && (
                        <span className="fc3-streak">
                          <img className="sw-mark-xs" src={st.stage === 'freeze' ? MARKS.freeze : MARKS.flame} alt="" />
                          Chuỗi {st.streakCount}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </button>
            )
          })}

          {isA && state.quys.some((q) => q.autoPull) && (() => {
            const act = state.quys.filter((q) => q.autoPull?.active)
            const next = act.map((q) => q.autoPull.nextRun).sort()[0]
            return (
              <button className="auto-summary" onClick={() => { dispatch({ type: 'LOG', name: 'auto_overview_open' }); setOverview(true) }}>
                <span aria-hidden="true">🔁</span>
                <span className="grow">
                  Tự động góp <b>{act.length} quỹ</b> · khoảng <b>{vnd(act.reduce((t, q) => t + perMonth(q.autoPull), 0))}</b>/tháng
                  {next && <span className="auto-next">Lần tới {fmtDate(next)}</span>}
                </span>
                <IChevron size={18} />
              </button>
            )
          })()}

          <button className="promo" onClick={() => nav.go('create')}>
            <div className="promo-art" aria-hidden="true">
              <svg viewBox="0 0 90 70"><circle cx="30" cy="30" r="14" fill="#FFD7E7" stroke="#C2185B" strokeWidth="2" /><circle cx="58" cy="28" r="13" fill="#FFE9F1" stroke="#C2185B" strokeWidth="2" />
                <path d="M10 70c2-18 12-26 20-26s18 8 20 26M40 70c2-18 12-26 18-26s16 8 18 26" fill="#fff" stroke="#C2185B" strokeWidth="2" /></svg>
            </div>
            <div className="promo-text">
              <div><span className="script pink" style={{ fontSize: 22 }}>Về chung</span> <b>một nhà</b></div>
              <b>Góp Quỹ chung nha!</b>
            </div>
            <span className="promo-cta">TẠO QUỸ NGAY</span>
          </button>
        </div>

        <div className="news">
          <div className="pad list-head">
            <h2>Bảng tin</h2>
            <button className="link-pink" onClick={() => notYet(dispatch, 'Bảng tin')}>Xem thêm</button>
          </div>
          <div className="hscroll pad">
            {POSTS.map((p, i) => (
              <div key={i} className="post" onClick={() => notYet(dispatch, 'Bài viết Bảng tin')}>
                <div className="post-head">
                  <Avatar initials="Q" size={38} />
                  <div>
                    <div className="bold">Chị Chi Thủ Quỹ <span className="verified">✔</span></div>
                    <div className="muted small">{p.time} • 🌐</div>
                  </div>
                </div>
                <div className="post-text">{p.text}</div>
                <div className="post-img" style={{ background: p.bg }} />
              </div>
            ))}
          </div>
          <div style={{ height: 24 }} />
        </div>
      </div>

      <BottomNav
        active="home"
        items={[
          { key: 'home', label: 'Trang chủ', icon: <IFunds size={28} /> },
          { key: 'community', label: 'Cộng đồng', icon: <ICommunity size={28} /> },
        ]}
        onPick={(k) => k === 'community' && notYet(dispatch, 'Cộng đồng')}
        center={{ label: 'Quét là hoàn', icon: <IScan size={30} sw={2.2} />, onClick: () => notYet(dispatch, 'Quét mã QR') }}
      />
      {isA && <AutoOverviewSheet open={overview} onClose={() => setOverview(false)} nav={nav} />}
      {isA && <AutoSplitSheet open={splitOpen} onClose={() => setSplitOpen(false)} source="home_banner" />}
    </div>
  )
}

// Compact circular goal ring with happy emoji for savings funds on Home (Variant A).
// Version A home card: goal progress as a MoMo-pink donut with the fund's own goal emoji in the middle
// and the percentage in a small pill (13/12/2026).
function MiniGoalRing({ pct, emoji }) {
  const gid = useId()
  const r = 22, c = 2 * Math.PI * r
  const done = pct >= 100
  return (
    <div className={`mini-ring ${done ? 'is-done' : ''}`} aria-label={`Đạt ${pct}% mục tiêu`}>
      <svg viewBox="0 0 56 56" width="56" height="56" aria-hidden="true">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FF8AC4" />
            <stop offset="1" stopColor="#E0157F" />
          </linearGradient>
        </defs>
        <circle cx="28" cy="28" r={r} fill="none" stroke="#FBE3EF" strokeWidth="5.5" />
        {pct > 0 && (
          <circle cx="28" cy="28" r={r} fill="none" stroke={`url(#${gid})`} strokeWidth="5.5" strokeLinecap="round"
            strokeDasharray={`${(c * Math.min(100, pct)) / 100} ${c}`} transform="rotate(-90 28 28)" />
        )}
      </svg>
      <span className="mini-ring-face" aria-hidden="true">{emoji || '🎯'}</span>
      <span className="mini-ring-pct">{done ? 'Đủ ✓' : `${pct}%`}</span>
    </div>
  )
}

// Placeholder posts (original text; the real feed is MoMo's content).
const POSTS = [
  { time: '24m', text: 'Tết sắp về, bạn đã có một ngăn riêng cho tiền lì xì và vé xe chưa?', bg: 'linear-gradient(135deg,#FCE3EE,#FFF3E0)' },
  { time: '2h', text: 'Ở trọ chung? Lập một quỹ nhỏ cho tiền điện nước, ai góp bao nhiêu cũng rõ ràng.', bg: 'linear-gradient(135deg,#E3F2FD,#FCE4EC)' },
  { time: '1d', text: 'Mẹo nhỏ: đặt mục tiêu và ngày hoàn thành để theo dõi quỹ dễ hơn.', bg: 'linear-gradient(135deg,#F1F8E9,#FFFDE7)' },
]
