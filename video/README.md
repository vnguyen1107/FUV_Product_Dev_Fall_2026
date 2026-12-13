# Concept ad video: Quỹ MoMo MVP

A 56-second concept video (1920×1080, 30 fps) for the final presentation. It opens on a group chat where friends
complain about money, one of them suggests Quỹ MoMo, and the video then shows how version A answers each complaint.

It is a **class-project concept video**, not a MoMo release; the end card says so. The chat is scripted from the team's
research (see `../RESEARCH.md`), not real people.

**Finished videos are not kept in this repo** (it is public). Render locally, share the MP4 outside git.

## Run it

```
cd video
npm install
npm run studio     # preview and scrub in the browser
npm run audio      # makes public/audio/mix.wav (needs python3 + numpy)
npm run render     # writes out/quy-momo-ad.mp4 (run `npm run audio` first)
```

On Windows PowerShell, if npm scripts are blocked: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

## How it is built

- **Remotion** (React). Every frame is drawn by code, so a change is an edit and a re-render.
- **The app screens are real.** `npm run capture` opens `../prototype-mvp.html` (locked version A), walks through
  the story and saves each screen to `public/app/` plus the positions of the UI pieces to `src/data/app.json`.
  The video only moves, crops and highlights those pictures. Re-capture after the prototype changes
  (needs Playwright: `npm i -D playwright && npx playwright install chromium`), then check the zooms still land.
- **One timing file.** `src/timeline.mjs` holds the chat script, the on-screen copy, every cut and every sound cue.
  Timing is written in bars and beats at 120 BPM (1 beat = 15 frames), so picture and music stay in step.
- **Sound is generated**, nothing is downloaded: `audio/make_audio.py` builds the effects and a temporary beat
  from sine waves and noise, at the frames listed by `timeline.mjs`.

| File | What is in it |
| --- | --- |
| `src/timeline.mjs` | Chat messages, captions, tagline, sources line, all timings, sound cues |
| `src/Ad.jsx` | The film: camera moves, which screen shows when, highlights, end card |
| `src/components/` | Phone, chat screen, big bubbles, app screens, captions, background |
| `scripts/capture.cjs` | Captures the real version A screens |
| `audio/make_audio.py` | Sound effects, temporary beat, final mix |
| `scripts/frames.mjs`, `scripts/sheet.sh` | Render single frames / contact sheets for a quick check |

## Still placeholder

- **Music.** The beat is a stand-in made in code so the cuts have something to land on. For the final video, pick a
  royalty-free track (about 120 BPM, a build-up then a drop), save it as `audio/music.mp3` and run
  `MUSIC_DROP_SECONDS=<where the drop is in the track> npm run audio`. The drop is lined up with the video's drop at 0:16.
  `audio/music.*` is git-ignored: don't push licensed audio. A track at another tempo needs `BEAT`/`BAR` changed in
  `src/timeline.mjs`.
- **Avatars.** Illustrated faces from DiceBear "Lorelei" (CC0). Swap the three files in `public/avatars/`.

## Rules for this folder

- Vietnamese copy only; nicknames only (no real names); generic chat look (not a copy of any chat app).
- Only show what version A really does, and only numbers that have a source in `../RESEARCH.md`.
- Keep the concept label on the end card.
- This folder has its own `package.json`. It does not touch the prototype in `../src` or the website build.
