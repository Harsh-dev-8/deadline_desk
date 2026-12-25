import baseUrl from "../scripts/baseUrl";
import tokenStore from "../scripts/tokenStore";
import { refreshAccessTokenApi } from "./refreshAccessTokenApi";

const BASE = (baseUrl.baseURL || "").replace(/\/+$/, "");

export async function authFetch(input, init = {}) {
  const token = tokenStore.getAccessToken();
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (!headers.has("Content-Type") && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  let res = await fetch(`${BASE}${input}`, { ...init, headers, credentials: "include" });

  if (res.status === 401) {
    try {
      const refreshData = await refreshAccessTokenApi();
      if (refreshData.access) {
        headers.set("Authorization", `Bearer ${refreshData.access}`);
        res = await fetch(`${BASE}${input}`, { ...init, headers, credentials: "include" });
      }
    } catch {
      // refresh failed — let original 401 propagate
    }
  }
  return res;
}
