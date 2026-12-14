import React, { useState } from 'react'
import { useStore, LOCKED_VARIANT } from '../lib/store.jsx'
import { SURVEY_QUESTIONS, SURVEY_COMMENT, SIM_TOTAL_DAYS, SIM_GOAL_AMOUNT, getSimScript, scriptForRun, simFunds } from '../lib/sim.js'
import { vnd } from '../lib/format.js'

// After the final task: congratulations → 7 questions (1–10, one per screen) + optional comment → "Gửi" → thank-you.
// Answers are stored on state.sim.survey and sent with the session (columns rateTaskSupport … surveyComment).
export function SimSurvey({ onFinishSim, onNextRun }) {
  const { state, dispatch } = useStore()
  const sim = state.sim
  const done = !!sim.survey?.submittedAt
  const [page, setPage] = useState(done ? 'thanks' : 'congrats') // congrats | q0..q4 | comment | thanks
  const [answers, setAnswers] = useState({})
  const [comment, setComment] = useState('')

  const { spend: spendQuy, goal: goalQuy, savings: savingsQuy } = simFunds(state)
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

  if (page === 'congrats') {
    return (
      <div className="intro intro-center" role="dialog" aria-label="Hoàn thành thử thách">
        <div className="intro-body">
          <div className="intro-emoji big" aria-hidden="true">🎉</div>
          <h1 className="intro-h1">{twoRuns ? `Xong phiên bản ${run}/2!` : 'Chúc mừng bạn!'}</h1>
          <p className="intro-p">
            Bạn đã đi hết <b>3 tháng trước {sc.expense} ({SIM_TOTAL_DAYS} nhiệm vụ)</b>{twoRuns ? <> với phiên bản {run}</> : ''}. Cảm ơn bạn rất nhiều!
          </p>
          <div className="intro-cards">
            <div className="intro-card">
              <span className="intro-card-ico" aria-hidden="true">💳</span>
              <div><b>{spendQuy?.name || 'Chi tiêu tháng'}</b><br />Còn {vnd(spendQuy?.balance || 0)}</div>
            </div>
            <div className="intro-card">
              <span className="intro-card-ico" aria-hidden="true">{savingsQuy?.goal?.emoji || '💻'}</span>
              <div><b>{savingsQuy?.name || 'Tiết kiệm'}</b><br />Còn {vnd(savingsQuy?.balance || 0)}</div>
            </div>
            {goalQuy && (
              <div className="intro-card">
                <span className="intro-card-ico" aria-hidden="true">{goalQuy.goal?.emoji || '🎯'}</span>
                <div><b>{goalQuy.name}</b><br />Còn {vnd(goalQuy.balance || 0)}</div>
              </div>
            )}
          </div>
          <p className="intro-p">
            {twoRuns
              ? <>Tiếp theo: <b>{total} câu hỏi ngắn</b> chỉ về <b>phiên bản bạn vừa dùng</b>. Mỗi câu bạn chấm từ 1 đến 10. Mất khoảng 1 phút.</>
              : <>Bước cuối: <b>{total} câu hỏi ngắn</b> về trải nghiệm của bạn. Mỗi câu bạn chấm từ 1 đến 10. Mất khoảng 1 phút.</>}
          </p>
        </div>
        <div className="intro-foot">
          <button className="intro-btn" onClick={() => { dispatch({ type: 'LOG', name: 'survey_open' }); setPage('q0') }}>Trả lời câu hỏi</button>
        </div>
      </div>
    )
  }

  if (page.startsWith('q')) {
    const i = Number(page.slice(1))
    const q = SURVEY_QUESTIONS[i]
    const val = answers[q.key]
    return (
      <div className="intro" role="dialog" aria-label={`Câu hỏi ${i + 1}/${total}`}>
        <div className="intro-top">
          <div className="intro-dots">
            {SURVEY_QUESTIONS.map((x, k) => <span key={x.key} className={k <= i ? 'on' : ''} />)}
          </div>
          <button className="intro-back" onClick={() => setPage(i === 0 ? 'congrats' : `q${i - 1}`)}>‹ Quay lại</button>
        </div>
        <div className="intro-body" key={page}>
          <div className="survey-kicker">{twoRuns ? `PHIÊN BẢN ${run}/2 · ` : ''}CÂU {i + 1}/{total}</div>
          <h1 className="survey-q">{q.text}</h1>
          <div className="survey-scale" role="radiogroup" aria-label={q.text}>
            {Array.from({ length: 10 }, (_, k) => k + 1).map((n) => (
              <button
                key={n}
                role="radio"
                aria-checked={val === n}
                className={`survey-num ${val === n ? 'on' : ''}`}
                onClick={() => setAnswers((a) => ({ ...a, [q.key]: n }))}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="survey-anchors"><span>1 = {q.low}</span><span>10 = {q.high}</span></div>
        </div>
        <div className="intro-foot">
          <button className="intro-btn" disabled={!val} onClick={() => setPage(i + 1 < total ? `q${i + 1}` : 'comment')}>
            {val ? 'Tiếp tục' : 'Chọn một số từ 1 đến 10'}
          </button>
        </div>
      </div>
    )
  }

  if (page === 'comment') {
    return (
      <div className="intro" role="dialog" aria-label="Góp ý thêm">
        <div className="intro-top">
          <div className="intro-dots">{SURVEY_QUESTIONS.map((x) => <span key={x.key} className="on" />)}</div>
          <button className="intro-back" onClick={() => setPage(`q${total - 1}`)}>‹ Quay lại</button>
        </div>
        <div className="intro-body">
          <div className="survey-kicker">GÓP Ý THÊM</div>
          <h1 className="survey-q">{SURVEY_COMMENT}</h1>
          <textarea
            className="survey-text"
            rows={5}
            maxLength={1000}
            placeholder="Viết vài dòng nếu bạn muốn…"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        </div>
        <div className="intro-foot">
          <button className="intro-btn" onClick={submit}>Gửi câu trả lời</button>
        </div>
      </div>
    )
  }

  // After the first of two versions: move on to the second one (no closing).
  if (canPairNext) {
    return (
      <div className="intro intro-center" role="dialog" aria-label="Sang phiên bản 2">
        <div className="intro-body">
          <div className="intro-emoji big" aria-hidden="true">🔄</div>
          <h1 className="intro-h1">Tiếp theo: phiên bản 2/2</h1>
          <p className="intro-p">
            Câu trả lời cho phiên bản 1 đã được gửi. Giờ bạn sẽ thử <b>một phiên bản Quỹ khác</b>: giao diện và tính năng
            có thể khác lúc nãy.
          </p>
          <div className="intro-cards">
            <div className="intro-card">
              <span className="intro-card-ico" aria-hidden="true">💰</span>
              <div><b>Bắt đầu lại từ đầu</b><br />Vẫn là bạn 3 tháng trước, với 2 quỹ và mức lương như lúc nãy.</div>
            </div>
            <div className="intro-card">
              <span className="intro-card-ico" aria-hidden="true">🎯</span>
              <div><b>Khoản lớn mới: {nextSc.expense}</b><br />Cần khoảng {vnd(SIM_GOAL_AMOUNT)} trước 31/01.</div>
            </div>
          </div>
          <p className="intro-p">
            Vẫn <b>{SIM_TOTAL_DAYS} nhiệm vụ</b> ở thanh đen trên cùng, rồi <b>{total} câu hỏi</b> như lúc nãy.
          </p>
        </div>
        <div className="intro-foot">
          <button
            className="intro-btn"
            onClick={() => { onFinishSim?.(); dispatch({ type: 'SIM_START_NEXT_RUN' }); onNextRun?.() }}
          >
            Bắt đầu phiên bản 2
          </button>
        </div>
      </div>
    )
  }

  // thanks
  return (
    <div className="intro intro-center" role="dialog" aria-label="Cảm ơn">
      <div className="intro-body">
        <div className="intro-emoji big" aria-hidden="true">💖</div>
        <h1 className="intro-h1">Cảm ơn bạn!</h1>
        <p className="intro-p">
          {twoRuns ? 'Bạn đã hoàn thành cả 2 phiên bản. ' : ''}Câu trả lời của bạn đã được gửi. Chúng mình rất trân trọng
          thời gian của bạn.
        </p>
        <p className="intro-p">Bạn có thể đóng trang này.</p>
      </div>
      <div className="intro-foot">
        <button
          className="intro-link"
          onClick={() => { onFinishSim?.(); dispatch({ type: 'RESET', simActive: true, runOrder: 1, clearPid: true }); onNextRun?.() }}
        >
          Người thử tiếp theo trên máy này ›
        </button>
      </div>
    </div>
  )
}
