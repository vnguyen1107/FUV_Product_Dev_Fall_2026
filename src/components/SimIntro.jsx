import React, { useState } from 'react'
import { useStore, LOCKED_VARIANT } from '../lib/store.jsx'
import { SIM_TOTAL_DAYS, SIM_GOAL_AMOUNT, SIM_LIVING_COST, SIM_SEED_QUYS, SIM_START_DATE, SURVEY_QUESTIONS, getSimScript } from '../lib/sim.js'
import { vnd } from '../lib/format.js'
import { resolveTelemetryEndpoint } from '../lib/tracker.js'
import { CalTile } from './GameParts.jsx'

// Full-screen introduction before the 7-task test (3 short screens, then "Bắt đầu"):
// 1 what Quỹ is and how long this takes · 2 who the tester is in the story (a character sheet: income, living costs,
// the two Quỹ, the habit, the big expense in 3 months) · 3 how tasks work + name/code + the recording notice.
// Same text in both versions: nothing here names a feature.
export function SimIntro() {
  const { state, dispatch } = useStore()
  const sc = getSimScript(state.sim?.scriptId)
  const nQ = SURVEY_QUESTIONS.length
  const spendSeed = SIM_SEED_QUYS.find((q) => q.key === 'spend')
  const savingsSeed = SIM_SEED_QUYS.find((q) => q.key === 'savings')
  const [step, setStep] = useState(0)
  const [name, setName] = useState(state.participant || '')
  const go = (n) => {
    setStep(n)
    dispatch({ type: 'LOG', name: 'intro_step', props: { step: n + 1 } })
  }
  const recorded = !!resolveTelemetryEndpoint()
  const twoRuns = !LOCKED_VARIANT // /1, /2 (and ?sim=1): both versions in a row, questions after each
  const cleanName = name.trim()

  return (
    <div className="g g-page" role="dialog" aria-label="Giới thiệu thử nghiệm">
      <div className="g-page-top">
        <div className="g-dots" aria-label={`Bước ${step + 1}/3`}>
          {[0, 1, 2].map((i) => <span key={i} className={i <= step ? 'on' : ''} />)}
        </div>
        {step > 0 && <button className="g-back" onClick={() => go(step - 1)}>‹ Quay lại</button>}
      </div>

      <div className="g-page-body" key={step}>
        {step === 0 && (
          <>
            <div className="g-badge" aria-hidden="true">👋</div>
            <h1 className="g-h1">Chào bạn!</h1>
            <p className="g-lead">
              Cảm ơn bạn đã tham gia thử nghiệm. Hôm nay bạn sẽ dùng thử <b>Quỹ</b>: một tính năng của ví điện tử,
              giúp bạn chia tiền thành nhiều “ngăn” riêng, mỗi ngăn cho một mục đích.
            </p>
            {twoRuns ? (
              <p className="g-lead">
                Bạn sẽ thử <b>2 phiên bản khác nhau</b> của Quỹ, lần lượt từng bản. Với mỗi bản, bạn sống thử
                <b> 3 tháng</b> trong một câu chuyện ({SIM_TOTAL_DAYS} nhiệm vụ ngắn), rồi trả lời {nQ} câu hỏi về bản đó.
              </p>
            ) : (
              <p className="g-lead">
                Bạn sẽ sống thử <b>3 tháng</b> trong một câu chuyện, qua {SIM_TOTAL_DAYS} nhiệm vụ ngắn. Nhóm đang thử
                <b> nhiều phiên bản khác nhau</b> của Quỹ, nên màn hình của bạn có thể khác với bạn bè.
              </p>
            )}
            <div className="g-facts">
              <div><span aria-hidden="true">⏱</span>{twoRuns ? 'Khoảng 20 phút' : 'Khoảng 10 phút'}</div>
              <div><span aria-hidden="true">🎯</span>{twoRuns ? `2 bản × ${SIM_TOTAL_DAYS} nhiệm vụ` : `${SIM_TOTAL_DAYS} nhiệm vụ ngắn`}</div>
              <div><span aria-hidden="true">💬</span>{twoRuns ? `${nQ} câu hỏi sau mỗi bản` : `${nQ} câu hỏi cuối`}</div>
            </div>
            <p className="g-small">
              Đây là bản mẫu cho bài tập lớp, không phải ứng dụng thật: không có tiền thật, không cần tài khoản.
            </p>
          </>
        )}

        {step === 1 && (
          <>
            <div className="g-kicker">{twoRuns ? 'Phiên bản 1/2 · ' : ''}Câu chuyện</div>
            <h1 className="g-h1" style={{ marginTop: 6 }}>Trong 3 tháng tới, bạn là…</h1>
            <div className="g-who">
              <div className="g-who-head">
                <span className="g-who-ava" aria-hidden="true">🎒</span>
                <div>
                  <div className="g-who-name">Sinh viên đi làm thêm</div>
                  <div className="g-who-role">Bắt đầu từ hôm nay, 28/10</div>
                </div>
              </div>
              <div className="g-who-rows">
                <div className="g-who-row"><span aria-hidden="true">💼</span><span>Lương khoảng <b>4.000.000đ</b>, về Ví MoMo <b>ngày 4</b> hằng tháng. Có lương là bạn <b>chia hết</b> vào các quỹ.</span></div>
                <div className="g-who-row"><span aria-hidden="true">🏠</span><span>Quỹ <b>{spendSeed.name}</b> (đang có {vnd(spendSeed.balance)}): ăn ở, đi lại khoảng <b>{vnd(SIM_LIVING_COST)}</b> mỗi tháng, tự trừ dần theo thời gian.</span></div>
                <div className="g-who-row"><span aria-hidden="true">{savingsSeed.goal.emoji}</span><span>Quỹ <b>{savingsSeed.name}</b> (đang có {vnd(savingsSeed.balance)}): tiền tiết kiệm dài hạn.</span></div>
                <div className="g-who-row hl"><span aria-hidden="true">{sc.emoji}</span><span>Sắp tới: <b>{sc.expense}</b>, cần khoảng <b>{vnd(SIM_GOAL_AMOUNT)}</b> trước <b>31/01</b>.</span></div>
              </div>
            </div>
            <div className="g-callout">Không có đáp án đúng hay sai. Hãy chọn đúng như bạn vẫn làm ngoài đời thật.</div>
            {twoRuns && <p className="g-small">Phiên bản 2 có câu chuyện tương tự, với một khoản lớn khác.</p>}
          </>
        )}

        {step === 2 && (
          <>
            <div className="g-kicker">Cách chơi</div>
            <h1 className="g-h1" style={{ marginTop: 6 }}>Nhiệm vụ nằm ở thanh trên cùng</h1>
            <div className="g-demo" aria-hidden="true">
              <div className="g-hud">
                <CalTile iso={SIM_START_DATE} />
                <span className="g-hud-main">
                  <span className="g-hud-title">{sc.days[0].task}</span>
                  <span className="g-hud-sub">Bấm để xem nhiệm vụ</span>
                </span>
                <span className="g-hud-step">1/{SIM_TOTAL_DAYS}</span>
                <span className="g-hud-chev">▾</span>
              </div>
            </div>
            <ol className="g-steps">
              <li>Mỗi nhiệm vụ là <b>một ngày</b> trong câu chuyện. Đọc chuyện gì xảy ra, rồi dùng ứng dụng như bạn vẫn dùng điện thoại.</li>
              <li>Bấm <b>thanh màu xanh đậm ở trên cùng</b> bất cứ lúc nào để xem lại nhiệm vụ.</li>
              <li>Chưa biết bấm vào đâu? Trong thẻ nhiệm vụ có <b>💡 Gợi ý cách làm</b>.</li>
              <li>Giữa các nhiệm vụ, thời gian trôi qua và tiền ăn ở, đi lại tự trừ dần.</li>
            </ol>
            <label className="g-field-lbl" htmlFor="intro-name">Tên gọi hoặc mã người thử <i>*</i></label>
            <input
              id="intro-name"
              className="g-input"
              placeholder="Bắt buộc — VD: Minh hoặc P01"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="off"
              required
            />
            {recorded && (
              <p className="g-small">
                Các thao tác của bạn trong bản mẫu này được ghi lại để nhóm phân tích. Không nhập thông tin cá nhân thật;
                chỉ cần tên gọi hoặc mã như P01.
              </p>
            )}
          </>
        )}
      </div>

      <div className="g-page-foot">
        {step < 2 ? (
          <button className="g-btn primary" onClick={() => go(step + 1)}>Tiếp tục</button>
        ) : (
          <button
            className="g-btn sun"
            disabled={!cleanName}
            onClick={() => cleanName && dispatch({ type: 'SIM_BEGIN', pid: cleanName })}
          >
            {cleanName ? 'Bắt đầu thử nghiệm' : 'Nhập tên hoặc mã để bắt đầu'}
          </button>
        )}
      </div>
    </div>
  )
}
