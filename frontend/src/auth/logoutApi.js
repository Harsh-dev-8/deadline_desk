import baseUrl from "../scripts/baseUrl";
import tokenStore from "../scripts/tokenStore";
import { refreshAccessTokenApi } from "./refreshAccessTokenApi";

const BASE = (baseUrl.baseURL || "").replace(/\/+$/, "");

export async function logoutApi() {
  let token = tokenStore.getAccessToken();
  if (!token) {
    const refreshData = await refreshAccessTokenApi();
    token = refreshData.access || tokenStore.getAccessToken();
  }

  try {
    return await fetch(`${BASE}/api/auth/logout/`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } finally {
    tokenStore.clearTokens();
  }
}
