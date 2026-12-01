import React, { useEffect, useState } from 'react'
import { useStore, goalStatus } from '../lib/store.jsx'
import { TopBar, Button, Cap, Sheet, Progress, Chip, MoneyInput, Toggle } from '../components/ui.jsx'
import { vnd, fmtDate, daysBetween, perPaySuggestion } from '../lib/money.js'

export default function QuyDetail({ nav, params }) {
  const { state, dispatch } = useStore()
  const q = state.quys.find((x) => x.id === params.id)
  const [sheet, setSheet] = useState(null)
  if (!q) return null
  const payday = state.profile?.payday || 5
  const st = goalStatus(q, state.today, payday)
  const days = q.due ? daysBetween(state.today, q.due) : null
  const isPlan = q.type === 'goal' || q.type === 'buffer'

  return (
    <>
      <TopBar
        title={q.kind === 'group' ? 'Quỹ nhóm' : 'Chi tiết Quỹ'}
        onBack={nav.back}
        right={isPlan && q.kind === 'personal' ? (
          <button className="icon-btn" onClick={() => setSheet('settings')} aria-label="Cài đặt">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" /><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" stroke="currentColor" strokeWidth="1.6" /></svg>
          </button>
        ) : null}
      />
      <div className="screen-pad">
        <div className="card">
          <div className="row">
            <div className="emoji-tile lg">{q.emoji}</div>
            <div className="grow">
              <div className="bold" style={{ fontSize: 17 }}>{q.name}</div>
              <div className="small muted">
                {q.kind === 'group' ? `👥 ${q.members.join(', ')}` : q.type === 'buffer' ? 'Quỹ đệm cho khoản phát sinh' : q.type === 'spend' ? 'Quỹ chi tiêu' : 'Việc riêng sắp tới'}
              </div>
            </div>
            {q.locked && <Chip tone="brand">🔒 Khoá</Chip>}
          </div>
          <div className="mt16" style={{ fontSize: 28, fontWeight: 800 }}>
            {vnd(q.saved)}
            {q.target > 0 && <span className="muted" style={{ fontSize: 15, fontWeight: 600 }}> / {vnd(q.target)}</span>}
          </div>
          {q.target > 0 && (
            <>
              <div className="mt12"><Progress value={q.saved} max={q.target} tone={q.status === 'done' ? 'good' : undefined} /></div>
              <div className="row between mt8 small">
                <span className="muted">
                  {q.due ? (days >= 0 ? `Còn ${days} ngày · hạn ${fmtDate(q.due)}` : `Hạn ${fmtDate(q.due)}`) : 'Không có hạn'}
                  <Cap kind="existing">Mục tiêu & thời hạn</Cap>
                </span>
                {q.status !== 'done' && st && <Chip tone={st.tone}>{st.label}</Chip>}
              </div>
            </>
          )}
          {q.perPay && q.status === 'active' && (
            <div className="callout mt12">
              Kế hoạch: góp <b>{vnd(q.perPay)}</b> mỗi kỳ lương (ngày {payday}) · {q.auto ? 'tự động góp' : 'nhắc góp, bạn bấm xác nhận'}
              <Cap kind="new">Tự tính</Cap>
            </div>
          )}

          <div className="action-grid">
            {q.status === 'active' && (
              <button onClick={() => setSheet('topup')}><span className="ico">➕</span>Góp thêm</button>
            )}
            <button onClick={() => setSheet('withdraw')}><span className="ico">↩️</span>Rút về ví</button>
            <button onClick={() => setSheet('pay')}><span className="ico">🧾</span>Chi từ Quỹ</button>
            {q.status === 'active' && q.type !== 'spend' && (
              <button onClick={() => setSheet('invite')}><span className="ico">👥</span>Mời cùng góp</button>
            )}
          </div>
        </div>

        {q.status === 'done' && (
          <div className="card mt12 center">
            <div className="bold">Quỹ này đã hoàn thành 🎉</div>
            <Button block variant="soft" className="mt12" onClick={() => dispatch({ type: 'REPEAT', quyId: q.id })}>Tạo lại cho năm sau</Button>
          </div>
        )}

        <div className="section-title">
          <span>Lịch sử di chuyển tiền <Cap kind="existing">Lịch sử</Cap><Cap kind="new">Lý do</Cap></span>
        </div>
        <div className="card" style={{ paddingTop: 4, paddingBottom: 4 }}>
          {q.history.length === 0 && <div className="small muted" style={{ padding: 12 }}>Chưa có giao dịch</div>}
          {q.history.map((h, i) => (
            <div className="hist" key={i}>
              <div style={{ width: 22 }}>{h.type === 'in' ? '⬇️' : h.type === 'out' ? '⬆️' : h.type === 'pay' ? '🧾' : 'ℹ️'}</div>
              <div className="grow">
                <div>{h.note}</div>
                <div className="tiny muted">{fmtDate(h.date)}</div>
              </div>
              {h.amount > 0 && <div className={h.type === 'in' ? 'amt-in' : 'amt-out'}>{h.type === 'in' ? '+' : '−'}{vnd(h.amount)}</div>}
            </div>
          ))}
        </div>
        <div style={{ height: 24 }} />
      </div>

      <TopupSheet q={q} open={sheet === 'topup'} onClose={() => setSheet(null)} />
      <WithdrawSheet q={q} open={sheet === 'withdraw'} onClose={() => setSheet(null)} />
      <PaySheet q={q} open={sheet === 'pay'} onClose={() => setSheet(null)} />
      <InviteSheet q={q} open={sheet === 'invite'} onClose={() => setSheet(null)} />
      <SettingsSheet q={q} open={sheet === 'settings'} onClose={() => setSheet(null)} />
    </>
  )
}

