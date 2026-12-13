import React from 'react'
import { SCENES, MARKS, MASCOTS, STREAK_STAGES, shortK } from './StreakAssets.js'
import { vnd, fmtDate } from '../lib/format.js'
import { projectGoal } from '../lib/autopull.js'
import { periodTargetFor } from '../lib/store.jsx'
import { MascotBuddy } from './Mascot.jsx'

// Compact glanceable streak pill for QuyHome Savings cards (Variant A only).
export function StreakHomePill({ streak }) {
  if (!streak) return null
  const isFreeze = streak.stage === 'freeze'
  const isUrgent = streak.stage === 'urgent'
  const isWin = streak.stage === 'win'
  const cls = isFreeze ? 'is-ice' : isUrgent ? 'is-urgent' : isWin ? 'is-win' : ''
  const text = isFreeze
    ? `Chuỗi ${streak.streakCount} · đang được bảo vệ`
    : isUrgent
      ? `Còn 6h · giữ chuỗi ${streak.streakCount}`
      : `Chuỗi ${streak.streakCount}`
  return (
    <span className={`home-streak-pill ${cls}`}>
      <img className="sw-mark-xs" src={isFreeze ? MARKS.freeze : MARKS.flame} alt="" />
      <span>{text}</span>
    </span>
  )
}

// 5-stage quick switcher pills for interactive user testing & review.
export function StreakStagePills({ activeStage, onSelect, compact = false }) {
  return (
    <div className={`stage-pills ${compact ? 'is-compact' : ''}`} role="tablist" aria-label="Chọn trạng thái của chuỗi">
      {STREAK_STAGES.map((st) => (
        <button
          key={st.key}
          type="button"
          role="tab"
          aria-selected={activeStage === st.key}
          className={`stage-pill-btn ${activeStage === st.key ? 'on' : ''}`}
          onClick={(e) => {
            e.stopPropagation()
            onSelect(st.key)
          }}
        >
          {st.shortLabel}
        </button>
      ))}
    </div>
  )
}

