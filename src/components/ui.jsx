import React, { useEffect, useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { parseMoney } from '../lib/money.js'

// "Có sẵn" = capability Quỹ already has (per the assignment brief).
// "Mới"    = what this MVP proposes to add. Toggle from the demo panel.
export function Cap({ kind = 'new', children }) {
  const { state } = useStore()
  if (!state.showBadges) return null
  return (
    <span className={`cap cap-${kind}`} title={children}>
      {kind === 'new' ? 'MỚI' : 'CÓ SẴN'}{children ? ` · ${children}` : ''}
    </span>
  )
}

export function TopBar({ title, onBack, right }) {
  return (
    <div className="topbar">
      <button className="icon-btn" onClick={onBack} aria-label="Quay lại" style={{ visibility: onBack ? 'visible' : 'hidden' }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <div className="topbar-title">{title}</div>
      <div className="topbar-right">{right}</div>
    </div>
  )
}

export function Button({ variant = 'primary', block, className = '', children, ...rest }) {
  return (
    <button className={`btn btn-${variant}${block ? ' btn-block' : ''} ${className}`} {...rest}>
      {children}
    </button>
  )
}

export function Progress({ value, max, tone }) {
  const pct = max ? Math.min(100, Math.round((value / max) * 100)) : 0
  return (
    <div className={`progress ${tone ? 'progress-' + tone : ''}`}>
      <div className="progress-bar" style={{ width: pct + '%' }} />
    </div>
  )
}

export function Sheet({ open, onClose, title, children }) {
  if (!open) return null
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        {title && <div className="sheet-title">{title}</div>}
        {children}
      </div>
    </div>
  )
}

export function MoneyInput({ value, onChange, ...rest }) {
  const [text, setText] = useState(value ? value.toLocaleString('vi-VN').replace(/,/g, '.') : '')
  useEffect(() => {
    if (parseMoney(text) !== value) setText(value ? value.toLocaleString('vi-VN').replace(/,/g, '.') : '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])
  return (
    <div className="money-input">
      <input
        inputMode="numeric"
        value={text}
        onChange={(e) => {
          const n = parseMoney(e.target.value)
          setText(n ? n.toLocaleString('vi-VN').replace(/,/g, '.') : '')
          onChange(n)
        }}
        {...rest}
      />
      <span>đ</span>
    </div>
  )
}

export function Toggle({ on, onChange, label }) {
  return (
    <button className={`toggle ${on ? 'on' : ''}`} onClick={() => onChange(!on)} aria-pressed={on} aria-label={label}>
      <span />
    </button>
  )
}

export function Toast() {
  const { state } = useStore()
  if (!state.toast) return null
  return <div className="toast">{state.toast}</div>
}

export function Chip({ tone = 'neutral', children }) {
  return <span className={`chip chip-${tone}`}>{children}</span>
}
