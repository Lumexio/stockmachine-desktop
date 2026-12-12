/**
 * apiFetch — authenticated HTTP client for the stockmachine backend.
 *
 * Reads tokens directly from localStorage (where pinia-plugin-persistedstate
 * stores them) to avoid circular imports with the auth store.
 * On 401: refreshes the token once (concurrent 401s share that refresh) and retries.
 * Only a failed refresh dispatches 'auth:logout'; a failed retry is an ordinary error.
 */

const getAuthState = () => {
  try {
    return JSON.parse(localStorage.getItem('auth') || '{}');
  } catch {
    return {};
  }
};

const saveAccessToken = (token) => {
  try {
    const state = getAuthState();
    state.accessToken = token;
    localStorage.setItem('auth', JSON.stringify(state));
  } catch {
    /* ignore */
  }
};


const BACKEND_URL = (
  import.meta.env.VITE_API_BASE_URL || 'https://api.stockmachine.online/api/v1'
).replace(/\/$/, '');

let refreshing = null;

/** One refresh for every request that got a 401 meanwhile; logs out once if it fails. */
const refreshAccessToken = (base) => {
  refreshing ??= (async () => {
    try {
      const res = await fetch(`${base}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: getAuthState().refreshToken }),
      });
      if (!res.ok) throw new Error('Refresh failed');
      const { data } = await res.json();
      saveAccessToken(data.access_token);
      return data.access_token;
    } catch {
      window.dispatchEvent(new CustomEvent('auth:logout'));
      throw new Error('Session expired');
    }
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
};

const readResponse = async (response) => {
  if (!response.ok) {
    // Status stays first: sync-service reads it to decide whether to retry or drop a queued item.
    const err = await Promise.resolve().then(() => response.json()).catch(() => ({}));
    const detail = err?.message ? `: ${err.message}` : '';
    throw new Error(`HTTP ${response.status}${detail}`);
  }
  return response.json();
};

export const apiFetch = async (path, options = {}) => {
  const base = BACKEND_URL;
  const { accessToken, currentLocationId } = getAuthState();

  const buildHeaders = (token) => ({
    'Content-Type': 'application/json',
    ...(currentLocationId ? { 'X-Location-Id': String(currentLocationId) } : {}),
    ...(options.headers || {}), // a caller's X-Location-Id (a queued operation's) wins
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });

  const doFetch = (token) =>
    fetch(`${base}${path}`, { ...options, headers: buildHeaders(token) });

  const response = await doFetch(accessToken);
  if (response.status !== 401) return readResponse(response);

  const newToken = await refreshAccessToken(base);
  return readResponse(await doFetch(newToken));
};

// Legacy alias — keeps any existing imports working
export const customFetch = apiFetch;
