import baseUrl from "../scripts/baseUrl";
import tokenStore from "../scripts/tokenStore";

const BASE = (baseUrl.baseURL || "").replace(/\/+$/, "");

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
