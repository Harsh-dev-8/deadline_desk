import { authFetch } from "./authFetch";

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
