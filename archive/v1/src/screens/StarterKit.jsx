import React, { useEffect, useMemo, useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { KITS, EMOJIS } from '../lib/kits.js'
import { TopBar, Button, Cap, MoneyInput, Chip } from '../components/ui.jsx'
import { vnd, perPaySuggestion, fmtDate, isPayday } from '../lib/money.js'

// Starter kit flow (treatment "A"): situation → income → editable plan.
export default function StarterKit({ nav }) {
  const { state, dispatch } = useStore()
  const [step, setStep] = useState(0)
  const [kitId, setKitId] = useState(null)
  const kit = KITS.find((k) => k.id === kitId)
  const [income, setIncome] = useState(0)
  const [fixed, setFixed] = useState(0)
  const [payday, setPayday] = useState(5)
  const [items, setItems] = useState([])

  useEffect(() => { dispatch({ type: 'LOG', name: 'kit_step_view', props: { step } }) }, [step]) // eslint-disable-line

  const pickKit = (k) => {
    setKitId(k.id)
    setIncome(k.income)
    setFixed(k.fixed)
    setPayday(k.payday)
    setItems(k.items.map((i) => ({ ...i })))
  }

  const computed = useMemo(
    () => items.map((it) => {
      if (it.type === 'buffer') return { ...it, perPay: it.perPay, periods: null }
      const s = perPaySuggestion({ target: it.target, due: it.due, today: state.today, payday })
      return { ...it, perPay: s?.perPay || 0, periods: s?.periods || 0 }
    }),
    [items, payday, state.today]
  )
  const chosen = computed.filter((i) => i.on)
  const monthly = chosen.reduce((a, i) => a + i.perPay, 0)
  const free = Math.max(0, income - fixed)
  const share = free ? monthly / free : 0
  const update = (id, patch) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x)))

  const create = () => {
    dispatch({ type: 'CREATE_PLAN', profile: { kit: kitId, income, fixed, payday }, items: chosen })
    nav.replace('created', { count: chosen.length, monthly })
  }

  return (
    <>
      <TopBar title="Bộ khởi đầu" onBack={() => (step === 0 ? nav.back() : setStep(step - 1))} right={<Cap kind="new" />} />
      <div className="stepper">{[0, 1, 2].map((i) => <div key={i} className={i <= step ? 'on' : ''} />)}</div>

      {step === 0 && (
        <div className="screen-pad">
          <h2 style={{ margin: '8px 0 4px', fontSize: 21 }}>Bạn đang ở hoàn cảnh nào?</h2>
          <div className="muted small">Chọn gần đúng nhất. Mọi con số ở bước sau đều sửa được.</div>
          <div className="mt16">
            {KITS.map((k) => (
              <button key={k.id} className={`kit-card ${kitId === k.id ? 'sel' : ''}`} onClick={() => pickKit(k)}>
                <div className="emoji-tile lg" style={{ background: '#fff' }}>{k.emoji}</div>
                <div className="grow">
                  <div className="bold">{k.title}</div>
                  <div className="small muted">{k.subtitle}</div>
                  <div className="tiny brand mt8">Gợi ý: {k.items.filter((i) => i.on).map((i) => i.name).join(' · ')}</div>
                </div>
              </button>
            ))}
          </div>
          <div className="footer-cta" style={{ padding: '18px 0 4px' }}>
            <Button block disabled={!kit} onClick={() => setStep(1)}>Tiếp tục</Button>
          </div>
        </div>
      )}

      {step === 1 && kit && (
        <div className="screen-pad">
          <h2 style={{ margin: '8px 0 4px', fontSize: 21 }}>Mỗi tháng bạn có bao nhiêu?</h2>
          <div className="muted small">Chỉ dùng để gợi ý số tiền góp. Không ai khác thấy.</div>
          <div className="field">
            <label>Thu nhập / trợ cấp mỗi tháng</label>
            <MoneyInput value={income} onChange={setIncome} aria-label="Thu nhập" />
          </div>
          <div className="field">
            <label>Chi phí cố định (trọ, điện nước, điện thoại…)</label>
            <MoneyInput value={fixed} onChange={setFixed} aria-label="Chi phí cố định" />
          </div>
          <div className="field">
            <label>Ngày nhận lương / tiền tháng</label>
            <div className="text-input">
              <select value={payday} onChange={(e) => setPayday(Number(e.target.value))} aria-label="Ngày nhận lương">
                {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => <option key={d} value={d}>Ngày {d} hằng tháng</option>)}
              </select>
            </div>
          </div>
          <div className="callout mt16">
            Sau chi phí cố định, bạn còn khoảng <b>{vnd(free)}</b> mỗi tháng để chia cho sinh hoạt và các khoản sắp tới.
          </div>
          {kit.tip && <div className="callout warn mt12">💡 {kit.tip}</div>}
          <div className="footer-cta" style={{ padding: '18px 0 4px' }}>
            <Button block disabled={!income} onClick={() => setStep(2)}>Xem kế hoạch gợi ý</Button>
          </div>
        </div>
      )}

      {step === 2 && kit && (
        <>
          <div className="screen-pad">
            <h2 style={{ margin: '8px 0 4px', fontSize: 21 }}>Những khoản lớn sắp tới</h2>
            <div className="muted small">
              Mỗi khoản thành một Quỹ riêng. Hệ thống tính sẵn số tiền góp mỗi kỳ lương để kịp hạn.
              <Cap kind="new">Tự tính số góp</Cap>
            </div>
            <div className="mt16">
              {computed.map((it) => (
                <PlanItem key={it.id} it={it} update={update} payday={payday} paydayToday={isPayday(state.today, payday)} />
              ))}
            </div>
            <AddItem onAdd={(it) => setItems((xs) => [...xs, it])} />

            <div className="card mt16">
              <div className="row between">
                <span className="small muted">Tổng góp mỗi kỳ lương</span>
                <span className="bold" style={{ fontSize: 18 }}>{vnd(monthly)}</span>
              </div>
              <div className="meter mt12" aria-label="Phân bổ thu nhập">
                <div style={{ width: `${Math.min(100, (fixed / Math.max(income, 1)) * 100)}%`, background: '#c9c9cf' }} />
                <div style={{ width: `${Math.min(100, (monthly / Math.max(income, 1)) * 100)}%`, background: 'var(--brand)' }} />
                <div style={{ flex: 1, background: 'var(--pink-200)' }} />
              </div>
              <div className="row between tiny muted mt8">
                <span>⬤ Cố định {vnd(fixed)}</span>
                <span className="brand">⬤ Quỹ {vnd(monthly)}</span>
                <span style={{ color: '#d1709b' }}>⬤ Tiêu {vnd(Math.max(0, free - monthly))}</span>
              </div>
              {share > 0.5 ? (
                <div className="callout warn mt12">Hơi căng: các Quỹ chiếm {Math.round(share * 100)}% phần còn lại sau chi phí cố định. Thử giảm số tiền hoặc lùi hạn.</div>
              ) : (
                <div className="callout good mt12">Vừa sức: các Quỹ chiếm {Math.round(share * 100)}% phần còn lại sau chi phí cố định.</div>
              )}
            </div>
            <div className="small muted mt12 center">Bạn sẽ được nhắc góp vào mỗi ngày {payday}. Tiền chỉ chuyển khi bạn bấm xác nhận.</div>
          </div>
          <div className="footer-cta">
            <Button block disabled={!chosen.length} onClick={create}>Tạo {chosen.length} Quỹ</Button>
          </div>
        </>
      )}
    </>
  )
}

