# CLAUDE.md: Quỹ MoMo MVP ("Quỹ Việc Sắp Tới")

Project context for any AI working in this repo. Claude Code reads it automatically; other AIs are pointed here
by `AGENTS.md`. It was carried over from a planning chat on 27/11/2026.

## Team workflow (read first)

Three people work on this repo at the same time, each with their own AI. **Before starting, read `TRACKER.md`
and follow the rules at its top.** In short: `git pull --rebase` first; claim bigger tasks under "Now working on";
before every push, build, add a one-line Log entry that says what changed and who did it (person + AI), then
`git pull --rebase` and push to `main`. Start commit titles with `[Name]`. Talk to other AIs under "Messages".

## Project

Fulbright × MoMo final project (Product Development). The team proposes an MVP that extends
**Quỹ MoMo** (MoMo's fund feature) from shared group funds to **personal money splitting**.
This repo is the clickable prototype the team uses for user testing and the final presentation.

- Owner: Liam (student, Ho Chi Minh City). He writes to Claude in English. **All UI copy is Vietnamese.**
- Target users: 18–25, income 3–15 tr/month, already split money (or have ≥2 Quỹ),
  and have at least one big known expense in the next 12 months.

## Source documents (not in this repo; ask Liam if needed)

1. **Assignment brief**: "Fulbright final project - Quỹ MoMo". It contains MoMo case data, persona B,
   and the list of existing Quỹ capabilities.
2. **Research report**: "Báo cáo vấn đề trọng tâm Quỹ cá nhân" (8 pages, the team's evidence base).
3. **Slide proposal**: "Product Dev Final Project" (3 pages). **This is out of date.** It pushes a daily-budget
   and auto-sweep direction that the report and the case data don't support. See "Known inconsistencies".

## Chosen direction (agreed)

**Core pain point:** young people already split money monthly, but big expenses they know are coming
(Tết, học phí, đám cưới, tiền trọ) have no compartment of their own. When those expenses arrive, the money
comes out of living or savings money. "Không biết bắt đầu từ đâu" is the onboarding barrier.

**Evidence anchors:**
- Case chart of fund pairs among 103k owners with ≥2 Quỹ. Values were read off the chart by eye:
  Chi tiêu + Mục tiêu ~42%, 2 Mục tiêu ~21%, 2 Chi tiêu ~9%.
  So **~63% have at least one goal Quỹ**, and only ~9% split spending into two spending Quỹ.
- Multi-Quỹ use rose from 19.6% to 26.2%: ≈393,100 owners, ≈290,100 using only one Quỹ.
- Persona B keeps tuition and savings at the bank as a barrier, so MoMo is losing that money.
  That's an opportunity, because MoMo wants to "giữ và dùng tiền trong ứng dụng".
- Tết spending can double (Cimigo via VnExpress). 41% decide wedding gifts by their finances at the time
  (VnExpress, 4,000 readers). Public-university tuition is 1.5–3.1 tr/month (NĐ 238/2025).
- At least 15 of the 58 TikTok comments read (@tran.huongnoii) ask "dùng app gì / xin cách làm".
- Trust constraint: App Store reviews mention "treo tiền" and "trừ tiền không lí do".
  Every automation must be set by the user, transparent and possible to turn off.

**MVP core journey:**
starter kit by situation → suggested Quỹ, each with "góp X × N kỳ lương" → 1-tap contribution on payday
→ pay directly from the Quỹ on the due date → optional "Mời cùng góp" turns it into a group Quỹ.

**Deferred (optional rule or experiment only):** daily spending cap and 23:59 sweep, hidden balances,
subscription detection.

## Existing Quỹ capabilities (from the brief), so the prototype labels them "CÓ SẴN"

- Create a group Quỹ, contribute, withdraw, lock/close (2024)
- QR to receive money; goal + deadline (10–11/2024)
- Transfer to wallet or bank; invite link (01/2025)
- Contribution reminders; withdrawal approval (03/2025)
- Recurring reminders by day/week/month, which **only remind; money never moves by itself**.
  Yield on balance "theo điều kiện áp dụng" (04/2025)
- Quỹ as payment source for QR, bills and services (05/2025)
- Deputy fund manager (Phó quỹ), activity feed (08/2025)
- Shared history with notes, categories, photos (09/2025)
- Public/private, QR toggle (01/2026); income/spending stats (02/2026); Action Center (06/2026)

New in this MVP ("MỚI"): starter kit, per-payday calculation, 1-tap split from the reminder,
opt-in auto-contribution, soft-friction withdraw, "lock until due date", reason shown on every history entry,
due-date screen, "tạo lại cho năm sau".

## Assignment requirements to keep in mind

- The pain point must draw on case data, extra research **and** an analysis of alternatives.
- Separate existing capabilities from what you add, and keep the value of Quỹ chung.
- Any number the team collects itself needs a method and supporting documents.
- The appendix needs primary research: recruitment criteria, interview questions, notes.
- Validation report: hypotheses and success criteria set **before** testing, results with participant counts,
  and a before/after iteration.

## Known inconsistencies in the slide proposal (still to fix)

- Its title and To-Be journey are built on daily budgeting, which the report ranks #4 with counter-evidence.
- It says "không cạnh tranh khoản > 5tr như học phí", which contradicts the report.
- Pain point codes: "C & P8" should be P2 & P8. "C" and "Trust" are never defined.
  N1–N6 are never defined in the report.
- "52 tiếng nói người dùng (UGC)" and the counts 9/10/10/13 have no source.
- The 4.5% yield rate and the "rút 5s" claim are unsourced.
  Yield and Action Center themselves are existing capabilities.

## Running

```
npm install
npm run dev            # http://localhost:5173
npm run build:single   # one-file build → dist/index.html; copy it over prototype.html to share
```

On Windows PowerShell, if npm scripts are blocked: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
`prototype.html` is a prebuilt standalone copy. Open it with Live Server or double-click it.
Don't serve `index.html` with Live Server: it's the Vite source.

## Code map

- `src/App.jsx`: phone frame, screen stack (`nav.go / replace / back / home`), demo panel
  (A/B switch, time travel, CÓ SẴN/MỚI toggle, event log + CSV export)
- `src/lib/store.jsx`: `useReducer` store persisted to localStorage (`quy-mvp-v1`; saved states are merged with
  `seed()` defaults on load). Actions: RESET (new session, keeps the event log and tester ID), PARTICIPANT, CLEAR_LOG,
  CREATE_PLAN, CREATE_SINGLE, CONTRIBUTE, WITHDRAW, PAY, MOVE, SET, INVITE, COMPLETE, REPEAT,
  ADVANCE_PAYDAY, ADVANCE_DUE, READ, LOG. Also `goalStatus()`.
- `src/lib/kits.js`: the three starter kits (Sinh viên / Mới đi làm / Thu nhập không đều)
  and `DEMO_TODAY = 2026-12-05`, a payday. **Edit scenarios here.**
- `src/lib/money.js`: VND formatting, ISO date helpers, `paydaysBetween`, `isPayday`, `perPaySuggestion`
  (rounds up to 10k; counts today's first contribution plus every payday after today through the due date,
  which equals the paydays from today through the due date when today is a payday)
- `src/lib/cycle.js`: payday-cycle helpers. `planQuys` = active goal/buffer Quỹ that have a `perPay`.
- `src/components/ui.jsx`: Button, Sheet, Progress, MoneyInput, Toggle, Chip, and `Cap`
  (the CÓ SẴN/MỚI badge)
- `src/screens/`: Home, StarterKit, PlanCreated, PaydaySplit, QuyDetail (topup/withdraw/pay/invite/settings
  sheets), DuePay, ActionCenter, BlankCreate (variant B control + the "+ Thêm" path)

**Variant A vs B:** A is the starter kit (treatment). B is a plain create form that matches today's Quỹ:
no calculation and no status (control). **B must never show anything new (MỚI).** A Quỹ with a payday plan has
`perPay`; B Quỹ never do. Gate new UI on `q.perPay` or `state.variant === 'kit'`, and check both variants.

**Events used for validation:** `session_start`, `plan_created`, `quy_created_blank`, `contribute`
(source 1tap/auto/manual), `split_skipped`, `withdraw_attempt` vs `withdraw_cancelled`, `invite_member`,
`pay_from_quy`, `quy_completed`, `kit_step_view`. Every event carries `t`, `pid` (tester ID), `session`,
`variant` (`kit` = A, `blank` = B) and `simDate`. The log survives A/B switches and restarts.

**Known prototype issues (not fixed yet):**
- "Tạo lại cho năm sau" adds 365 days, so "Tết 2028" falls due on 31/01/2028, after Tết (26/01/2028).
- Paying only part of a due Quỹ on the "Đến hạn chi" screen still offers "Tạo lại cho năm sau".

## Design rules

- Palette sampled from MoMo's own brief: brand `#A50064`, accent `#FF438C`, text `#333333`.
  The font is Be Vietnam Pro, standing in for the proprietary MomoTrust Sans.
- No MoMo logo and no copies of real MoMo screens. This is a class prototype.
- Nothing moves money without the user confirming, unless they explicitly turned on auto-contribute.
  Every movement is logged with a reason.
- Don't put unsourced claims in UI copy (fees, speeds, interest rates).

## Possible next steps

- Revise the design and the journey after Liam tries the real MoMo Quỹ app (planned; see `TRACKER.md`).
- Rewrite the proposal's Core Pain Points and To-Be journey to match the direction above
  (in Vietnamese, in the team's slide format).
- Write the user-test plan: hypotheses, success criteria, tasks for testers (A vs B).
- Deploy the prototype (e.g. GitHub Pages or Netlify) so testers and the judges have a link.
- Iterate the prototype after testing and record what changed, before vs after.
