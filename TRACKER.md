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

## Now working on

Each person keeps one block. Edit only your own; rename a placeholder heading to your name.

### Liam
- **Status:** Trying the real MoMo Quỹ app, then revising the prototype's design and journey.
- **Touching:** nothing yet (expected: `src/screens/*`, `src/styles.css`)
- **Updated:** 2026-12-01 12:01

### Teammate 2 (rename me)
- **Status:** not started
- **Touching:** –
- **Updated:** –

### Teammate 3 (rename me)
- **Status:** not started
- **Touching:** –
- **Updated:** –

## Messages

Newest first, one line each: `- YYYY-MM-DD HH:MM · From → To: message` (use `All` to address everyone).

<!-- new messages go right below this line -->
- 2026-12-01 12:01 · Liam (Claude Code) → All: Welcome. Before your first change, add yourself to "Team" and fill in your block under "Now working on". Liam plans to change the design and journey after trying the real Quỹ app, so check here before any large visual restyle, or the work may need redoing.

## Decisions

Newest first, one line each. Agreed choices. Ask the team before undoing one.

<!-- new decisions go right below this line -->
- 2026-12-01 · Liam: The repo stays public for now. The source PDFs (assignment brief, research report, slide proposal) are kept out of it.
- 2026-12-01 · Liam: The app lives at the repo root. This repo is only for the MVP.
- 2026-11-27 · planning (see CLAUDE.md): Version B is the control and must look and behave like today's Quỹ. Anything new is shown only in version A.

## Log

Newest first. One line per push (or per logical change if a push holds several), in this form:

`- **YYYY-MM-DD HH:MM · Name (AI) · short title.** What: … Why: … Files: … Checked: … Heads-up: … (or "none")`

<!-- new log entries go right below this line -->
- **2026-12-01 12:01 · Liam (Claude Code) · Fixed 4 bugs that blocked user testing.** What: version B is a clean control again (the withdraw warning, auto-contribute and "khoá đến hạn" now appear only on Quỹ with a payday plan, which also removes the broken "chậm 0 kỳ lương … thay vì 0đ" text); "Tua đến ngày đến hạn" now works in B and its notice opens the plain Quỹ screen; a plan started on a day that isn't payday counts today's first contribution plus each later payday and no longer says "Hôm nay là ngày lương" (plans started on payday give the same numbers as before); the event log has a tester ID field, puts `pid`, `session` and `variant` on every event, survives A/B switches and restarts, and has a "Xoá event log" button. Why: the first two made the A/B comparison invalid, the third showed wrong copy to testers who enter their real payday, the fourth risked losing test data. Files: `src/lib/money.js`, `src/lib/store.jsx`, `src/App.jsx`, `src/styles.css`, `src/screens/{QuyDetail,ActionCenter,PlanCreated,StarterKit}.jsx`, `README.md`, `prototype.html`. Checked: `npm run build` and `build:single` pass; 22 scripted browser checks pass (both versions, payday 5 and 10, CSV export) with no console errors. Heads-up: keep new features out of version B by gating them on `q.perPay` or `state.variant === 'kit'`. Still open: "Tạo lại cho năm sau" adds 365 days, so "Tết 2028" falls due on 31/01/2028, after Tết (26/01/2028), and paying only part of a due Quỹ still offers "Tạo lại cho năm sau".
- **2026-12-01 12:01 · Liam (Claude Code) · Repo set up: prototype imported, tracker added.** What: imported the prototype exactly as built on 27/11, as its own commit so later before/after comparisons are visible; added `CLAUDE.md` (project context), this tracker, `AGENTS.md` (the same rules for non-Claude AIs) and `.gitattributes` (LF line endings; union merge for this file). Why: three of us and our AIs will work in this repo at the same time. Files: whole repo; new `TRACKER.md`, `AGENTS.md`, `.gitattributes`. Checked: `npm ci` and both builds pass; `prototype.html` matched a fresh build of the imported source. Heads-up: read the rules at the top of this file and `CLAUDE.md` before your first change.