// Reusable 4x2 Duolingo-style illustrated Streak & Progress card.
// Used both in-app (QuyDetail -> Theo dõi quỹ) and in the iOS Home Screen Widget Preview.
export function StreakCard4x2({
  q,
  surface = 'widget', // 'inapp' | 'widget'
  onContribute,
  onFreeze,
  onCardClick,
}) {
  const st = q.streak || {
    streakCount: 0,
    cycleNumber: 1,
    cycleTarget: 500_000,
    cyclePaid: 0,
    freezeAvailable: 1,
    stage: 'start',
    theme: 'dalat',
  }
  const stage = st.stage || 'start'
  const goalAmount = q.goal?.amount || 5_000_000
  const pct = Math.min(100, Math.round((q.balance / goalAmount) * 100))
  const remaining = Math.max(0, st.cycleTarget - (st.cyclePaid || 0))
  const remainingCycles = Math.max(0, Math.ceil(Math.max(0, goalAmount - q.balance) / Math.max(1, st.cycleTarget)))

  // Determine scene, palette, mascot, badge & copy per stage & surface
  const isDark = stage === 'urgent' || stage === 'win' || stage === 'freeze'
  let sceneUrl = SCENES.sunrise
  let fillClass = ''
  let badgeClass = ''
  let mascotSrc = MASCOTS.wave
  let mascotAlt = 'Trợ thủ MoMo vẫy tay chào'
  let badgeIcon = MARKS.flame
  let badgeText = `Chuỗi ${st.streakCount}`
  let statusText = `Góp ${shortK(st.cycleTarget)} để chuỗi lên ${st.streakCount + 1}`

  if (surface === 'inapp' && stage === 'start') {
    sceneUrl = SCENES.vault
    mascotSrc = MASCOTS.poseWave
    mascotAlt = 'Trợ thủ MoMo vẫy tay giữ nhịp'
    badgeIcon = MARKS.freeze
    badgeClass = 'ice'
    badgeText = `${st.freezeAvailable} lượt bảo vệ`
    statusText = `Còn ${remainingCycles} lần góp × ${shortK(st.cycleTarget)}`
  } else if (stage === 'start') {
    sceneUrl = st.theme === 'tet' ? SCENES.tet : SCENES.sunrise
    mascotSrc = st.theme === 'tet' ? MASCOTS.cheer : MASCOTS.wave
    mascotAlt = 'Trợ thủ MoMo vẫy tay, sẵn sàng nối dài chuỗi'
    statusText = `Góp ${shortK(st.cycleTarget)} để chuỗi lên ${st.streakCount + 1}`
  } else if (stage === 'mid') {
    sceneUrl = SCENES.meadow
    fillClass = 'emerald'
    badgeClass = 'meadow'
    mascotSrc = MASCOTS.joy
    mascotAlt = 'Trợ thủ MoMo vui mừng tích lũy'
    badgeText = `Chuỗi ${st.streakCount} · đã góp một nửa`
    statusText = `Còn ${shortK(remaining)} để chuỗi lên ${st.streakCount + 1}`
  } else if (stage === 'urgent') {
    sceneUrl = SCENES.sunset
    fillClass = 'gold'
    badgeClass = 'urgent'
    badgeIcon = null
    mascotSrc = MASCOTS.run
    mascotAlt = 'Trợ thủ MoMo chạy vội nhắc giờ'
    badgeText = `⏳ Còn 6h · giữ chuỗi ${st.streakCount}`
    statusText = `Thiếu ${shortK(remaining || Math.round(st.cycleTarget / 2))}`
  } else if (stage === 'win') {
    sceneUrl = SCENES.galaxy
    fillClass = 'gold'
    badgeClass = 'win'
    mascotSrc = MASCOTS.jump
    mascotAlt = 'Trợ thủ MoMo nhảy ăn mừng cán mốc'
    badgeText = `Chuỗi ${st.streakCount}!`
    statusText = `Chuỗi đã tăng · Mốc ${pct}%!`
  } else if (stage === 'freeze') {
    sceneUrl = SCENES.arctic
    fillClass = 'ice'
    badgeClass = 'ice'
    badgeIcon = MARKS.freeze
    mascotSrc = MASCOTS.curious
    mascotAlt = 'Trợ thủ MoMo bình yên bảo vệ chuỗi'
    badgeText = `Chuỗi ${st.streakCount} · đang được bảo vệ`
    statusText = `Đã dời ${shortK(remaining || Math.round(st.cycleTarget / 2))} sang lần góp sau`
  }

  const quickAmount = remaining > 0 ? remaining : st.cycleTarget
  const cardClickable = surface === 'widget' && Boolean(onCardClick)

  return (
    <div
      className={`sw-4x2 stage-${stage} ${isDark ? 'is-dark' : ''} ${surface === 'inapp' ? 'is-inapp' : ''}`}
      style={{ backgroundImage: `url(${sceneUrl})` }}
      onClick={cardClickable ? onCardClick : undefined}
      role={cardClickable ? 'button' : undefined}
      tabIndex={cardClickable ? 0 : undefined}
      onKeyDown={cardClickable ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onCardClick() } } : undefined}
    >
      {/* Row 1: Header */}
      <div className="sw-header">
        <div className="sw-fund">
          {surface === 'inapp' ? (
            <img className="sw-mark-sm" src={stage === 'freeze' ? MARKS.freeze : MARKS.flame} alt="" />
          ) : (
            <img className="sw-brand-ico" src={MARKS.logo} alt="MoMo" />
          )}
          <span className="sw-fund-name">
            {surface === 'inapp' && stage === 'start'
              ? `Chuỗi ${st.streakCount} lần góp đúng hẹn`
              : q.name}
          </span>
        </div>
        <span className={`sw-badge ${badgeClass}`}>
          {badgeIcon && <img className="sw-mark-xs" src={badgeIcon} alt="" />}
          <span>{badgeText}</span>
        </span>
      </div>

      {/* Row 2: Main Numbers + Progress Bar */}
      <div className={`sw-main ${stage === 'win' ? 'is-win' : ''}`}>
        <div className="sw-numbers">
          <span className="sw-amt-cur">{vnd(q.balance)}</span>
          <span className="sw-amt-goal">/ {vnd(goalAmount)}</span>
        </div>
        <div className="sw-progress-row">
          <div className="sw-track">
            <div className={`sw-fill ${fillClass}`} style={{ width: `${pct}%` }} />
          </div>
          <span className="sw-pct">{pct}%</span>
        </div>
      </div>

      {/* Row 3: Status + Pill CTAs */}
      <div className={`sw-footer ${stage === 'urgent' ? 'is-urgent' : ''} ${stage === 'win' ? 'is-win' : ''}`}>
        <span className="sw-status-text">{statusText}</span>
        <div className="sw-btn-group">
          {stage === 'start' && (
            <button
              type="button"
              className="sw-pill-btn"
              onClick={(e) => { e.stopPropagation(); onContribute && onContribute(quickAmount) }}
            >
              {surface === 'inapp' ? `Góp giữ chuỗi` : `+ Góp ${shortK(quickAmount)}`}
            </button>
          )}
          {stage === 'mid' && (
            <button
              type="button"
              className="sw-pill-btn emerald"
              onClick={(e) => { e.stopPropagation(); onContribute && onContribute(quickAmount) }}
            >
              + Góp nốt {shortK(quickAmount)}
            </button>
          )}
          {stage === 'urgent' && (
            <>
              <button
                type="button"
                className="sw-pill-btn gold"
                onClick={(e) => { e.stopPropagation(); onContribute && onContribute(quickAmount) }}
              >
                Góp {shortK(quickAmount)}
              </button>
              <button
                type="button"
                className="sw-pill-btn frost"
                disabled={st.freezeAvailable <= 0}
                onClick={(e) => { e.stopPropagation(); onFreeze && onFreeze() }}
              >
                <img className="sw-mark-xs" src={MARKS.freeze} alt="" />
                <span>Bảo vệ</span>
              </button>
            </>
          )}
          {stage === 'win' && onCardClick && (
            <button
              type="button"
              className="sw-pill-btn white"
              onClick={(e) => { e.stopPropagation(); onCardClick() }}
            >
              {surface === 'inapp' ? 'Xem lịch sử' : 'Xem Quỹ'}
            </button>
          )}
          {stage === 'freeze' && onCardClick && (
            <button
              type="button"
              className="sw-pill-btn white is-ice-btn"
              onClick={(e) => { e.stopPropagation(); onCardClick() }}
            >
              {surface === 'inapp' ? 'Xem lịch sử' : 'Chi tiết'}
            </button>
          )}
        </div>
      </div>

      {/* Right Mascot Stage (Safe Non-Overlapping Bounds) */}
      <div className={`sw-mascot-stage stage-${stage}`} aria-hidden="true">
        <img src={mascotSrc} alt={mascotAlt} />
      </div>
    </div>
  )
}

