import React from 'react'
import { useStore, notYet } from '../lib/store.jsx'
import { IBack, IHeadset, IHome, IClose, IBackspace } from './icons.jsx'

// Header used across Quỹ screens: round back button, title, "hỗ trợ | trang chủ" pill.
// `dark` = translucent dark buttons over a picture (Quỹ detail).
export function Header({ title, onBack, right, dark, nav, titleClass = '' }) {
  const { dispatch } = useStore()
  return (
    <div className={`hdr ${dark ? 'hdr-dark' : ''}`}>
      <button className="hdr-circle" onClick={onBack} aria-label="Quay lại"><IBack size={22} /></button>
      <div className={`hdr-title ${titleClass}`}>{title}</div>
      <div className="hdr-right">
        {right}
        <div className="hdr-pill">
          <button onClick={() => notYet(dispatch, 'Trung tâm hỗ trợ')} aria-label="Hỗ trợ"><IHeadset size={21} /></button>
          <span className="hdr-sep" />
          <button onClick={() => nav?.home()} aria-label="Trang chủ Quỹ"><IHome size={21} /></button>
        </div>
      </div>
    </div>
  )
}

export function Sheet({ open, onClose, title, children, className = '' }) {
  if (!open) return null
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className={`sheet ${className}`} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <div className="sheet-handle" />
          {title && <div className="sheet-title">{title}</div>}
          <button className="sheet-x" onClick={onClose} aria-label="Đóng"><IClose size={24} /></button>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  )
}

// Outlined field with the label sitting on the border, like the real app.
export function Field({ label, required, count, max, focused, children, right, onClick }) {
  return (
    <div className={`field ${focused ? 'focused' : ''}`} onClick={onClick}>
      <div className="field-label">
        {label}{max != null && ` (${count}/${max})`}{required && <span className="req">*</span>}
      </div>
      <div className="field-row">
        <div className="field-input">{children}</div>
        {right}
      </div>
    </div>
  )
}

export const Chip = ({ on, children, onClick }) => (
  <button className={`chip ${on ? 'on' : ''}`} onClick={onClick}>{children}</button>
)

export const Btn = ({ kind = 'primary', children, className = '', ...rest }) => (
  <button className={`btn btn-${kind} ${className}`} {...rest}>{children}</button>
)

export function Toast() {
  const { state } = useStore()
  if (!state.toast) return null
  return <div className="toast">{state.toast}</div>
}

// iOS-style number pad (the real app uses the system keyboard).
export function Keypad({ onKey }) {
  const keys = [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ']]
  return (
    <div className="keypad" onMouseDown={(e) => e.preventDefault()}>
      {keys.map(([d, l]) => (
        <button key={d} className="key" onClick={() => onKey(d)}><span className="kd">{d}</span><span className="kl">{l}</span></button>
      ))}
      <button className="key key-flat" onClick={() => onKey(',')}><span className="kd">,</span></button>
      <button className="key" onClick={() => onKey('0')}><span className="kd">0</span></button>
      <button className="key key-flat" onClick={() => onKey('del')} aria-label="Xoá"><IBackspace size={28} sw={1.6} /></button>
    </div>
  )
}

// Apply a keypad key to an integer amount.
export const applyKey = (value, k, max = 10_000_000_000) => {
  if (k === 'del') return Math.floor(value / 10)
  if (k === ',') return value
  const next = value * 10 + Number(k)
  return next > max ? value : next
}

export function BottomNav({ items, active, onPick, center }) {
  return (
    <div className={`bnav ${center ? 'bnav-center' : ''}`}>
      {items.map((it, i) => (
        <React.Fragment key={it.key}>
          {center && i === Math.floor(items.length / 2) && (
            <button className="bnav-scan" onClick={center.onClick}>
              <span className="scan-bump" />
              <span className="scan-btn">{center.icon}</span>
              <span className="scan-label">{center.label}</span>
            </button>
          )}
          <button className={`bnav-item ${active === it.key ? 'on' : ''}`} onClick={() => onPick(it.key)}>
            {active === it.key && <span className="bnav-bar" />}
            {it.icon}
            <span>{it.label}</span>
          </button>
        </React.Fragment>
      ))}
    </div>
  )
}

// iOS-style on/off switch.
export function Toggle({ on, onChange, label }) {
  return (
    <button type="button" className={`toggle ${on ? 'on' : ''}`} onClick={() => onChange(!on)} aria-pressed={on} aria-label={label}>
      <span />
    </button>
  )
}
