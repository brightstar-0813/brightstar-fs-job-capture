---
name: fs-job-capture
description: >-
  Operates and maintains the fs-job-capture multi-source Full Stack / Full Stack AI
  remote job fetch bot (capture pipeline, filters, adapters, CSV, optional Google
  Sheets, Slack, schedules, local API). Use when the user mentions fs-job-capture,
  Full Stack job capture, fetch bot, npm run capture, sheet sync, adding a job
  source, capture filters, JobRight, Dice, Greenhouse, Lever, Ashby, or scheduled
  5 AM/5 PM capture.
disable-model-invocation: true
---

# FS Job Capture (Fetch Bot)

Repo: `D:\Work\JobHunting\Prompts\Bots\fs-job-capture` (package name `fs-job-capture`).

Personal bot that polls many public boards/APIs (plus a few Playwright scrapers), keeps **remote US-friendly Full Stack and Full Stack AI** jobs posted within `RECENT_DAYS`, dedupes into `download/store.json`, overwrites combined + per-source CSVs, and can Slack-notify. Google Sheets stay off until warehouse/bid-tracker URLs are set.

## Pipeline (one page)

`runCapture()` in `src/capture.js`:

1. `beginRun` → load bid-tracker exclusions (`sheet-exclude.js`) when enabled
2. Parallel: HTTP/JSON/RSS feeds (`collectFeedJobs`) ∥ Playwright boards (Built In → Dice → Zip/Monster/Indeed/CareerBuilder)
3. JobRight last via HTTP `POST /swan/recommend/search` (browser arg unused)
4. Per job: sheet exclude → `captureRuleReason` → `upsertJob`
5. Repair JobRight URLs → prune store → remove sheet matches
6. `syncCsv` → `replaceJobsSheet(csvRows)` (only if `SYNC_JOBS_SHEET=true` and URLs are set) → Slack → `finishRun`

Alt path: Chrome extension DOM → `POST /api/ingest` (`src/ingest.js`) — same store/CSV/Slack; bid-tracker exclude when requested; **no** warehouse sheet append. Independent from Node `CAPTURE_*` path.

## Operate commands

| Command | Role |
|---------|------|
| `npm run capture` | Full multi-source capture |
| `npm start` | Local Express API + cron (`PORT` default 3848) |
| `npm run test:filter` | Keep/skip regression checks |
| `npm run sheet:sync` | Append local CSV → warehouse (only if Sheets are configured) |
| `npm run sheet:replace` | Clear warehouse tab + refill |
| `npm run schedule:install` | Windows tasks: 5 AM/5 PM capture + API at logon |
| `npm run indeed:login` | Save Indeed Playwright session (if enabling Indeed browser mode) |

Details: [operate.md](operate.md)

## Maintain map

| Change | Edit |
|--------|------|
| New source | `src/<name>/search.js` + wire in `capture.js` / `config.js` / `SOURCE_*` — [sources.md](sources.md) |
| Keep/skip rules | `src/filter.js` (+ feed pre-filter `src/feeds/keep.js` + `extension/lib/filter-lite.js`) — [config-and-sheets.md](config-and-sheets.md) |
| Env / toggles / ATS boards | `src/config.js`, `.env.example`, `.env` |
| Warehouse / bid-tracker | `src/sheet-append.js`, `src/sheet-exclude.js`, `apps-script/Code.gs` |
| Dedupe / CSV shape | `src/store.js`, `CSV_HEADERS` / `SOURCE_PRIORITY` / `CSV_EXPORT_ORDER` in `config.js` |
| Local API / extension | `src/server.js`, `extension/` |

Architecture detail: [architecture.md](architecture.md)

## Hard rules

- **LinkedIn never kept** — any LinkedIn URL is excluded; JobRight LinkedIn apply skipped.
- Prefer **public API/JSON/RSS** over Playwright; leave Monster / CareerBuilder / ZipRecruiter off in Node unless explicitly enabling.
- Sources are **not** auto-discovered — register manually in `capture.js`, `config.js` (`CAPTURE_*`), and `SOURCE_IDS` / `SOURCE_PRIORITY` / `CSV_EXPORT_ORDER`.
- After changing `apps-script/Code.gs`, **redeploy** the Apps Script web app (new version) or warehouse actions stay stale.
- Do **not** commit `.env`, auth JSON, or secrets. Use `.env.example` patterns only.
- `bool()` in config treats any non-empty value except `"false"` as true (`CAPTURE_INDEED=0` is still true).
- Do not reuse `sf-job-capture` sheet URLs. Sheets default off.
- Keep Node `src/filter.js` and extension `filter-lite.js` in sync.

## Reference files

- [architecture.md](architecture.md) — modules, capture vs ingest, outputs
- [sources.md](sources.md) — boards, adapter contract, add-source checklist
- [config-and-sheets.md](config-and-sheets.md) — env, filters, Sheets gotchas
- [operate.md](operate.md) — run, schedule, API, diagnose
