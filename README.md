# TCF OMS k6 Tests

Team-ready load tests for enrollment + invoice sync flows.

## Structure

- `scripts/` entry scripts used by local runs and CI
- `config/` environment config and k6 options
- `lib/` shared auth/http/utils helpers
- `payloads/` request body builders per endpoint

## Run Locally

From `c:\Users\maha.zamir\Downloads\k6`:

```powershell
k6 run .\scripts\tcf_full_flow.js
```

## Useful env vars

**Required for auth (not stored in the repo):** `CLIENT_ID`, `TCF_USERNAME`, `TCF_PASSWORD`, `TCF_SCOPE`. Use `.env.example` as a template; set variables in your shell or CI secret store.

- `TEST_MODE=smoke|load|stress`
- `BASE_URL`
- `TOKEN_URL`
- `CLIENT_ID`
- `CLIENT_SECRET` (optional)
- `TCF_USERNAME`
- `TCF_PASSWORD`
- `TCF_SCOPE`
- `SCHOOL_ID`
- `SESSION_ID`
- `CLASS_ID`
- `CREATED_BY`
- `HEAD_LKP_ID_1`
- `HEAD_LKP_ID_2`
- `INVOICE_ITEM_ID_1`
- `INVOICE_ITEM_ID_2`

Example:

```powershell
$env:TEST_MODE="smoke"
$env:TCF_USERNAME="user@devtcf.com"
$env:TCF_PASSWORD="***"
k6 run .\scripts\tcf_full_flow.js
```

## CI command

```bash
k6 run ./k6/scripts/tcf_full_flow.js
```

## Post-run reports

After each run, the script now generates:

- `summary.json` (full k6 summary payload)
- `test-report.html` (dashboard-style HTML report)

Open `test-report.html` in a browser to review run metrics after completion.

Optional: set `REPORT_DIR` to place reports in a custom folder (the folder must already exist).

Example:

```powershell
mkdir reports
$env:REPORT_DIR="reports"
k6 run .\scripts\tcf_full_flow.js
```

Note: the HTML report uses the remote `k6-reporter` bundle import, so the machine running k6 needs internet access to fetch it.

## Git

Initialize and push (replace the remote URL with yours):

```powershell
cd c:\Users\maha.zamir\Downloads\k6
git init
git add .
git commit -m "Add TCF OMS k6 load tests"
git branch -M main
git remote add origin https://github.com/<org>/<repo>.git
git push -u origin main
```

Never commit real passwords or client secrets. `summary.json`, `test-report.html`, and `reports/` are listed in `.gitignore`.
