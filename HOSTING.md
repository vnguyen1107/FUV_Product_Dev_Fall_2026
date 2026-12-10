# Hosting the test website (Vercel + Convex, both free)

- **Vercel** hosts the prototype as a public website and rebuilds it on every push to `main`.
- **Convex** stores one row per test session. A tester who closes the tab midway still leaves a row.

You only set this up once, in a browser (a phone works). The code is already in the repo:
- `vercel.json`, `scripts/vercel-build.mjs`, `scripts/make-web.mjs` (the website build)
- `convex/` (the database and its endpoints)
- `src/lib/useSessionSync.js` (sends the sessions)

## What testers get

| Link | What it is |
|---|---|
| `https://<project>.vercel.app/a` | **Tester link, version A (MVP).** Intro → 7 tasks → 5 questions. Data is recorded. |
| `https://<project>.vercel.app/b` | **Tester link, version B (MoMo gốc).** Same flow. Data is recorded. |
| `https://<project>.vercel.app/1` | **Tester link, both versions: gốc → MVP.** One intro → 7 tasks on B → 5 questions → 7 tasks on A → 5 questions. Two rows per tester. |
| `https://<project>.vercel.app/2` | **Tester link, both versions: MVP → gốc.** Same flow, A first. |
| `https://<project>.vercel.app/mvp` | MVP showcase (locked A). Nothing is recorded. |
| `https://<project>.vercel.app/goc` | MoMo gốc showcase (locked B). Nothing is recorded. |
| `https://<project>.vercel.app/` | Both versions with the A/B switch in the demo panel (`?variant=A&sim=1` runs the test, then offers lượt 2 on the other version). |

- **Reloading continues the test.** A tester who reloads the page, or comes back later, picks up where they left off until they have sent the questions.
- **To start a new tester on the same phone:** use the "Người thử tiếp theo" link on the thank-you screen, or add `?reset=1` to the link.
- **Both-version links (`/1`, `/2`):** each version has its own scenario (gốc: Đà Lạt, MVP: concert) and its own
  questions. After the first version's questions the tester moves straight on to the second version (a reload keeps
  them there). Each version is a row; the two rows share `pairId`, and `pairOrder` says the order (`BA` = /1, `AB` = /2),
  `runOrder` says which came first. Split the 5 ratings by `variant` (and check order effects with `runOrder`).
- **The test and the showcase pages don't mix.** `/a` and `/b` keep their own storage, so `/mvp` and `/goc` never open mid-test.

A session is sent to Convex only when the tester has seen the recording notice:
- the test's intro screen (`/a`, `/b` or `?sim=1`) shows it, or
- a moderator typed a tester ID in the demo panel.

Everything else stays in the tester's own browser. Search engines are told not to index the site.

## Setup (about 10 minutes, once)

### 1. Convex: create the database and a deploy key
1. Go to **dashboard.convex.dev** and sign in with GitHub.
2. **Create a project.** Name it, for example, `fuv-quy-test`.
3. Open the project's **Production** deployment.
4. Go to **Settings → URL & Deploy Key → Generate Production Deploy Key**, then copy the key.
   - Treat it like a password. Don't paste it in chat, the repo or TRACKER.md.
5. Stay in **Settings → Environment Variables** and add `EXPORT_KEY`.
   - Its value is any long random password you choose. It protects the data downloads.

### 2. Vercel: host the site
1. Go to **vercel.com** and sign up with GitHub (the free Hobby plan).
2. Choose **Add New… → Project**, then import `FUV_Product_Dev_Fall_2026`.
3. **Project name:** pick one without "momo", for example `fuv-quy-prototype`. It becomes the address.
4. Leave Framework, Build and Output as they are. `vercel.json` sets them.
5. Under **Environment Variables**, add `CONVEX_DEPLOY_KEY` with the key from step 1.4.
   - Select the **Production** environment only.
6. Press **Deploy**.
   - The build log should end with: `Session data → https://….convex.cloud`.

From now on, every push to `main` redeploys both the site and the Convex functions.

## Getting the data

Your Convex address is in the Convex dashboard, under **Settings → URL & Deploy Key → HTTP Actions URL**. It ends in `.convex.site`.

| Download | Link |
|---|---|
| One row per session (Excel / Google Sheets) | `https://<name>.convex.site/export.csv?key=<EXPORT_KEY>` |
| One row per event, all sessions | `https://<name>.convex.site/events.csv?key=<EXPORT_KEY>` |
| End-of-test questions only (one row per tester who answered) | `https://<name>.convex.site/survey.csv?key=<EXPORT_KEY>` |
| Everything (JSON) | `https://<name>.convex.site/export.json?key=<EXPORT_KEY>` |

You can also browse the `sessions` table in the Convex dashboard (**Data**).

- **Keep the export links private.** The key is in the link.
- **To change the key:** edit `EXPORT_KEY` in Convex.

## Rules for the test

- **Tell every tester** that the session is recorded. The start screen says it too.
- **Use names or codes only.** Testers type a first name or a code (P01…), never a full name or contact details.
- **Share the links only with testers, the class and MoMo's team.** The site shows MoMo's branding and must never
  pass for the real app.
- **Free plans:**
  - Vercel Hobby is for non-commercial projects, which a class project is.
  - Convex's free plan is far above what a user test needs.

## If something goes wrong

| What you see | What to do |
|---|---|
| The build log says `Building without Convex` | `CONVEX_DEPLOY_KEY` is missing or not set for Production. Add it and redeploy. |
| `export.csv` says 401 | `EXPORT_KEY` isn't set in Convex, or the `?key=` is wrong. |
| No rows appear | The tester didn't use a `?sim=1` link or a tester ID. Check the demo panel's "Lưu trữ phiên" line: it shows where sessions go. |
| Local testing without Vercel | `server/telemetry-server.mjs` still works the same way (see `server/README.md`). |

## The end-of-test questions

Each question is rated from 1 to 10 and is the same in both versions, so A and B can be compared. The column names
are the ones used in the CSV files.

| Column | Question (Vietnamese, as shown) | What it measures |
|---|---|---|
| `rateTaskSupport` | Ứng dụng hỗ trợ bạn hoàn thành các nhiệm vụ tốt đến mức nào? | Usability |
| `rateKnowLeft` | Khi quyết định mua gì, bạn biết rõ mình còn bao nhiêu tiền để tiêu đến mức nào? | Seeing what's left to spend |
| `rateSpendWisely` | Ứng dụng giúp bạn cân nhắc trước khi tiêu tiền (như lúc có Flash Sale hay bạn bè rủ đi chơi) đến mức nào? | Impulse spending |
| `rateProtectSavings` | Ứng dụng giúp bạn giữ được tiền tiết kiệm cho mục tiêu, kể cả khi có khoản chi bất ngờ, đến mức nào? | Savings taken for other things (the core problem) |
| `rateManageBetter` | Nếu đây là ứng dụng thật, nó sẽ giúp bạn quản lý tiền tốt hơn đến mức nào? | Overall value |
| `surveyComment` | Có điều gì làm bạn bối rối hoặc thấy khó dùng không? (không bắt buộc) | Open feedback |

The question texts live in `SURVEY_QUESTIONS` in `src/lib/sim.js`. If you change one, change this table too, and don't
change wording in the middle of a test round, or the answers can't be compared.
