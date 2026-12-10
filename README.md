# Quỹ MoMo prototype (Fulbright × MoMo final project)

A clickable prototype that **looks and behaves like today's Quỹ feature in the MoMo app**, built from screenshots
of the real app (02/12/2026). In user tests, people use the real MoMo app and this prototype side by side; the team
adds new features on top of this shell.

Class prototype only: it is **not** the MoMo app. There is no real account and no real money, and nothing is sent
anywhere. MoMo's logo, mascot and illustrations are not included; the artwork is original placeholder art in the same style.

## Working on this repo

Three of us work on this at the same time, each with our own AI. Read **`TRACKER.md`** first: it has the rules,
who is working on what, messages between our AIs, and a log of every push. Project context for the AIs is
in **`CLAUDE.md`** (`AGENTS.md` points non-Claude AIs to both).

## Run it

**No install:** open one of these in Chrome, Edge or Safari. On a computer they show a phone frame and a demo panel;
on a phone (screen narrower than 520px) they fill the screen like an app, with no panel.

| File | What it is |
|---|---|
| `prototype-momo-goc.html` | **Version 1 · MoMo gốc:** today's Quỹ, no new features. Locked, can't be switched. |
| `prototype-mvp.html` | **Version 2 · MVP:** today's Quỹ plus our new features (quick-start templates, Tự động góp with heads-up / skip / on-track projection, plan-ready moment, budget bar, <20% alert, goal-delay + buffer suggestion, money-out flow, legal-name receipt, cycle streak with Freeze, animated mascot, iOS widget preview). Locked. |
| `prototype.html` | Both versions with an A/B switch in the demo panel, for running A/B user tests. |

The two locked files keep separate data, so both can be open in the same browser.

**Dev server (to edit the code):** needs Node.js 18+.

```bash
npm install
npm run dev            # http://localhost:5173
npm run build:all      # rebuilds all three files above (do this before every push that changes src/)
```

## What's in it

| Screen (screenshot it copies) | What works |
|---|---|
| Quỹ home (`quy_feature_homepage_interface`) | Fund list, "Tạo quỹ", dismissible banner, promo banner, Bảng tin, bottom bar |
| Create Quỹ, 3 steps (`create_quy_1/2/3`) | Một / Hai / Nhiều mình, name with suggestions and counter, description, background, "Bạn có biết", Tạo Quỹ |
| Quỹ detail (`quy_interface_1/2`) | Balance, Góp/Rút, Tiện ích, pin banner, "Theo dõi quỹ" goal gauge, activity feed with likes, Lịch sử GD tab |
| Danh sách tiện ích (`danh_sach_tien_ich`) | All 7 utilities; "Đặt mục tiêu" and "Danh sách góp quỹ" work |
| Đặt mục tiêu (`dat_muc_tieu_interface…`) | Name and suggestions, amount with number pad, date picker, 3 tháng / 6 tháng / 1 năm |
| Góp/Rút sheet | **No screenshot yet; layout is a guess.** Contribute from / withdraw to a simulated wallet |

Anything else the real app has (Chuyển tiền, QR, Cài đặt, Đặc quyền, Cộng đồng…) shows a
"chưa có trong bản mẫu" toast and is logged as `tap_not_simulated`, so we can see what testers tried to open.

## Online test website (Vercel + Convex)

The site is hosted free on **Vercel** and records one row per test session in **Convex**. Setup, links and data
downloads: **[`HOSTING.md`](HOSTING.md)**. Tester links: **`/a`** (MVP) and **`/b`** (MoMo gốc): an intro, 7 tasks, then
5 questions rated 1–10. **`/1`** (gốc → MVP) and **`/2`** (MVP → gốc) run both versions in a row, with the questions
after each version. Only test links (which show a recording notice) or sessions with a tester ID are recorded;
`/mvp` and `/goc` are showcase pages that record nothing.

## Running a test session

### Option A: Automated 7-Day A/B Simulation + Auto-Saved CSV
Online: use the Vercel links in `HOSTING.md`. Offline or on a university server, run the zero-dependency script from the repo root:

```bash
PORT=8080 node server/telemetry-server.mjs
```

Then open one of the counterbalanced fullscreen test links:
- **Stock MoMo (B) → MVP (A):** `http://localhost:8080/?variant=B&sim=1&fullscreen=1&reset=1`
- **MVP (A) → Stock MoMo (B):** `http://localhost:8080/?variant=A&sim=1&fullscreen=1&reset=1`

Every session (including mid-run drop-offs) auto-saves to `data/sessions-summary.csv` and can be downloaded anytime at `http://localhost:8080/api/export.csv`. Showcase builds (`prototype-mvp.html` and `prototype-momo-goc.html`) stay 100% pure MoMo when `?sim=1` is omitted. See `server/README.md` for hosting and Google Sheets fallback options.

### Option B: Manual Demo Panel (Offline)
1. Open `prototype.html`, type the tester's ID (P01, P02, …) in the demo panel, and press **Bắt đầu phiên mới**.
2. Give the tasks. The event log records every screen and action with the tester ID and session.
3. After the last tester, press **Tải CSV**. On a phone (no panel), add `?reset` to the link to start over.

## Project structure

```
src/
  App.jsx               phone frame / full-screen mode, screen stack, demo panel
  styles.css            colours and sizes measured from the screenshots
  lib/config.js         EDIT HERE: demo user, wallet, starting Quỹ, suggestion chips
  lib/store.jsx         state, actions, event log (variant 'B' = today's Quỹ)
  lib/format.js         VND and date formatting
  components/ui.jsx     Header, Sheet, Field, Chip, Btn, Keypad, BottomNav, Toast
  components/icons.jsx  line icons
  components/art.jsx    original placeholder artwork (fund backgrounds, figures, jar)
  screens/              QuyHome, CreateQuy, QuyDetail (+ tiện ích, Góp/Rút, history), SetGoal
  lib/tracker.js        session summary (incl. survey answers) + where it is sent
  lib/sim.js            7-day test: scenarios, task texts, end-of-test questions
  components/Sim*.jsx   test layer: SimIntro, SimOverlay (task bar + card), SimCheckout, SimSurvey
convex/                 Convex database: sessions table, POST /sessions, CSV/JSON exports (see HOSTING.md)
scripts/                copy-builds (prototype files), make-web + vercel-build (the website)
archive/v1/             the first prototype (starter kit, payday plans, A/B); logic to port back as features
```
