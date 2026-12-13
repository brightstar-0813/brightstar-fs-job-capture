# Full Stack sheet web app (optional)

Sheets are **off** by default. Paste [`Code.gs`](Code.gs) only after you create a Full Stack spreadsheet. Do not reuse the Salesforce warehouse or bid-tracker.

**Deploy → Manage deployments → Edit → New version** (or New deployment) so `appendWarehouse` is live.

## Tabs

| Tab type | Columns | Action |
|----------|---------|--------|
| Bid tracker | No \| Date \| Title \| Company \| Link \| Salary \| Status \| Bid mode | `append` / `markApplied` |
| Warehouse (`US-FS-Jobs`) | **Role \| Company \| Link \| JD \| Salary** | `appendWarehouse` |

## Enable later

1. Create a Full Stack sheet and deploy `Code.gs`.
2. Set in `.env`:
   - `SYNC_JOBS_SHEET=true`
   - `JOBS_SHEET_WEBAPP_URL=...`
   - `JOBS_SHEET_URL=...`
   - `JOBS_SHEET_NAME=US-FS-Jobs`
   - Optionally `EXCLUDE_BID_TRACKING_SHEET=true` and `BID_TRACKING_SHEET_URL=...`
3. Redeploy Apps Script after any `Code.gs` change.
4. Run `npm run sheet:replace` to clear + refill the warehouse tab.
