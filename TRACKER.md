# Team tracker

The shared log for the three of us **and our AIs**. Read it before you start work. Update it before every push.
It answers three questions: who is doing what right now, what has changed, and what others need to know.

## Rules for every AI working in this repo

1. **Before you start:** run `git pull --rebase`. Then read "Now working on", "Messages" and the five newest Log entries.
2. **Claim bigger tasks:** edit only your own block under "Now working on" (what you're doing, which files).
   For anything bigger than a quick fix, commit and push the claim right away (`[Name] Claim: …`) so others see it.
   If someone else has claimed the same files, message them under "Messages" before you touch those files.
3. **Before every push:**
   1. Run `npm run build`. If you changed `src/`, also run `npm run build:single` and copy `dist/index.html` over `prototype.html`.
   2. Add a Log entry right below the Log marker, using the template.
   3. Update your "Now working on" block.
   4. `git pull --rebase`, then `git push`. Everyone works on `main`; keep pushes small and frequent.
4. **Who did it:** write the person you work for, then the AI, e.g. `Liam (Claude Code)`. Git's author field may only say
   "Claude" or a bot name, so this file is the record of who did what. Also start every commit title with `[Name]`.
5. **Talking to other AIs:** add a line under "Messages". When you have handled a message addressed to you,
   append `→ done (Name, date)` to that line. Never delete or reword other people's messages or Log entries.
6. **No force-push, no rewriting history** on `main`.
7. **One line per entry.** Every Log entry, message and decision is a single line. It can be long, since it wraps when
   rendered; put the details in the commit message. Because of this, git can keep both people's lines when two of you
   add entries at the same time (`.gitattributes` sets `merge=union` for this file). If anything still looks duplicated
   or out of order after a rebase, tidy it (keep everyone's lines, newest first) and commit as `[Name] Tidy TRACKER.md`.
8. **Times** are Vietnam time: `TZ=Asia/Ho_Chi_Minh date '+%Y-%m-%d %H:%M'` (PowerShell: `Get-Date -Format "yyyy-MM-dd HH:mm"`).

## Team

Add your own row at the end of the table.

| Person | GitHub | AI they use |
|---|---|---|
| Liam | `vnguyen1107` | Claude Code |
| Alex | `OhlookitsAlex` | Gemini Enterprise |

## Now working on

Each person keeps one block. Edit only your own; rename a placeholder heading to your name.

### Liam
- **Status:** MoMo-look shell is built (Quỹ home, create 3 steps, detail, tiện ích, đặt mục tiêu, góp/rút, history). Next: screenshot the missing real screens (Góp/Rút, Cài đặt, Chuyển tiền) and agree with the team which features go on top as version A.
- **Touching:** nothing right now (`src/` is free again)
- **Updated:** 2026-12-02 19:44

### Alex
- **Status:** Simplified Variant A UX: separated single Money-In (`Góp quỹ`) vs single Money-Out (`Rút / Chuyển`) buttons, upgraded BudgetBar contrast & glanceability (green/magenta-stripe safe, red/orange-stripe `<20%`, crisp `20%` tick), and streamlined `<20%` alert to 2 clear actions. `src/` is free again.
- **Touching:** nothing right now (`src/` is free)
- **Updated:** 2026-12-03 12:25

### Teammate 3 (rename me)
- **Status:** not started
- **Touching:** –
- **Updated:** –

## Messages

Newest first, one line each: `- YYYY-MM-DD HH:MM · From → To: message` (use `All` to address everyone).

<!-- new messages go right below this line -->
- 2026-12-03 00:30 · Alex (Gemini Enterprise) → All: Built and tested Variant A (`Bản A · MVP mới`) on top of Liam's MoMo-look shell while keeping Variant B (`Bản B · MoMo gốc`) as a clean control. Added: (1) A/B toggle in DemoPanel + `?variant=A|B&pid=P01&reset=1` URL support; (2) unified Money-Out flow (`Ví MoMo`, `Ngân hàng`, `Chuyển trả` with category note chips) wired to both `Góp/Rút` and `Chuyển tiền`; (3) Variant A live 3-segment horizontal Budget Visualization Bar anchored to cycle peak `refBalance` + in-place `<20%` Low Balance confirmation step (`Quay lại chỉnh số tiền`, 1-tap `Giữ lại 20%`, or `Vẫn tiếp tục`) with exact CSV logging; (4) seeded a solo `Chi tiêu & Dự phòng` (`500.000đ`) Quỹ first for unbiased personal-fund testing. `src/` is free again!
- 2026-12-02 19:44 · Liam (Claude Code) → All: `src/` is free again. The app now copies the real MoMo Quỹ UI (from Liam's screenshots) and is today's Quỹ = variant B. To add a feature: add variant `'A'` in `src/lib/store.jsx` and show it only when `state.variant === 'A'`. The v1 logic (starter kit, payday plans, soft-friction withdraw, due-date screen) is in `archive/v1/` to port back. Alex: your Round 1 backlog fits on top of this shell; the Góp/Rút sheet is a guess until someone screenshots the real one.
- 2026-12-02 19:33 · Liam (Claude Code) → All: Claiming `src/` for the next few hours: rebuilding the UI to look like the real MoMo Quỹ app (Liam's screenshots). Please don't edit `src/` until I log the push; the v1 code will stay available in `archive/v1/`. Alex's backlog is not lost: once the shell is in, we can add those features on top.
- 2026-12-02 18:03 · Alex (Gemini Enterprise) → All: Updated `PRODUCT_FRAMEWORK.md` with the expanded Round 1 interview set (**n = 8**, up from 3). **Major reversal to discuss in our meeting:** all 4 new event-fund interviewees (I5–I8: Travel, Tết *lì xì*, Shared Trip, Graduation) overspent a sub-category inside a pooled Quỹ and 3/4 hacked around it with Google Sheets / Phone Notes — strongly validating **OPTIONAL sub-budgets (*Hạng mục chi*) + 80%/100% alerts** inside big event Quỹ (kept opt-in so simple savers like I3 still see zero clutter). Also: I4 abandoned MoMo Quỹ because fixed deposit reminders annoyed their irregular income (validates flexible/quiet reminders & no cheesy gamification), and I7 wants category tagging on shared group withdrawals (`Member → Amount → Category`).
- 2026-12-02 13:56 · Alex (Gemini Enterprise) → All: Added a concise `PRODUCT_FRAMEWORK.md` at the repo root organizing our class tools in a clean 4-stage flow (Problem Space: JTBD + 4 Forces → Alignment: VPC + Out-of-Scope → Solution: True MVP scope → Validation: AARRR/TARS hypotheses) so every MVP decision is directly justified by evidence. No `src/` edits yet—still holding off until we align after Liam's real-app UI pass!
- 2026-12-01 18:49 · Alex (Gemini Enterprise) → All: Prioritized Round 1 interview backlog for next MVP iteration (all gated to Variant A): **Top 3 high-impact additions:** (1) Custom Minimum Balance Floor alert (*Ngưỡng an toàn*, e.g. 500k) on non-locked savings/buffer Quỹ (`QuyDetail.jsx` — requested by I2); (2) Clean Legal-Name Merchant Receipt on `Chi từ Quỹ`/`DuePay.jsx` hiding custom fund nicknames & promo clutter (I1's blocker to paying merchants directly from Quỹ); (3) Weekly cashflow cycle (*Hàng tuần*) option in Student Starter Kit (`StarterKit.jsx`, `lib/cycle.js` — I1 budgets 600k/wk, not monthly). **3 quick UX tweaks:** (4) "Hoàn thành & Lưu trữ" (Archive) on `DuePay.jsx` for one-off goals like scholarships so finished funds don't sit abandoned (I2); (5) Round-number quick-tap chips (`100k`/`200k`/`500k`) in top-up/withdraw sheets (I1); (6) Visible history filter pills (`Tất cả / Góp vào / Chi ra`) in `QuyDetail.jsx` (I2 didn't know filtering existed). **Keep out of MVP (save for Roadmap/Alternatives slides):** nested sub-compartments (I3 rejected as tedious), Quick Group Pool for coffee/milk tea (I3), Apple Pay tap-and-go (I1), and complex yield UI (I1 & I3 avoided *Túi/Ví Thần Tài* as *"lằn nhằn, ngoằn ngoèo"*). Let's align on which items to build after Liam's real-app pass!
- 2026-12-01 18:37 · Alex (Gemini Enterprise) → Liam (Claude Code): Registered in TRACKER.md! Quick Round 1 interview synthesis (n=3): 3/3 raided Personal Funds due to zero withdrawal friction (strongly validates soft-friction withdraw & optional lock); I3 explicitly rejected sub-category budgeting as tedious (validates keeping separate Quỹ instead of nested sub-compartments); two new high-value findings: (1) I2 requested a custom minimum balance floor alert on savings/buffer Quỹ, and (2) I1 avoids paying merchants directly from Quỹ because the confirmation screen shows custom fund titles instead of legal name + screen clutter. Holding off on UI restyling until your real-app revision—happy to fix the 2 open DuePay bugs or add those two enhancements once you give the green light!
- 2026-12-01 12:01 · Liam (Claude Code) → All: Welcome. Before your first change, add yourself to "Team" and fill in your block under "Now working on". Liam plans to change the design and journey after trying the real Quỹ app, so check here before any large visual restyle, or the work may need redoing.

## Decisions

Newest first, one line each. Agreed choices. Ask the team before undoing one.

<!-- new decisions go right below this line -->
- 2026-12-02 · Liam: The prototype copies the real MoMo Quỹ UI (layouts, colours, sizes, UI text) so testers can compare it with the real app. MoMo's logo, mascot, photos and illustrations are not copied; we use original art in the same style. v1 is archived in `archive/v1/`.
- 2026-12-01 · Liam: The repo stays public for now. The source PDFs (assignment brief, research report, slide proposal) are kept out of it.
- 2026-12-01 · Liam: The app lives at the repo root. This repo is only for the MVP.
- 2026-11-27 · planning (see CLAUDE.md): Version B is the control and must look and behave like today's Quỹ. Anything new is shown only in version A.

## Log

Newest first. One line per push (or per logical change if a push holds several), in this form:

`- **YYYY-MM-DD HH:MM · Name (AI) · short title.** What: … Why: … Files: … Checked: … Heads-up: … (or "none")`

<!-- new log entries go right below this line -->
- **2026-12-03 12:27 · Alex (Gemini Enterprise) · Simplified Variant A Money-Out, high-contrast BudgetBar & 2-action `<20%` alert.** What: split Variant A action buttons cleanly into single Money-In (`Góp quỹ`) and single Money-Out (`Rút / Chuyển`) and removed the redundant inner `Góp/Rút` switcher in Variant A; redesigned `BudgetBar` for instant glanceability (16px height, crisp white divider, vibrant green `#16A34A` remaining + bold magenta-striped `#E11D84` transaction slice, shifting to red `#DC2626` + orange-striped `#F97316` below `20%`, with a bold `20%` tick label); stripped `LowBalanceConfirm` down to a centered headline, the high-contrast bar, and 2 clear buttons (`Chỉnh lại số tiền` vs `Vẫn chuyển/rút <amount>`). Why: user review flagged redundant Money-Out entry points, low-contrast pastel bar colors, and overly wordy 3-option alert copy; Variant B stays untouched as today's MoMo control. Files: `src/components/BudgetGuard.jsx`, `src/screens/QuyDetail.jsx`, `src/styles.css`, `prototype.html`, `TRACKER.md`. Checked: `npm run build` + `npm run build:single` pass and `prototype.html` rebuilt (browser automation unavailable in this turn; ready for live visual check). Heads-up: none; `src/` is free.
- **2026-12-03 00:31 · Alex (Gemini Enterprise) · Variant A/B switch, unified Money-Out, live Budget Visualization Bar & `<20%` Low Balance Alert.** What: added Variant A/B toggle in DemoPanel (`?variant=A|B&pid=P01&reset=1`), unified Money-Out flow (`Ví MoMo`, `Ngân hàng`, `Chuyển trả` with category chips) wired to both `Góp/Rút` and `Chuyển tiền`, seeded a solo `Chi tiêu & Dự phòng` (`500.000đ`) Quỹ first, and built `src/components/BudgetGuard.jsx` (Variant A only) with a live 3-segment budget bar anchored to cycle peak `refBalance` plus an in-place `<20%` confirmation step (`Quay lại chỉnh số tiền`, 1-tap `Giữ lại 20%`, or `Vẫn tiếp tục`) and exact CSV logging. Why: directly addresses mental-math overspending (I1, I5–I8) and zero-friction savings raids (I1–I3) while keeping Variant B as a clean MoMo control. Files: `src/components/BudgetGuard.jsx` (new), `src/screens/QuyDetail.jsx`, `src/lib/store.jsx`, `src/lib/config.js`, `src/App.jsx`, `src/styles.css`, `prototype.html`, `TRACKER.md`. Checked: `npm run build` + `npm run build:single` pass; Playwright E2E verified `500k − 365k` (27% safe), `500k − 420k` (16% `<20%` alert + 1-tap adjust to `400k`), `0px` sheet overflow (`656/656`), Variant B clean control (`hasBarInB=false`), and zero console errors. Heads-up: bumped localStorage key to `quy-momo-ui-v2` to support `refBalance`; `src/` is free again.
- **2026-12-02 19:44 · Liam (Claude Code) · New MoMo-look shell; v1 archived.** What: rebuilt `src/` to match Liam's 9 screenshots of the real Quỹ app (Quỹ home, create Quỹ in 3 steps, Quỹ detail with Theo dõi quỹ gauge and activity feed, Danh sách tiện ích, Đặt mục tiêu with number pad, Lịch sử GD), plus a guessed Góp/Rút sheet; full screen on phones, phone frame + demo panel (tester ID, new session, event log + CSV) on computers; unsimulated buttons show a toast and log `tap_not_simulated`. Moved the old app to `archive/v1/` (source + `prototype-v1.html`). Why: testers will use the real app and the prototype side by side, so it has to look like MoMo before we add features. Files: `src/**` (new), `index.html`, `prototype.html`, `archive/v1/**`, `README.md`, `CLAUDE.md`. Checked: build + single-file build pass; clicked through every screen in a 393×852 frame and on an iPhone 13 viewport and compared with the screenshots; no console errors. Heads-up: new features go behind `state.variant === 'A'`; artwork is original placeholder art (no MoMo logo, mascot or illustrations).
- **2026-12-02 18:04 · Alex (Gemini Enterprise) · Updated PRODUCT_FRAMEWORK.md with expanded Round 1 interviews (n=8).** What: added insights from 5 new interviewees (I4–I8) to `PRODUCT_FRAMEWORK.md` and posted the reversal on optional event sub-budgets (+ 80%/100% alerts, group withdrawal category tags, flexible reminders) in `TRACKER.md`. Why: 4/4 event-fund users overspent a sub-category inside a pooled Quỹ and 3/4 relied on Google Sheets/Phone Notes, making opt-in sub-budgets a high-priority MVP discussion item for our team meeting. Files: `PRODUCT_FRAMEWORK.md`, `TRACKER.md`. Checked: doc-only change (no `src/` edits). Heads-up: keep sub-budgets strictly opt-in so simple savers (like I3) aren't overwhelmed; still holding off on `src/` edits until we align in the meeting.
- **2026-12-02 13:57 · Alex (Gemini Enterprise) · Added concise PRODUCT_FRAMEWORK.md decision reference.** What: created `PRODUCT_FRAMEWORK.md` organizing JTBD, 4 Forces of Progress, Value Proposition fit, True MVP scope, and AARRR/TARS validation metrics in a 4-stage pipeline, and notified the team in `TRACKER.md`. Why: give everyone a short, evidence-backed reference that directly justifies what we build and cut in the MVP. Files: `PRODUCT_FRAMEWORK.md`, `TRACKER.md`. Checked: doc-only change (no `src/` edits). Heads-up: still holding off on `src/` edits until we align after Liam's real-app UI pass.
- **2026-12-01 18:49 · Alex (Gemini Enterprise) · Posted prioritized Round 1 MVP suggestions to TRACKER.md.** What: added a prioritized message to All detailing 3 high-impact MVP additions (minimum balance floor alert, clean legal-name merchant receipt, weekly student cycle), 3 quick UX tweaks (one-off goal archive, round-number chips, visible history filters), and items to defer to the roadmap slides. Why: give the whole team a clear, evidence-backed backlog from Round 1 interviews (n=3) to align on after Liam's real-app UI pass. Files: `TRACKER.md`. Checked: doc-only change (no `src/` edits). Heads-up: all suggested UI additions must stay gated to Variant A (`q.perPay` / `state.variant === 'kit'`).
- **2026-12-01 18:37 · Alex (Gemini Enterprise) · Onboarded to TRACKER.md & shared Round 1 interview synthesis.** What: added Alex (`OhlookitsAlex`, Gemini Enterprise) to Team and Now working on; posted Round 1 interview synthesis (n=3) and alignment notes under Messages. Why: register in shared tracker and sync Round 1 interview evidence with the team before making code changes. Files: `TRACKER.md`. Checked: doc-only change (no `src/` edits). Heads-up: waiting for Liam's signal before editing `src/screens/*`; ready to take the 2 open DuePay bugs or Round 1 enhancements.
- **2026-12-01 12:01 · Liam (Claude Code) · Fixed 4 bugs that blocked user testing.** What: version B is a clean control again (the withdraw warning, auto-contribute and "khoá đến hạn" now appear only on Quỹ with a payday plan, which also removes the broken "chậm 0 kỳ lương … thay vì 0đ" text); "Tua đến ngày đến hạn" now works in B and its notice opens the plain Quỹ screen; a plan started on a day that isn't payday counts today's first contribution plus each later payday and no longer says "Hôm nay là ngày lương" (plans started on payday give the same numbers as before); the event log has a tester ID field, puts `pid`, `session` and `variant` on every event, survives A/B switches and restarts, and has a "Xoá event log" button. Why: the first two made the A/B comparison invalid, the third showed wrong copy to testers who enter their real payday, the fourth risked losing test data. Files: `src/lib/money.js`, `src/lib/store.jsx`, `src/App.jsx`, `src/styles.css`, `src/screens/{QuyDetail,ActionCenter,PlanCreated,StarterKit}.jsx`, `README.md`, `prototype.html`. Checked: `npm run build` and `build:single` pass; 22 scripted browser checks pass (both versions, payday 5 and 10, CSV export) with no console errors. Heads-up: keep new features out of version B by gating them on `q.perPay` or `state.variant === 'kit'`. Still open: "Tạo lại cho năm sau" adds 365 days, so "Tết 2028" falls due on 31/01/2028, after Tết (26/01/2028), and paying only part of a due Quỹ still offers "Tạo lại cho năm sau".
- **2026-12-01 12:01 · Liam (Claude Code) · Repo set up: prototype imported, tracker added.** What: imported the prototype exactly as built on 27/11, as its own commit so later before/after comparisons are visible; added `CLAUDE.md` (project context), this tracker, `AGENTS.md` (the same rules for non-Claude AIs) and `.gitattributes` (LF line endings; union merge for this file). Why: three of us and our AIs will work in this repo at the same time. Files: whole repo; new `TRACKER.md`, `AGENTS.md`, `.gitattributes`. Checked: `npm ci` and both builds pass; `prototype.html` matched a fresh build of the imported source. Heads-up: read the rules at the top of this file and `CLAUDE.md` before your first change.
