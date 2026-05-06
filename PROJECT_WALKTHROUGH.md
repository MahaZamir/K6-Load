# TCF OMS k6 Project Walkthrough

This document explains what this codebase does, how it is structured, and what happens during a test run.

## 1) Project Purpose

This repository contains a k6 performance test for an end-to-end OMS sync flow:

1. Create/sync an enrollment record.
2. Sync invoice data linked to that enrollment.

The script is designed to validate both:
- functional behavior (status/checks/body validation), and
- performance behavior (custom and built-in k6 thresholds).

## 2) Repository Structure

- `README.md`  
  Usage guide (local run, CI command, env vars).

- `config/env.js`  
  Centralized runtime configuration and defaults:
  - `CONFIG`: base URL, token URL, test mode, stage profile
  - `AUTH`: OAuth credentials and scope
  - `REF_IDS`: school/session/class and invoice reference identifiers

- `config/options.js`  
  k6 scenario definition and thresholds.

- `scripts/tcf_full_flow.js`  
  Main test script:
  - `setup()` for auth bootstrap
  - default VU flow for enrollment + invoice
  - `teardown()` completion log

- `payloads/enrollment.js`  
  Builds enrollment payload with generated IDs.

- `payloads/invoice.js`  
  Builds invoice payload linked to enrollment IDs.

- `lib/auth.js`  
  Fetches OAuth bearer token.

- `lib/http.js`  
  Shared request headers and step tracking/check logic.

- `lib/utils.js`  
  Shared utilities (UUID, timestamps, randomization, masking, status helpers).

## 3) Runtime Lifecycle

The lifecycle is controlled by `scripts/tcf_full_flow.js`.

### setup()
- Logs run metadata (mode, URLs, auth info with masked username).
- Calls `fetchBearerToken()`.
- If no token is returned, calls `fail(...)` and aborts run.
- Returns `{ token }` for VU use.

### default function (per VU iteration)
1. Build request headers with bearer token and per-request UUID (`X-Request-Id`).
2. Build enrollment payload (`buildEnrollmentPayload()`).
3. POST enrollment to:
   - `POST {BASE_URL}/api/Sync/enrollment`
4. Run enrollment checks/metrics via `trackStep(...)`.
5. Sleep 1-2 seconds.
6. If enrollment failed, skip invoice step for that iteration.
7. If enrollment succeeded:
   - Build invoice payload linked to `studentId` + `enrolmentId`.
   - POST invoice to:
     - `POST {BASE_URL}/api/Sync/invoices/sos`
8. Run invoice checks/metrics via `trackStep(...)`.
9. Sleep 1-3 seconds.

### teardown()
- Logs completion banner.

## 4) Configuration Model

All configuration originates from `config/env.js`.

### Test mode and stages
- `TEST_MODE` supports:
  - `smoke` (default): short 2->2->0 VU ramp profile
  - `load`: longer sustained moderate load
  - `stress`: higher concurrency profile

If mode is unknown, it falls back to `smoke`.

### Environment variables

#### Core
- `TEST_MODE`
- `BASE_URL`
- `TOKEN_URL`

#### Auth
- `CLIENT_ID`
- `CLIENT_SECRET` (optional)
- `TCF_USERNAME`
- `TCF_PASSWORD`
- `TCF_SCOPE`

#### Business/reference IDs
- `SCHOOL_ID`
- `SESSION_ID`
- `CLASS_ID`
- `CREATED_BY`
- `HEAD_LKP_ID_1`
- `HEAD_LKP_ID_2`
- `INVOICE_ITEM_ID_1`
- `INVOICE_ITEM_ID_2`

### k6 options and thresholds
From `config/options.js`:

- Scenario: `ramping-vus` using `CONFIG.stages`
- Thresholds:
  - `http_req_duration`: `p(95)<1000`
  - `enroll_duration`: `p(95)<800`
  - `invoice_duration`: `p(95)<500`
  - `error_rate`: `rate<0.01`
  - `http_req_failed`: `rate<0.01`

## 5) Auth and HTTP Flow

## Token acquisition (`lib/auth.js`)
- Sends form-encoded request to `CONFIG.tokenUrl`.
- Uses OAuth Resource Owner Password Credentials style payload:
  - `grant_type=password`
  - `client_id`, `username`, `password`, `scope`
  - optional `client_secret`
