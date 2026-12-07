/* Local dev wrapper around vite.config.js — identical settings, but the file
   watcher ignores the transient tmp-*.mjs scripts dropped in the project root
   by tooling sessions. On Windows, a lock on one of those files (EBUSY)
   otherwise crashes the dev server outright.

   Run with:  npx vite --config vite.watch-guard.config.mjs --port 5199 --strictPort
   Delete this file if you don't need it; vite.config.js is untouched. */
import base from "./vite.config.js";

export default (env) => {
  const resolved = typeof base === "function" ? base(env) : base;
  return {
    ...resolved,
    server: {
      ...resolved.server,
      watch: {
        ...(resolved.server && resolved.server.watch),
        ignored: [
          "**/tmp-*",
          "**/tmp-*.mjs",
          "**/tmp-*.cjs",
          "**/tmp-*.js",
          "**/tmp-*.jsx",
          "**/tmp-*/**",
        ],
      },
    },
  };
};
