import React, { useEffect, useRef, useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { MASCOTS } from './StreakAssets.js'

// Animated mascot for version A. Uses the existing mascot images (src/assets/momo-*.png) and CSS motion only.
// Motion is switched off for people who turned on "Reduce motion" (see styles.css).

const POSE = { start: 'poseWave', mid: 'joy', urgent: 'run', win: 'jump', freeze: 'curious' }
const LINES = {
  start: ['Góp thôi, nối dài chuỗi nào!', 'Mình đợi bạn nè 👋', 'Giữ nhịp cùng mình nhé!'],
  mid: ['Được nửa đường rồi!', 'Sắp lên chuỗi mới rồi đó!', 'Cố thêm chút nữa nha!'],
  urgent: ['Còn 6 tiếng nữa thôi.', 'Góp nốt hay bảo vệ chuỗi đều ổn nha.', 'Thiếu một chút, mình nhắc bạn nè.'],
  win: ['Tuyệt vời! 🎉', 'Chuỗi lại dài thêm!', 'Bạn giỏi quá!'],
  freeze: ['Không sao, mình giữ chuỗi cho bạn.', 'Nghỉ một lần cũng được nè.', 'Lần sau mình góp tiếp nha!'],
}

// Small mascot sitting on the streak row. Idle bob; tap → hop + speech bubble.
// Mascot beside the streak (big at the top of the balance card). Idle motion per stage; tap → hop + speech bubble.
export function MascotBuddy({ stage = 'start', quyId, big = false }) {
  const { state, dispatch } = useStore()
  const [say, setSay] = useState(null)
  const [hop, setHop] = useState(0)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  // progress nudges from the store ("Được 50% mục tiêu rồi!", "Chuỗi lên 6 🔥") are said in the bubble, not a pop-up
  const nudge = state.nudge?.quyId === quyId ? state.nudge.text : null
  useEffect(() => {
    if (!nudge) return
    setSay(nudge); setHop((h) => h + 1)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setSay(null), 2600)
    dispatch({ type: 'NUDGE_DONE' })
  }, [nudge]) // eslint-disable-line react-hooks/exhaustive-deps
  const tap = (e) => {
    e.stopPropagation()
    const lines = LINES[stage] || LINES.start
    setSay(lines[Math.floor(Math.random() * lines.length)])
    setHop((h) => h + 1)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setSay(null), 2200)
    dispatch({ type: 'LOG', name: 'mascot_tap', props: { stage } })
  }
  return (
    <button className={`buddy pose-${stage} ${big ? 'buddy-lg' : ''}`} onClick={tap} aria-label="Trợ thủ MoMo">
      {say && <span className="buddy-say">{say}</span>}
      <img key={hop} className={`buddy-img ${hop ? 'hop' : ''}`} src={MASCOTS[POSE[stage]] || MASCOTS.poseWave} alt="" />
    </button>
  )
}

// Full-screen celebration: mascot jumps in with confetti, then leaves after ~2.4s (tap to close sooner).
export function Celebration() {
  const { state, dispatch } = useStore()
  const c = state.celebrate
  useEffect(() => {
    if (!c) return
    const t = setTimeout(() => dispatch({ type: 'CELEBRATE_DONE' }), 2400)
    return () => clearTimeout(t)
  }, [c, dispatch])
  if (!c || state.variant !== 'A') return null
  return (
    <div className="celebrate-layer" onClick={() => dispatch({ type: 'CELEBRATE_DONE' })} role="status">
      <div className="confetti" aria-hidden="true">
        {Array.from({ length: 22 }, (_, i) => (
          <span key={i} style={{ '--i': i, '--x': `${(i * 37) % 100}%`, '--d': `${((i * 7) % 6) * 0.09}s`, '--t': `${1.3 + ((i * 5) % 7) * 0.12}s` }} />
        ))}
      </div>
      <div className="celebrate-card">
        {c.icon
          ? <div className="celebrate-icon" aria-hidden="true">{c.icon}</div>
          : <img className="celebrate-img" src={MASCOTS[c.pose] || MASCOTS.jump} alt="" />}
        <div className="celebrate-title">{c.title}</div>
        {c.sub && <div className="celebrate-sub">{c.sub}</div>}
      </div>
    </div>
  )
}