function TopupSheet({ q, open, onClose }) {
  const { state, dispatch } = useStore()
  const [amt, setAmt] = useState(q.perPay || 100_000)
  useEffect(() => { if (open) setAmt(Math.min(q.perPay || 100_000, Math.max(0, q.target - q.saved) || 100_000)) }, [open]) // eslint-disable-line
  return (
    <Sheet open={open} onClose={onClose} title={`Góp thêm vào ${q.name}`}>
      <MoneyInput value={amt} onChange={setAmt} aria-label="Số tiền góp" />
      <div className="tiny muted mt8">Từ Ví MoMo · số dư {vnd(state.wallet)}</div>
      <Button block className="mt16" disabled={!amt || amt > state.wallet} onClick={() => { dispatch({ type: 'CONTRIBUTE', list: [{ quyId: q.id, amount: amt }], source: 'manual' }); onClose() }}>
        Góp {vnd(amt)}
      </Button>
    </Sheet>
  )
}

// Soft friction instead of a hard lock: show the consequence, offer the buffer,
// make "keep it" the primary action. Measures: withdraw_attempt vs withdraw_cancelled.
// Only planned goal Quỹ (those with a per-payday amount, i.e. variant A) get the friction.
// Variant B and group Quỹ get today's plain withdraw, so B stays a clean control.
function WithdrawSheet({ q, open, onClose }) {
  const { state, dispatch } = useStore()
  const [amt, setAmt] = useState(Math.min(500_000, q.saved))
  useEffect(() => {
    if (!open) return
    setAmt(Math.min(500_000, q.saved))
    dispatch({ type: 'LOG', name: 'withdraw_attempt', props: { quyId: q.id } })
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  const payday = state.profile?.payday || 5
  const buffer = state.quys.find((x) => x.type === 'buffer' && x.status === 'active' && x.id !== q.id && x.saved > 0)
  const isGoal = q.type === 'goal' && !!q.due && !!q.perPay && q.status === 'active'
  const after = isGoal ? perPaySuggestion({ target: q.target, saved: q.saved - amt, due: q.due, today: state.today, payday }) : null
  const extraPeriods = q.perPay ? Math.ceil(amt / q.perPay) : 0
  const close = (cancelled) => { if (cancelled) dispatch({ type: 'LOG', name: 'withdraw_cancelled', props: { quyId: q.id } }); onClose() }

  return (
    <Sheet open={open} onClose={() => close(true)} title={`Rút từ ${q.name}`}>
      {q.locked ? (
        <>
          <div className="callout">🔒 Bạn đã khoá Quỹ này đến {q.due ? fmtDate(q.due) : 'ngày đến hạn'} để không tiêu quá tay.</div>
          <Button block variant="soft" className="mt16" onClick={() => dispatch({ type: 'SET', quyId: q.id, patch: { locked: false } })}>Mở khoá Quỹ</Button>
          <Button block variant="ghost" className="mt8" onClick={() => close(true)}>Giữ khoá</Button>
        </>
      ) : (
        <>
          <MoneyInput value={amt} onChange={(v) => setAmt(Math.min(v, q.saved))} aria-label="Số tiền rút" />
          <div className="tiny muted mt8">Có trong Quỹ: {vnd(q.saved)} · tiền về Ví MoMo <Cap kind="existing">Rút</Cap></div>
          {isGoal && amt > 0 && (
            <div className="callout warn mt16">
              Rút {vnd(amt)} sẽ làm <b>{q.name}</b> chậm khoảng <b>{extraPeriods} kỳ lương</b>. Để vẫn kịp hạn {fmtDate(q.due)}, mỗi kỳ cần góp <b>{vnd(after.perPay)}</b> thay vì {vnd(q.perPay)}.
              <Cap kind="new">Cho thấy hệ quả</Cap>
            </div>
          )}
          {isGoal && buffer && amt > 0 && (
            <div className="callout mt12">
              💡 Nếu đây là khoản phát sinh, dùng <b>{buffer.name}</b> (còn {vnd(buffer.saved)}) để giữ nguyên {q.name}.
            </div>
          )}
          {isGoal ? (
            <div className="btn-row mt16">
              <Button variant="outline" disabled={!amt} onClick={() => { dispatch({ type: 'WITHDRAW', quyId: q.id, amount: amt }); onClose() }}>Vẫn rút</Button>
              <Button onClick={() => close(true)}>Giữ lại</Button>
            </div>
          ) : (
            <div className="btn-row mt16">
              <Button variant="ghost" onClick={() => close(true)}>Huỷ</Button>
              <Button disabled={!amt} onClick={() => { dispatch({ type: 'WITHDRAW', quyId: q.id, amount: amt }); onClose() }}>Rút {vnd(amt)}</Button>
            </div>
          )}
        </>
      )}
    </Sheet>
  )
}

function PaySheet({ q, open, onClose }) {
  const { dispatch } = useStore()
  const [method, setMethod] = useState('qr')
  const [amt, setAmt] = useState(Math.min(q.saved, 300_000))
  useEffect(() => { if (open) setAmt(q.type === 'goal' ? q.saved : Math.min(q.saved, 300_000)) }, [open]) // eslint-disable-line
  const methods = [
    { id: 'qr', icon: '📷', label: 'Quét mã QR', note: 'Cửa hàng, nhà xe, chợ Tết' },
    { id: 'bill', icon: '🧾', label: 'Thanh toán hoá đơn', note: 'Học phí, điện nước, dịch vụ hỗ trợ' },
    { id: 'transfer', icon: '💸', label: 'Chuyển tiền', note: 'Mừng cưới, gửi bố mẹ' },
  ]
  const m = methods.find((x) => x.id === method)
  return (
    <Sheet open={open} onClose={onClose} title={`Chi trực tiếp từ ${q.name}`}>
      <div className="tiny muted" style={{ marginTop: -6, marginBottom: 10 }}>
        Không cần rút về ví trước <Cap kind="existing">Nguồn tiền thanh toán</Cap>
      </div>
      {methods.map((x) => (
        <button key={x.id} className={`kit-card ${method === x.id ? 'sel' : ''}`} style={{ padding: 12 }} onClick={() => setMethod(x.id)}>
          <div style={{ fontSize: 22 }}>{x.icon}</div>
          <div className="grow"><div className="bold small">{x.label}</div><div className="tiny muted">{x.note}</div></div>
        </button>
      ))}
      <div className="field"><label>Số tiền (mô phỏng)</label><MoneyInput value={amt} onChange={(v) => setAmt(Math.min(v, q.saved))} /></div>
      <Button block className="mt16" disabled={!amt} onClick={() => { dispatch({ type: 'PAY', quyId: q.id, amount: amt, label: `${m.label} · từ ${q.name}` }); onClose() }}>
        Thanh toán {vnd(amt)}
      </Button>
    </Sheet>
  )
}

function InviteSheet({ q, open, onClose }) {
  const { dispatch } = useStore()
  const [name, setName] = useState('')
  return (
    <Sheet open={open} onClose={onClose} title="Mời người cùng góp">
      <div className="callout">
        Nhiều khoản lớn không phải lo một mình: cùng người yêu để dành cho đám cưới, cùng anh chị em góp Tết biếu bố mẹ. Mời họ vào, Quỹ này trở thành Quỹ nhóm.
        <Cap kind="existing">Mời thành viên</Cap>
      </div>
      <div className="field"><label>Tên hoặc số điện thoại</label>
        <div className="text-input"><input value={name} onChange={(e) => setName(e.target.value)} placeholder="VD: Linh · 09xx xxx xxx" /></div>
      </div>
      <Button block className="mt16" disabled={!name.trim()} onClick={() => { dispatch({ type: 'INVITE', quyId: q.id, name: name.trim() }); onClose() }}>Gửi lời mời</Button>
    </Sheet>
  )
}

function SettingsSheet({ q, open, onClose }) {
  const { dispatch } = useStore()
  const set = (patch) => dispatch({ type: 'SET', quyId: q.id, patch })
  return (
    <Sheet open={open} onClose={onClose} title="Cài đặt Quỹ">
      <div className="row" style={{ padding: '10px 0' }}>
        <div className="grow">
          <div className="bold small">{q.perPay ? 'Nhắc góp vào ngày lương' : 'Nhắc góp định kỳ hằng tháng'} <Cap kind="existing">Nhắc định kỳ</Cap></div>
          <div className="tiny muted">Bạn nhận lời nhắc và bấm xác nhận để góp.</div>
        </div>
        <Toggle on={q.reminder} onChange={(v) => set({ reminder: v })} label="Nhắc góp" />
      </div>
      {!!q.perPay && (
      <div className="row" style={{ padding: '10px 0', borderTop: '1px solid var(--line)' }}>
        <div className="grow">
          <div className="bold small">Tự động góp <Cap kind="new">Tuỳ chọn</Cap></div>
          <div className="tiny muted">Mỗi kỳ lương tự chuyển {vnd(q.perPay || 0)} từ Ví MoMo vào Quỹ này. Báo trước 1 ngày, bỏ qua hoặc tắt bất cứ lúc nào.</div>
        </div>
        <Toggle on={q.auto} onChange={(v) => set({ auto: v })} label="Tự động góp" />
      </div>
      )}
      {q.type === 'goal' && !!q.perPay && (
        <div className="row" style={{ padding: '10px 0', borderTop: '1px solid var(--line)' }}>
          <div className="grow">
            <div className="bold small">Khoá đến ngày đến hạn <Cap kind="new">Rào cản tuỳ chọn</Cap></div>
            <div className="tiny muted">Như để tiền ở ngân hàng cho khỏi tiêu, nhưng vẫn chi thẳng được khi đến hạn.</div>
          </div>
          <Toggle on={!!q.locked} onChange={(v) => set({ locked: v })} label="Khoá Quỹ" />
        </div>
      )}
      <Button block variant="soft" className="mt16" onClick={onClose}>Xong</Button>
    </Sheet>
  )
}