// Reusable 2x2 Small Square Widget (e.g., Tết về quê 2027) with safe mascot bounds.
export function StreakCard2x2({ q, onClick }) {
  const st = q.streak || { streakCount: 3, stage: 'start', theme: 'tet' }
  const goalAmount = q.goal?.amount || 5_000_000
  const pct = Math.min(100, Math.round((q.balance / goalAmount) * 100))
  const isFreeze = st.stage === 'freeze'

  return (
    <button
      type="button"
      className="sw-2x2"
      style={{ backgroundImage: `url(${SCENES.tet})` }}
      onClick={onClick}
    >
      <div className="sw-2x2-top">
        <img className="sw-brand-ico sm" src={MARKS.logo} alt="MoMo" />
        <span className="sw-2x2-streak">
          <img className="sw-mark-xs" src={isFreeze ? MARKS.freeze : MARKS.flame} alt="" />
          <span>Chuỗi {st.streakCount}</span>
        </span>
      </div>
      <div className="sw-2x2-name">{q.name}</div>
      <div className="sw-2x2-meta">
        <span className="sw-2x2-amt">{shortK(q.balance)} / {shortK(goalAmount)}</span>
        <span className="sw-2x2-pct">{pct}%</span>
      </div>
      <div className="sw-track sm">
        <div className="sw-fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="sw-2x2-chip">{isFreeze ? 'Đang bảo vệ' : 'Đúng nhịp'}</span>
      <div className="sw-2x2-mascot" aria-hidden="true">
        <img src={MASCOTS.cheer} alt="Trợ thủ MoMo reo vui đón Tết" />
      </div>
    </button>
  )
}

