import React, { useEffect, useMemo, useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { vnd } from '../lib/format.js'

// Scalable Multi-Quỹ Smart Auto-Split Sheet (Variant A · MVP 2).
// Works seamlessly for 2, 3, or N Quỹs:
// - Preset pills split between Spending Quỹs (!q.goal) and Savings Quỹs (!!q.goal), dividing evenly within each group.
// - Per-Quỹ percentage sliders/steppers auto-rebalance remaining Quỹs so total always sums to 100%.
// - Live Streak micro-cue inside Savings Quỹ rows clearly shows whether the split hits the weekly target to grow the streak.

const PRESETS = [
  { key: '70_30', label: '70 / 30', sub: 'Gợi ý cân bằng', spendPct: 70, savePct: 30 },
  { key: '80_20', label: '80 / 20', sub: 'Thoải mái chi', spendPct: 80, savePct: 20 },
  { key: '60_40', label: '60 / 40', sub: 'Tiết kiệm nhanh', spendPct: 60, savePct: 40 },
]

const BAR_COLORS = ['#EC2F95', '#1F7BF2', '#10B981', '#F59E0B', '#8B5CF6', '#06B6D4']

function buildPresetPcts(quys, spendPct, savePct) {
  if (!quys.length) return {}
  const spendList = quys.filter((q) => !q.goal)
  const saveList = quys.filter((q) => !!q.goal)
  const out = {}

  if (spendList.length && saveList.length) {
    // Distribute spendPct evenly across spending funds, savePct across savings funds
    const assignGroup = (list, total) => {
      const base = Math.floor(total / list.length)
      let rem = total - base * list.length
      list.forEach((q) => {
        out[q.id] = base + (rem > 0 ? 1 : 0)
        if (rem > 0) rem -= 1
      })
    }
    assignGroup(spendList, spendPct)
    assignGroup(saveList, savePct)
  } else {
    const base = Math.floor(100 / quys.length)
    let rem = 100 - base * quys.length
    quys.forEach((q) => {
      out[q.id] = base + (rem > 0 ? 1 : 0)
      if (rem > 0) rem -= 1
    })
  }
  return out
}

function rebalancePcts(quys, currentPcts, changedId, nextVal) {
  const clamped = Math.max(0, Math.min(100, Math.round(nextVal)))
  const others = quys.filter((q) => q.id !== changedId)
  if (!others.length) return { [changedId]: 100 }

  const out = { ...currentPcts, [changedId]: clamped }
  const targetRest = 100 - clamped
  const currentRest = others.reduce((acc, q) => acc + (currentPcts[q.id] || 0), 0)

  if (currentRest <= 0) {
    const base = Math.floor(targetRest / others.length)
    let rem = targetRest - base * others.length
    others.forEach((q) => {
      out[q.id] = base + (rem > 0 ? 1 : 0)
      if (rem > 0) rem -= 1
    })
  } else {
    let assigned = 0
    others.forEach((q, idx) => {
      if (idx === others.length - 1) {
        out[q.id] = Math.max(0, targetRest - assigned)
      } else {
        const share = Math.round(((currentPcts[q.id] || 0) / currentRest) * targetRest)
        out[q.id] = Math.max(0, share)
        assigned += out[q.id]
      }
    })
  }
  return out
}

function computeAmounts(quys, pcts, totalWallet) {
  const raw = quys.map((q) => ({
    id: q.id,
    pct: pcts[q.id] || 0,
    amount: Math.floor(((totalWallet * (pcts[q.id] || 0)) / 100) / 1000) * 1000,
  }))
  const sum = raw.reduce((acc, x) => acc + x.amount, 0)
  const diff = totalWallet - sum
  if (diff !== 0 && raw.length > 0) {
    // Add rounding remainder to the largest non-zero slice (or first slice)
    const target = [...raw].sort((a, b) => b.pct - a.pct)[0] || raw[0]
    target.amount += diff
  }
  return Object.fromEntries(raw.map((x) => [x.id, x.amount]))
}

export function AutoSplitSheet({ open, onClose, source = 'quy_home' }) {
  const { state, dispatch } = useStore()
  const quys = state.quys || []
  const wallet = state.wallet || 0

  const [splitTotal, setSplitTotal] = useState(wallet)
  const [presetKey, setPresetKey] = useState('70_30')
  const [pcts, setPcts] = useState(() => buildPresetPcts(quys, 70, 30))

  // Reset to recommended 70/30 and full wallet whenever sheet opens or fund list changes
  const quyIdsKey = quys.map((q) => q.id).join(',')
  useEffect(() => {
    if (open) {
      setSplitTotal(wallet)
      setPresetKey('70_30')
      setPcts(buildPresetPcts(quys, 70, 30))
      dispatch({ type: 'LOG', name: 'auto_split_opened', props: { source, quyCount: quys.length, wallet } })
    }
  }, [open, quyIdsKey, wallet])

  const safeTotal = Math.max(0, Math.min(wallet, splitTotal))
  const amounts = useMemo(() => computeAmounts(quys, pcts, safeTotal), [quys, pcts, safeTotal])

  if (!open) return null

  const pickPreset = (p) => {
    setPresetKey(p.key)
    setPcts(buildPresetPcts(quys, p.spendPct, p.savePct))
  }

  const updateQuyPct = (id, val) => {
    setPresetKey('custom')
    setPcts((prev) => rebalancePcts(quys, prev, id, val))
  }

  const handleConfirm = () => {
    if (safeTotal <= 0 || !quys.length) return
    const allocations = quys.map((q) => ({ id: q.id, amount: amounts[q.id] || 0, pct: pcts[q.id] || 0 }))
    dispatch({
      type: 'AUTO_SPLIT',
      allocations,
      preset: presetKey,
      source,
    })
    onClose?.()
  }

  return (
    <div className="sim-modal-backdrop" onClick={onClose}>
      <div className="sim-modal sim-modal-scroll split-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Chia tiền tự động vào các quỹ">
        <div className="split-head">
          <div>
            <div className="split-kicker">⚡ CHIA TIỀN TỰ ĐỘNG · {quys.length} QUỸ</div>
            <h3 className="split-title">Phân bổ từ Ví MoMo</h3>
            <div className="split-sub-wallet">Số dư Ví MoMo: <b>{vnd(wallet)}</b></div>
          </div>
          <button type="button" className="split-close" onClick={onClose} aria-label="Đóng">✕</button>
        </div>

        {!state.sim?.active && wallet > 500_000 && (
          <div className="split-amt-chips">
            {[500_000, 1_000_000, 2_000_000, wallet]
              .filter((v, i, arr) => v <= wallet && arr.indexOf(v) === i)
              .map((v) => (
                <button
                  key={v}
                  type="button"
                  className={`split-amt-chip ${safeTotal === v ? 'on' : ''}`}
                  onClick={() => setSplitTotal(v)}
                >
                  {v === wallet ? `Tất cả (${vnd(v)})` : vnd(v)}
                </button>
              ))}
          </div>
        )}

        <div className="split-presets" role="radiogroup" aria-label="Chọn tỷ lệ gợi ý">
          {PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              role="radio"
              aria-checked={presetKey === p.key}
              className={`split-preset ${presetKey === p.key ? 'on' : ''}`}
              onClick={() => pickPreset(p)}
            >
              <b>{p.label}</b>
              <span>{p.sub}</span>
            </button>
          ))}
        </div>

        <div className="split-bar" aria-hidden="true">
          {quys.map((q, idx) => {
            const w = pcts[q.id] || 0
            if (w <= 0) return null
            return (
              <div
                key={q.id}
                className="split-bar-seg"
                style={{ width: `${w}%`, background: BAR_COLORS[idx % BAR_COLORS.length] }}
              />
            )
          })}
        </div>

        <div className="split-list">
          {quys.map((q, idx) => {
            const pct = pcts[q.id] || 0
            const amt = amounts[q.id] || 0
            const color = BAR_COLORS[idx % BAR_COLORS.length]
            const isSaving = !!q.goal
            const st = q.streak
            const target = st?.cycleTarget || 0
            const projectedPaid = (st?.cyclePaid || 0) + amt
            const hitTarget = isSaving && target > 0 && projectedPaid >= target
            const shortfall = isSaving && target > 0 ? Math.max(0, target - projectedPaid) : 0
            const nextStreak = (st?.baseStreak ?? st?.streakCount ?? 0) + 1

            return (
              <div key={q.id} className="split-row">
                <div className="split-row-top">
                  <div className="split-row-name">
                    <span className="split-dot" style={{ background: color }} />
                    <span>{isSaving ? (q.goal?.emoji || '🎯') : '💳'} <b>{q.name}</b></span>
                  </div>
                  <div className="split-row-amt">
                    <b>{vnd(amt)}</b>
                    <span>{pct}%</span>
                  </div>
                </div>

                <div className="split-controls">
                  <button
                    type="button"
                    className="split-step"
                    onClick={() => updateQuyPct(q.id, pct - 5)}
                    disabled={pct <= 0}
                    aria-label={`Giảm 5% cho ${q.name}`}
                  >−</button>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={pct}
                    onChange={(e) => updateQuyPct(q.id, Number(e.target.value))}
                    className="split-slider"
                    style={{ accentColor: color }}
                    aria-label={`Tỷ lệ cho ${q.name}`}
                  />
                  <button
                    type="button"
                    className="split-step"
                    onClick={() => updateQuyPct(q.id, pct + 5)}
                    disabled={pct >= 100}
                    aria-label={`Tăng 5% cho ${q.name}`}
                  >+</button>
                </div>

                {isSaving && target > 0 && (
                  <div className={`split-streak-cue ${hitTarget ? 'is-hit' : 'is-short'}`}>
                    {hitTarget
                      ? `🔥 Đạt ${vnd(target)} → Lên chuỗi ${nextStreak} tuần ngay!`
                      : `⏳ Thiếu ${vnd(shortfall)} để đạt ${vnd(target)} (lên chuỗi ${nextStreak} tuần)`}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <div className="split-actions">
          <button
            type="button"
            className="sim-btn pink-primary"
            disabled={safeTotal <= 0}
            onClick={handleConfirm}
          >
            ⚡ Chia ngay {vnd(safeTotal)}
          </button>
        </div>
      </div>
    </div>
  )
}