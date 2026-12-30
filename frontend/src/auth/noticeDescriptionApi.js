import { authFetch } from "./authFetch";

export async function fetchNoticeDescriptionApi(id, signal) {
  return authFetch(`/api/notice/${encodeURIComponent(id)}/description/`, {
    method: "GET",
    signal,
  });
}
