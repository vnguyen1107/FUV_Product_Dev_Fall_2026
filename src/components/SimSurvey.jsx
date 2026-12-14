import React, { useState } from 'react'
import { useStore, LOCKED_VARIANT } from '../lib/store.jsx'
import { SURVEY_QUESTIONS, SURVEY_COMMENT, SIM_TOTAL_DAYS, SIM_GOAL_AMOUNT, SIM_SEED_QUYS, getSimScript, scriptForRun, simFunds } from '../lib/sim.js'
import { vnd } from '../lib/format.js'

// After the final task: "you made it" → 7 questions (1–10, one per screen) + optional comment → "Gửi" → the end.
// Answers are stored on state.sim.survey and sent with the session (columns rateStartEasy … rateKeepInQuy, surveyComment).
// The look back at the tester's three months ("Nhìn lại 3 tháng của bạn") comes only AFTER the answers are sent, and
// only at the very end (not between the two versions on /1 and /2), so it can't colour the ratings or coach the
// second run. It states what happened in plain numbers, the same way in both versions, with no verdict.
export function SimSurvey({ onFinishSim, onNextRun }) {
  const { state, dispatch } = useStore()
  const sim = state.sim
  const done = !!sim.survey?.submittedAt
  const [page, setPage] = useState(done ? 'thanks' : 'finish') // finish | q0..q6 | comment | thanks
  const [answers, setAnswers] = useState({})
  const [comment, setComment] = useState('')

  const sc = getSimScript(sim.scriptId)
  // A/B build (/1, /2, ?sim=1): the tester uses both versions, with questions after each one.
  const twoRuns = !LOCKED_VARIANT
  const run = sim.runOrder || 1
  const canPairNext = twoRuns && run < 2
  const nextSc = getSimScript(scriptForRun(run + 1))
  const total = SURVEY_QUESTIONS.length

  const submit = () => {
    dispatch({ type: 'SIM_SURVEY_SUBMIT', answers, comment: comment.trim() })
    setPage('thanks')
  }

  if (page === 'finish') {
    return (
      <div className="g g-page mid" role="dialog" aria-label="Hoàn thành thử thách">
        <div className="g-page-body">
          <div className="g-badge" aria-hidden="true">{sc.emoji}</div>
          <h1 className="g-h1">{twoRuns ? `Xong phiên bản ${run}/2!` : 'Bạn đã đi hết 3 tháng!'}</h1>
          <p className="g-lead">
            Từ 28/10 đến 30/01, {SIM_TOTAL_DAYS} nhiệm vụ{twoRuns ? <> với phiên bản {run}</> : ''}. Cảm ơn bạn rất nhiều!
          </p>
          <p className="g-lead">
            {twoRuns
              ? <>Tiếp theo: <b>{total} câu hỏi ngắn</b> chỉ về <b>phiên bản bạn vừa dùng</b>. Mỗi câu bạn chấm từ 1 đến 10.</>
              : <>Bước cuối: <b>{total} câu hỏi ngắn</b> về trải nghiệm của bạn. Mỗi câu bạn chấm từ 1 đến 10.</>}
          </p>
          <div className="g-facts">
            <div><span aria-hidden="true">⏱</span>Khoảng 1 phút</div>
            <div><span aria-hidden="true">💬</span>{total} câu hỏi</div>
          </div>
        </div>
        <div className="g-page-foot">
          <button className="g-btn primary" onClick={() => { dispatch({ type: 'LOG', name: 'survey_open' }); setPage('q0') }}>Trả lời câu hỏi</button>
        </div>
      </div>
    )
  }

  if (page.startsWith('q')) {
    const i = Number(page.slice(1))
    const q = SURVEY_QUESTIONS[i]
    const val = answers[q.key]
    return (
      <div className="g g-page" role="dialog" aria-label={`Câu hỏi ${i + 1}/${total}`}>
        <div className="g-page-top">
          <div className="g-dots many">
            {SURVEY_QUESTIONS.map((x, k) => <span key={x.key} className={k <= i ? 'on' : ''} />)}
          </div>
          <button className="g-back" onClick={() => setPage(i === 0 ? 'finish' : `q${i - 1}`)}>‹ Quay lại</button>
        </div>
        <div className="g-page-body" key={page}>
          <div className="g-kicker">{twoRuns ? `Phiên bản ${run}/2 · ` : ''}Câu {i + 1}/{total}</div>
          <h1 className="g-q">{q.text}</h1>
          <div className="g-scale" role="radiogroup" aria-label={q.text}>
            {Array.from({ length: 10 }, (_, k) => k + 1).map((n) => (
              <button
                key={n}
                role="radio"
                aria-checked={val === n}
                className={val === n ? 'on' : ''}
                onClick={() => setAnswers((a) => ({ ...a, [q.key]: n }))}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="g-anchors"><span>1 = {q.low}</span><span>10 = {q.high}</span></div>
        </div>
        <div className="g-page-foot">
          <button className="g-btn primary" disabled={!val} onClick={() => setPage(i + 1 < total ? `q${i + 1}` : 'comment')}>
            {val ? 'Tiếp tục' : 'Chọn một số từ 1 đến 10'}
          </button>
        </div>
      </div>
    )
  }

  if (page === 'comment') {
    return (
      <div className="g g-page" role="dialog" aria-label="Góp ý thêm">
        <div className="g-page-top">
          <div className="g-dots many">{SURVEY_QUESTIONS.map((x) => <span key={x.key} className="on" />)}</div>
          <button className="g-back" onClick={() => setPage(`q${total - 1}`)}>‹ Quay lại</button>
        </div>
        <div className="g-page-body">
          <div className="g-kicker">Góp ý thêm</div>
          <h1 className="g-q">{SURVEY_COMMENT}</h1>
          <textarea
            className="g-text"
            rows={5}
            maxLength={1000}
            placeholder="Viết vài dòng nếu bạn muốn…"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        </div>
        <div className="g-page-foot">
          <button className="g-btn sun" onClick={submit}>Gửi câu trả lời</button>
        </div>
      </div>
    )
  }

  // After the first of two versions: move on to the second one (no closing, no look back).
  if (canPairNext) {
    return (
      <div className="g g-page mid" role="dialog" aria-label="Sang phiên bản 2">
        <div className="g-page-body">
          <div className="g-badge" aria-hidden="true">🔄</div>
          <h1 className="g-h1">Tiếp theo: phiên bản 2/2</h1>
          <p className="g-lead">
            Câu trả lời cho phiên bản 1 đã được gửi. Giờ bạn sẽ thử <b>một phiên bản Quỹ khác</b>: giao diện và tính năng
            có thể khác lúc nãy.
          </p>
          <div className="g-pair">
            <div className="g-pair-card">
              <span aria-hidden="true">🎒</span>
              <div><b>Bắt đầu lại từ đầu</b><br />Vẫn là bạn ngày 28/10, với 2 quỹ và mức lương như lúc nãy.</div>
            </div>
            <div className="g-pair-card">
              <span aria-hidden="true">{nextSc.emoji}</span>
              <div><b>Khoản lớn mới: {nextSc.expense}</b><br />Cần khoảng {vnd(SIM_GOAL_AMOUNT)} trước 31/01.</div>
            </div>
          </div>
          <p className="g-lead">
            Vẫn <b>{SIM_TOTAL_DAYS} nhiệm vụ</b> ở thanh trên cùng, rồi <b>{total} câu hỏi</b> như lúc nãy.
          </p>
        </div>
        <div className="g-page-foot">
          <button
            className="g-btn sun"
            onClick={() => { onFinishSim?.(); dispatch({ type: 'SIM_START_NEXT_RUN' }); onNextRun?.() }}
          >
            Bắt đầu phiên bản 2
          </button>
        </div>
      </div>
    )
  }

  // The end: thanks + a look back at what happened (answers are already sent)
  return (
    <div className="g g-page" role="dialog" aria-label="Cảm ơn">
      <div className="g-page-body">
        <div className="g-badge" aria-hidden="true">💛</div>
        <h1 className="g-h1">Cảm ơn bạn!</h1>
        <p className="g-lead">
          {twoRuns ? 'Bạn đã hoàn thành cả 2 phiên bản. ' : ''}Câu trả lời của bạn đã được gửi. Bạn có thể đóng trang này.
        </p>
        <Recap state={state} sc={sc} twoRuns={twoRuns} />
      </div>
      <div className="g-page-foot">
        <button
          className="g-link"
          onClick={() => { onFinishSim?.(); dispatch({ type: 'RESET', simActive: true, runOrder: 1, clearPid: true }); onNextRun?.() }}
        >
          Người thử tiếp theo trên máy này ›
        </button>
      </div>
    </div>
  )
}

const ROLE_NAME = (state) => {
  const { spend, goal, savings } = simFunds(state)
  return { goal: goal?.name || 'Quỹ bạn tạo', spend: spend?.name || 'Chi tiêu tháng', savings: savings?.name || 'Mua laptop', wallet: 'Ví MoMo', other: 'Quỹ khác' }
}

// What happened in the tester's three months, in the story's own numbers. No score and no advice.
function Recap({ state, sc, twoRuns }) {
  const sim = state.sim
  const { goal, savings } = simFunds(state)
  const names = ROLE_NAME(state)
  const duePays = (sim.payments || []).filter((p) => p.day === SIM_TOTAL_DAYS)
  const duePaid = duePays.reduce((t, p) => t + p.amount, 0)
  const byRole = {}
  duePays.forEach((p) => { byRole[p.role] = (byRole[p.role] || 0) + p.amount })
  const sources = ['goal', 'spend', 'savings', 'wallet', 'other'].filter((r) => byRole[r]).map((r) => `${names[r]} ${vnd(byRole[r])}`)
  const goalAtDue = sim.dueStart?.goal || 0
  const goalPct = Math.min(100, Math.round((goalAtDue / SIM_GOAL_AMOUNT) * 100))
  const savingsStart = SIM_SEED_QUYS.find((q) => q.key === 'savings').balance
  const savingsNow = savings?.balance || 0
  const borrowed = (sim.living || []).reduce((t, l) => t + (l.short || 0), 0)
  const debt = sim.debt || 0

  return (
    <>
      <div className="g-label">{twoRuns ? 'Nhìn lại 3 tháng vừa rồi của bạn' : 'Nhìn lại 3 tháng của bạn'}</div>
      <div className="g-recap">
        <div className="g-tile">
          <div className="g-tile-h"><span aria-hidden="true">{sc.emoji}</span>{sc.expense}</div>
          <div className="g-tile-v">{vnd(duePaid)} <small>đã chi · <span className="g-nw">dự tính {vnd(SIM_GOAL_AMOUNT)}</span></small></div>
          {sources.length > 0 && <div className="g-tile-s">Trả từ: {sources.join(' · ')}</div>}
        </div>
        <div className="g-tile">
          <div className="g-tile-h"><span aria-hidden="true">{goal?.goal?.emoji || '🎯'}</span>Quỹ {names.goal} vào ngày 30/01</div>
          <div className="g-tile-v">{vnd(goalAtDue)} <small>/ {vnd(SIM_GOAL_AMOUNT)}</small></div>
          <div className="g-meter-bar"><i style={{ width: `${goalPct}%` }} /></div>
        </div>
        <div className="g-tile">
          <div className="g-tile-h"><span aria-hidden="true">{savings?.goal?.emoji || '💻'}</span>Quỹ {names.savings}</div>
          <div className="g-tile-v">{vnd(savingsNow)} <small>· lúc đầu {vnd(savingsStart)}</small></div>
        </div>
        <div className="g-tile">
          <div className="g-tile-h"><span aria-hidden="true">🤝</span>Vay bạn bè để ăn ở, đi lại</div>
          <div className="g-tile-v">{borrowed > 0 ? vnd(borrowed) : 'Không phải vay'}{borrowed > 0 && <small> {debt > 0 ? `· còn nợ ${vnd(debt)}` : '· đã trả hết'}</small>}</div>
        </div>
      </div>
    </>
  )
}
