# Quỹ Việc Sắp Tới · MVP prototype

Clickable prototype for the Fulbright × MoMo final project: **a Quỹ for the big expenses
you know are coming (Tết, học phí, đám cưới) plus a starter kit for people who don't know how to begin.**

Everything is simulated in the browser. No real money moves and nothing is sent anywhere.

## Run it

**Option 1: no install.** Open `prototype.html` (in the project root) in Chrome or Edge.

**Option 2: dev server (to edit the code).** You need Node.js 18+ ([nodejs.org](https://nodejs.org)).

```bash
npm install
npm run dev        # opens http://localhost:5173
```

`npm run build:single` rebuilds the one-file version into `dist/index.html`.
Copy it over `prototype.html` to share it.

## Working on this repo

Three of us work on this at the same time, each with our own AI. Read **`TRACKER.md`** first: it has the rules,
who is working on what, messages between our AIs, and a log of every push. Project context for the AIs is
in **`CLAUDE.md`** (`AGENTS.md` points non-Claude AIs to both).

## Core journey (what testers do)

1. **Bộ khởi đầu**: pick a situation (Sinh viên / Mới đi làm / Thu nhập không đều), enter income and payday,
   then review the suggested Quỹ. Each goal shows *"góp X × N kỳ lương"*, calculated from amount and deadline.
2. **Tạo Quỹ**: one tap creates 2–4 Quỹ. Today is payday, so the user can make the first contribution right away.
3. **Góp 1 chạm** on payday: the split is pre-filled from the plan. The user edits or unticks, then confirms once.
4. **Quỹ detail** shows progress, an on-track status, and a log of every money movement with its reason.
   - **Rút về ví** shows the consequence before withdrawing (soft friction, not a lock).
   - **Chi từ Quỹ** pays directly from the Quỹ.
   - **Mời cùng góp** turns it into a group Quỹ.
   - **Cài đặt**: opt-in auto-contribute and optional lock until the due date.
5. **Đến hạn chi**: pay straight from the Quỹ, cover any shortfall from the buffer Quỹ, then "Tạo lại cho năm sau".

## Demo panel (right side)

- **Người thử (tester ID)**: type an ID such as `P01` before each session. It is stamped on every event.
- **A/B switch**: A = Bộ khởi đầu (treatment). B = plain "Tạo Quỹ" form that mirrors today's Quỹ (control).
  Pressing A or B starts a new session (`session_start` event). B never shows anything labelled MỚI.
- **Time controls**: jump to the next payday (adds income, runs auto-contributions, sends an Action Center notice)
  or to the nearest due date.
- **Có sẵn / Mới labels**: tag each part of the UI as an existing Quỹ capability or something this MVP adds.
  The assignment asks you to make this distinction.
- **Event log + CSV export** for the validation report. Every event carries `pid` (tester ID), `session`,
  `variant` (`kit` = A, `blank` = B), `simDate` and a real timestamp `t`. Useful events:
  `session_start`, `plan_created`, `quy_created_blank`, `contribute` (source = 1tap / auto / manual), `split_skipped`,
  `withdraw_attempt` vs `withdraw_cancelled`, `invite_member`, `pay_from_quy`, `quy_completed`.
  The log survives A/B switches and "Bắt đầu lại"; only "Xoá event log" empties it.

### Running a test session

1. Type the tester's ID (P01, P02, …) in **Người thử**.
2. Press **A** or **B**. This resets the phone and starts a new session.
3. Give the tasks. Use the time controls when a task needs payday or a due date.
4. After the last tester, press **Tải CSV** and filter by `pid` / `variant` in a spreadsheet.

## What's real vs simulated

| Part | Status |
|---|---|
| Plan calculation, progress, on-track status, event log | Works (local logic) |
| Wallet, contributions, payments, invites, notifications | Simulated: no backend, no real money |
| Dates | Simulated clock starting on payday 05/12/2026 |
| State | Saved in this browser (localStorage). "Bắt đầu lại" resets the phone, not the event log |

## Project structure

```
src/
  App.jsx               phone frame, screen stack, demo panel
  styles.css            MoMo palette (#A50064 / #FF438C), components
  lib/kits.js           starter kits: EDIT HERE to change scenarios, amounts, dates
  lib/money.js          VND formatting, dates, per-payday calculation
  lib/cycle.js          payday-cycle helpers
  lib/store.jsx         state, actions, event log
  components/ui.jsx     buttons, sheets, progress, Có sẵn / Mới badges
  screens/              Home, StarterKit, PlanCreated, PaydaySplit, QuyDetail, DuePay, ActionCenter, BlankCreate
```

## Design notes

- Colors are sampled from MoMo's own assignment PDF: brand `#A50064`, accent `#FF438C`, text `#333333`.
  MoMo's typeface (MomoTrust Sans) is proprietary, so the prototype uses Be Vietnam Pro.
- No MoMo logo or real app screens are reproduced. This is a class prototype, not a MoMo product.
- Every money movement is either confirmed by the user or explicitly opted into (auto-contribute),
  and is logged with a reason. This follows the trust constraint in the research report.
