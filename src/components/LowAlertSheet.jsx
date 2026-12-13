import React, { useEffect, useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { vnd } from '../lib/format.js'
import { Sheet, Btn, Chip, Toggle } from './ui.jsx'
import { alertRule, alertFloor, fundBudget, IMPULSE_THRESHOLD_PCT, LOW_THRESHOLD_PCT } from './BudgetGuard.jsx'

// Version A: Tiện ích → "Cảnh báo số dư" (13/12/2026, Liam). Per-Quỹ on/off (on by default) and when the
// "Khoan đã nè!" pop-up should ask again: under X% of a number, X% or more of the current balance at once, or under an amount.
// No screenshot to copy: our own layout, built from the Tự động góp sheet's pieces.

const MODES = [
  { key: 'default', name: 'Mặc định', sub: `Còn dưới ${LOW_THRESHOLD_PCT}% ngân sách kỳ này, hoặc một lần chi từ ${IMPULSE_THRESHOLD_PCT}%` },
  { key: 'pctBase', name: 'Khi quỹ còn dưới X% của một số tiền', sub: 'Ví dụ: dưới 20% số dư hiện tại' },
  { key: 'pctCurrent', name: 'Khi một lần chi lấy từ X% số dư hiện tại', sub: 'Ví dụ: một lần chi từ 50% số đang có' },
  { key: 'amount', name: 'Khi quỹ còn dưới một số tiền', sub: 'Ví dụ: còn dưới 200.000đ' },
]
const PCT_CHIPS = { pctBase: [10, 20, 30, 50], pctCurrent: [25, 50, 75] }
const AMOUNT_CHIPS = [100_000, 200_000, 500_000, 1_000_000]

const onlyDigits = (v) => Number(String(v).replace(/\D/g, '').slice(0, 11)) || 0
const fmtNum = (n) => (n ? n.toLocaleString('vi-VN').replace(/,/g, '.') : '')

function MoneyInput({ value, onChange, label }) {
  return (
    <label className="la-input">
      <input inputMode="numeric" value={fmtNum(value)} placeholder="0" aria-label={label} onChange={(e) => onChange(onlyDigits(e.target.value))} />
      <span>đ</span>
    </label>
  )
}
function PctInput({ value, onChange, label }) {
  return (
    <label className="la-input la-input-pct">
      <input inputMode="numeric" value={value || ''} placeholder="0" aria-label={label}
        onChange={(e) => onChange(Math.min(100, onlyDigits(e.target.value)))} />
      <span>%</span>
    </label>
  )
}

export default function LowAlertSheet({ q, open, onClose }) {
  const { dispatch } = useStore()
  const [on, setOn] = useState(true)
  const [mode, setMode] = useState('default')
  const [pct, setPct] = useState(LOW_THRESHOLD_PCT)
  const [useBalance, setUseBalance] = useState(true)
  const [base, setBase] = useState(0)
  const [amount, setAmount] = useState(200_000)

  useEffect(() => {
    if (!open) return
    const r = alertRule(q)
    setOn(r.on)
    setMode(r.mode)
    setPct(r.mode === 'default' ? LOW_THRESHOLD_PCT : r.pct || LOW_THRESHOLD_PCT)
    setUseBalance(!r.base)
    setBase(r.base || 0)
    setAmount(r.amount || 200_000)
    dispatch({ type: 'LOG', name: 'low_alert_open', props: { quyId: q.id, on: r.on, mode: r.custom ? r.mode : 'default' } })
  }, [open]) // eslint-disable-line

  if (!open) return null
  // Live numbers, read from the Quỹ on every render.
  const ref = fundBudget(q)
  const balance = q.balance || 0
  const pickMode = (k) => {
    if (k === mode) return
    setMode(k)
    if (k === 'pctCurrent') setPct(50)
    if (k === 'pctBase') setPct(LOW_THRESHOLD_PCT)
    if (k === 'pctBase' && mode === 'default') setUseBalance(true)
    dispatch({ type: 'LOG', name: 'low_alert_mode_pick', props: { quyId: q.id, mode: k } })
  }
  const rule = { on, mode, pct, base: mode === 'pctBase' && !useBalance ? base : 0, amount }
  const valid = !on || mode === 'default' || ((pct > 0 || mode === 'amount') && (mode !== 'amount' || amount > 0) && (mode !== 'pctBase' || useBalance || base > 0))

  // "Am I safe?" preview with this Quỹ's numbers.
  let preview = null
  if (on && valid) {
    if (mode === 'default') {
      preview = <>Hỏi lại khi một khoản chi làm quỹ còn dưới <b>{vnd(alertFloor({ mode }, q))}</b> ({LOW_THRESHOLD_PCT}% của <b>{vnd(ref)}</b>, số tiền cao nhất quỹ có trong kỳ này), hoặc khi một lần chi từ <b>{vnd(Math.ceil((ref * IMPULSE_THRESHOLD_PCT) / 100))}</b>.</>
    } else if (mode === 'pctCurrent') {
      preview = <>Hỏi lại khi một lần chi từ <b>{vnd(Math.ceil((balance * pct) / 100))}</b> trở lên ({pct}% của {vnd(balance)}).</>
    } else {
      const floor = alertFloor(rule, q)
      preview = <>Hỏi lại khi một khoản chi làm quỹ còn dưới <b>{vnd(floor)}</b>{mode === 'pctBase' ? <> ({pct}% của {vnd(useBalance ? balance : base)})</> : null}.{mode === 'pctBase' && useBalance ? ' Mức này đổi theo số dư của quỹ.' : ''}</>
    }
  }

  const save = () => {
    if (!valid) return
    dispatch({ type: 'LOW_ALERT_SET', id: q.id, rule })
    onClose()
  }
  return (
    <Sheet open onClose={onClose} title="Cảnh báo số dư" className="sheet-gray la-sheet">
      <div className="card la-card">
        <div className="la-row">
          <div className="grow">
            <div className="bold">Hỏi lại trước khi chi</div>
            <div className="muted small">Hiện hộp “Khoan đã nè!” khi một khoản chi từ quỹ <b>{q.name}</b> chạm mức bạn chọn</div>
          </div>
          <Toggle on={on} onChange={(v) => { setOn(v); dispatch({ type: 'LOG', name: 'low_alert_toggle', props: { quyId: q.id, on: v } }) }} label="Bật cảnh báo số dư" />
        </div>
      </div>

      {on ? (
        <div className="card la-card">
          <div className="la-head"><span className="bold">Cảnh báo khi</span><span className="la-bal">Quỹ đang có <b>{vnd(balance)}</b></span></div>
          <div className="ap-src-list" role="radiogroup" aria-label="Cảnh báo khi">
            {MODES.map((m) => {
              const sel = mode === m.key
              return (
                <div key={m.key} className={`la-opt ${sel ? 'on' : ''}`}>
                  <button type="button" role="radio" aria-checked={sel} className={`ap-src-opt ${sel ? 'on' : ''}`} onClick={() => pickMode(m.key)}>
                    <span className="grow"><span className="ap-src-name">{m.name}</span>{!sel && <span className="ap-src-sub">{m.sub}</span>}</span>
                    <span className="ap-radio" aria-hidden="true" />
                  </button>
                  {sel && (m.key === 'pctBase' || m.key === 'pctCurrent') && (
                    <div className="la-body">
                      <div className="la-line">
                        <span className="la-lbl">Mức</span>
                        <PctInput value={pct} onChange={setPct} label="Phần trăm" />
                      </div>
                      <div className="chip-wrap">
                        {PCT_CHIPS[m.key].map((v) => <Chip key={v} on={pct === v} onClick={() => setPct(v)}>{v}%</Chip>)}
                      </div>
                      {m.key === 'pctBase' && (
                        <>
                          <div className="la-lbl mt12">Của số tiền</div>
                          <div className="chip-wrap mt8">
                            <Chip on={useBalance} onClick={() => setUseBalance(true)}>Số dư hiện tại · {vnd(balance)}</Chip>
                            <Chip on={!useBalance} onClick={() => setUseBalance(false)}>Số tiền khác</Chip>
                          </div>
                          {!useBalance && <div className="mt8"><MoneyInput value={base} onChange={setBase} label="Số tiền gốc" /></div>}
                        </>
                      )}
                    </div>
                  )}
                  {sel && m.key === 'amount' && (
                    <div className="la-body">
                      <MoneyInput value={amount} onChange={setAmount} label="Số tiền tối thiểu" />
                      <div className="chip-wrap mt8">
                        {AMOUNT_CHIPS.map((v) => <Chip key={v} on={amount === v} onClick={() => setAmount(v)}>{v >= 1_000_000 ? `${v / 1_000_000} triệu` : `${v / 1000}k`}</Chip>)}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          {preview && <div className="la-preview">{preview}</div>}
        </div>
      ) : (
        <div className="card la-card la-off">Bạn sẽ không thấy hộp “Khoan đã nè!” khi chi từ quỹ này. Bật lại bất cứ lúc nào ở đây.</div>
      )}

      <Btn className="w100 mt16" disabled={!valid} onClick={save}>Lưu</Btn>
    </Sheet>
  )
}