// Compact in-app version of the streak (version A, QuyDetail → "Theo dõi quỹ").
// One row: goal ring · streak + this period's progress · one action. The full illustrated
// StreakCard4x2 stays in the iOS widget preview. Same states and actions as the big card.
// Version A: the streak at the top of the fund's balance card. One big number you see as soon as the fund opens,
// the mascot large beside it, then this period's progress, the "am I on track?" line and the next step.
export function StreakHero({ q, onContribute, onFreeze, onOpenAuto }) {
  const st = q.streak
  if (!st || !q.goal) return null
  const stage = st.stage || 'start'
  const paid = Math.min(st.cycleTarget, st.cyclePaid || 0)
  const left = Math.max(0, st.cycleTarget - paid)
  const cyclePct = Math.round((paid / Math.max(1, st.cycleTarget)) * 100)
  const hasCount = st.streakCount > 0 // never frame a fresh start as a zero
  const n = st.streakCount
  const sub = stage === 'urgent' ? `Còn 6 giờ · thiếu ${shortK(left || Math.round(st.cycleTarget / 2))} để giữ chuỗi`
    : stage === 'freeze' ? `Đã dời ${shortK(left || Math.round(st.cycleTarget / 2))} sang lần góp sau, chuỗi vẫn giữ nguyên`
      : stage === 'win' ? `Đã góp đủ ${shortK(st.cycleTarget)} · chuỗi tăng lên ${n} 🎉`
        : paid > 0 ? `Đã góp ${shortK(paid)} / ${shortK(st.cycleTarget)} · còn ${shortK(left)} để chuỗi lên ${n + 1}`
          : `Góp đủ ${shortK(st.cycleTarget)} để chuỗi lên ${n + 1}`
  return (
    <div className={`shero stage-${stage}`}>
      <div className="shero-main">
        <div className="shero-count">
          <img className="shero-mark" src={stage === 'freeze' ? MARKS.freeze : MARKS.flame} alt="" />
          {hasCount ? (
            <>
              <span className="shero-word">Chuỗi</span>
              <span className="shero-n">{n}</span>
            </>
          ) : (
            <span className="shero-start">Bắt đầu chuỗi góp</span>
          )}
        </div>
        <div className={`sinl-sub ${stage === 'urgent' ? 'urgent' : ''}`}>{sub}</div>
        {stage !== 'freeze' && (
          <div className="sinl-track"><div className={`sinl-fill ${stage === 'win' ? 'win' : ''}`} style={{ width: `${cyclePct}%` }} /></div>
        )}
        <OnTrack q={q} onOpenAuto={onOpenAuto} />
        <div className="shero-cta">
          {(stage === 'start' || stage === 'mid' || stage === 'urgent') && (
            <button className="sinl-btn" onClick={() => onContribute(left || st.cycleTarget)}>Góp {shortK(left || st.cycleTarget)}</button>
          )}
          {stage === 'win' && <span className="sinl-done">✓ Chuỗi đã tăng</span>}
          {/* "Bảo vệ chuỗi" (the Freeze) is offered in every state; the store explains when it isn't needed */}
          {stage === 'freeze' ? (
            <span className="shero-protect is-on"><img className="shero-shield" src={MARKS.freeze} alt="" />Chuỗi đang được bảo vệ</span>
          ) : (
            <button className="shero-protect" disabled={st.freezeAvailable <= 0} onClick={onFreeze}>
              <img className="shero-shield" src={MARKS.freeze} alt="" />{st.freezeAvailable > 0 ? `Bảo vệ chuỗi · còn ${st.freezeAvailable}` : 'Đã hết lượt bảo vệ'}
            </button>
          )}
        </div>
      </div>
      <MascotBuddy stage={stage} quyId={q.id} big />
    </div>
  )
}

// One line that answers "am I on track?" for a goal Quỹ.
function OnTrack({ q, onOpenAuto }) {
  if (q.balance >= q.goal.amount) return <div className="sinl-meta ok">🎉 Đã đủ mục tiêu {shortK(q.goal.amount)}</div>
  if (q.autoPull?.active) {
    const p = projectGoal(q, q.autoPull)
    if (p?.onTime) return <button className="sinl-meta ok" onClick={onOpenAuto}>✓ Theo lịch tự động góp, đủ vào {fmtDate(p.reachDate)}</button>
    return <button className="sinl-meta warn" onClick={onOpenAuto}>⚠ Theo lịch này sẽ thiếu {shortK(p?.shortfall || 0)} vào hạn · Điều chỉnh</button>
  }
  const per = periodTargetFor(q.goal, q.balance)
  return (
    <button className="sinl-meta" onClick={onOpenAuto}>
      Cần ~{shortK(per)}/tháng{q.goal.due ? ` để kịp ${fmtDate(q.goal.due)}` : ''} · <span className="sinl-link-inline">Tự động góp ›</span>
    </button>
  )
}
