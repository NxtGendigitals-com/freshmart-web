// Thin fetch wrapper that talks to the API gateway and handles the backend's
// `{ success, message, data }` response envelope.

// In the browser, talk to our OWN origin ('' → relative `/api/...`); Next's
// rewrite proxies those to the backend server-side, so the real backend URL
// never appears in the network tab. On the server (SSR, route handlers) there
// is no origin, so call the backend directly via a server-only env var.
export const API_BASE = typeof window === 'undefined'
  ? (process.env.API_BACKEND_URL || 'http://localhost:3000')
  : '';
// The socket connects directly from the browser, so its host is still needed
// client-side (websockets can't go through the HTTP rewrite).
export const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3010';

const TOKEN_KEY   = 'fm_access_token';
const REFRESH_KEY = 'fm_refresh_token';

export function getToken()    { if (typeof window === 'undefined') return null; try { return localStorage.getItem(TOKEN_KEY); }   catch { return null; } }
export function getRefresh()  { if (typeof window === 'undefined') return null; try { return localStorage.getItem(REFRESH_KEY); } catch { return null; } }
export function setTokens({ accessToken, refreshToken } = {}) {
  if (typeof window === 'undefined') return;
  if (accessToken)  localStorage.setItem(TOKEN_KEY, accessToken);
  if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
}
export function clearTokens() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

// Single in-flight refresh promise so concurrent requests share one round-trip.
let refreshPromise = null;
async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise;
  const refreshToken = getRefresh();
  if (!refreshToken) return null;
  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (!res.ok) return null;
      const json = await res.json();
      const data = json?.data || json;
      const at = data?.accessToken;
      const rt = data?.refreshToken;
      if (at) setTokens({ accessToken: at, refreshToken: rt });
      return at || null;
    } catch { return null; }
    finally { refreshPromise = null; }
  })();
  return refreshPromise;
}

async function rawFetch(path, options = {}, { retry = true } = {}) {
  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body && typeof options.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }
  const token = getToken();
  if (token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`);

  const res = await fetch(url, { ...options, headers });

  if (res.status === 401 && retry && getRefresh()) {
    const newToken = await refreshAccessToken();
    if (newToken) return rawFetch(path, options, { retry: false });
  }

  const ct = res.headers.get('content-type') || '';
  const body = ct.includes('application/json')
    ? await res.json().catch(() => null)
    : await res.text();

  if (!res.ok) {
    const message = (body && body.message) || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status   = res.status;
    err.payload  = body;
    err.code     = body?.errorCode;
    throw err;
  }
  return body;
}

/**
 * Auto-unwraps the backend envelope. Returns `body.data` when present,
 * otherwise the raw body. Always returns the auth payload (`{ user, accessToken,
 * refreshToken }`) intact for auth endpoints.
 */
export async function apiFetch(path, options = {}) {
  const body = await rawFetch(path, options);
  if (body && typeof body === 'object' && 'success' in body) {
    // Auth endpoints put the token alongside `data` — keep the full envelope.
    if (body.accessToken || body.refreshToken) return body;
    return body.data ?? body;
  }
  return body;
}

export const api = {
  get:    (p, opts)       => apiFetch(p, { ...opts, method: 'GET' }),
  post:   (p, body, opts) => apiFetch(p, { ...opts, method: 'POST',   body: body != null ? JSON.stringify(body) : undefined }),
  patch:  (p, body, opts) => apiFetch(p, { ...opts, method: 'PATCH',  body: body != null ? JSON.stringify(body) : undefined }),
  put:    (p, body, opts) => apiFetch(p, { ...opts, method: 'PUT',    body: body != null ? JSON.stringify(body) : undefined }),
  delete: (p, opts)       => apiFetch(p, { ...opts, method: 'DELETE' }),
};
