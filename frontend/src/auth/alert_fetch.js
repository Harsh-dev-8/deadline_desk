import { authFetch } from "./authFetch";

async function parseErrorMessage(res, fallbackMessage) {
  try {
    const data = await res.json();
    if (typeof data?.detail === "string") return data.detail;
    if (Array.isArray(data?.non_field_errors) && data.non_field_errors[0]) {
      return data.non_field_errors[0];
    }
    const firstFieldError = Object.values(data || {}).find(
      (val) => Array.isArray(val) && typeof val[0] === "string"
    );
    if (firstFieldError) return firstFieldError[0];
  } catch {
    // Response body is not JSON
  }
  return `${fallbackMessage} (${res.status})`;
}

export async function createAlertApi(noticeId, alertDate, signal) {
  const res = await authFetch("/api/alert/", {
    method: "POST",
    body: JSON.stringify({
      notice: noticeId,
      alert_date: alertDate,
    }),
    signal,
  });

  if (!res.ok) {
    const err = new Error(await parseErrorMessage(res, "Failed to create alert"));
    err.status = res.status;
    throw err;
  }

  return res.json();
}

export async function fetchMyAlertsApi(signal) {
  const res = await authFetch("/api/myAlert/", {
    method: "GET",
    signal,
  });

  if (!res.ok) {
    const err = new Error(await parseErrorMessage(res, "Failed to load alerts"));
    err.status = res.status;
    throw err;
  }

  return res.json();
}

export async function deleteAlertApi(alertId, signal) {
  const res = await authFetch(`/api/deleteAlert/${encodeURIComponent(alertId)}/`, {
    method: "DELETE",
    signal,
  });

  if (!res.ok) {
    const err = new Error(await parseErrorMessage(res, "Failed to delete alert"));
    err.status = res.status;
    throw err;
  }

  if (res.status === 204) return null;
  return res.json();
}
