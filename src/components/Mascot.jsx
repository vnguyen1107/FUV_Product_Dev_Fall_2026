import React, { useEffect, useRef, useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { MASCOTS } from './StreakAssets.js'

// Animated mascot for version A. Uses the existing mascot images (src/assets/momo-*.png) and CSS motion only.
// Motion is switched off for people who turned on "Reduce motion" (see styles.css).

const POSE = { start: 'poseWave', mid: 'joy', urgent: 'run', win: 'jump', freeze: 'curious' }
const LINES = {
  start: ['Góp thôi, nối dài chuỗi nào!', 'Mình đợi bạn nè 👋', 'Giữ nhịp cùng mình nhé!'],
  mid: ['Được nửa đường rồi!', 'Sắp lên chuỗi mới rồi đó!', 'Cố thêm chút nữa nha!'],
  urgent: ['Còn 6 tiếng nữa thôi.', 'Góp nốt hay Freeze đều ổn nha.', 'Thiếu một chút, mình nhắc bạn nè.'],
  win: ['Tuyệt vời! 🎉', 'Chuỗi lại dài thêm!', 'Bạn giỏi quá!'],
  freeze: ['Không sao, mình giữ chuỗi cho bạn.', 'Nghỉ một lần cũng được nè.', 'Lần sau mình góp tiếp nha!'],
}

// Small mascot sitting on the streak row. Idle bob; tap → hop + speech bubble.
// Pose acting (big mascot at the top of the balance card): the mascot holds its stage pose, then now and then acts out a
// short gesture by switching between the existing poses, each with a small squash-and-settle. A tap plays a happy gesture.
// Only existing mascot images are used. With "Reduce motion" on, it keeps the stage pose and never switches.
const ACT = {
  start: { base: 'poseWave', gesture: ['joy', 'poseWave', 'joy'] },
  mid: { base: 'joy', gesture: ['cheer', 'joy', 'cheer'] },
  urgent: { base: 'run', gesture: ['jump', 'run', 'jump'] },
  win: { base: 'jump', gesture: ['wave', 'cheer', 'wave'] },
  freeze: { base: 'curious', gesture: ['poseWave', 'curious'] },
}
const TAP_GESTURE = ['jump', 'wave', 'cheer']
const HOLD_MS = 3400 // calm pause between gestures
const FRAME_MS = 520 // one pose within a gesture
const reduceMotion = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false } }

export function MascotBuddy({ stage = 'start', quyId, big = false }) {
  const { state, dispatch } = useStore()
  const [say, setSay] = useState(null)
  const [hop, setHop] = useState(0)
  const act = ACT[stage] || ACT.start
  const [pose, setPose] = useState(act.base)
  const [beat, setBeat] = useState(0) // restarts the squash-and-settle on every pose change
  const timer = useRef(null)
  const acting = useRef([])
  const show = (p) => { setPose(p); setBeat((b) => b + 1) }
  const stopActing = () => { acting.current.forEach(clearTimeout); acting.current = [] }
  // play a gesture, return to the stage pose, then wait and repeat
  const play = (frames, loop = true) => {
    stopActing()
    if (!big || reduceMotion()) { setPose(act.base); return }
    frames.forEach((p, i) => acting.current.push(setTimeout(() => show(p), i * FRAME_MS)))
    acting.current.push(setTimeout(() => show(act.base), frames.length * FRAME_MS))
    if (loop) acting.current.push(setTimeout(() => play(act.gesture), frames.length * FRAME_MS + HOLD_MS))
  }
  useEffect(() => {
    setPose(act.base)
    if (big && !reduceMotion()) acting.current.push(setTimeout(() => play(act.gesture), 1400))
    return stopActing
  }, [stage, big]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearTimeout(timer.current); stopActing() }, [])
  // progress nudges from the store ("Được 50% mục tiêu rồi!", "Chuỗi lên 6 🔥") are said in the bubble, not a pop-up
  const nudge = state.nudge?.quyId === quyId ? state.nudge.text : null
  useEffect(() => {
    if (!nudge) return
    setSay(nudge); setHop((h) => h + 1); play(TAP_GESTURE)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setSay(null), 2600)
    dispatch({ type: 'NUDGE_DONE' })
  }, [nudge]) // eslint-disable-line react-hooks/exhaustive-deps
  const tap = (e) => {
    e.stopPropagation()
    const lines = LINES[stage] || LINES.start
    setSay(lines[Math.floor(Math.random() * lines.length)])
    setHop((h) => h + 1); play(TAP_GESTURE)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setSay(null), 2200)
    dispatch({ type: 'LOG', name: 'mascot_tap', props: { stage } })
  }
  if (!big) {
    return (
      <button className={`buddy pose-${stage}`} onClick={tap} aria-label="Trợ thủ MoMo">
        {say && <span className="buddy-say">{say}</span>}
        <img key={hop} className={`buddy-img ${hop ? 'hop' : ''}`} src={MASCOTS[POSE[stage]] || MASCOTS.poseWave} alt="" />
      </button>
    )
  }
  const poses = [...new Set([act.base, ...act.gesture, ...TAP_GESTURE])]
  return (
    <button className={`buddy buddy-lg pose-${stage}`} onClick={tap} aria-label="Trợ thủ MoMo">
      {say && <span className="buddy-say">{say}</span>}
      <span key={hop} className={`buddy-body ${hop ? 'hop' : ''}`}>
        {poses.map((p) => (
          <img key={p === pose ? `${p}-${beat}` : p} className={`buddy-pose ${p === pose ? 'on' : ''}`} src={MASCOTS[p]} alt="" />
        ))}
      </span>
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
