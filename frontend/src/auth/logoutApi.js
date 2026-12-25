import baseUrl from "../scripts/baseUrl";

const BASE = (baseUrl.baseURL || "").replace(/\/+$/, "");

export async function logoutApi() {
  return fetch(`${BASE}/auth/logout/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  });
}
