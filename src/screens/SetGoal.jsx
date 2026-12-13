import React, { useEffect, useRef, useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { Header, Field, Chip, Btn, Keypad, Sheet, applyKey } from '../components/ui.jsx'
import { IPencil, ICalendar, IClearCircle } from '../components/icons.jsx'
import { GOAL_SUGGESTIONS } from '../lib/config.js'
import { digits, fmtDate, todayISO, addMonths } from '../lib/format.js'

// "Đặt mục tiêu" (screenshots: dat_muc_tieu_interface, …_when_typing).
const PERIODS = [['3 tháng', 3], ['6 tháng', 6], ['1 năm', 12]]

// Icon picker behind the pencil. No screenshot of the real picker yet, so this layout is a guess.
const EMOJI_GROUPS = [
  ['Mua sắm & ăn uống', ['🛍️', '👗', '👟', '💄', '📱', '💻', '🎧', '📷', '🍽️', '🧋', '🍜', '🎂']],
  ['Đi chơi & sự kiện', ['🏖️', '✈️', '🏕️', '🚌', '🎡', '🎤', '🎁', '💍', '🧧', '🎉', '🎮', '⚽']],
  ['Học tập & nhà cửa', ['📚', '🎓', '✏️', '💼', '🏠', '🛋️', '🛵', '🚗', '🐶', '🪴', '💡', '🧾']],
  ['Tiết kiệm & dự phòng', ['🎯', '🐷', '💰', '🛟', '🏥', '💊', '👶', '❤️', '⭐', '🌱', '🏆', '💎']],
]

export default function SetGoal({ nav, params }) {
  const { state, dispatch } = useStore()
  const q = state.quys.find((x) => x.id === params.id)
  const g = q?.goal
  const [name, setName] = useState(g?.name || '')
  const [emoji, setEmoji] = useState(g?.emoji || '🎯')
  const [amount, setAmount] = useState(g?.amount || 0)
  const [due, setDue] = useState(g?.due || addMonths(todayISO(), 12))
  const [focus, setFocus] = useState(null) // 'name' | 'amount'
  const [picker, setPicker] = useState(false)
  const dateRef = useRef(null)
  const amountRef = useRef(null)
  // keep the amount field visible above the keypad, like the system keyboard does
  useEffect(() => { if (focus === 'amount') setTimeout(() => amountRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30) }, [focus])
  if (!q) return null

  const pick = (s) => { setName(s.name); setEmoji(s.emoji) }
  const save = () => {
    dispatch({ type: 'SET_GOAL', id: q.id, goal: { name: name.trim(), emoji, amount, due } })
    nav.back()
  }
  const valid = name.trim() && amount > 0 && due

  return (
    <div className="page page-goal has-top" onClick={() => setFocus(null)}>
      <div className={`fixed-top goal-top ${focus ? 'flat' : ''}`}>
        <Header title="Đặt mục tiêu" onBack={nav.back} nav={nav} />
      </div>
      <div className="page-scroll">
        <div className="pad goal-body">
          <div className="card goal-card">
            <div className="goal-icon">
              <span>{emoji}</span>
              <button className="goal-icon-edit" aria-label="Đổi biểu tượng" onClick={(e) => {
                e.stopPropagation()
                setFocus(null)
                setPicker(true)
              }}><IPencil size={18} /></button>
            </div>
            <Field label="Tên mục tiêu" required count={name.length} max={30} focused={focus === 'name'} onClick={(e) => e.stopPropagation()}>
              <input value={name} maxLength={30} placeholder="Nhập tên mục tiêu" onFocus={() => setFocus('name')}
                onChange={(e) => setName(e.target.value)} aria-label="Tên mục tiêu" />
            </Field>
            <div className="muted mt16 mb8">Gợi ý mục tiêu</div>
            <div className="chip-wrap">
              {GOAL_SUGGESTIONS.map((s) => <Chip key={s.name} on={name === s.name} onClick={(e) => { e.stopPropagation(); pick(s) }}>{s.name}</Chip>)}
            </div>
          </div>

          <div className="card goal-card">
            <Field label="Số tiền" required focused={focus === 'amount'}
              onClick={(e) => { e.stopPropagation(); setFocus('amount') }}
              right={focus === 'amount' && amount > 0 && (
                <button className="clear-btn" onClick={(e) => { e.stopPropagation(); setAmount(0) }} aria-label="Xoá số tiền"><IClearCircle size={24} /></button>
              )}>
              <div ref={amountRef} className={`amount-display ${amount ? '' : 'ph'}`} role="textbox" aria-label="Số tiền">
                {amount ? digits(amount) : '0'}<span className="amount-d">đ</span>
                {focus === 'amount' && <span className="caret" />}
              </div>
            </Field>

            <Field label="Ngày hoàn thành" right={<ICalendar size={28} sw={1.6} />} onClick={(e) => { e.stopPropagation(); dateRef.current?.showPicker?.() }}>
              <div className="date-display">{fmtDate(due)}</div>
              <input ref={dateRef} className="date-native" type="date" value={due} min={todayISO()} onChange={(e) => e.target.value && setDue(e.target.value)} aria-label="Ngày hoàn thành" />
            </Field>
            <div className="chip-wrap mt12">
              {PERIODS.map(([label, m]) => {
                const d = addMonths(todayISO(), m)
                return <Chip key={label} on={due === d} onClick={(e) => { e.stopPropagation(); setDue(d) }}>{label}</Chip>
              })}
            </div>
          </div>
        </div>
      </div>
      <div className="page-footer" onClick={(e) => e.stopPropagation()}>
        <Btn className="w100" disabled={!valid} onClick={save}>Đặt mục tiêu</Btn>
      </div>
      {picker && (
        <div onClick={(e) => e.stopPropagation()}>
          <Sheet open onClose={() => setPicker(false)} title="Chọn biểu tượng" className="emoji-sheet">
            {EMOJI_GROUPS.map(([label, list]) => (
              <div key={label} className="emoji-group">
                <div className="muted mb8">{label}</div>
                <div className="emoji-grid">
                  {list.map((em) => (
                    <button key={em} className={`emoji-cell ${em === emoji ? 'on' : ''}`} aria-label={`Chọn ${em}`} aria-pressed={em === emoji}
                      onClick={() => {
                        setEmoji(em)
                        setPicker(false)
                        dispatch({ type: 'LOG', name: 'goal_emoji_pick', props: { quyId: q.id, emoji: em } })
                      }}>{em}</button>
                  ))}
                </div>
              </div>
            ))}
          </Sheet>
        </div>
      )}
      {focus === 'amount' && (
        <div onClick={(e) => e.stopPropagation()}>
          <Keypad onKey={(k) => setAmount((v) => applyKey(v, k))} />
        </div>
      )}
    </div>
  )
}
