# University Server Hosting & Session Telemetry

> The team's online test website now runs on Vercel + Convex (see `../HOSTING.md`). This server is still the offline /
> self-hosted option; it receives exactly the same session snapshots.

This folder provides a **zero-dependency Node.js server** (`telemetry-server.mjs`) that serves the built Quỹ MoMo prototype and automatically records **1 row per user session** — including partial sessions if a tester closes the tab or leaves midway.

## Quick Start (University Server or Local)

```bash
# 1. Build the prototype files
npm run build:all

# 2. Start the server (default port 8080)
PORT=8080 node server/telemetry-server.mjs
```

### Shareable Test Links
- **Variant A (MVP) + 7-Day Simulation:** `http://<your-server>:8080/?variant=A&sim=1&reset=1`
- **Variant B (MoMo gốc) + 7-Day Simulation:** `http://<your-server>:8080/?variant=B&sim=1&reset=1`
- **Pure Showcase (no sim):** `http://<your-server>:8080/prototype-mvp.html` or `prototype-momo-goc.html`

### Viewing & Exporting Collected Data
- **Live JSON:** `GET /api/sessions`
- **1-Row-Per-Session CSV (Excel / R / Python):** `GET /api/export.csv`
- **On-disk files (auto-created in `data/`):**
  - `data/sessions.jsonl` — append-only audit trail of every snapshot
  - `data/sessions-summary.json` — latest deduplicated snapshot per `sessionId`
  - `data/sessions-summary.csv` — ready-to-analyze spreadsheet

## How Mid-Session Drop-Offs Are Handled
- Every new page load (`?reset=1`) or clicking **Bắt đầu phiên mới** creates a unique `sessionId`.
- The client automatically sends debounced snapshots during use and a guaranteed `navigator.sendBeacon` snapshot on `pagehide`, `beforeunload`, and `visibilitychange` (`hidden`).
- The server **upserts by `sessionId`**: if a tester drops off on Day 3, their row is saved with `status = "abandoned"`, `lastDayReached = 3`, and all metrics gathered up to that moment.

## Optional Google Sheets Fallback
If you want to log to a Google Sheet instead of the university server, paste `google-apps-script.gs` into **Extensions → Apps Script**, deploy as a Web App (`Anyone`), and open the prototype with `?endpoint=<WEB_APP_URL>&sim=1`.