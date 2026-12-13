# Full Stack Job Capture (multi-source)

Capture **remote Full Stack and Full Stack AI** jobs from **public APIs first** (Greenhouse / Lever / Ashby boards, Remotive, Jobicy, Remote OK, We Work Remotely, Working Nomads, Himalayas, Jobgether, Arbeitnow, Remote Rocketship, NoDesk, JustRemote, Dynamite Jobs, USAJOBS, Adzuna, **Indeed mobile API**), plus Dice, JobRight, Built In, **SimplyHired** (Python helper), and optional Google Jobs (SerpAPI) **at 5 AM and 5 PM**. **ZipRecruiter / Monster / CareerBuilder / The Muse** are bot-blocked for headless Node and are **off by default** — use the **logged-in Chrome extension** for Zip / Monster / CareerBuilder (and JobRight session login for `/swan`).

Each run ends with a **source health** summary (`ok` / `empty` / `degraded` / `blocked` / `auth` / `error`). Unhealthy sources are flagged in the console, the Slack message, and `GET /api/status` (`sourceHealth`).

This bot is a Full Stack twin of `sf-job-capture`. It uses port **3848** so it can run next to the Salesforce bot on 3847. Google Sheets are **off** until you provide warehouse / bid-tracker URLs.

## What gets saved

Each run overwrites **one** combined CSV with the latest qualifying jobs from all sources:

- `download/jobs_latest.csv` — all sources together (`source` column marks Dice / JobRight / Built In / …). Sorted by **posting date newest first**, then **source priority** when the date matches; jobs without a date appear at the bottom. Each row has a `seq` number (1…n).
- `download/NN_{source}_jobs_latest.csv` — **one numbered CSV per source** (e.g. `01_builtin_…`, `02_himalayas_…`, `03_greenhouse_…`, `04_dice_…`) so files sort in apply-yield order; each file is newest-first
- `download/07_workday_jobs_latest.csv` — jobs whose apply URL is Workday (often from JobRight), any capture source
- `download/store.json` — shared dedupe history

**Source priority (fetch, CSV order, same title+company):** Built In → Himalayas → Greenhouse → Dice → Lever/Ashby → other boards → JobRight. **LinkedIn is not scraped.** JobRight listings whose apply/original URL is LinkedIn are **skipped** (not kept with a JobRight page URL either). LinkedIn URLs from any board are excluded from the store/CSV. JobRight apply URLs keep required query params (Indeed `jk=`, Greenhouse `token`/`gh_jid`); incomplete ATS shells fall back to the JobRight job page; Lever `…/apply` is stored as the posting page. JDs are built from JobRight summary + responsibilities + qualifications.

Filter (applied to all sources):

- **Keep:** **Full Stack** roles (Full Stack Engineer/Developer, MERN/MEAN, Next.js, React+Node, TypeScript full stack) and **Full Stack AI** roles (Full Stack AI / LLM / GenAI titles, or a Full Stack title whose JD also shows LLM/RAG/agents/OpenAI/Anthropic). Generic Software Engineer / frontend / backend / AI engineer titles are kept only when the JD is clearly frontend **and** backend (or explicitly says full stack). The job is **remote only** (not hybrid/on-site; hybrid phrases in the JD also drop the listing), location is US/worldwide/bare-Remote when there is **no** non-US residency restriction in location/title/JD (Canada-only, UK/EU/India/LATAM/APAC-only are dropped; "US or Canada" still keeps), and it was **posted within the last `RECENT_DAYS` days** (default 3 in code; use 7 in `.env` for apply-now freshness).
- A lone "AI" or "ChatGPT" mention in a generic JD is **not** enough. Frontend-only or backend-only roles stay out unless the JD is full stack.
- **Skip:** pure ML research / data science / data engineering without full-stack work; sales/recruiter/designer/PM titles; **hybrid/on-site** roles; **expired / no-longer-available** postings (Dice banner text; JobRight `isDeleted`/`hiddenJob`); and postings **older than `RECENT_DAYS`** (they also age out of the store/CSVs on each run).
- **Skip (already applied / resume built):** only when you enable `EXCLUDE_BID_TRACKING_SHEET` and set `BID_TRACKING_SHEET_URL`. Sheets are off by default.

## How automation is split (recommended)

