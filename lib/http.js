import { check } from "k6";
import { isHttpSuccess } from "./utils.js";

export function buildHeaders(token, requestId) {
  return {
    "Content-Type": "application/json",
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
    "User-Agent": "TCF-MobileApp/3.2.1 (Android 14; SDK 34)",
    "X-App-Version": "3.2.1",
    "X-Platform": "android",
    "X-Request-Id": requestId,
    "Accept-Encoding": "gzip, deflate, br",
    Connection: "keep-alive",
  };
}

export function trackStep({ res, checks, durationMetric, errorMetric, errorRateMetric, warnPrefix }) {
  durationMetric.add(res.timings.duration);
  const ok = check(res, checks);
  if (!ok) {
    errorMetric.add(1);
    errorRateMetric.add(1);
    console.warn(`[VU ${__VU}] ${warnPrefix} | status=${res.status} | body=${res.body.slice(0, 200)}`);
    return false;
  }
  errorRateMetric.add(0);
  return isHttpSuccess(res);
}
