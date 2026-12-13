# Config, filters, and Sheets

Config loads via `dotenv` from project-root `.env` in `src/config.js`. Template: `.env.example`.

## Env groups

| Area | Keys |
|------|------|
| Runtime | `PORT` (default 3848), `DATA_DIR`, `STORE_FILE`, `CSV_LATEST_FILE`, `HEADLESS`, `DELAY_MS`, `CRON_SCHEDULE` |
| Search | `SEARCH_Q`, `SEARCH_QUERIES`, `MAX_PAGES`, `SEARCH_EXTRA_PAGES`, `PAGE_SIZE`, `RECENT_DAYS`, `ROLE_TITLES`, `ROLE_PAGES`, `JOBRIGHT_TITLES`, `JOBRIGHT_MAX_PAGES`, `JOBICY_TAGS` |
| Source toggles | `CAPTURE_*` for every wired board |
| API keys | `USAJOBS_API_KEY`, `USAJOBS_USER_EMAIL`, `ADZUNA_APP_ID`, `ADZUNA_APP_KEY`, `SERPAPI_KEY` |
| ATS boards | `GREENHOUSE_BOARDS`, `LEVER_BOARDS`, `ASHBY_BOARDS` (comma-separated tokens) |
| Auth paths | `JOBRIGHT_AUTH_PATH`, `DICE_AUTH_PATH`, `INDEED_AUTH_PATH`, `INDEED_PROFILE_DIR`, `INDEED_HEADED` |
| Bid-tracker | `EXCLUDE_BID_TRACKING_SHEET` (default false), `BID_TRACKING_SHEET_URL`, `BID_TRACKING_SHEET_GID` |
| Warehouse | `SYNC_JOBS_SHEET` (default false), `JOBS_SHEET_WEBAPP_URL`, `JOBS_SHEET_URL`, `JOBS_SHEET_NAME` (`US-FS-Jobs`) |
| Slack | `SLACK_WEBHOOK_URL` |

### Search seeds

- `SEARCH_QUERIES` — Dice / Remotive / Himalayas / product-query feeds (Full Stack, Full Stack AI, LLM Full Stack, Next.js Full Stack, MERN, …).
- `ROLE_TITLES` — Built In, Jobspresso, JobRight seeds (Full Stack Engineer, Full Stack AI Engineer, MERN Developer, …).
- `JOBRIGHT_TITLES` — optional override; else JobRight uses `ROLE_TITLES`.
- First search query uses `MAX_PAGES`; extra queries use `SEARCH_EXTRA_PAGES`.

## Filter rules (`src/filter.js`)

Final gate: `captureRuleReason(job)` — returns a skip reason or `null` to keep.

**Keep when all pass:**

- Full Stack relevance (`containsFullStack`) — Full Stack / MERN / Next.js / React+Node titles, Full Stack AI titles, or generic SWE/frontend/backend/AI engineer titles whose JD is frontend + backend (or explicitly full stack).
- Remote arrangement (`isRemoteArrangement`) — not hybrid/on-site.
- US-friendly location (`isUsFriendlyLocation`) — not Canada-only / EMEA / LATAM-only.
- Not a LinkedIn URL (`isLinkedinLink`).
- Posted within `RECENT_DAYS` (store prune + source-side freshness).

**Skip:**

- Pure data science / data engineering / ML research without full-stack work.
- Frontend-only or backend-only roles unless the JD is full stack.
- Sales, recruiter, designer, and PM titles.
- Expired / no-longer-available banners; JobRight `isDeleted` / `hiddenJob`.
- Jobs whose Link/id is already on the bid-tracking sheet, only when exclude is enabled.

Feeds also pre-filter via `keepFeedJob` in `src/feeds/keep.js`. The extension uses `extension/lib/filter-lite.js`; keep it aligned with Node.

## Gotchas

- `bool(name, fallback)` — only the string `"false"` (case-insensitive) is false; `0`, `no`, empty-after-set quirks: any other non-empty value is **true**.
- `RECENT_DAYS` code default is **3**; `.env.example` suggests **7**. Set explicitly in `.env`.
- Cloudflare can empty ZipRecruiter / Monster / Indeed; keep fragile boards off in Node unless debugging.
- Sheets are off until URLs are set. Do not copy Salesforce sheet IDs.

## Google Sheets

Optional. Default `SYNC_JOBS_SHEET=false` and `EXCLUDE_BID_TRACKING_SHEET=false`.

### 1. Bid-tracker exclude (`src/sheet-exclude.js`)

- Public `export?format=csv` of the bid-tracker tab.
- Builds URL / board-id sets.
- Capture skips matching jobs only when exclude is enabled and a URL is set.

### 2. Warehouse mirror (`src/sheet-append.js`)

- After Node capture, `replaceJobsSheet(csvRows)` runs only when sync is on and URLs are set.
- Columns: **Role | Company | Link | JD | Salary**.

### 3. Bulk CSV sync (`src/sheet-sync-csv.js`)

```bash
npm run sheet:sync
npm run sheet:replace
```

### Apps Script (`apps-script/Code.gs`)

- After any `Code.gs` change: **Deploy → Manage deployments → Edit → New version**.
- Update `JOBS_SHEET_WEBAPP_URL` if the deployment URL changes.