| Source | How it runs | Notes |
|--------|-------------|-------|
| **Dice** | Windows Task Scheduler | Anonymous Playwright scrape (no login). Searches `SEARCH_QUERIES` (Full Stack, Full Stack AI, LLM Full Stack, …) |
| **JobRight** | Scheduler + `/swan` API, anonymous fallback | Saved login (`npm run jobright:login`): seeds `ROLE_TITLES` (or `JOBRIGHT_TITLES`), `count=20`, pages up to `JOBRIGHT_MAX_PAGES`. No/expired session: public search pages, newest ~20 per title (health `degraded`) |
| **Built In** | Scheduler (Playwright) | Remote search of `ROLE_TITLES` with `allLocations=true` (otherwise Built In scopes "remote" to the requester's IP country), `ROLE_PAGES` each. Non-US "Hiring Remotely in …" roles are dropped |
| **Indeed** | Scheduler (mobile GraphQL API) | No browser or login. `SEARCH_QUERIES` (multi-word phrase-quoted), location Remote, last `RECENT_DAYS`, 100 per page up to `INDEED_MAX_PAGES` (default 5). `INDEED_MODE=browser` restores the old Playwright scrape |
| **SimplyHired** | Scheduler (Python `curl_cffi` helper) | Node/Playwright get a Cloudflare 403; the helper's Safari-iOS TLS fingerprint passes. Searches `ROLE_TITLES` (or `SIMPLYHIRED_QUERIES`), `SIMPLYHIRED_PAGES` each. Needs `npm run py:setup` once |
| **Greenhouse / Lever / Ashby** | Scheduler (public company-board APIs) | Direct from employer career sites — product companies that hire full-stack / AI engineers (`GREENHOUSE_BOARDS`, `LEVER_BOARDS`, `ASHBY_BOARDS`) |
| **Remotive / Jobicy / Remote OK / We Work Remotely / Working Nomads / Jobspresso / SkipTheDrive / Arc.dev** | Scheduler (public JSON, RSS, or listing pages) | No browser. Jobspresso searches `ROLE_TITLES` (`ROLE_PAGES` each). SkipTheDrive and Arc.dev read public search pages for `SEARCH_QUERIES` |
| **Remote Rocketship / NoDesk / JustRemote / Dynamite Jobs** | Scheduler (sitemap / RSS / embedded inventory) | No browser. Rocketship filters US (+ worldwide) sitemaps for Full Stack slugs; NoDesk RSS; JustRemote `__PRELOADED_STATE__`. Dynamite is SPA-limited (often empty; Rocketship covers similar remotes). |
| **Himalayas / Jobgether / Arbeitnow** | Scheduler (public JSON APIs) | No browser. Jobgether fans out `SEARCH_QUERIES`; Himalayas uses `pagesForSearchQuery`. Arbeitnow is EU-heavy so few US hits. |
| **USAJOBS / Adzuna** | Scheduler (public APIs, optional keys) | Federal remote roles (USAJOBS) and US aggregator (Adzuna). Free keys at [developer.usajobs.gov](https://developer.usajobs.gov) and [developer.adzuna.com](https://developer.adzuna.com). Skipped until keys are set. |
| **Google Jobs** | Scheduler (SerpAPI, optional) | Google has no free Jobs API. Set `SERPAPI_KEY` to enable. |
| **ZipRecruiter / Monster / CareerBuilder** | Chrome extension (logged-in session) | **Off by default** in Node — Cloudflare (Zip) and DataDome (Monster, CareerBuilder) block headless. Enable those sources in the extension popup while signed in, then Start / Resume after any CAPTCHA. |
| **The Muse** | — | **Off by default** — public API returns 404 / Cloudflare. |

Glassdoor (Cloudflare-blocked) and other JobSpy-only niche remotes are **not scraped** (legacy `source` labels may still appear in `store.json` / CSV from older runs).

### Indeed (mobile API)

`CAPTURE_INDEED=true` + `INDEED_MODE=api` (defaults) query `apis.indeed.com/graphql` — the endpoint the Indeed iOS app (and python-jobspy) uses. No browser, login, or Cloudflare. Set `INDEED_MODE=browser` to use the legacy Playwright scraper (`npm run indeed:login` once).

### JobRight (login + anonymous fallback)

1. Run `npm run jobright:login` once — a browser opens; sign in, then press Enter. Cookies are saved to `JOBRIGHT_AUTH_PATH` (the session lasts ~60 days).
2. Each run calls **`POST /swan/recommend/search`** with those cookies (remote + recency filters, pages of 20 up to `JOBRIGHT_MAX_PAGES`).
3. If the session is missing or rejected (HTTP 401 / `errorCode` 41001), capture **warns** and falls back to JobRight's public search pages: newest ~20 jobs per title, no filters or paging, about 30 titles per run before JobRight's rate-limit challenge. Remote / Full Stack / recency filters still apply locally. Health shows `degraded` — re-run `npm run jobright:login`.

### SimplyHired (Python helper)

Run `npm run py:setup` once (creates/repairs `.venv-jobspy` and installs `curl_cffi`). Capture spawns `scripts/simplyhired_fetch.py` with `PYTHON_BIN` (default `.venv-jobspy/Scripts/python.exe`). If Python is missing the source reports `error` and the rest of the run continues.

Export CSV from `download/jobs_latest.csv`, numbered per-source files like `download/04_dice_jobs_latest.csv`, or `http://127.0.0.1:3848/api/export.csv` (optional `?source=dice`). Full multi-board capture still runs from Task Scheduler / `npm run capture`.

## Fully automatic — 5 AM and 5 PM (Windows)

Install **both** scheduled tasks (capture + API at logon):

```bash
npm run schedule:install
```

| Task | What it does |
|------|----------------|
| `FSJobCapture_5am5pm` | Runs capture at **5 AM and 5 PM** local, every day |
| `FSJobCapture_API_AtLogon` | Starts `node src/server.js` when you log in (local API + cron) |

You do **not** need to open Cursor or type `npm start` after that.

Optional checks:

```powershell
Get-ScheduledTask -TaskName FSJobCapture_5am5pm, FSJobCapture_API_AtLogon
Start-ScheduledTask -TaskName FSJobCapture_API_AtLogon
Start-ScheduledTask -TaskName FSJobCapture_5am5pm
```

Individual installs: `npm run schedule:dice` or `npm run schedule:api`.

## Manual run

```bash
npm install
copy .env.example .env
npm run test:filter
npm run capture
```

## Local API + extension (two parallel paths)

```bash
npm start
```

Default API: `http://127.0.0.1:3848`.

Then load `extension/` unpacked in Chrome (`chrome://extensions` → Developer mode → Load unpacked → `extension/`).

| Path | What it does | How you choose it |
|------|----------------|-------------------|
| **Node API / Playwright / feeds** | Scheduled `npm run capture`, cron, `POST /api/run` | `.env` `CAPTURE_*` flags — unchanged |
| **Extension DOM** | Logged-in Chrome scrapes Indeed / ZipRecruiter / Monster / CareerBuilder (+ optional JobRight `/swan` in-page) | Extension popup source checkboxes, Options, or `POST /api/extension/capture` |

Running one path does **not** disable the other. Prefer the extension for Zip / Monster / CareerBuilder when you are signed in (Node has those off by default). Indeed is covered by the Node mobile-API adapter.

Popup: select sources → **Start** / **Stop** / **Resume**. On CAPTCHA / login / Cloudflare the badge shows `!` — complete the challenge, then **Resume**. Offline ingest batches buffer in extension storage and retry (**Flush buffer**). Options: queries, pages, schedule hours, dry-run, bid-tracker exclude.

| Endpoint | Description |
|----------|-------------|
| `GET /api/status` | Last run, CSV paths, `sourceHealth` from the last capture |
| `GET /api/jobs?status=new` | New jobs |
| `POST /api/run` | Trigger Node capture |
| `POST /api/ingest` | Extension posts jobs (`source`, `trusted`, `excludeBidTracking`) |
| `POST /api/extension/capture` | Queue extension sources (`indeed`, `ziprecruiter`, `monster`, `careerbuilder`, `jobright`) |
| `GET /api/extension/poll` | Extension polls for queued work |
| `GET /api/extension/status` | Allowed extension sources + queue |
| `GET /api/export.csv` | Download the combined CSV |

## Env highlights

| Key | Meaning |
|-----|---------|
| `PORT` | Local API port (`3848` by default) |
| `CAPTURE_DICE` | `true`/`false` |
| `CAPTURE_JOBRIGHT` | JobRight via `/swan` API with saved login, anonymous fallback (`true` by default) |
| `CAPTURE_INDEED` / `INDEED_MODE` / `INDEED_MAX_PAGES` | Indeed mobile GraphQL (`true`, `api`, `5`); `browser` = legacy Playwright |
| `CAPTURE_SIMPLYHIRED` / `PYTHON_BIN` / `SIMPLYHIRED_QUERIES` / `SIMPLYHIRED_PAGES` | SimplyHired via the Python `curl_cffi` helper (`true`; venv python; `ROLE_TITLES`; `2`) |
| `CAPTURE_REMOTIVE` / `CAPTURE_JOBICY` / `CAPTURE_REMOTEOK` / `CAPTURE_WWR` | Public JSON/RSS (`true` by default) |
| `CAPTURE_REMOTEROCKETSHIP` / `CAPTURE_NODESK` / `CAPTURE_JUSTREMOTE` / `CAPTURE_DYNAMITEJOBS` | Niche remote boards (`true` by default) |
| `CAPTURE_THEMUSE` | `false` by default (API discontinued / blocked) |
| `CAPTURE_HIMALAYAS` / `CAPTURE_JOBGETHER` / `CAPTURE_ARBEITNOW` | Extra public JSON APIs (`true` by default) |
| `CAPTURE_GOOGLEJOBS` / `SERPAPI_KEY` | Google Jobs via SerpAPI (skipped until a key is set) |
| `CAPTURE_LEVER` / `CAPTURE_ASHBY` | Company career boards on Lever / Ashby (`true` by default) |
| `GREENHOUSE_BOARDS` / `LEVER_BOARDS` / `ASHBY_BOARDS` | Comma-separated company board tokens to poll |
| `CAPTURE_ZIPRECRUITER` / `CAPTURE_MONSTER` / `CAPTURE_CAREERBUILDER` | Playwright boards — off by default (bot-blocked); use the extension |
| `JOBICY_TAGS` | Jobicy API tags (default `javascript,react,nodejs,python,typescript,ai,llm,fullstack`) |
| `SEARCH_QUERIES` | Comma-separated Dice/Remotive/Himalayas searches (Full Stack, Full Stack AI, LLM Full Stack, Next.js Full Stack, MERN, …). Built In and Jobspresso use `ROLE_TITLES` instead |
| `ROLE_TITLES` | Comma-separated role seeds for Built In, Jobspresso, and JobRight (Full Stack Engineer, Full Stack AI Engineer, MERN Developer, …) |
| `ROLE_PAGES` | Pages per role title on Built In and Jobspresso |
| `JOBRIGHT_TITLES` | Optional override of the JobRight seed list. When unset, JobRight uses `ROLE_TITLES` |
| `JOBRIGHT_MAX_PAGES` | JobRight pages per seed title, 20 results each (default `5`) |
| `EXCLUDE_BID_TRACKING_SHEET` / `BID_TRACKING_SHEET_URL` | Off until you paste a bid-tracker URL |
| `SYNC_JOBS_SHEET` / `JOBS_SHEET_WEBAPP_URL` / `JOBS_SHEET_URL` / `JOBS_SHEET_NAME` | Optional warehouse mirror to `US-FS-Jobs`. Off until you provide URLs. Redeploy [`apps-script/Code.gs`](apps-script/Code.gs) if you enable Sheets |
| `CSV_PREFIX_DICE` / `CSV_PREFIX_JOBRIGHT` | Dated filename prefixes (legacy) |
| Per-source latest CSVs | `download/NN_{source}_jobs_latest.csv` (fixed sequence) plus Workday URL view; each file has a `seq` column |
| `DATA_DIR` | Output folder (`download`) |
| `CRON_SCHEDULE` | Used by `npm start` only (default `0 5,17 * * *` = 5 AM and 5 PM) |
| `SLACK_WEBHOOK_URL` | Optional Incoming Webhook. Empty skips Slack |

## Notes

- Personal job-hunting use; polite delays / page caps.
- LinkedIn is not scraped; JobRight listings that apply via LinkedIn are skipped; LinkedIn URLs from any board are excluded from the store/CSV.
- Do not reuse the Salesforce bot sheet URLs. Sheets stay off until you add Full Stack warehouse/bid-tracker links.
