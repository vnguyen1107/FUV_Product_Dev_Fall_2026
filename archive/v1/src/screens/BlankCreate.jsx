import React, { useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { TopBar, Button, Cap, MoneyInput, Toggle } from '../components/ui.jsx'
import { EMOJIS } from '../lib/kits.js'
import { vnd, perPaySuggestion, fmtDate } from '../lib/money.js'

// Plain "create a Quỹ" form. In variant B (control) this mirrors today's Quỹ:
// name + goal + deadline + reminder, with no per-payday calculation.
// In variant A it's the "+ Thêm" path and shows the calculated contribution.
export default function BlankCreate({ nav }) {
  const { state, dispatch } = useStore()
  const isKit = state.variant === 'kit'
  const payday = state.profile?.payday || 5
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState('🎯')
  const [target, setTarget] = useState(0)
  const [due, setDue] = useState('2027-01-31')
  const [reminder, setReminder] = useState(true)
  const sug = target && due ? perPaySuggestion({ target, due, today: state.today, payday }) : null

  const create = () => {
    dispatch({
      type: 'CREATE_SINGLE',
      quy: { name: name.trim(), emoji, type: 'goal', target, due, reminder, perPay: isKit ? sug?.perPay : null },
    })
    nav.home()
  }

  return (
    <>
      <TopBar title="Tạo Quỹ mới" onBack={nav.back} />
      <div className="screen-pad">
        <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
          {EMOJIS.map((e) => (
            <button key={e} onClick={() => setEmoji(e)} className="emoji-tile" style={{ width: 40, height: 40, fontSize: 19, border: emoji === e ? '2px solid var(--brand)' : '2px solid transparent' }}>{e}</button>
          ))}
        </div>
        <div className="field"><label>Tên Quỹ</label>
          <div className="text-input"><input value={name} onChange={(e) => setName(e.target.value)} placeholder="VD: Tết 2027" /></div>
        </div>
        <div className="field"><label>Mục tiêu <Cap kind="existing">Mục tiêu</Cap></label><MoneyInput value={target} onChange={setTarget} /></div>
        <div className="field"><label>Thời hạn <Cap kind="existing">Thời hạn</Cap></label>
          <div className="text-input"><input type="date" value={due} onChange={(e) => setDue(e.target.value)} /></div>
        </div>
        <div className="row mt16">
          <div className="grow"><div className="bold small">Nhắc góp định kỳ hằng tháng <Cap kind="existing">Nhắc định kỳ</Cap></div></div>
          <Toggle on={reminder} onChange={setReminder} label="Nhắc góp" />
        </div>
        {isKit && sug && (
          <div className="callout mt16">
            Để có {vnd(target)} trước {fmtDate(due)}, mỗi kỳ lương (ngày {payday}) góp <b>{vnd(sug.perPay)}</b> × {sug.periods} kỳ.
            <Cap kind="new">Tự tính</Cap>
          </div>
        )}
      </div>
      <div className="footer-cta">
        <Button block disabled={!name.trim() || !target} onClick={create}>Tạo Quỹ</Button>
      </div>
    </>
  )
}
