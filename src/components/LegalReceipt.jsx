import React, { useState } from 'react'
import { vnd } from '../lib/format.js'
import { Btn } from './ui.jsx'

// Clean Legal-Name Merchant Receipt (Variant A only).
// Directly addresses Interviewee 1's blocker: showing custom fund nicknames ("quỹ của GM")
// and lower-screen promo clutter makes cashiers doubt receipt legitimacy.
export function LegalReceipt({ receipt, onDone, onTogglePrivacy }) {
  const [hideFundName, setHideFundName] = useState(true)
  if (!receipt) return null

  const togglePrivacy = () => {
    const next = !hideFundName
    setHideFundName(next)
    onTogglePrivacy?.(next)
  }

  return (
    <div className="rcpt-wrap">
      <div className="rcpt-hero">
        <div className="rcpt-check" aria-hidden="true">✓</div>
        <div className="rcpt-status">Chuyển tiền thành công</div>
        <div className="rcpt-amt">{vnd(receipt.amount)}</div>
        <div className="rcpt-time">{receipt.timeText}</div>
      </div>

      <div className="rcpt-card">
        <div className="rcpt-row">
          <span className="rcpt-k">Người chuyển</span>
          <span className="rcpt-v rcpt-legal">
            {receipt.legalName}
            <span className="rcpt-verified">✓ Đã xác thực</span>
          </span>
        </div>
        <div className="rcpt-row">
          <span className="rcpt-k">Nguồn tiền</span>
          <span className="rcpt-v">
            {hideFundName ? 'Ví MoMo · Tài khoản chính chủ' : `Quỹ "${receipt.fundName}"`}
          </span>
        </div>
        {receipt.note && (
          <div className="rcpt-row">
            <span className="rcpt-k">Hạng mục</span>
            <span className="rcpt-v">{receipt.note}</span>
          </div>
        )}
        <div className="rcpt-row">
          <span className="rcpt-k">Mã giao dịch</span>
          <span className="rcpt-v rcpt-mono">{receipt.txCode}</span>
        </div>
      </div>

      <button
        type="button"
        className={`rcpt-privacy ${hideFundName ? 'on' : ''}`}
        onClick={togglePrivacy}
      >
        <span className="rcpt-priv-dot" aria-hidden="true">{hideFundName ? '🔒' : '👁'}</span>
        <span className="grow">
          {hideFundName
            ? 'Đang ẩn tên quỹ & số dư — biên lai sạch cho thu ngân'
            : 'Đang hiện tên quỹ tuỳ chỉnh — bấm để ẩn khi đưa thu ngân'}
        </span>
      </button>

      <Btn className="w100 mt12" onClick={onDone}>Hoàn tất</Btn>
    </div>
  )
}