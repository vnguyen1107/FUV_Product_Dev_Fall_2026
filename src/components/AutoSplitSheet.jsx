import React, { useEffect, useMemo, useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { vnd, fmtDate } from '../lib/format.js'

// Scalable Multi-Quỹ Smart Auto-Split Sheet (Variant A · MVP 2).
// Works seamlessly for 2, 3, or N Quỹs:
// - Preset pills split between Spending Quỹs (!q.goal) and Savings Quỹs (!!q.goal), dividing evenly within each group.
// - Per-Quỹ percentage sliders/steppers auto-rebalance remaining Quỹs so total always sums to 100%.
// - Live Streak micro-cue inside Savings Quỹ rows clearly shows whether the split reaches this period's amount.
// - "Theo kế hoạch" (14/12/2026, default when a savings Quỹ has a plan): follows the Defaults rule in CLAUDE.md. Each
//   savings Quỹ gets what is left of this period's plan, the rest goes to the spending Quỹ. Found in a dry run of the
//   tester test: 70/30 split the savings share evenly over every goal Quỹ, ignored the plan and what Tự động góp had
//   already moved, and left the month's living money short.

const PRESETS = [
  { key: '70_30', label: '70 / 30', sub: 'Gợi ý cân bằng', spendPct: 70, savePct: 30 },
  { key: '80_20', label: '80 / 20', sub: 'Thoải mái chi', spendPct: 80, savePct: 20 },
  { key: '60_40', label: '60 / 40', sub: 'Tiết kiệm nhanh', spendPct: 60, savePct: 40 },
]

// What each Quỹ gets when the split follows the plan.
// - A savings Quỹ gets what is left of this period's amount (`cycleTarget - cyclePaid`), never more than its goal still needs.
// - Nothing for a Quỹ whose period is already paid or protected, whose streak is off, or that has no plan.
// - A Quỹ whose Tự động góp (from Ví MoMo) will pay this period gets nothing here: that amount stays in Ví MoMo for the
//   transfer (`reserved`), so the two features never pay the same period twice or starve each other.
// - Everything else goes to the spending Quỹ (shared evenly when there are several).
export function planSplit(quys, wallet) {
  const amounts = {}
  const notes = {}
  let reserved = 0
  quys.forEach((q) => { amounts[q.id] = 0 })
  const plans = []
  quys.filter((q) => !!q.goal).forEach((q) => {
    const st = q.streak
    const left = Math.max(0, (q.goal.amount || 0) - (q.balance || 0))
    if (!st || q.streakOff || !(st.cycleTarget > 0) || left <= 0) return
    if (st.stage === 'win') { notes[q.id] = 'done'; return }
    if (st.stage === 'freeze') { notes[q.id] = 'frozen'; return }
    const need = Math.min(left, Math.max(0, st.cycleTarget - (st.cyclePaid || 0)))
    if (need <= 0) return
    const ap = q.autoPull
    if (ap?.active && (ap.from || 'wallet') === 'wallet') { notes[q.id] = 'auto'; reserved += Math.min(need, ap.amount); return }
    plans.push({ id: q.id, need })
  })
  reserved = Math.min(reserved, wallet)
  let rest = Math.max(0, wallet - reserved)
  plans.forEach((pl) => { const give = Math.min(pl.need, rest); amounts[pl.id] = give; rest -= give })
  const spendList = quys.filter((q) => !q.goal)
  if (spendList.length) {
    const each = Math.floor(rest / spendList.length / 1000) * 1000
    spendList.forEach((q, i) => { amounts[q.id] = i === 0 ? rest - each * (spendList.length - 1) : each })
    rest = 0
  }
  const total = Object.values(amounts).reduce((a, b) => a + b, 0)
  return { amounts, notes, reserved, total }
}
const hasPlan = (quys) => quys.some((q) => q.goal && !q.streakOff && q.streak?.cycleTarget > 0)
const pctsOf = (quys, amounts, total) => Object.fromEntries(quys.map((q) => [q.id, total > 0 ? Math.round(((amounts[q.id] || 0) / total) * 100) : 0]))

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

  const planOffered = hasPlan(quys)
  const [splitTotal, setSplitTotal] = useState(wallet)
  const [presetKey, setPresetKey] = useState(planOffered ? 'plan' : '70_30')
  const [pcts, setPcts] = useState(() => buildPresetPcts(quys, 70, 30))

  // Reset whenever the sheet opens or the fund list changes: follow the plan when there is one, otherwise 70/30
  const quyIdsKey = quys.map((q) => q.id).join(',')
  useEffect(() => {
    if (open) {
      setSplitTotal(wallet)
      setPresetKey(planOffered ? 'plan' : '70_30')
      setPcts(buildPresetPcts(quys, 70, 30))
      dispatch({ type: 'LOG', name: 'auto_split_opened', props: { source, quyCount: quys.length, wallet, planOffered } })
    }
  }, [open, quyIdsKey, wallet])

  const isPlan = presetKey === 'plan'
  const cap = Math.max(0, Math.min(wallet, splitTotal))
  const plan = useMemo(() => planSplit(quys, cap), [quys, cap])
  const safeTotal = isPlan ? plan.total : cap
  const pctAmounts = useMemo(() => computeAmounts(quys, pcts, cap), [quys, pcts, cap])
  const amounts = isPlan ? plan.amounts : pctAmounts
  const shownPcts = isPlan ? pctsOf(quys, plan.amounts, plan.total) : pcts

  if (!open) return null

  const pickPreset = (p) => {
    setPresetKey(p.key)
    if (p.key !== 'plan') setPcts(buildPresetPcts(quys, p.spendPct, p.savePct))
  }

  const updateQuyPct = (id, val) => {
    setPresetKey('custom')
    // leaving "Theo kế hoạch": start from the plan's own shares
    setPcts((prev) => rebalancePcts(quys, isPlan ? pctsOf(quys, plan.amounts, plan.total) : prev, id, val))
  }

  const handleConfirm = () => {
    if (safeTotal <= 0 || !quys.length) return
    const allocations = quys.map((q) => ({ id: q.id, amount: amounts[q.id] || 0, pct: shownPcts[q.id] || 0 }))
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

        <div className={`split-presets ${planOffered ? 'has-plan' : ''}`} role="radiogroup" aria-label="Chọn tỷ lệ gợi ý">
          {[...(planOffered ? [{ key: 'plan', label: 'Theo kế hoạch', sub: 'Đủ phần lần này, còn lại để chi tiêu' }] : []), ...PRESETS].map((p) => (
            <button
              key={p.key}
              type="button"
              role="radio"
              aria-checked={presetKey === p.key}
              className={`split-preset ${presetKey === p.key ? 'on' : ''} ${p.key === 'plan' ? 'is-plan' : ''}`}
              onClick={() => pickPreset(p)}
            >
              <b>{p.label}</b>
              <span>{p.sub}</span>
            </button>
          ))}
        </div>

        {isPlan && plan.reserved > 0 && (
          <div className="split-reserved">🔁 Để lại <b>{vnd(plan.reserved)}</b> trong Ví MoMo cho lần Tự động góp sắp tới.</div>
        )}

        <div className="split-bar" aria-hidden="true">
          {quys.map((q, idx) => {
            const w = shownPcts[q.id] || 0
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
            const pct = shownPcts[q.id] || 0
            const amt = amounts[q.id] || 0
            const color = BAR_COLORS[idx % BAR_COLORS.length]
            const isSaving = !!q.goal
            const st = q.streakOff ? null : q.streak // "Tắt chuỗi" hides every streak element of that Quỹ
            const target = st?.cycleTarget || 0
            const paidFull = target > 0 && (st?.cyclePaid || 0) >= target // this period is already paid: nothing more to promise
            const settled = st?.stage === 'win' || paidFull ? 'done' : st?.stage === 'freeze' ? 'frozen' : (isPlan && plan.notes[q.id] === 'auto' ? 'auto' : '')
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
                  <div className={`split-streak-cue ${settled || hitTarget ? 'is-hit' : 'is-short'}`}>
                    {settled === 'done' ? '✓ Lần này đã góp đủ'
                      : settled === 'frozen' ? '🛡️ Lần này đã bảo vệ chuỗi'
                        : settled === 'auto' ? `🔁 Tự động góp sẽ chuyển ${vnd(q.autoPull.amount)} ngày ${fmtDate(q.autoPull.nextRun)}`
                          : hitTarget ? `🔥 Đủ ${vnd(target)} lần này → Chuỗi lên ${nextStreak}`
                            : `⏳ Còn thiếu ${vnd(shortfall)} để đủ ${vnd(target)} lần này`}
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