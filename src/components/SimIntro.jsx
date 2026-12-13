import React, { useState } from 'react'
import { useStore, LOCKED_VARIANT } from '../lib/store.jsx'
import { SIM_START_WALLET, SIM_CYCLE_TARGET, SIM_TOTAL_DAYS, getSimScript, scriptForVariant } from '../lib/sim.js'
import { vnd } from '../lib/format.js'
import { resolveTelemetryEndpoint } from '../lib/tracker.js'

// Full-screen introduction before the 7-task weekly test (3 short screens, then "Bắt đầu").
// Testers see what Quỹ is, their 1.000.000đ weekly salary + 400k weekly streak target, and must enter a name/code to begin.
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
  const cleanName = name.trim()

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
                1 tuần ({SIM_TOTAL_DAYS} nhiệm vụ) rồi trả lời 5 câu hỏi ngắn về bản đó.
              </p>
            ) : (
              <p className="intro-p">
                Nhóm đang thử <b>nhiều phiên bản khác nhau</b> của Quỹ. Mỗi người được dùng một phiên bản, nên màn hình của
                bạn có thể khác với bạn bè.
              </p>
            )}
            <div className="intro-facts">
              <div><span aria-hidden="true">⏱</span>{twoRuns ? 'Khoảng 10–15 phút' : 'Khoảng 5–7 phút'}</div>
              <div><span aria-hidden="true">🎯</span>{twoRuns ? `2 bản × ${SIM_TOTAL_DAYS} nhiệm vụ` : `${SIM_TOTAL_DAYS} nhiệm vụ ngắn`}</div>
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
            <h1 className="intro-h1">{twoRuns ? 'Phiên bản 1: Thử thách 1 tuần' : 'Thử thách 1 tuần'}</h1>
            <p className="intro-p">
              Đầu tuần bạn vừa nhận lương <b>{vnd(SIM_START_WALLET)}</b> trong Ví MoMo — dùng cho cả 7 ngày, không có thêm thu nhập.
              Bạn sẽ chia số tiền này vào 2 quỹ:
            </p>
            <div className="intro-cards">
              <div className="intro-card">
                <span className="intro-card-ico" aria-hidden="true">💳</span>
                <div><b>Quỹ Chi tiêu &amp; Dự phòng</b><br />Cho ăn uống, mua sắm và các khoản phát sinh trong tuần.</div>
              </div>
              <div className="intro-card">
                <span className="intro-card-ico" aria-hidden="true">{sc.goalEmoji}</span>
                <div><b>Quỹ {sc.goalFundName}</b><br />Mục tiêu {vnd(sc.goalAmount)} · Góp đủ <b>{vnd(SIM_CYCLE_TARGET)}/tuần</b> để tăng chuỗi tiết kiệm từ <b>6 lên 7 tuần 🔥</b>.</div>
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
              <span className="intro-demo-tag">NHIỆM VỤ 1/{SIM_TOTAL_DAYS}</span>
              <span className="intro-demo-title">{sc.days[0]?.task || 'Mua đồ đi tiệc'}</span>
              <span className="intro-demo-cta">Bấm để xem ▾</span>
            </div>
            <ol className="intro-steps">
              <li>Nhiệm vụ của mỗi ngày nằm trong <b>thanh đen ở trên cùng</b> màn hình, như hình trên.</li>
              <li>Đọc nhiệm vụ, rồi chọn và thanh toán như bạn vẫn dùng điện thoại.</li>
              <li>Làm xong, bạn tự động sang nhiệm vụ tiếp theo.</li>
              <li>Lỡ đóng nhiệm vụ? Bấm vào thanh đen trên cùng để mở lại.</li>
            </ol>
            <label className="intro-lbl" htmlFor="intro-name">Tên gọi hoặc mã người thử <span className="lba-red">*</span></label>
            <input
              id="intro-name"
              className="intro-input"
              placeholder="Bắt buộc — VD: Minh hoặc P01"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="off"
              required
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
          <button
            className="intro-btn"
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
