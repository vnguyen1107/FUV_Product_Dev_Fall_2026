import React, { useState } from 'react'
import { useStore, LOCKED_VARIANT } from '../lib/store.jsx'
import { SIM_START_WALLET, getSimScript, scriptForVariant } from '../lib/sim.js'
import { vnd } from '../lib/format.js'
import { resolveTelemetryEndpoint } from '../lib/tracker.js'

// Full-screen introduction before the 7-day test (3 short screens, then "Bắt đầu").
// Testers see what Quỹ is, what the challenge is and how tasks work before they see the app.
// The wording is the same in both versions, apart from the savings goal's name (the two scripts differ).
export function SimIntro() {
  const { state, dispatch } = useStore()
  const sc = getSimScript(scriptForVariant(state.variant))
  const [step, setStep] = useState(0)
  const [name, setName] = useState(state.participant || '')
  const go = (n) => {
    setStep(n)
    dispatch({ type: 'LOG', name: 'intro_step', props: { step: n + 1 } })
  }
  const recorded = !!resolveTelemetryEndpoint()
  const twoRuns = !LOCKED_VARIANT // /1, /2 (and ?sim=1): both versions in a row, questions after each

  return (
    <div className="intro" role="dialog" aria-label="Giới thiệu thử nghiệm">
      <div className="intro-top">
        <div className="intro-dots" aria-label={`Bước ${step + 1}/3`}>
          {[0, 1, 2].map((i) => <span key={i} className={i <= step ? 'on' : ''} />)}
        </div>
        {step > 0 && <button className="intro-back" onClick={() => go(step - 1)}>‹ Quay lại</button>}
      </div>

      <div className="intro-body" key={step}>
        {step === 0 && (
          <>
            <div className="intro-emoji" aria-hidden="true">👋</div>
            <h1 className="intro-h1">Chào bạn!</h1>
            <p className="intro-p">
              Cảm ơn bạn đã tham gia thử nghiệm. Hôm nay bạn sẽ dùng thử <b>Quỹ</b>: một tính năng của ví điện tử,
              giúp bạn chia tiền thành nhiều "ngăn" riêng, mỗi ngăn cho một mục đích.
            </p>
            {twoRuns ? (
              <p className="intro-p">
                Bạn sẽ thử <b>2 phiên bản khác nhau</b> của Quỹ, lần lượt từng bản. Với mỗi bản, bạn làm một thử thách
                7 ngày rồi trả lời 5 câu hỏi ngắn về bản đó.
              </p>
            ) : (
              <p className="intro-p">
                Nhóm đang thử <b>nhiều phiên bản khác nhau</b> của Quỹ. Mỗi người được dùng một phiên bản, nên màn hình của
                bạn có thể khác với bạn bè.
              </p>
            )}
            <div className="intro-facts">
              <div><span aria-hidden="true">⏱</span>{twoRuns ? 'Khoảng 20 phút' : 'Khoảng 10 phút'}</div>
              <div><span aria-hidden="true">🎯</span>{twoRuns ? '2 bản × 7 nhiệm vụ' : '7 nhiệm vụ ngắn'}</div>
              <div><span aria-hidden="true">💬</span>{twoRuns ? '5 câu hỏi sau mỗi bản' : '5 câu hỏi cuối'}</div>
            </div>
            <p className="intro-small">
              Đây là bản mẫu cho bài tập lớp, không phải ứng dụng thật: không có tiền thật, không cần tài khoản.
            </p>
          </>
        )}

        {step === 1 && (
          <>
            <div className="intro-emoji" aria-hidden="true">📅</div>
            <h1 className="intro-h1">{twoRuns ? 'Phiên bản 1: Thử thách 7 ngày' : 'Thử thách 7 ngày'}</h1>
            <p className="intro-p">
              Bạn sẽ sống một tuần giả lập. Mỗi ngày có một tình huống chi tiêu, giống như ngoài đời.
            </p>
            <div className="intro-cards">
              <div className="intro-card">
                <span className="intro-card-ico" aria-hidden="true">💰</span>
                <div><b>Lương tuần: {vnd(SIM_START_WALLET)}</b><br />Dùng cho cả 7 ngày, không có thêm thu nhập.</div>
              </div>
              <div className="intro-card">
                <span className="intro-card-ico" aria-hidden="true">💳</span>
                <div><b>Quỹ Chi tiêu &amp; Dự phòng</b><br />Cho ăn uống, mua sắm và các khoản hằng ngày.</div>
              </div>
              <div className="intro-card">
                <span className="intro-card-ico" aria-hidden="true">{sc.goalEmoji}</span>
                <div><b>Quỹ {sc.goalFundName}</b><br />Tiết kiệm cho mục tiêu {vnd(sc.goalAmount)}: {sc.briefGoal}.</div>
              </div>
            </div>
            <p className="intro-p intro-strong">
              Không có đáp án đúng hay sai. Hãy chọn đúng như bạn vẫn làm ngoài đời thật.
            </p>
            {twoRuns && (
              <p className="intro-small">Phiên bản 2 có tình huống tương tự, với một mục tiêu tiết kiệm khác.</p>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <div className="intro-emoji" aria-hidden="true">🧭</div>
            <h1 className="intro-h1">Cách làm nhiệm vụ</h1>
            <div className="intro-demo" aria-hidden="true">
              <span className="intro-demo-tag">NHIỆM VỤ 1/7</span>
              <span className="intro-demo-title">Chia lương tuần vào 2 quỹ</span>
              <span className="intro-demo-cta">Bấm để xem ▾</span>
            </div>
            <ol className="intro-steps">
              <li>Nhiệm vụ của mỗi ngày nằm trong <b>thanh đen ở trên cùng</b> màn hình, như hình trên.</li>
              <li>Đọc nhiệm vụ, rồi làm trong ứng dụng như bạn vẫn dùng điện thoại.</li>
              <li>Làm xong, bạn tự động sang nhiệm vụ tiếp theo.</li>
              <li>Lỡ đóng nhiệm vụ? Bấm vào thanh đen trên cùng để mở lại.</li>
            </ol>
            <label className="intro-lbl" htmlFor="intro-name">Tên gọi hoặc mã người thử</label>
            <input
              id="intro-name"
              className="intro-input"
              placeholder="VD: Minh hoặc P01"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="off"
            />
            {recorded && (
              <p className="intro-small">
                Các thao tác của bạn trong bản mẫu này được ghi lại để nhóm phân tích. Không nhập thông tin cá nhân thật;
                chỉ cần tên gọi hoặc mã như P01.
              </p>
            )}
          </>
        )}
      </div>

      <div className="intro-foot">
        {step < 2 ? (
          <button className="intro-btn" onClick={() => go(step + 1)}>Tiếp tục</button>
        ) : (
          <button className="intro-btn" onClick={() => dispatch({ type: 'SIM_BEGIN', pid: name.trim() })}>Bắt đầu</button>
        )}
      </div>
    </div>
  )
}
