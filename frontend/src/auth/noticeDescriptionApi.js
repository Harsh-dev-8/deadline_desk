import { authFetch } from "./authFetch";

export async function fetchNoticeDescriptionApi(id, signal) {
  return authFetch(`/notice/${encodeURIComponent(id)}/description/`, {
    method: "GET",
    signal,
  });
}
