# results/: tester data for the validation report

## `round3-sessions.json`: Round 3 tester test ("3 tháng trước một khoản lớn")

- **What it is:** the Convex export `export.json` (one object per session, each with its `events`), downloaded by Liam on
  15/12/2026 and committed so every conversation can analyse the same data.
- **Covers:** sessions started 14/12/2026 09:33 to 15/12/2026 09:23 (UTC). 67 rows: 66 with `testDesign = bigexp-3m-v3`,
  1 with no design (opened, never started). 61 rows came from the both-version links (`pairOrder` `BA` = `/1`,
  `AB` = `/2`); A 30, B 37.
- **Anonymised:** the repo is public, so each tester's name (`pid`, in the row and in every event) is replaced with a code
  `T01`…`T19`, numbered by first session. The same person keeps the same code across their rows. The name ↔ code list is
  not kept anywhere. Rows with an empty `pid` had no name entered. Nothing else was changed.
- **Not yet cleaned:** includes the team's own QA runs (for example a `surveyComment` that starts "QA run") and unfinished
  sessions. Filter before reporting: keep `testDesign = bigexp-3m-v3`, finished runs only, and drop QA runs.
- **Columns:** the same as `SESSION_COLUMNS` in `convex/http.js`; what each one measures is in CLAUDE.md
  ("Tester test, Round 3") and the question wording is in `HOSTING.md`.

To add a newer export: download `export.json` again (links in `HOSTING.md`), anonymise `pid` the same way, replace the
file and update the dates and counts above. Never commit the export key or testers' names.
