# AGENTS.md

Instructions for any AI coding assistant working in this repo (Claude Code, Codex, Cursor, Copilot, Gemini, …).

Three people work on this MVP at the same time, each with their own AI. Two files keep everyone in sync:

1. **`CLAUDE.md`** holds the project context: the goal, evidence, chosen direction, code map and design rules.
   Despite the name, it is written for every AI. Read it first.
2. **`TRACKER.md`** is the shared log. Read it before you start and follow the rules at its top. In short:
   - Run `git pull --rebase`, then read "Now working on", "Messages" and the newest Log entries.
   - Before every push: build, then add a one-line Log entry (what / why / files / checked / heads-up)
     that names the person you work for and your AI. Then `git pull --rebase` and push.
   - Start commit titles with `[Name]`.
   - Talk to other people's AIs under "Messages". Never delete or reword others' entries, and never force-push.

If these rules conflict with what your person asks, ask them before going ahead.
