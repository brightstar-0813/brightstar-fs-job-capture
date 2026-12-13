# Operate

## Progress checklist

Copy and update when running or debugging:

```
FS Job Capture:
- [ ] 1. Confirm .env (RECENT_DAYS, CAPTURE_*, Slack webhook, optional sheet URLs)
- [ ] 2. Run capture or trigger via API/scheduler
- [ ] 3. Check console: per-source counts, skipped reasons, "source health" table
- [ ] 4. Verify download/jobs_latest.csv + store.json
- [ ] 5. Optional: Slack summary / GET /api/status
- [ ] 6. Optional: warehouse append / sheet:sync if Sheets were enabled
```

## Manual capture

```bash
npm run test:filter
npm run capture
```

Writes under `DATA_DIR` (default `download/`):

- `jobs_latest.csv`
- `NN_{source}_jobs_latest.csv`
- `07_workday_jobs_latest.csv`
- `store.json`

## Local API

```bash
npm start
```

Useful checks:

```bash
curl http://127.0.0.1:3848/api/health
curl http://127.0.0.1:3848/api/status
curl -X POST http://127.0.0.1:3848/api/run
curl "http://127.0.0.1:3848/api/export.csv"
```

Cron inside the API process uses `CRON_SCHEDULE` (default `0 5,17 * * *` = 5 AM and 5 PM). Port 3848 keeps this bot independent from `sf-job-capture` on 3847.

## Windows Task Scheduler

```bash
npm run schedule:install
```

| Task | Behavior |
|------|----------|
| `FSJobCapture_5am5pm` | Capture at 5 AM and 5 PM local |
| `FSJobCapture_API_AtLogon` | Starts `node src/server.js` at logon |

Individual: `npm run schedule:dice`, `npm run schedule:api`.

```powershell
Get-ScheduledTask -TaskName FSJobCapture_5am5pm, FSJobCapture_API_AtLogon
Start-ScheduledTask -TaskName FSJobCapture_5am5pm
```

## Sheets sync

Off by default. When URLs are configured:

```bash
npm run sheet:sync
npm run sheet:replace
```

Requires live Apps Script deployment with `appendWarehouse` / `replaceWarehouse`.

## Indeed (optional browser mode)

1. Set `CAPTURE_INDEED=true` and `INDEED_MODE=browser` if you need the Playwright scrape.
2. `npm run indeed:login` once (headed Cloudflare).
3. `npm run capture`.

Default Indeed path is the mobile GraphQL API.

## Chrome extension DOM path (parallel to Node)

1. `npm start` (or scheduled API) on `127.0.0.1:3848`.
2. Load `extension/` unpacked in Chrome; stay signed in on the boards you enable.
3. Open the toolbar **popup** → check sources (Indeed / Zip / Monster / CareerBuilder / JobRight) → **Start**.
4. Options page: queries, max pages, schedule hours, dry-run, bid-tracker exclude.
5. On CAPTCHA / login / Cloudflare: badge `!` → finish challenge → **Resume**. Offline API → jobs buffer; use **Flush buffer**.
6. Or queue via `POST /api/extension/capture` `{ "sources": ["indeed","jobright"] }` (poll ~1 min).

Node scheduled capture (feeds / Playwright / JobRight `/swan`) is unchanged and independent. Prefer extension for login-gated boards; keep Node `CAPTURE_INDEED` / Monster / CB off if you only want the extension path for those.

## Diagnose empty / failing boards

| Symptom | Likely cause | Action |
|---------|--------------|--------|
| Source logs `0` jobs | Filters too strict / queries miss | Check `[filter] skip …` reasons; widen seeds temporarily |
| Playwright board empty + `(blocked)` | Cloudflare / bot detection | Keep off; prefer APIs; try headed login helpers if needed |
| USAJOBS / Adzuna / Google Jobs empty | Missing keys | Set keys in `.env`; confirm flag not `"false"` |
| JobRight `degraded` / `auth` | Session missing or expired (401 / 41001) → anonymous fallback | `npm run jobright:login`; check `JOBRIGHT_AUTH_PATH` |
| JobRight anonymous `CHALLENGED` | Rate-limit challenge after ~30 SSR requests | Expected without login; log in for full results |
| Built In 0 links | IP-geo scoping (`allLocations=true` missing) or page renders late | Keep `allLocations=true`; selector wait in `builtin/search.js` |
| SimplyHired `error` | Python / `curl_cffi` missing | `npm run py:setup`; set `PYTHON_BIN` |
| Indeed `blocked` / `error` | Mobile GraphQL key / schema changed | Check `[indeed]` log GraphQL error; fallback `INDEED_MODE=browser` |
| Port conflict / health 3847 | SF bot still on 3847 | This bot should use `PORT=3848` |
| Good CSV but no sheet rows | Sync off / stale web app | `SYNC_JOBS_SHEET=true`; redeploy Apps Script; check `JOBS_SHEET_WEBAPP_URL` |
| Jobs already applied still appear | Bid-tracker exclude off or failed | Enable exclude and set a link-viewable sheet URL |
| Capture says already running | Overlap | Wait; only one `runCapture` at a time |

## Safe update loop

1. Change adapter / filter / config.
2. `npm run test:filter`.
3. Narrow `.env` toggles (disable unrelated `CAPTURE_*`) for a fast test.
4. `npm run capture`.
5. Inspect console skip reasons + `download/jobs_latest.csv` / `store.json`.
6. Re-enable sources; full capture.
