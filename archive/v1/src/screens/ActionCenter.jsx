import React from 'react'
import { useStore } from '../lib/store.jsx'
import { TopBar, Button, Cap } from '../components/ui.jsx'
import { vnd, fmtDate } from '../lib/money.js'
import { planQuys, dueThisCycle } from '../lib/cycle.js'

export default function ActionCenter({ nav }) {
  const { state, dispatch } = useStore()
  const payday = state.profile?.payday || 5
  const pending = planQuys(state.quys).filter((q) => dueThisCycle(q, state.today, payday) > 0)
  const pendingTotal = pending.reduce((a, q) => a + dueThisCycle(q, state.today, payday), 0)
  const open = (n) => {
    dispatch({ type: 'READ', id: n.id })
    dispatch({ type: 'LOG', name: 'notif_open', props: { kind: n.kind } })
    if (n.kind === 'payday') state.variant === 'kit' ? nav.go('split') : nav.home()
    // A gets the new due-date screen; B (control) opens the Quỹ as today's app would
    else state.variant === 'kit' ? nav.go('due', { id: n.quyId }) : nav.go('quy', { id: n.quyId })
  }
  return (
    <>
      <TopBar title="Action Center" onBack={nav.back} right={<Cap kind="existing" />} />
      <div className="screen-pad">
        {state.notifications.length === 0 && (
          <div className="card center muted" style={{ padding: 32 }}>
            <div style={{ fontSize: 36 }}>📭</div>
            Không có việc nào đang chờ.
            <div className="tiny mt8">Dùng “Tua đến kỳ lương tiếp theo” ở bảng bên cạnh để mô phỏng.</div>
          </div>
        )}
        {state.notifications.map((n) => {
          const q = n.quyId && state.quys.find((x) => x.id === n.quyId)
          return (
            <div key={n.id} className={`card ${n.read ? '' : ''}`} style={{ borderLeft: n.read ? '4px solid #eee' : '4px solid var(--accent)', marginBottom: 12 }}>
              <div className="row">
                <div style={{ fontSize: 26 }}>{n.kind === 'payday' ? '💰' : '⏰'}</div>
                <div className="grow">
                  <div className="bold small">
                    {n.kind === 'payday'
                      ? state.variant === 'kit' ? `Lương về +${vnd(n.amount)}` : 'Nhắc góp quỹ'
                      : state.variant === 'kit' ? `${q?.name} đến hạn chi` : `${q?.name} đến hạn`}
                  </div>
                  <div className="tiny muted">
                    {fmtDate(n.date)} · {n.kind === 'payday'
                      ? state.variant === 'kit' ? (pending.length ? `Góp ${vnd(pendingTotal)} vào ${pending.length} Quỹ theo kế hoạch` : 'Đã góp đủ kỳ này') : 'Đến kỳ góp tiền vào Quỹ của bạn'
                      : state.variant === 'kit' ? `Có ${vnd(q?.saved || 0)} sẵn sàng để chi` : `Đang có ${vnd(q?.saved || 0)} / ${vnd(q?.target || 0)}`}
                  </div>
                </div>
              </div>
              {!n.read && (
                <Button block className="mt12" onClick={() => open(n)}>
                  {state.variant !== 'kit' ? 'Mở Quỹ' : n.kind === 'payday' ? 'Góp 1 chạm' : 'Chi từ Quỹ'}
                </Button>
              )}
              {n.kind === 'payday' && state.variant === 'kit' && !n.read && <Cap kind="new">Góp 1 chạm từ lời nhắc</Cap>}
            </div>
          )
        })}
      </div>
    </>
  )
}
