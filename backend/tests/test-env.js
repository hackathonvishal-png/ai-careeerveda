// Test environment defaults, applied before anything imports
// src/config/env.js (which validates at module load and exits on failure).
//
// A value already present in the real environment wins, so CI and a developer
// can override any of these without editing this file. The literals below are
// throwaway fallbacks that exist only to satisfy the schema — 32 characters for
// the JWT secrets, a placeholder database URI — and must never become the ones
// used anywhere real.
//
// No imports here on purpose: this file is loaded by both the Vitest setup
// (tests/setup.js) and the Jest setup (tests/jest.setup.js).

const defaults = {
  NODE_ENV: "test",
  JWT_ACCESS_SECRET: "test-access-secret-not-for-any-real-use-0123456789",
  JWT_REFRESH_SECRET: "test-refresh-secret-not-for-any-real-use-0123456789",
  MONGODB_DB_NAME: "careerveda_test",
  LOG_LEVEL: "silent",

  // Pin the configuration the integration suites assert on. env.js loads
  // backend/.env with `override: false`, so a variable supplied by the real
  // environment still wins; only an unset one falls back to the value here.
  FRONTEND_URL: "https://careerveda.in",
  ADMIN_URL: "https://admin.careerveda.in",
  CORS_ALLOWED_ORIGINS: "",
  COOKIE_SECURE: "false",
  TURNSTILE_DISABLED: "false",

  // A placeholder, not the URI anything connects to — the real one comes from
  // the in-memory server in beforeAll and is passed to connectDatabase
  // explicitly. It has to exist here because env.js validates at import time,
  // before any hook runs.
  MONGODB_URI: "mongodb://127.0.0.1:27017/careerveda_test_placeholder",
};

for (const [key, value] of Object.entries(defaults)) {
  if (process.env[key] === undefined) process.env[key] = value;
}
