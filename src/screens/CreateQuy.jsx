import React, { useEffect, useState } from 'react'
import { useStore, notYet, uid } from '../lib/store.jsx'
import { Header, Field, Chip, Btn } from '../components/ui.jsx'
import { QuyArt, ART_KEYS, MoneyBadge, Avatar, TypeArt, JarArt } from '../components/art.jsx'
import { ICheck, IPlus } from '../components/icons.jsx'
import { USER, NAME_SUGGESTIONS, QUICK_STARTS } from '../lib/config.js'
import { vnd, fmtDate, todayISO, addMonths } from '../lib/format.js'

// Create-Quỹ wizard (screenshots: create_quy_1/2/3).
const STEPS = ['Chọn loại quỹ', 'Đặt tên', 'Bạn có biết']
const TYPES = [
  { id: 'mot', word: 'Một', color: '#F06A1D', chips: [USER.initials] },
  { id: 'hai', word: 'Hai', color: '#7B3FE4', chips: [USER.initials, '❤️', '👤'] },
  { id: 'nhieu', word: 'Nhiều', color: '#1E63E9', chips: [USER.initials, '👤', '👤', '…'] },
]

export default function CreateQuy({ nav }) {
  const { state, dispatch } = useStore()
  const isA = state.variant === 'A'
  const [step, setStep] = useState(0)
  const [tpl, setTpl] = useState(null) // version A quick-start template (goal to set after creating)
  const [type, setType] = useState(null)
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [art, setArt] = useState('yellow')
  const [focus, setFocus] = useState(null)

  useEffect(() => { dispatch({ type: 'LOG', name: 'create_step_view', props: { step: STEPS[step] } }) }, [step]) // eslint-disable-line

  const back = () => (step === 0 ? nav.back() : setStep(step - 1))
  const create = () => {
    const id = uid()
    dispatch({ type: 'CREATE_QUY', id, name: name.trim(), desc: desc.trim(), qtype: type, art })
    if (isA && tpl) {
      // Quick start: set the goal right away, then go straight to Tự động góp (create → plan → automate)
      dispatch({ type: 'SET_GOAL', id, goal: { name: tpl.name, emoji: tpl.emoji, amount: tpl.amount, due: tpl.dueISO } })
      dispatch({ type: 'LOG', name: 'quick_start_used', props: { template: tpl.key } })
      nav.replace('quy', { id })
      return nav.go('autopull', { id, fromCreate: true })
    }
    nav.replace('quy', { id })
  }

  return (
    <div className="page page-create">
      <div className="page-scroll">
        <div className="create-top">
          <Header title="Quỹ" onBack={back} nav={nav} />
          <div className="steps">
            {STEPS.map((s, i) => (
              <div key={s} className={`step ${i === step ? 'on' : ''}`}><span className="step-bar" /><span>{s}</span></div>
            ))}
          </div>
        </div>

        {step === 0 && (
          <div className="pad">
            <h1 className="pink-title">Quỹ này dành cho ai?</h1>
            <div className="lead">Chọn loại quỹ và bắt đầu thiết kế</div>
            {TYPES.map((t) => (
              <button key={t.id} className={`type-card type-${t.id} ${type === t.id ? 'sel' : ''}`} onClick={() => setType(t.id)}>
                <TypeArt type={t.id} />
                <div className="type-title">
                  Quỹ <span className="script" style={{ color: t.color }}>{t.word}</span> mình
                  <span className="type-chips">{t.chips.map((c, i) => <span key={i}>{c}</span>)}</span>
                </div>
                <span className={`radio ${type === t.id ? 'on' : ''}`} />
                <span className="amt-pill"><MoneyBadge size={18} /> 0đ</span>
              </button>
            ))}
          </div>
        )}

        {step === 1 && (
          <>
            <div className="pad"><h1 className="pink-title">Tạo quỹ của riêng bạn</h1></div>
            <div className="pad white-block">
              <div className="sub-h">Xem trước quỹ</div>
              <div className="preview-card">
                <QuyArt art={art} className="fund-card-art" />
                <div className="preview-name">{name || 'Tên quỹ'}</div>
                <span className="preview-av"><Avatar initials={USER.initials} size={30} /></span>
                <span className="amt-pill"><MoneyBadge size={18} /> 0đ</span>
              </div>

              {isA && type === 'mot' && (
                <div className="qs">
                  <div className="qs-head">Bắt đầu nhanh · khoản lớn sắp tới <span className="util-new">MỚI</span></div>
                  <div className="hscroll-x qs-list">
                    {QUICK_STARTS.map((t) => {
                      const dueISO = t.due || addMonths(todayISO(), t.months)
                      const on = tpl?.key === t.key
                      return (
                        <button key={t.key} className={`qs-card ${on ? 'on' : ''}`} onClick={() => {
                          if (on) { setTpl(null); return }
                          setTpl({ ...t, dueISO }); setName(t.name); setArt(t.art); setDesc(t.note)
                        }}>
                          <span className="qs-emoji">{t.emoji}</span>
                          <span className="qs-name">{t.name}</span>
                          <span className="qs-meta">{vnd(t.amount)} · {fmtDate(dueISO)}</span>
                        </button>
                      )
                    })}
                  </div>
                  {tpl && <div className="qs-note">Mục tiêu {vnd(tpl.amount)} trước {fmtDate(tpl.dueISO)}. Bạn sửa được sau.</div>}
                </div>
              )}
              <Field label="Tên quỹ" required count={name.length} max={60} focused={focus === 'name'}>
                <input value={name} maxLength={60} placeholder="Nhập tên quỹ" onFocus={() => setFocus('name')} onBlur={() => setFocus(null)}
                  onChange={(e) => setName(e.target.value)} aria-label="Tên quỹ" />
              </Field>
              <div className="chip-row hscroll-x">
                {NAME_SUGGESTIONS.map((s) => <Chip key={s} on={name === s} onClick={() => setName(s)}>{s}</Chip>)}
              </div>
              <Field label="Mô tả quỹ" count={desc.length} max={300} focused={focus === 'desc'}>
                <textarea value={desc} maxLength={300} rows={1} placeholder="Hãy mô tả Quỹ của bạn" onFocus={() => setFocus('desc')} onBlur={() => setFocus(null)}
                  onChange={(e) => setDesc(e.target.value)} aria-label="Mô tả quỹ" />
              </Field>

              <div className="sub-h mt20">Cài đặt hình nền Quỹ</div>
              <div className="bg-picker">
                {ART_KEYS.map((k) => (
                  <button key={k} className={`bg-opt ${art === k ? 'on' : ''}`} onClick={() => setArt(k)} aria-label={`Hình nền ${k}`}>
                    <QuyArt art={k} className="bg-opt-art" />
                    {art === k && <span className="bg-check"><ICheck size={12} sw={3} color="#fff" /></span>}
                  </button>
                ))}
                <button className="bg-add" onClick={() => notYet(dispatch, 'Thêm hình nền')}><IPlus size={30} sw={1.6} /><span>Thêm hình</span></button>
              </div>
            </div>
          </>
        )}

        {step === 2 && (
          <div className="pad center know">
            <div className="know-1">Tiền trong Quỹ liên tục</div>
            <div className="know-2">sinh lời mỗi ngày (*)</div>
            <div className="know-3">(*) Tính năng cần được kích hoạt<br />trong phần Cài đặt của mỗi Quỹ</div>
            <JarArt />
          </div>
        )}
      </div>

      <div className="page-footer">
        {step === 2 && (
          <div className="terms">Bằng cách bấm Tạo quỹ, bạn đồng ý với{' '}
            <button className="link-blue" onClick={() => notYet(dispatch, 'Điều khoản')}>Điều khoản và Điều kiện sử dụng dịch vụ</button>
          </div>
        )}
        {step === 0 ? (
          <Btn disabled={!type} onClick={() => setStep(1)} className="w100">Tiếp tục</Btn>
        ) : (
          <div className="btn-pair">
            <Btn kind="outline" onClick={back}>Quay lại</Btn>
            {step === 1
              ? <Btn disabled={!name.trim()} onClick={() => setStep(2)}>Tiếp tục</Btn>
              : <Btn onClick={create}>Tạo Quỹ</Btn>}
          </div>
        )}
      </div>
    </div>
  )
}
