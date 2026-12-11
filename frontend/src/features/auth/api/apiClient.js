import baseUrl from "../../../scripts/baseUrl";

export async function loginApi(email) {
  const res = await fetch(`${baseUrl.baseURL}/api/auth/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
    credentials: "include",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      data.msg ||
        data.message ||
        data.detail ||
        data.error ||
        `Login failed (${res.status})`,
    );
  }
  return data;
}

export async function verifyMagicLinkApi(token) {
  const res = await fetch(`${baseUrl.baseURL}/api/auth/verify-magic-link/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
    credentials: "include",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      data.msg ||
        data.message ||
        data.detail ||
        data.error ||
        `Verification failed (${res.status})`,
    );
  }
  return data;
}