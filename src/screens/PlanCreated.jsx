import React from 'react'
import { useStore } from '../lib/store.jsx'
import { Button, Chip } from '../components/ui.jsx'
import { vnd, fmtDate, isPayday, nextPayday } from '../lib/money.js'
import { planQuys, dueThisCycle } from '../lib/cycle.js'

export default function PlanCreated({ nav }) {
  const { state } = useStore()
  const payday = state.profile?.payday || 5
  const qs = planQuys(state.quys)
  const firstTotal = qs.reduce((a, q) => a + dueThisCycle(q, state.today, payday), 0)
  return (
    <div className="screen-pad" style={{ minHeight: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="celebrate">🎉</div>
      <h2 className="center" style={{ margin: '8px 0 4px' }}>Đã tạo {qs.length} Quỹ cho việc riêng</h2>
      <div className="center muted small">Mỗi khoản lớn giờ đã có chỗ riêng, không lẫn vào tiền sinh hoạt.</div>
      <div className="card mt24">
        {qs.map((q) => (
          <div key={q.id} className="row" style={{ padding: '8px 0' }}>
            <div className="emoji-tile" style={{ width: 36, height: 36, fontSize: 18 }}>{q.emoji}</div>
            <div className="grow">
              <div className="bold small">{q.name}</div>
              <div className="tiny muted">{q.due ? `Đủ ${vnd(q.target)} trước ${fmtDate(q.due)}` : `Giữ ở mức ${vnd(q.target)}`}</div>
            </div>
            <Chip tone="brand">{Math.round(q.perPay / 1000)}k/kỳ</Chip>
          </div>
        ))}
      </div>
      <div className="callout mt16">
        {isPayday(state.today, payday)
          ? `Hôm nay là ngày lương (ngày ${payday} hằng tháng). Góp kỳ đầu luôn để bắt đầu có tiến độ?`
          : `Kỳ lương tới là ${fmtDate(nextPayday(state.today, payday))}. Góp lần đầu ngay hôm nay để bắt đầu có tiến độ?`}
      </div>
      <div style={{ flex: 1 }} />
      <Button block className="mt16" onClick={() => nav.replace('split')}>Góp kỳ đầu · {vnd(firstTotal)}</Button>
      <Button block variant="ghost" className="mt8" onClick={() => nav.home()}>Để sau</Button>
    </div>
  )
}
