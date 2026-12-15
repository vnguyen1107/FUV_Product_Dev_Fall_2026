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

**`RESEARCH.md` is the in-repo summary**: problems, hypotheses P1–P8, sourced numbers, alternatives, ranking,
constraints, assumptions to validate, interview guide and references. Use it (and cite its sources) when writing slides or copy.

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
- Pain point codes: "C & P8" should be P2 & P8 (P2 = manual steps are tiring, P8 = losing motivation; see RESEARCH.md §3).
  "Trust" is never defined. N1–N6 are never defined in the report.
- "52 tiếng nói người dùng (UGC)" and the counts 9/10/10/13 have no source.
- The 4.5% yield rate and the "rút 5s" claim are unsourced.
  Yield and Action Center themselves are existing capabilities.

## Running

```
npm install
npm run dev            # http://localhost:5173
npm run build:all      # rebuilds prototype.html (A/B switch), prototype-momo-goc.html (B only), prototype-mvp.html (A only)
```

The locked builds set `__LOCK_VARIANT__` (see `vite.config.js`); `LOCKED_VARIANT` in `store.jsx` then fixes the variant,
ignores `?variant=`, hides the A/B switch and uses its own localStorage key. **Run `npm run build:all` before every push
that changes `src/`**, so all three files stay current.

On Windows PowerShell, if npm scripts are blocked: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
`prototype.html` is a prebuilt standalone copy. Open it with Live Server or double-click it.
Don't serve `index.html` with Live Server: it's the Vite source.

## Code map (current app: MoMo-look shell, since 02/12/2026)

The app in `src/` copies the **real MoMo Quỹ UI** from Liam's screenshots (02/12/2026), so testers can use the real
app and the prototype side by side. It is today's Quỹ (the control); new features get added on top.

- `src/App.jsx`: phone frame on desktop, full screen on phones (≤520px, no demo panel), screen stack
  (`nav.go / replace / back / home`), demo panel (tester ID, new session, event log + CSV).
- `src/lib/config.js`: demo user, starting wallet, seed Quỹ, suggestion chips. **Edit scenarios here.**
- `src/lib/store.jsx`: `useReducer` store in localStorage (`quy-momo-ui-v1`). Actions: RESET, PARTICIPANT, CLEAR_LOG,
  LOG, TOAST, DISMISS, STAR, CREATE_QUY, SET_GOAL, GOP, RUT, LIKE. `notYet(dispatch, feature)` = toast + log for
  things the prototype doesn't simulate.
- `src/lib/format.js`: `vnd`, `shortVN` ("100 triệu"), dates, `ago` ("vài giây trước").
- `src/components/ui.jsx`: Header (back circle + "hỗ trợ | home" pill), Sheet, Field (label on the border + counter),
  Chip, Btn, Keypad (iOS number pad), BottomNav (with the raised scan button), Toast.
- `src/components/art.jsx`: **original** placeholder art (fund backgrounds, figures, jar), MoneyBadge, Avatar.
- `src/screens/`: QuyHome, CreateQuy (3 steps), QuyDetail (balance, Tiện ích sheet, Góp/Rút sheet, Theo dõi quỹ gauge,
  activity feed, Lịch sử GD tab), SetGoal (Đặt mục tiêu).
- `archive/v1/`: the first prototype. Its starter kit, per-payday calculation (`perPaySuggestion`), 1-tap payday split,
  soft-friction withdraw and due-date screen are the features to port back. See `archive/v1/README.md`.

**Screens copied vs guessed:** the Góp/Rút sheet and the goal icon picker (pencil on Đặt mục tiêu → "Chọn biểu tượng" sheet, both versions, event `goal_emoji_pick`) have no screenshot yet, so their layouts are guesses (marked in the code).
Replace it, and add Cài đặt / Chuyển tiền / QR, once someone screenshots them. Keep new screenshots' file names
descriptive (e.g. `gop_rut_sheet.jpg`).

**Version B must match the 2 Dec shell / the real app.** In B, "Góp/Rút" opens `GopRutSheetB` (wallet only), "Chuyển tiền"
shows the "chưa có" toast, and the fund chip says "Quỹ chi tiêu" even with a goal (like the real app). Alex's money-out
flow, "Quỹ tiết kiệm" label, budget bar and Thai's streak/widget are A only.