- On non-200:
  - logs error and returns `null`
- On parse failure:
  - logs truncated body and returns `null`
- On success:
  - returns `access_token`

### Shared headers (`lib/http.js`)
`buildHeaders(token, requestId)` returns:
- `Content-Type: application/json`
- `Accept: application/json`
- `Authorization: Bearer <token>`
- mobile-like metadata:
  - `User-Agent`
  - `X-App-Version`
  - `X-Platform`
- tracing metadata:
  - `X-Request-Id`

## 6) Data and Payload Flow

### Enrollment payload (`payloads/enrollment.js`)

`buildEnrollmentPayload()`:
- generates:
  - `studentId` (UUID)
  - `enrolmentId` (UUID)
- creates a payload with student details + nested `StudentEnrollments` array
- inserts generated IDs in both root and nested enrollment object
- returns:
  - `studentId`
  - `enrolmentId`
  - `body` (serialized JSON string)

### Invoice payload (`payloads/invoice.js`)

`buildInvoicePayload(studentId, enrolmentId)`:
- accepts enrollment-generated IDs for linkage
- builds two invoices in one root array (`invoiceViewModel`)
- each invoice includes:
  - same `studentId`
  - same `enrolmentId`
  - class/session/school refs
  - invoice lines with item/head/price details
- models corrected/original linkage:
  - A references B via `linkedInvoiceNumber`
  - B references A via `originalInvoiceId` and `linkedInvoiceNumber`
- returns serialized array JSON

Important: The invoice endpoint expects a collection at the root (array), not an object wrapper.

## 7) Validation, Metrics, and Error Semantics

`trackStep(...)` in `lib/http.js` centralizes per-step validation behavior.

For each API response:
1. Adds duration to provided trend metric.
2. Runs k6 `check(...)` set.
3. If checks fail:
   - increments error counter
   - increments error rate
   - logs warning with VU, status, truncated body
   - returns `false`
4. If checks pass:
   - adds `0` to error rate
   - returns HTTP success (`200` or `201`)

Custom metrics created in `scripts/tcf_full_flow.js`:
- `error_rate` (Rate)
- `enroll_duration` (Trend)
- `invoice_duration` (Trend)
- `enroll_errors` (Counter)
- `invoice_errors` (Counter)

Check sets include status, latency threshold, non-5xx, and non-empty body for both enrollment and invoice steps.

## 8) Operational Behavior

- Enrollment failure does not crash the whole test; it skips invoice for that iteration.
- Auth failure in setup aborts the full run.
- Timeouts:
  - enrollment request timeout: 5s
  - invoice request timeout: 10s
- Tags are added to requests for easier metrics slicing:
  - `enrolment_sync`
  - `invoice_sync_sos`
  - `auth_token`

## 9) Design Strengths

- Clear modular separation (script/config/payload/lib).
- Good observability via custom + built-in metrics.
- Realistic business chaining (invoice depends on enrollment IDs).
- Easy mode-based execution control (`smoke`, `load`, `stress`).

## 10) Assumptions and Risks

- Default credentials and reference IDs are embedded as fallbacks in config; this is convenient but risky for shared/public code.
- Auth uses password grant flow (`grant_type=password`), which may be restricted in some tenants.
- No retry/backoff strategy for token or API calls.
- `uuidv4()` utility is pseudo-random (sufficient for most load-test IDs, not crypto-grade).
- Timestamps strip trailing `Z`, implying backend accepts timezone-less ISO strings.
- Success criteria are hardcoded to status 200/201.

## 11) How to Run

From repository root:

```powershell
k6 run .\scripts\tcf_full_flow.js
```

Recommended:
1. Set environment variables for credentials and IDs before running.
2. Start with `TEST_MODE=smoke`.
3. Promote to `load`/`stress` after validating functional success and thresholds.

## 12) Suggested Next Improvements

- Move sensitive defaults out of source and require env-provided values in CI.
- Add optional retry policy for transient 429/5xx responses.
- Add schema validation for critical response contracts.
- Add token refresh flow if long tests need renewed access tokens.
- Expand check granularity for endpoint-specific business response fields.
