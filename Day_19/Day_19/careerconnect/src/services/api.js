const BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
const TOKEN_KEY = "cc_token";
// A stalled network must end in an error message, not an endless spinner.
const TIMEOUT_MS = Number(process.env.REACT_APP_API_TIMEOUT_MS) || 15000;

export const tokenStore = {
  get: () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } },
  set: (t) => { try { localStorage.setItem(TOKEN_KEY, t); } catch {} },
  clear: () => { try { localStorage.removeItem(TOKEN_KEY); } catch {} },
};

// AuthContext registers a callback here so an expired/invalid token logs the user out everywhere.
let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

export class ApiError extends Error {
  constructor(message, status, code, errors) { super(message); this.status = status; this.code = code; this.errors = errors || {}; }
}

export async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = tokenStore.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let res, data = {};
  try {
    res = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined, signal: controller.signal });
    try { data = await res.json(); } catch {}
  } catch (e) {
    if (controller.signal.aborted) throw new ApiError("The server took too long to respond. Please try again.", 0, "TIMEOUT");
    throw new ApiError("Cannot reach the server. Is the API running?", 0, "NETWORK");
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) {
    if (auth && token && res.status === 401 && ["TOKEN_EXPIRED", "INVALID_TOKEN", "USER_NOT_FOUND", "TOKEN_REVOKED"].includes(data.code)) onUnauthorized(data.code);
    throw new ApiError(data.message || "Request failed", res.status, data.code, data.errors);
  }
  return data;
}

const qs = (o) => { const p = new URLSearchParams(Object.entries(o).filter(([, v]) => v !== "" && v != null)); const s = p.toString(); return s ? `?${s}` : ""; };

export const authApi = {
  register: (b) => request("/auth/register", { method: "POST", body: b, auth: false }),
  login: (b) => request("/auth/login", { method: "POST", body: b, auth: false }),
  profile: () => request("/auth/profile"),
  logout: () => request("/auth/logout", { method: "POST" }),
};
export const jobsApi = {
  list: (params = {}) => request(`/jobs${qs(params)}`, { auth: false }),   // public, server-side search/filter/pagination
  locations: () => request("/jobs/locations", { auth: false }),
  get: (id) => request(`/jobs/${id}`, { auth: false }),
  mine: (params = {}) => request(`/jobs/mine${qs(params)}`),   // managed list: search, filters, sort, pagination
  managed: (id) => request(`/jobs/mine/${id}`),                // owner/admin detail, includes closed jobs
  create: (b) => request("/jobs", { method: "POST", body: b }),
  update: (id, b) => request(`/jobs/${id}`, { method: "PATCH", body: b }),
  remove: (id) => request(`/jobs/${id}`, { method: "DELETE" }),
};
export const companiesApi = {
  list: (params = {}) => request(`/companies${qs(params)}`, { auth: false }),
  get: (id) => request(`/companies/${id}`, { auth: false }),
  create: (b) => request("/companies", { method: "POST", body: b }),
  update: (id, b) => request(`/companies/${id}`, { method: "PATCH", body: b }),
  remove: (id) => request(`/companies/${id}`, { method: "DELETE" }),
};
export const applicationsApi = {
  list: (params = {}) => request(`/applications${qs(params)}`),
  get: (id) => request(`/applications/${id}`),
  create: (b) => request("/applications", { method: "POST", body: b }),
  setStatus: (id, status) => request(`/applications/${id}/status`, { method: "PATCH", body: { status } }),
  remove: (id) => request(`/applications/${id}`, { method: "DELETE" }),
};
export const candidatesApi = {
  list: (params = {}) => request(`/candidates${qs(params)}`),
  get: (id) => request(`/candidates/${id}`),
  create: (b) => request("/candidates", { method: "POST", body: b }),
  update: (id, b) => request(`/candidates/${id}`, { method: "PATCH", body: b }),
  setStatus: (id, status) => request(`/candidates/${id}`, { method: "PATCH", body: { status } }),
  remove: (id) => request(`/candidates/${id}`, { method: "DELETE" }),
  me: () => request("/candidates/me"),
  updateMe: (b) => request("/candidates/me", { method: "PATCH", body: b }),
};
export const adminApi = {
  users: (params = {}) => request(`/admin/users${qs(params)}`),
  create: (b) => request("/admin/users", { method: "POST", body: b }),
  update: (id, b) => request(`/admin/users/${id}`, { method: "PATCH", body: b }),
};

// Development only (the API mounts this route only when ENABLE_DEV_TOOLS=true and NODE_ENV is not production).
export const devApi = { expiredToken: () => request("/dev/expired-token", { method: "POST" }) };
