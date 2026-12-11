import baseUrl from "../../../scripts/baseUrl";
import tokenStore from "../../../scripts/tokenStore";

export async function resolveNoticeUrl(url) {
  // basic passthrough; Dashboard keeps full resolution
  return url;
}

export async function requestNotices(url, signal) {
  const token = tokenStore.getAccessToken();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const endpoint = `${(baseUrl.baseURL || "").replace(/\/+$/, "")}/notice/`;
  const fullUrl = url.startsWith("http") ? url : (url.startsWith("/") ? `${(baseUrl.baseURL || "").replace(/\/+$/, "")}${url}` : `${endpoint}${url.startsWith("?") ? url : ""}`);
  const res = await fetch(fullUrl, { headers, signal });
  if (!res.ok) throw new Error(`Failed to load notices (${res.status})`);
  const data = await res.json();
  if (Array.isArray(data)) {
    return { results: data, count: data.length, next: null, previous: null, usesLimitOffset: false };
  }
  const results = Array.isArray(data?.results) ? data.results : [];
  const next = data?.next || null;
  const previous = data?.previous || null;
  const parse = (u) => (u ? new URLSearchParams(u.slice(u.indexOf("?"))) : null);
  const nextParams = parse(next);
  const prevParams = parse(previous);
  const usesLimitOffset = Boolean(nextParams?.has("offset") || prevParams?.has("offset"));
  return { results, count: typeof data?.count === "number" ? data.count : results.length, next, previous, usesLimitOffset };
}
