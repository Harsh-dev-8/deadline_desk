import { authFetch } from "./authFetch";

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
