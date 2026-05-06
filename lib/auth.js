import http from "k6/http";
import { AUTH, CONFIG } from "../config/env.js";

export function fetchBearerToken() {
  const payload = {
    client_id: AUTH.clientId,
    username: AUTH.username,
    password: AUTH.password,
    scope: AUTH.scope,
    grant_type: "password",
  };

  if (AUTH.clientSecret) {
    payload.client_secret = AUTH.clientSecret;
  }

  const res = http.post(CONFIG.tokenUrl, payload, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    tags: { name: "auth_token" },
  });

  if (res.status !== 200) {
    console.error(`Token fetch failed: ${res.status} — ${res.body}`);
    return null;
  }

  try {
    const body = JSON.parse(res.body);
    return body.access_token || null;
  } catch (err) {
    console.error(`Token response is not JSON: ${String(res.body).slice(0, 200)}`);
    return null;
  }
}
