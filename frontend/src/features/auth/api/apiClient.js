import baseUrl from "../../../scripts/baseUrl";
import tokenStore from "../../../scripts/tokenStore";

const BASE = (baseUrl.baseURL || "").replace(/\/+$/, "");

async function authFetch(input, init = {}) {
  const token = tokenStore.getAccessToken();
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (!headers.has("Content-Type") && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  let res = await fetch(`${BASE}${input}`, { ...init, headers, credentials: "include" });

  if (res.status === 401) {
    try {
      const refreshRes = await fetch(`${BASE}/api/auth/refresh/`, {
        method: "POST",
        credentials: "include",
      });
      if (refreshRes.ok) {
        const refreshData = await refreshRes.json();
        if (refreshData.access) {
          tokenStore.setAccessToken(refreshData.access);
          headers.set("Authorization", `Bearer ${refreshData.access}`);
          res = await fetch(`${BASE}${input}`, { ...init, headers, credentials: "include" });
        }
      }
    } catch {
      // refresh failed — let original 401 propagate
    }
  }
  return res;
}

export async function loginApi(email) {
  const res = await authFetch("/api/auth/login/", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      data.msg || data.message || data.detail || data.error || `Login failed (${res.status})`,
    );
  }
  return data;
}

export async function verifyMagicLinkApi(token) {
  const res = await authFetch("/api/auth/verify-magic-link/", {
    method: "POST",
    body: JSON.stringify({ token }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      data.msg || data.message || data.detail || data.error || `Verification failed (${res.status})`,
    );
  }
  return data;
}

export async function refreshAccessTokenApi() {
  const res = await fetch(`${BASE}/api/auth/refresh/`, {
    method: "POST",
    credentials: "include",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      data.msg || data.message || data.detail || data.error || `Token refresh failed (${res.status})`,
    );
  }
  if (data.access) tokenStore.setAccessToken(data.access);
  return data;
}

export { authFetch };

export async function initializeAuth() {
  if (tokenStore.isAuthenticated()) return true;
  try {
    const data = await refreshAccessTokenApi();
    return !!data.access;
  } catch {
    return false;
  }
}