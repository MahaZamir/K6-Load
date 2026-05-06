import http from "k6/http";
import { fail, group, sleep } from "k6";
import { Counter, Rate, Trend } from "k6/metrics";
import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";

import { AUTH, CONFIG } from "../config/env.js";
import { options } from "../config/options.js";
import { fetchBearerToken } from "../lib/auth.js";
import { buildHeaders, trackStep } from "../lib/http.js";
import { maskUsername, randInt, uuidv4 } from "../lib/utils.js";
import { buildEnrollmentPayload } from "../payloads/enrollment.js";
import { buildInvoicePayload } from "../payloads/invoice.js";

export { options };

const metrics = {
  errorRate: new Rate("error_rate"),
  enrollDuration: new Trend("enroll_duration", true),
  invoiceDuration: new Trend("invoice_duration", true),
  enrollErrors: new Counter("enroll_errors"),
  invoiceErrors: new Counter("invoice_errors"),
};

export function setup() {
  console.log("=== TCF OMS Load Test — Starting ===");
  console.log(`Test mode: ${CONFIG.testMode}`);
  console.log(`Base URL : ${CONFIG.baseUrl}`);
  console.log(`Auth tenant URL : ${CONFIG.tokenUrl}`);
  console.log(`Auth client_id  : ${AUTH.clientId}`);
  console.log(`Auth username   : ${maskUsername(AUTH.username)}`);
  console.log(`Auth scope      : ${AUTH.scope}`);

  const token = fetchBearerToken();
  if (!token) fail("Could not obtain Bearer token — aborting test.");

  console.log("Bearer token acquired");
  return { token };
}

export default function (data) {
  const headers = buildHeaders(data.token, uuidv4());
  const enrollment = buildEnrollmentPayload();
  let enrollmentSucceeded = false;

  group("enrolment_sync", () => {
    const res = http.post(`${CONFIG.baseUrl}/api/Sync/enrollment`, enrollment.body, {
      headers,
      timeout: "5s",
      tags: { name: "enrolment_sync" },
    });

    enrollmentSucceeded = trackStep({
      res,
      durationMetric: metrics.enrollDuration,
      errorMetric: metrics.enrollErrors,
      errorRateMetric: metrics.errorRate,
      warnPrefix: "Enrolment failed",
      checks: {
        "enroll: status 200 or 201": (r) => r.status === 200 || r.status === 201,
        "enroll: response time < 800ms": (r) => r.timings.duration < 800,
        "enroll: no server error (5xx)": (r) => r.status < 500,
        "enroll: body not empty": (r) => r.body && r.body.length > 0,
      },
    });
  });

  sleep(randInt(1, 2));

  group("invoice_sync", () => {
    if (!enrollmentSucceeded) {
      console.warn(`[VU ${__VU}] Skipping invoice sync because enrolment did not succeed`);
      return;
    }

    const res = http.post(
      `${CONFIG.baseUrl}/api/Sync/invoices/sos`,
      buildInvoicePayload(enrollment.studentId, enrollment.enrolmentId),
      {
        headers,
        timeout: "10s",
        tags: { name: "invoice_sync_sos" },
      }
    );

    trackStep({
      res,
      durationMetric: metrics.invoiceDuration,
      errorMetric: metrics.invoiceErrors,
      errorRateMetric: metrics.errorRate,
      warnPrefix: "Invoice sync failed",
      checks: {
        "invoice: status 200 or 201": (r) => r.status === 200 || r.status === 201,
        "invoice: response time < 500ms": (r) => r.timings.duration < 500,
        "invoice: no server error (5xx)": (r) => r.status < 500,
        "invoice: body not empty": (r) => r.body && r.body.length > 0,
      },
    });
  });

  sleep(randInt(1, 3));
}

export function teardown() {
  console.log("=== TCF OMS Load Test — Complete ===");
}

export function handleSummary(data) {
  const reportDir = (__ENV.REPORT_DIR || "").trim().replace(/[\\/]+$/, "");
  const jsonPath = reportDir ? `${reportDir}/summary.json` : "summary.json";
  const htmlPath = reportDir ? `${reportDir}/test-report.html` : "test-report.html";

  return {
    [jsonPath]: JSON.stringify(data, null, 2),
    [htmlPath]: htmlReport(data, { title: "TCF OMS k6 Test Report" }),
  };
}
