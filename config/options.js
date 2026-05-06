import { CONFIG } from "./env.js";

export const options = {
  scenarios: {
    tcf_full_flow: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: CONFIG.stages,
      gracefulRampDown: "2s",
    },
  },
  thresholds: {
    http_req_duration: ["p(95)<1000"],
    enroll_duration: ["p(95)<800"],
    invoice_duration: ["p(95)<500"],
    error_rate: ["rate<0.01"],
    http_req_failed: ["rate<0.01"],
  },
};
