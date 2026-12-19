const DEFAULT_BASE = "/api/v1";
export const API_BASE = String(import.meta.env.VITE_PUBLIC_API_BASE_URL || DEFAULT_BASE).replace(
  /\/+$/,
  "",
);
export const isApiConfigured = Boolean(API_BASE);

const TIMEOUT_MS = 8000;
const UNREACHABLE = {reachable: false, data: null};

const requestJson = async (path, {params, signal} = {}) => {
  if (!isApiConfigured) return UNREACHABLE;

  // API_BASE may be relative ("/api/v1"), so resolve it against the page. An
  // absolute API_BASE ignores the base argument.
  const origin =
    typeof window !== "undefined" && window.location ? window.location.origin : "http://localhost";
  const url = new URL(`${API_BASE}${path}`, origin);
  for (const [key, value] of Object.entries(params || {})) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, value);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  // An external abort (the component unmounted) has to reach our controller
  // too, or the fetch outlives the thing that wanted it.
  const onAbort = () => controller.abort();
  signal?.addEventListener("abort", onAbort);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      ...(path === "/public/faqs" ? {cache: "no-cache"} : {}),
      headers: {Accept: "application/json"},
    });

    // A 404 is an answer, not a failure: the record is unpublished, deleted, or
    // never existed. Anything else in the 4xx/5xx range means the server could
    // not tell us, so it is treated as unreachable.
    if (response.status === 404) return {reachable: true, data: null};
    if (!response.ok) return UNREACHABLE;

    const body = await response.json();
    if (!body || body.success !== true) return UNREACHABLE;

    return {reachable: true, data: body.data, meta: body.meta};
  } catch {
    // Network down, CORS refused, backend asleep, request aborted — all the
    // same answer to the caller: we learned nothing, keep the fallback.
    return UNREACHABLE;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
};

// A published-content listing.
//
// {reachable, items}. An empty `items` from a reachable server is a real answer:
// the admin has unpublished or deleted everything of that type. Only
// `reachable: false` means "we don't know".
export const fetchList = async (resource, {params, signal} = {}) => {
  const body = await requestJson(`/public/${resource}`, {
    params: {limit: 100, ...params},
    signal,
  });

  if (!body.reachable) return {reachable: false, items: null};

  return {reachable: true, items: Array.isArray(body.data) ? body.data : []};
};

// One record by slug. {reachable, record}. A draft, a deleted record and a slug
// that never existed all arrive as reachable with a null record — the public
// endpoint refuses to distinguish them, so that nobody can enumerate unpublished
// content by guessing slugs.
export const fetchOne = async (resource, slug, {signal} = {}) => {
  if (!slug) return {reachable: true, record: null};

  const body = await requestJson(`/public/${resource}/${encodeURIComponent(slug)}`, {signal});

  if (!body.reachable) return {reachable: false, record: null};

  return {reachable: true, record: body.data ?? null};
};

// ── Leads ───────────────────────────────────────────────────────────────────
 
// The consultation and enrol forms both post here. The backend's Lead model
// replaces the `consultations` and `enrollments` collections, so the admin
// panel's Leads inbox sees every submission instead of only some of them.
//
// Returns {ok, errors, message}.
export const submitLead = (payload) => postForm("/public/leads", payload);

// The "Apply with CareerVeda" form on /jobs. Same shape and return as submitLead.
export const submitJobApplication = (payload) => postForm("/public/job-applications", payload);

// The backend accepts Idempotency-Key and stores it on the lead. Keep one key
// per attempt in sessionStorage: a retry after a timeout then replays the same
// key instead of creating a second lead, while a genuinely new enquiry gets a
// new key. Cleared on success so a later intentional submission is independent.
const submissionKeySlot = (path, payload) =>
  `cv-submit-${path.replace(/\W/g, "")}-${String(payload.mobile || payload.email || "anonymous").slice(-40)}`;

const newSubmissionKey = () =>
  window.crypto?.randomUUID
    ? window.crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const submissionKey = (path, payload) => {
  if (typeof window === "undefined") return newSubmissionKey();
  const slot = submissionKeySlot(path, payload);
  try {
    const existing = window.sessionStorage.getItem(slot);
    if (existing) return existing;
    const key = newSubmissionKey();
    window.sessionStorage.setItem(slot, key);
    return key;
  } catch {
    return newSubmissionKey();
  }
};

const clearSubmissionKey = (path, payload) => {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(submissionKeySlot(path, payload));
  } catch {
    // Storage disabled: the key was never persisted.
  }
};

const postForm = async (path, payload) => {
  if (!isApiConfigured) {
    return {ok: false, message: "Submissions aren't configured yet. Please try again later.", errors: {}};
  }

  // Same cap as the reads. Without it a stalled connection leaves the form on
  // "Sending…" until the browser gives up minutes later, which looks like a
  // dead button; the callers turn the abort into their visible network error.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const key = submissionKey(path, payload);

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": key,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (response.status === 204) {
      clearSubmissionKey(path, payload);
      return {ok: true};
    }

    const body = await response.json().catch(() => null);

    if (response.ok && body?.success !== false) {
      clearSubmissionKey(path, payload);
      return {ok: true};
    }

    const error = body?.error || {};

    return {
      ok: false,
      status: response.status,
      message:
        error.message ||
        (typeof body?.error === "string" ? body.error : "") ||
        "We couldn't save your details. Please try again.",
      errors: error.fields || body?.errors || {},
    };
  } finally {
    clearTimeout(timer);
  }
};
