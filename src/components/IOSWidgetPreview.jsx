import React from 'react'
import { useStore } from '../lib/store.jsx'
import { MARKS } from './StreakAssets.js'
import { StreakCard4x2, StreakCard2x2, StreakStagePills } from './StreakWidget.jsx'
import { IClose } from './icons.jsx'

// Interactive iOS Home Screen Widget Preview (Variant A only).
// Renders 4x2 Medium Widget (Đi chơi Đà Lạt) + 2x2 Small Widget (Tết về quê 2027) synced to live store.
export default function IOSWidgetPreview({ nav }) {
  const { state, dispatch } = useStore()
  const savingQuys = state.quys.filter((q) => !!q.goal)
  const primaryQuy = savingQuys.find((q) => q.streak?.widgetPinned === '4x2') || savingQuys[0]
  const secondaryQuy = savingQuys.find((q) => q.id !== primaryQuy?.id && q.streak?.widgetPinned === '2x2')
    || savingQuys.find((q) => q.id !== primaryQuy?.id)
    || primaryQuy

  const handleQuickContribute = (q, amount) => {
    dispatch({ type: 'GOP', id: q.id, amount, source: 'widget', note: `Góp nhanh từ Widget iOS` })
  }

  const handleFreeze = (q) => {
    dispatch({ type: 'ACTIVATE_FREEZE', id: q.id, source: 'widget' })
  }

  const handleStageSelect = (q, stage) => {
    dispatch({ type: 'SET_STREAK_STAGE', id: q.id, stage, source: 'widget' })
  }

  const openFund = (q) => {
    if (!q) return
    nav.toRootThen('quy', { id: q.id })
  }

  return (
    <div className="page ios-preview-page">
      <div className="ios-top-bar">
        <div className="ios-pill-tag">Màn hình chính iOS · Bản mẫu Widget</div>
        <button
          type="button"
          className="ios-close-btn"
          onClick={nav.back}
          aria-label="Đóng xem trước Widget"
        >
          <IClose size={18} />
          <span>Về Quỹ</span>
        </button>
      </div>

      <div className="ios-scroll">
        <div className="ios-section-hint">Chạm vào nút trên Widget để góp nhanh hoặc chạm thẻ để mở Quỹ</div>

        {/* 4x2 Medium Widget */}
        {primaryQuy && (
          <div className="ios-widget-wrap">
            <StreakCard4x2
              q={primaryQuy}
              surface="widget"
              onContribute={(amt) => handleQuickContribute(primaryQuy, amt)}
              onFreeze={() => handleFreeze(primaryQuy)}
              onCardClick={() => openFund(primaryQuy)}
            />
          </div>
        )}

        {/* Row 2: 2x2 Small Widget + 2x2 iOS App Icons */}
        <div className="ios-row-2">
          {secondaryQuy && (
            <StreakCard2x2 q={secondaryQuy} onClick={() => openFund(secondaryQuy)} />
          )}

          <div className="ios-icon-grid" aria-label="Ứng dụng khác">
            <button type="button" className="ios-app-tile" onClick={nav.back}>
              <div className="ios-squircle">
                <img src={MARKS.logo} alt="MoMo" />
              </div>
              <span>MoMo</span>
            </button>
            <div className="ios-app-tile">
              <div className="ios-squircle is-msg">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="#fff"><path d="M12 3C6.48 3 2 6.69 2 11.25c0 2.44 1.28 4.63 3.32 6.14-.14.98-.58 2.27-1.26 3.05-.18.2-.01.51.25.47 1.66-.24 3.33-.89 4.46-1.57.99.27 2.08.41 3.23.41 5.52 0 10-3.69 10-8.25S17.52 3 12 3z" /></svg>
              </div>
              <span>Tin nhắn</span>
            </div>
            <div className="ios-app-tile">
              <div className="ios-squircle is-cal">
                <span className="ios-cal-day">THỨ 6</span>
                <span className="ios-cal-num">4</span>
              </div>
              <span>Lịch</span>
            </div>
            <div className="ios-app-tile">
              <div className="ios-squircle is-set">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><circle cx="12" cy="12" r="3.2" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>
              </div>
              <span>Cài đặt</span>
            </div>
          </div>
        </div>

        {/* Interactive 5-Stage Simulator Bar */}
        {primaryQuy && (
          <div className="ios-sim-box">
            <div className="ios-sim-head">
              <span>Thử nhanh 5 giai đoạn Kỳ {primaryQuy.streak?.cycleNumber || 5}</span>
              <span className="ios-sim-wallet">Ví: {(state.wallet / 1_000_000).toFixed(2).replace('.', ',')}tr</span>
            </div>
            <StreakStagePills
              compact
              activeStage={primaryQuy.streak?.stage || 'start'}
              onSelect={(st) => handleStageSelect(primaryQuy, st)}
            />
          </div>
        )}
      </div>

      {/* iOS Dock */}
      <div className="ios-dock-wrap">
        <div className="ios-page-dots"><span className="on" /><span /></div>
        <div className="ios-dock">
          <div className="ios-squircle sm is-msg">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="#fff"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z" /></svg>
          </div>
          <div className="ios-squircle sm is-safari">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.5" stroke="#fff" strokeWidth="1.8" /><polygon points="16.2,7.8 13.5,13.5 7.8,16.2 10.5,10.5" fill="#fff" /><polygon points="16.2,7.8 13.5,13.5 10.5,10.5" fill="#FF3B30" /></svg>
          </div>
          <button type="button" className="ios-squircle sm" onClick={nav.back} aria-label="Mở MoMo">
            <img src={MARKS.logo} alt="MoMo" />
          </button>
          <div className="ios-squircle sm is-music">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="#fff"><path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z" /></svg>
          </div>
        </div>
      </div>
    </div>
  )
}
