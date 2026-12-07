// Jest bootstrap, the mirror of tests/setup.js for the vitest suites.
//
// test-env.js seeds the variables BEFORE anything imports src/config/env.js,
// which validates and exits on failure at module load. A value already set in
// the real environment wins; the file only supplies throwaway fallbacks.
//
// Without this file the unit suites pass on a machine with a backend/.env and
// crash the Jest worker on a fresh checkout (CI), where no .env exists: every
// suite that pulls in src/config/logger.js (via jobs, models, middleware)
// imports env.js at module scope and exits 1 with "MONGODB_URI: Required".

import "./test-env.js";
