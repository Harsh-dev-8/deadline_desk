import baseUrl from "../scripts/baseUrl";

const BASE = (baseUrl.baseURL || "").replace(/\/+$/, "");

export async function googleLoginApi(credential) {
  const res = await fetch(`${BASE}/api/auth/google/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credential }),
    credentials: "include",
  });
  if (!res.ok) throw new Error("Google login failed");
  return res.json();
}