function PlanItem({ it, update, payday, paydayToday }) {
  return (
    <div className={`plan-item ${it.on ? '' : 'off'}`}>
      <div className="row" onClick={() => update(it.id, { on: !it.on })} style={{ cursor: 'pointer' }}>
        <div className={`check ${it.on ? 'on' : ''}`}>{it.on ? '✓' : ''}</div>
        <div className="emoji-tile" style={{ width: 38, height: 38, fontSize: 19 }}>{it.emoji}</div>
        <div className="grow">
          <div className="bold ellipsis">{it.name}</div>
          <div className="tiny muted ellipsis">{it.note}</div>
        </div>
        {it.on && <Chip tone="brand">{Math.round(it.perPay / 1000)}k/kỳ</Chip>}
      </div>
      <div className="plan-body">
        <div className="row mt12" style={{ gap: 8 }}>
          <div className="grow">
            <div className="tiny muted" style={{ marginBottom: 4 }}>{it.type === 'buffer' ? 'Giữ ở mức' : 'Cần có'}</div>
            <div className="money-input sm"><MoneyInputInline value={it.target} onChange={(v) => update(it.id, { target: v })} /></div>
          </div>
          {it.type === 'goal' ? (
            <div className="grow">
              <div className="tiny muted" style={{ marginBottom: 4 }}>Trước ngày</div>
              <div className="text-input" style={{ padding: '0 10px' }}>
                <input type="date" value={it.due} onChange={(e) => update(it.id, { due: e.target.value })} style={{ fontSize: 13.5, padding: '8px 0' }} />
              </div>
            </div>
          ) : (
            <div className="grow">
              <div className="tiny muted" style={{ marginBottom: 4 }}>Góp mỗi kỳ</div>
              <div className="money-input sm"><MoneyInputInline value={it.perPay} onChange={(v) => update(it.id, { perPay: v })} /></div>
            </div>
          )}
        </div>
        {it.type === 'goal' && (
          <div className="tiny muted mt8">
            = <b className="brand">{vnd(it.perPay)}</b> × {it.periods} {paydayToday ? 'kỳ lương' : `lần góp (hôm nay + mỗi ngày ${payday})`} đến {it.due ? fmtDate(it.due) : '…'}
          </div>
        )}
      </div>
    </div>
  )
}

function MoneyInputInline({ value, onChange }) {
  return (
    <>
      <input
        inputMode="numeric"
        value={value ? value.toLocaleString('vi-VN').replace(/,/g, '.') : ''}
        onChange={(e) => onChange(parseInt(e.target.value.replace(/\D/g, ''), 10) || 0)}
      />
      <span>đ</span>
    </>
  )
}

function AddItem({ onAdd }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState('🎁')
  if (!open) {
    return <Button variant="soft" block className="mt12" onClick={() => setOpen(true)}>+ Thêm khoản khác</Button>
  }
  return (
    <div className="plan-item mt12">
      <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
        {EMOJIS.map((e) => (
          <button key={e} onClick={() => setEmoji(e)} className="emoji-tile" style={{ width: 34, height: 34, fontSize: 17, border: emoji === e ? '2px solid var(--brand)' : '2px solid transparent' }}>{e}</button>
        ))}
      </div>
      <div className="text-input mt12"><input placeholder="Tên khoản (VD: Sinh nhật mẹ)" value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div className="btn-row mt12">
        <Button variant="ghost" onClick={() => setOpen(false)}>Huỷ</Button>
        <Button
          disabled={!name.trim()}
          onClick={() => {
            onAdd({ id: 'c' + Date.now(), emoji, name: name.trim(), note: 'Khoản bạn tự thêm', type: 'goal', target: 1_000_000, due: '2027-03-01', on: true })
            setOpen(false); setName('')
          }}
        >Thêm</Button>
      </div>
    </div>
  )
}
