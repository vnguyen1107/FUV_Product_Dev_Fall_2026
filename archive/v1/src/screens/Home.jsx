import React from 'react'
import { useStore, goalStatus } from '../lib/store.jsx'
import { TopBar, Button, Progress, Cap, Chip } from '../components/ui.jsx'
import { vnd, daysBetween, fmtDate } from '../lib/money.js'
import { planQuys, dueThisCycle } from '../lib/cycle.js'

export function QuyRow({ q, onClick }) {
  const { state } = useStore()
  const payday = state.profile?.payday || 5
  const st = goalStatus(q, state.today, payday)
  const days = q.due ? daysBetween(state.today, q.due) : null
  return (
    <div className="quy-item" onClick={onClick}>
      <div className="emoji-tile">{q.emoji}</div>
      <div className="grow">
        <div className="row between">
          <div className="bold ellipsis">{q.name}</div>
          <div className="bold">{vnd(q.status === 'done' ? q.target : q.saved)}</div>
        </div>
        {q.target > 0 && (
          <>
            <div className="mt8"><Progress value={q.status === 'done' ? q.target : q.saved} max={q.target} tone={q.status === 'done' ? 'good' : undefined} /></div>
            <div className="row between mt8 small">
              <span className="muted">
                {q.status === 'done' ? 'Đã chi đúng việc ✓' : q.due ? (days >= 0 ? `Còn ${days} ngày · ${fmtDate(q.due)}` : 'Đã đến hạn') : `Mục tiêu ${vnd(q.target)}`}
              </span>
              {q.status !== 'done' && st && <Chip tone={st.tone}>{st.label}</Chip>}
              {q.type === 'buffer' && <Chip tone="brand">Quỹ đệm</Chip>}
            </div>
          </>
        )}
        {q.kind === 'group' && <div className="small muted mt8">👥 {q.members.length} thành viên · Quỹ nhóm</div>}
        {q.type === 'spend' && <div className="small muted">Chi tiêu · nguồn tiền khi quét QR</div>}
      </div>
    </div>
  )
}

export default function Home({ nav }) {
  const { state } = useStore()
  const payday = state.profile?.payday || 5
  const personal = state.quys.filter((q) => (q.kind === 'personal' || q.perPay) && q.type !== 'spend')
  const active = personal.filter((q) => q.status === 'active')
  const done = personal.filter((q) => q.status === 'done')
  const spend = state.quys.filter((q) => q.type === 'spend')
  const groups = state.quys.filter((q) => q.kind === 'group' && !q.perPay)
  const total = state.quys.reduce((a, q) => a + q.saved, 0)
  const unread = state.notifications.filter((n) => !n.read)
  const pending = planQuys(state.quys).reduce((a, q) => a + dueThisCycle(q, state.today, payday), 0)
  const startNew = () => nav.go(state.variant === 'kit' ? 'kit' : 'blank')

  return (
    <>
      <TopBar
        title="Quỹ của tôi"
        right={
          <button className="icon-btn" onClick={() => nav.go('action')} aria-label="Action Center" style={{ position: 'relative' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M6 16V11a6 6 0 1112 0v5l1.5 2h-15L6 16zM10 20a2 2 0 004 0" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
            {unread.length > 0 && <span style={{ position: 'absolute', top: 6, right: 6, width: 9, height: 9, background: 'var(--accent)', borderRadius: 9, border: '2px solid #fff' }} />}
          </button>
        }
      />
      <div className="hero">
        <div className="label">Tổng tiền trong các Quỹ</div>
        <div className="big">{vnd(total)}</div>
        <div className="label mt8">Ví MoMo: {vnd(state.wallet)}</div>
      </div>

      <div className="hero-card">
        {!state.profile || active.length === 0 || state.variant === 'blank' ? (
          <div className="card">
            <div className="row">
              <div className="emoji-tile lg">🗓️</div>
              <div className="grow">
                <div className="bold">Lương về rồi? Để riêng trước cho những khoản lớn sắp tới</div>
                <div className="small muted mt8">Tết, học phí, đám cưới… biết trước sẽ đến thì chia nhỏ ra mỗi kỳ lương.</div>
              </div>
            </div>
            <Button block className="mt16" onClick={startNew}>
              {state.variant === 'kit' ? 'Bắt đầu với Bộ khởi đầu' : 'Tạo Quỹ mới'}
            </Button>
            {state.variant === 'kit' && <div className="center mt8"><Cap kind="new">Bộ khởi đầu</Cap></div>}
          </div>
        ) : (
          <div className="card">
            <div className="row between">
              <div>
                <div className="small muted">Kỳ lương này cần góp</div>
                <div className="bold" style={{ fontSize: 20 }}>{vnd(pending)}</div>
              </div>
              {pending > 0 ? (
                <Button onClick={() => nav.go('split')}>Góp 1 chạm</Button>
              ) : (
                <Chip tone="good">✓ Đã góp đủ kỳ này</Chip>
              )}
            </div>
            <Cap kind="new">Góp 1 chạm theo kế hoạch</Cap>
          </div>
        )}
      </div>

      <div className="screen-pad">
        {unread.slice(0, 1).map((n) => (
          <div key={n.id} className="notice" onClick={() => nav.go('action')}>
            <div style={{ fontSize: 24 }}>{n.kind === 'payday' ? '💰' : '⏰'}</div>
            <div className="grow">
              <div className="bold small">{n.kind === 'payday' ? 'Lương về! Góp theo kế hoạch?' : 'Có Quỹ đến hạn chi'}</div>
              <div className="tiny muted">Xem trong Action Center</div>
            </div>
            <span className="brand bold">›</span>
          </div>
        ))}

        {active.length > 0 && (
          <>
            <div className="section-title">
              <span>Việc riêng sắp tới</span>
              <button className="btn btn-ghost" style={{ padding: 4, fontSize: 13 }} onClick={() => nav.go('blank')}>+ Thêm</button>
            </div>
            <div className="card" style={{ paddingTop: 2, paddingBottom: 2 }}>
              {active.map((q) => <QuyRow key={q.id} q={q} onClick={() => nav.go('quy', { id: q.id })} />)}
            </div>
          </>
        )}

        {done.length > 0 && (
          <>
            <div className="section-title">Đã hoàn thành</div>
            <div className="card" style={{ paddingTop: 2, paddingBottom: 2 }}>
              {done.map((q) => <QuyRow key={q.id} q={q} onClick={() => nav.go('quy', { id: q.id })} />)}
            </div>
          </>
        )}

        <div className="section-title"><span>Chi tiêu <Cap kind="existing">Quỹ một người</Cap></span></div>
        <div className="card" style={{ paddingTop: 2, paddingBottom: 2 }}>
          {spend.map((q) => <QuyRow key={q.id} q={q} onClick={() => nav.go('quy', { id: q.id })} />)}
        </div>

        <div className="section-title"><span>Quỹ nhóm <Cap kind="existing">Quỹ chung</Cap></span></div>
        <div className="card" style={{ paddingTop: 2, paddingBottom: 2 }}>
          {groups.map((q) => <QuyRow key={q.id} q={q} onClick={() => nav.go('quy', { id: q.id })} />)}
        </div>
        <div style={{ height: 24 }} />
      </div>
    </>
  )
}
