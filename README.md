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

**No install:** open `prototype.html` in Chrome, Edge or Safari. On a computer it shows a phone frame and a demo panel.
On a phone (screen narrower than 520px) it fills the screen like an app, with no panel.

**Dev server (to edit the code):** needs Node.js 18+.

```bash
npm install
npm run dev            # http://localhost:5173
npm run build:single   # one-file build → dist/index.html; copy it over prototype.html to share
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

## Running a test session

1. In the demo panel, type the tester's ID (P01, P02, …) and press **Bắt đầu phiên mới**.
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
archive/v1/             the first prototype (starter kit, payday plans, A/B); logic to port back as features
```