**Version A presentation rules (05/12/2026, Liam):** keep version A calm, one idea per block.
- No demo/test controls on the phone screen. Streak stage pills live in the "⋯" menu of "Theo dõi quỹ" (labelled
  "Chế độ trình diễn"); widget preview and "Chạy lần tự động góp" live in the demo panel / Tiện ích.
- Don't repeat information: the balance shows once (balance card). The streak sits at the top of the balance card
  (`StreakHero`: big streak number + large mascot, this period's progress, on-track line, "Góp"); "Theo dõi quỹ" shows the
  same widgets as B (goal gauge + "Ghim thêm"). The streak number uses Plus Jakarta Sans (`--font-num`); the balance figure uses the same system font as B (13/12/2026).
  Streak wording says **"chuỗi"**, never "kỳ" ("Chuỗi 4", "Góp đủ 500k để chuỗi lên 5", "giữ chuỗi"); the number always follows "Chuỗi".
  The Freeze is called **"Bảo vệ chuỗi"** in all UI text (code keeps `freeze` names). The streak card offers the
  "🛡️ Bảo vệ chuỗi · còn N" button until this period is paid in full; once it is (or the streak went up), the button disappears.
  The store still refuses an unneeded protection (event `streak_protect_not_needed`).
  Tiện ích → **"Tắt chuỗi"** (savings Quỹ, A, after a confirm sheet) sets `q.streakOff`: every streak element of that Quỹ is hidden
  (balance card, home card) and the streak stops counting; it becomes **"Bật chuỗi"**, which brings the same streak back
  (action `STREAK_TOGGLE`, events `streak_turned_off` / `streak_turned_on`).
  The illustrated `StreakCard4x2` is only for the iOS widget preview.
- Home cards: name + role, amount, then a ring (saving) or a thin bar (spending). No extra pills.
- New A utilities go into Tiện ích with a "MỚI" tag.

**Low-budget pop-up (A only, 13/12/2026, Liam):** testers ignored the bars, so a payment or withdrawal that pushes a spending
Quỹ under 20% of its budget (or takes ≥25% at once) opens `LowBalanceDialog` (BudgetGuard.jsx): a centred MoMo-style card with the
mascot, "Khoan đã nè!", what's left after, "Để mình xem lại" (highlighted) and "Vẫn chuyển/rút/thanh toán X". Used by the Rút / Chuyển
sheet and the tester test's QR checkout. Events: `low_balance_alert_shown/cancelled/proceeded` (`alertReason`), `low_balance_dont_show_again`,
`low_balance_alert_suppressed`; summary columns `alertDontShowAgain`, `alertSuppressedCount`, `alertSettingsSaved`, `alertsOffAtEnd`.
**Cảnh báo số dư (13/12/2026, Liam):** the alert is a per-Quỹ setting in Tiện ích ("Cảnh báo số dư", MỚI tag, "TẮT" tag when off),
**on by default**. `LowAlertSheet.jsx`: on/off + when to alert: `default` ("Mặc định", the original 20% / ≥25% of the period budget
`refBalance` rule, so the tester test is unchanged), `pctBase` (left under X% of the Quỹ's **live balance** at the moment of paying, or of
"Số tiền khác"), `pctCurrent` (one payment takes ≥X% of the live balance) or `amount` (left under X đ). The sheet shows "Quỹ đang có X" and
a preview in the Quỹ's live numbers; nothing is copied, every number is read from `q.balance` / `q.refBalance` when shown.
Stored as `q.lowAlert` (action `LOW_ALERT_SET`, events `low_alert_open/toggle/mode_pick/saved`).
If the Quỹ is already under a floor rule's limit before the spend, the pop-up says so instead ("đang ở mức thấp rồi: chỉ còn X, dưới …
Bạn vẫn muốn chuyển thêm Y chứ?"); `checkAlert().alreadyLow`, logged as `alreadyLow` on `low_balance_alert_shown`. `checkAlert(q, amount)` applies the rule; bar markers
follow a custom floor (`barTickPct`). The dialog's tick box now turns that Quỹ's alert off (`LOW_WARN_OFF`), with a toast pointing to Tiện ích. Liam asked for it to be adorable, so it
uses the existing "curious" mascot pose (an agreed exception to "no new mascot appearances").

**Tự động góp (A only):** `src/lib/autopull.js` (schedule maths, suggestion), `src/screens/AutoPull.jsx` (setup),
store actions AUTO_PULL_SAVE / AUTO_PULL_PAUSE / AUTO_PULL_DELETE / AUTO_PULL_RUN_NEXT. A schedule lives on the Quỹ as
`q.autoPull`. Runs go through GOP, so they count towards the streak. **Nguồn tiền** (`q.autoPull.from`, 13/12/2026): `wallet` (Ví MoMo,
default), `bank` ("Ngân hàng liên kết": generic, no bank name/number, hidden simulated balance `state.bank`) or `ttt` (Túi Thần Tài,
`state.ttt`); amounts in `config.js` (`START_TTT`, `START_BANK`), helpers `SOURCES/sourceLabel/sourceBalance` in autopull.js, event
`auto_pull_source_pick`, `from` on `contribute`/`auto_pull_created`. Skips (with a notice) when the chosen source is short;
optional "Dừng khi đủ mục tiêu". Entry point: the `AutoPullCard` (white card, "Đang bật"/"Tạm dừng" pill) under the balance card's three buttons,
also inside the Góp quỹ and Rút / Chuyển sheets (event `auto_pull_entry_tap`, `from`: balance/gop/out). Demo: home schedule row → "Lịch tự động góp" sheet → "Chế độ trình diễn" (or the
demo panel) runs the next scheduled date; with "Nhắc trước 1 ngày" on, a heads-up sheet comes first.
Events: `auto_pull_open`, `auto_pull_created/updated/paused/resumed/deleted/skipped`, `auto_pull_notice_shown`,
`auto_pull_run`, `auto_overview_open`, `kickstart_contribute`, `raid_redirect_buffer`, `quick_start_used`, `mascot_tap`.

**Two version A fixes found in the Round 3 dry run (14/12/2026, before any tester; they apply the Certainty and Defaults rules below):**
- **Heads-up answers "am I on track?"** (`AutoNoticeSheet`): when the schedule will no longer reach the goal by its due date
  (`projectGoal` → `shortfall`), the heads-up says "⚠ Theo lịch này, X sẽ còn thiếu Y vào hạn …" and, if the source has enough,
  offers "Chuyển thêm Y lần này để kịp hạn" (outline button between "Để nguyên, chuyển như lịch" and "Bỏ qua lần này"): the
  scheduled transfer plus a top-up of the shortfall (GOP `source: 'catchup'`). Nothing changes when the plan is on track, so
  the first heads-up and the video capture look as before. Events `catchup_offered`, `catchup_contribute`.
- **Chia tiền tự động follows the plan by default** (`AutoSplitSheet`, Alex's feature): when a savings Quỹ has a plan
  (`streak.cycleTarget`), the first preset is "Theo kế hoạch" (`planSplit`): each savings Quỹ gets what is left of this
  period's amount, the rest goes to the spending Quỹ. A Quỹ whose period is paid or protected, whose streak is off or that
  has no plan gets 0đ; a Quỹ whose Tự động góp (from Ví MoMo) will pay this period gets 0đ and its amount stays in Ví MoMo
  ("🔁 Để lại X trong Ví MoMo cho lần Tự động góp sắp tới."). 70/30, 80/20 and 60/40 are still one tap away. Before, 70/30
  split the savings share evenly over every goal Quỹ, ignored the plan and what Tự động góp had already moved, and left the
  month's living money short. The row cue follows the streak wording rules and is hidden for a streak-off Quỹ.
  `auto_split_opened` carries `planOffered`; `auto_split_used` carries `preset: 'plan'`.

**Journey psychology rules (version A, 05/12/2026, Liam).** Every new feature should respect these:
- **Finish line:** end each setup on a "done" moment that restates the plan and offers a small first step
  (`PlanReadySheet`: peak-end rule, commitment, endowed progress). Never end a flow on a settings screen.
- **Certainty:** always answer "am I on track?" (`projectGoal` → "✓ Dự kiến đủ vào …" / "⚠ thiếu … vào hạn").
- **Trust at the money moment:** with "Nhắc trước 1 ngày" on, money never moves before a heads-up that says what,
  when, from where, with "Bỏ qua lần này" (`AutoNoticeSheet`). Every movement is logged with its reason.
- **Self-compassion:** a skipped period (by choice or empty wallet) uses a Freeze if one is left; otherwise the streak
  restarts gently. Never shame; never frame a fresh start as "0".
- **Paced rewards:** full-screen celebration only for meaningful moments (goal reached, first automatic transfer,
  streak 3/5/10/…). Routine progress = a mascot speech bubble (`state.nudge`) or a quiet toast.
- **Make the better choice the easy one:** friction only with a visible consequence (goal delay), plus a one-tap path to
  the better option (use the buffer fund instead of the savings fund).
- **One number:** with Tự động góp on, one streak period = one scheduled transfer. Estimates are rounded ("khoảng").
- **Defaults:** start forms at the plan amount (people keep defaults) and keep following the plan until the user
  picks their own amount.
- **Demo controls** live only in "Chế độ trình diễn" boxes inside sheets or in the demo panel.
- New moments use original icons; don't add new mascot appearances.

**Variants:** the shell is variant `'B'` (today's Quỹ). When adding a new feature, add variant `'A'` and show the
feature only when `state.variant === 'A'`, so B stays a faithful copy of the real app. Check both.

**Events used for validation:** `session_start`, `screen_view` (screen), `create_step_view` (step), `quy_created`,
`utility_tap`, `open_utilities`, `goal_set`, `contribute`, `withdraw`, `quy_tab`, `dismiss`, `tap_not_simulated` (feature).
Every event carries `t`, `pid` (tester ID), `session` and `variant`. The log survives "Bắt đầu phiên mới".

## Hosting and session data (06/12/2026)

The test website is on **Vercel** (`vercel.json` → `scripts/vercel-build.mjs` → `npm run build:web` → `web-dist/`:
`/` A/B, `/mvp` locked A, `/goc` locked B). Sessions go to **Convex** (`convex/`: `sessions` table upserted by
`sessionId`, `POST /sessions`, exports `export.csv` / `events.csv` / `export.json` behind `?key=EXPORT_KEY`).
The Convex deployment is `dashing-rook-457` (exports at `https://dashing-rook-457.convex.site/…`); the live site is
`fuv-product-dev-fall-2026.vercel.app`. **Round 3 tester data is in `results/round3-sessions.json`** (anonymised: `pid` = T01…;
see `results/README.md`). Use it for the validation report; never commit testers' names or the export key.
The Vercel build sets `VITE_CONVEX_URL`; `resolveTelemetryEndpoint` turns it into `https://<x>.convex.site/sessions`.
- Only sessions where the tester saw the recording notice are sent (`shouldRecord`: simulation or a tester ID).
  Don't widen this without adding a notice.
- The store (`StoreProvider`) sends a snapshot shortly after each event and a beacon when the page is hidden/closed, so
  drop-offs are kept. Use `import.meta.env.VITE_…` directly (optional chaining stops Vite from substituting it).
- Both-version links `/1` (B then A) and `/2` (A then B) are copies of the A/B build: `PAIR_ORDER` in `store.jsx` picks
  the first version, one intro, questions after each version, then `SIM_START_NEXT_RUN` (transition screen in
  `SimSurvey`). Rows carry `pairOrder` (`BA`/`AB`) and a shared `pairId`; a reload between versions resumes.
- Tester links `/a` (A) and `/b` (B) are copies of the locked builds that start the tester test by themselves
  (`SIM_PATH` in `store.jsx`). Test sessions use their own storage key (`-sim`) and resume after a reload until the
  questions are sent; `?reset` starts a new tester.
- If you add a metric, add it to `buildSessionSummary` and to `SESSION_COLUMNS` in `convex/http.js` (and the CSV list in
  `server/telemetry-server.mjs`). Pushing to `main` redeploys the site and the Convex functions.
- Keys (`CONVEX_DEPLOY_KEY`, `EXPORT_KEY`) live only in the Vercel / Convex dashboards, never in the repo or TRACKER.md.

## Tester test, Round 3: "3 tháng trước một khoản lớn" (14/12/2026, Liam)

The Round 2 test (7 days of spending) only measured spending. This one follows the core pain point: a big expense the tester
knows is coming, three paydays to prepare for it, and things that get in the way. Design id `SIM_DESIGN = 'bigexp-3m-v3'`
(column `testDesign`; `bigexp-3m` and `bigexp-3m-v2` were drafts that never reached the tester links, Round 2 rows are empty; the rounds' numbers are **not comparable**).

Flow: `SimIntro` (welcome → who you are in the story → how tasks work + name + recording notice → "Bắt đầu") → 7 tasks →
`SimSurvey` (7 questions rated 1–10 → optional comment → thank-you with a look back at the three months).
Screens in `src/components/Sim*.jsx` + `GameParts.jsx`; texts, amounts and dates in `src/lib/sim.js`; the engine is in `store.jsx` (`startTask`).

- **The test layer has its own look** (`src/components/game.css`, every class starts with `g-`): ink, paper and marigold, so a
  tester can always tell "the story" from "the app" (MoMo pink and white). It is identical in A and B. Body text ≥ 16px, buttons ≥ 54px.
  Parts: the top bar (calendar tile with the story's date + task name), the task card with one scene per kind (a note to
  self, money arriving, a friends' chat with reply buttons, a repair bill, a checklist), the screen between tasks (two calendar
  tiles, "N ngày", a ledger of what those days cost, a "Tiếp tục" button), and the intro / questions / look-back pages.
  The simulated QR checkout (`SimCheckout`) stays in MoMo's look because it is part of "the app".
- **Cards say what happened and what to do, never how much goes where.** Answering "how much, am I on track, what's left?" is the
  app's job in both versions; a card that answers it hides the difference between A and B. Each task has `task` (top bar),
  `story`, `goal` ("Việc của bạn") and `hint` (button-by-button help behind "💡 Gợi ý cách làm", `{ A, B }` where buttons differ,
  same level of help in both, never naming an A-only feature). "📒 Sổ tay" holds the story's fixed facts (`notes`).
  Every card still shows `MOVE_MONEY_NOTE`. Opening a hint or the notebook is logged (`sim_hint_open`, `sim_notes_open`).
- **Start:** Chi tiêu tháng 900k, Mua laptop 2tr (long-term savings; in A its streak is off so it adds no A-only pressure),
  Ví MoMo / bank / Túi Thần Tài 0đ. The tester is a student with a part-time job paid on the 4th.
- **The 7 tasks** (`kind`): 1 `setup` 28/10 create a Quỹ for the expense (3tr before 31/01/2027; A can use Bắt đầu nhanh +
  Tự động góp, B uses Tạo quỹ + Đặt mục tiêu) · 2 `payday` 04/11 +4.0tr · 3 `choice` 27/11, one week before payday: an
  invitation (250k / 450k / 800k or "Không đi") · 4 `payday` 04/12 +3.2tr (tight month) · 5 `emergency` 16/12 450k, must be
  paid · 6 `payday` 04/01 +4.5tr · 7 `due` 30/01 vé xe 800k (required), then gifts at 1.4tr / 2.2tr (the plan) / 3.0tr.
- **The test has its own clock:** `sim.date`; `setSimToday` (format.js) makes `todayISO()` return it, so due dates, Tự động góp
  schedules and streak periods follow the story. Payday is the 4th because Tự động góp's default day is the 5th ("Ngày mai").
- **Living costs leave as time passes** (each task's `living: { days, amount }`, about 2.5tr a month; `payLiving`): from the
  spending Quỹ, then Ví MoMo, and any shortfall becomes `sim.debt` ("vay bạn bè"), repaid from the next salary. So the balance a
  tester sees at the invitation and at the emergency is what would really be left. Money over the three months:
  900k + 11.7tr in; 8.1tr living + 450k + the 3tr expense out, so 1.05tr of slack. A tester who keeps 1tr per payday and turns
  the invitation down never runs short (December ends with 50k). Any invitation makes December too small for the full 1tr:
  put in less that month (A: "Bỏ qua lần này", B: a smaller amount) and catch up in January, or living money is borrowed.
  A shortfall always comes from a choice, never from the scenario alone.
- **Where the low-balance pop-up can fire (A):** a tester who follows a 1tr-per-payday plan has 1.4tr in Chi tiêu tháng at the
  invitation; the 800k option leaves 18% (pop-up), the other two don't. In the checkout, a goal Quỹ paying for something that
  is not its goal shows the app's own "chậm khoảng N lần góp" line; the tester's own Quỹ paying its expense on task 7 shows no
  bar, no line and no pop-up (`onPurpose`).
- **Tự động góp really runs:** on a payday the task card shows first; when it is closed, `SimOverlay` runs the schedules due up
  to the next day (`AUTO_PULL_RUN_NEXT` with `source: 'sim'`), each with its heads-up when "Nhắc trước 1 ngày" is on. Closing
  the heads-up with ✕ pauses (`sim.runsPaused`; the card offers "Xem thông báo Tự động góp"). A payday ends when Ví MoMo is 0đ
  (the persona already splits all of each salary; this also stands in for the reminder today's Quỹ can send).
- **Paying:** `SimCheckout` lists every Quỹ, plus Ví MoMo when it has money (`SIM_WALLET_PAY`), so a tester can combine Quỹ by
  withdrawing to Ví MoMo. If everything together can't pay, the card offers "Sang bước tiếp theo" (`sim_day_unaffordable`).
- **Story by run:** `scriptForRun`: the first run (and `/a`, `/b`) is S1 "Tết về quê"; the second run on `/1` and `/2` is S2
  "đám cưới anh trai" with the same amounts, so story and order are balanced across versions.
- **Options and amounts are the experiment: don't change them mid-round.** Keep B's texts free of A-only features.
- **No demo controls during a test:** "Chế độ trình diễn" boxes are hidden and `SET_STREAK_STAGE` / manual run-next are ignored.
- **What it measures** (`buildSessionSummary` in tracker.js): help asked for (`hintOpenCount`, `hintOpenAtSetup`,
  `hintOpenAtPayday`, `notesOpenCount`), setup (`setupMs`, `goalQuyCreated`, `goalSet`, `quickStartUsed`, `autoOnAtSetup`…),
  paydays (`payday1–3Ms/Steps/GoalIn`, `goalContribTotal`, `autoSplitUsedCount`, `splitPlanUsedCount`, `autoRunCount`, `autoNoticeCount`,
  `autoSkipCount`, `autoSkippedTightMonth`), the invitation and the emergency (`temptRank`, `temptSpendBefore`, `temptAlertShown`,
  `temptDowngraded(AfterAlert)`, `temptPaidFrom`, `emergencyPaidFrom`, `raidCount`, `raidAmount`), living (`livingShortTotal`,
  `livingShortTimes`, `debtAtEnd`), getting back on track (`goalBeforeLastPayday`, `behindAtLastPayday`, `caughtUpByDue`, `catchUpOffered`, `catchUpUsed`) and the
  outcome (`goalAtDue`, `goalReadyPct`, `dueGiftRank`, `dueFromGoal/Spend/Savings`, `dueAsPlanned`, `dueCleanlyCovered`,
  `savingsDrop`, end balances). **Headlines:** `bigExpenseCovered` = the expense was paid as planned, all of it from its own
  Quỹ (what the MVP promises); `outcomeClean` = that, and the tester never had to borrow for living costs, and the long-term
  savings are not lower than at the start (at no cost elsewhere). Read borrowing (`livingShortTotal`) as a guard-rail for
  automation: it must not be worse in A.
- **Questions (14/12/2026, Liam: "the ones that give more insight on the problems"):** seven ratings, 1–10, 10 always the
  good end, same wording in A and B, never naming a feature. One per problem, in the story's order: `rateStartEasy`
  (không biết bắt đầu từ đâu, rank 2), `ratePaydayEase` (manual steps are tiring, P2), `rateKnowOnTrack` (kịp hay chậm so
  với khoản lớn, rank 1 / Certainty), `rateWeighUnplanned` (unexpected costs, rank 3), `rateReadyBigExpense` (the outcome,
  rank 1), `rateTrustMoneyMoves` (trust), `rateKeepInQuy` (would keep this money in Quỹ rather than at the bank or in cash:
  P5 and MoMo's "giữ và dùng tiền trong ứng dụng"), then `surveyComment` ("Lúc nào … khó quyết định hoặc bối rối nhất? Vì sao?").
  `HOSTING.md` has the full wording and the behaviour columns to read each rating with. Round 2's five questions
  (`rateTaskSupport`, `rateKnowLeft`, `rateSpendWisely`, `rateProtectSavings`, `rateManageBetter`) are no longer asked; their
  columns stay at the end of the exports for Round 2 rows. A changed question gets a new column name. Motivation (P8) is
  not asked: a ten-minute test can't make anyone lose it. `rateKeepInQuy` is a stated intention: report the A–B difference.
  The look back ("Nhìn lại 3 tháng của bạn") is shown only after the answers are sent, and not between the two versions on
  `/1` and `/2`, so it can't colour the ratings or coach the second run. It states numbers, with no score or advice.
- **Events:** `sim_day_start`, `sim_day_done`, `sim_income`, `sim_living_cost`, `sim_debt_repaid`, `sim_choice_selected`,
  `sim_payment` (`item`, `role`), `sim_period_unpaid`, `sim_hint_open`, `sim_notes_open`, `auto_notice_closed`, `sim_runs_resume`,
  `wallet_pay`, `intro_step`, `survey_open`, `survey_submitted`, `sim_resumed`. A saved test from an older design is not resumed (`sim.design`).
- **Known limits to state with the results:** S1's story equals the "Tết 2027" template's defaults (3tr, 31/01), S2's template
  ("Đám cưới", 1tr in 4 months) does not, so setup numbers differ by story; on `/1` and `/2` the second run benefits from
  practice and from having read the questions once;
  testers pay full attention for ten minutes, which under-states what automation does over three real months;
  today's contribution reminder (existing capability) is not simulated in B, the forced split on each payday stands in for it.
- The Round 2 columns stay at the end of the exports as legacy. `server/google-apps-script.gs` still has the old column list.
- This layer only guides testers: **don't change app features to make a task easier.**

## Concept ad video (`video/`, 14/12/2026, Liam)

A separate Remotion project with its own `package.json`; nothing in it touches `src/` or the website build. It renders a 56 s,
1920×1080 concept video for the final presentation: a group chat with money complaints → version A answers each one
(Bắt đầu nhanh, Tự động góp + nhắc trước 1 ngày, Khoan đã nè!) → goal reached → end card with sources. See `video/README.md`.
- **Never commit MP4s** (public repo). Render locally and send the file to Liam.
- **App screens are real:** `npm run capture` photographs `prototype-mvp.html` (locked A) into `video/public/app/`, with element
  positions in `video/src/data/app.json`. The video only moves, crops and highlights them. Re-capture after the prototype
  changes, then check that the zooms still land.
- `video/src/timeline.mjs` is the single source for the chat script, captions, cuts and sound cues (bars and beats at 120 BPM).
  `video/audio/make_audio.py` generates the sound effects and a **temporary** beat; Liam picks the real royalty-free track.
- **Liam's choices:** show only version A, as if it were MoMo's own product (no A/B comparison, no QR/CTA, no big evidence card);
  16:9 with the phone on a styled background; 4 friends with nicknames only, Gen Z teencode; the point of view is the friend with
  the money problem; each complaint comes back beside the feature that answers it and gets a ❤️; sources as small text on the
  end card; the concept label stays. Only show what version A really does and only sourced numbers.

## Design rules

- Match the real app: colours sampled from the screenshots (primary `#EC2F95`, page `#F2F1F6`, selected chip
  `#FFF4FA` with `#F5AEDA` border, Góp/Rút button `#FEE9F2`), system font (SF Pro on iPhone; Inter elsewhere),
  Dancing Script for the handwritten words ("Quỹ", "Một / Hai / Nhiều").
- Copy layouts, sizes and UI text. **MoMo's logo and mascot may be used** (team decision 04/12/2026: the prototype
  is shown to MoMo's own product team). Official assets live in `src/assets/`; `art.jsx` holds the original placeholder art.
- It must never pass for the real app outside a test: no real login, PIN, card or bank details; the demo panel and
  page title say it's a class prototype.
- Nothing moves money without the user confirming, unless they explicitly turned on auto-contribute.
- Don't add claims that aren't in the real app or sourced (fees, speeds, rates). The "Lãi suất đến 4%/năm" bubble
  copies the real app's "Bạn có biết" screen.

## Possible next steps

- Revise the design and the journey after Liam tries the real MoMo Quỹ app (planned; see `TRACKER.md`).
- Rewrite the proposal's Core Pain Points and To-Be journey to match the direction above
  (in Vietnamese, in the team's slide format).
- Write the user-test plan: hypotheses, success criteria, tasks for testers (A vs B).
- Deploy the prototype (e.g. GitHub Pages or Netlify) so testers and the judges have a link.
- Iterate the prototype after testing and record what changed, before vs after.
