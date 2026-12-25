import baseUrl from "../scripts/baseUrl";
import tokenStore from "../scripts/tokenStore";

const BASE = (baseUrl.baseURL || "").replace(/\/+$/, "");

let refreshPromise = null;

export async function refreshAccessTokenApi() {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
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
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}
