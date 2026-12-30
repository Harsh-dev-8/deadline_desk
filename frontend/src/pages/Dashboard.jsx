import { useEffect, useMemo, useRef, useState } from "react";
import baseUrl from "../scripts/baseUrl";
import tokenStore from "../scripts/tokenStore";
import { requestNotices } from "../auth/noticesApi";
import MyAlertsDialog from "../components/MyAlertsDialog";
import NoticeDetailsDialog from "../components/NoticeDetailsDialog";
import "../css/dashboard.css";

const COLUMNS = [
  { key: "index", label: "#" },
  { key: "title", label: "Title" },
  { key: "issuer", label: "Issuer" },
  { key: "category", label: "Category" },
  { key: "posted_on", label: "Posted On" },
];

const PAGE_SIZE_OPTIONS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatDate(dateStr) {
  if (!dateStr || typeof dateStr !== "string") return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return dateStr;
  const [, year, month, day] = match;
  const monthLabel = MONTHS[Number(month) - 1];
  return monthLabel ? `${day} ${monthLabel} ${year}` : dateStr;
}

function getNoticeEndpoint() {
  const base = (baseUrl.baseURL || "").trim().replace(/\/+$/, "");
  return `${base}/api/notice/`;
}

function resolveNoticeUrl(url) {
  const endpoint = getNoticeEndpoint();
  if (!url) return endpoint;
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith("/")) {
    const base = (baseUrl.baseURL || "").trim().replace(/\/+$/, "");
    return `${base}${url}`;
  }
  if (url.startsWith("?")) {
    return `${endpoint}${url}`;
  }
  return url;
}

function buildPageUrl(targetPage, pageSize, useLimitOffset = false) {
  const endpoint = getNoticeEndpoint();
  const params = new URLSearchParams();
  if (useLimitOffset) {
    params.set("limit", String(pageSize));
    params.set("offset", String((targetPage - 1) * pageSize));
  } else {
    params.set("page", String(targetPage));
    params.set("page_size", String(pageSize));
  }
  return `${endpoint}?${params.toString()}`;
}

function parseUrlParams(url) {
  if (!url) return null;
  const queryIndex = url.indexOf("?");
  if (queryIndex === -1) return new URLSearchParams();
  return new URLSearchParams(url.slice(queryIndex + 1));
}

function extractPageNumber(url, fallbackPage) {
  const params = parseUrlParams(url);
  if (!params) return fallbackPage;
  const pageParam = Number(params.get("page"));
  if (Number.isInteger(pageParam) && pageParam >= 1) return pageParam;
  const offsetParam = Number(params.get("offset"));
  const limitParam = Number(params.get("limit"));
  if (
    Number.isFinite(offsetParam) &&
    Number.isFinite(limitParam) &&
    limitParam > 0
  ) {
    return Math.floor(offsetParam / limitParam) + 1;
  }
  return fallbackPage;
}

function getPaginationPages(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (currentPage <= 3) {
    return [1, 2, 3, 4, "ellipsis-right", totalPages];
  }
  if (currentPage >= totalPages - 2) {
    return [
      1,
      "ellipsis-left",
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }
  return [
    1,
    "ellipsis-left",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "ellipsis-right",
    totalPages,
  ];
}

export default function Dashboard() {
  const isAuthenticated = tokenStore.isAuthenticated();

  const [notices, setNotices] = useState([]);
  const [myAlertsOpen, setMyAlertsOpen] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [nextUrl, setNextUrl] = useState(null);
  const [prevUrl, setPrevUrl] = useState(null);
  const [usesLimitOffset, setUsesLimitOffset] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [effectivePageSize, setEffectivePageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [requestState, setRequestState] = useState(() => ({
    url: buildPageUrl(1, 10, false),
    page: 1,
    nonce: 0,
  }));
  const [loading, setLoading] = useState(isAuthenticated);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState(null);
  const lastFocusedRowRef = useRef(null);

  const handleRowClick = (item, e) => {
    lastFocusedRowRef.current = e.currentTarget;
    setSelectedNotice(item);
    setIsModalOpen(true);
  };

  const handleRowKeyDown = (item, e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      lastFocusedRowRef.current = e.currentTarget;
      setSelectedNotice(item);
      setIsModalOpen(true);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    const controller = new AbortController();

    requestNotices(requestState.url, controller.signal)
      .then((payload) => {
        setNotices(payload.results);
        setTotalCount(payload.count);
        setNextUrl(payload.next);
        setPrevUrl(payload.previous);
        setUsesLimitOffset(payload.usesLimitOffset);
        setCurrentPage(requestState.page);
        if (payload.next && payload.results.length > 0) {
          setEffectivePageSize(payload.results.length);
        } else if (
          !payload.next &&
          !payload.previous &&
          payload.results.length > 0
        ) {
          setEffectivePageSize(payload.results.length);
        }
        setError("");
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError("Unable to load notices from the backend API.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [isAuthenticated, requestState]);

  const handleRefresh = () => {
    if (loading) return;
    setLoading(true);
    setError("");
    setRequestState((prev) => ({ ...prev, nonce: prev.nonce + 1 }));
  };

  const handlePrevious = () => {
    if (!prevUrl || loading) return;
    const targetPage = extractPageNumber(
      prevUrl,
      Math.max(1, currentPage - 1),
    );
    setLoading(true);
    setError("");
    setRequestState((prev) => ({
      url: prevUrl,
      page: targetPage,
      nonce: prev.nonce + 1,
    }));
  };

  const handleNext = () => {
    if (!nextUrl || loading) return;
    const targetPage = extractPageNumber(nextUrl, currentPage + 1);
    setLoading(true);
    setError("");
    setRequestState((prev) => ({
      url: nextUrl,
      page: targetPage,
      nonce: prev.nonce + 1,
    }));
  };

  const handlePageSelect = (targetPage) => {
    if (loading || targetPage === currentPage) return;
    setLoading(true);
    setError("");
    setRequestState((prev) => ({
      url: buildPageUrl(targetPage, pageSize, usesLimitOffset),
      page: targetPage,
      nonce: prev.nonce + 1,
    }));
  };

  const handlePageSizeChange = (event) => {
    const nextSize = Number(event.target.value);
    if (!PAGE_SIZE_OPTIONS.includes(nextSize)) return;
    setPageSize(nextSize);
    setEffectivePageSize(nextSize);
    setLoading(true);
    setError("");
    setRequestState((prev) => ({
      url: buildPageUrl(1, nextSize, usesLimitOffset),
      page: 1,
      nonce: prev.nonce + 1,
    }));
  };

  const categories = useMemo(() => {
    const unique = new Set();
    notices.forEach((item) => {
      if (item.category) unique.add(item.category);
    });
    if (selectedCategory !== "All") {
      unique.add(selectedCategory);
    }
    return ["All", ...Array.from(unique)];
  }, [notices, selectedCategory]);

  const filteredNotices = useMemo(() => {
    const query = search.trim().toLowerCase();
    return notices.filter((item) => {
      if (selectedCategory !== "All" && item.category !== selectedCategory) {
        return false;
      }
      if (!query) return true;
      const title = String(item.title ?? "").toLowerCase();
      const issuer = String(item.issuer ?? "").toLowerCase();
      return title.includes(query) || issuer.includes(query);
    });
  }, [notices, search, selectedCategory]);

  if (!isAuthenticated) {
    return null;
  }

  const hasActiveFilter = search.trim() !== "" || selectedCategory !== "All";
  const totalPages = Math.max(1, Math.ceil(totalCount / effectivePageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pageItems = getPaginationPages(safeCurrentPage, totalPages);

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
  };

  const handleResetFilters = () => {
    setSearch("");
    setSelectedCategory("All");
  };

  const renderCell = (item, colKey, rowIndex) => {
    if (colKey === "index") {
      return hasActiveFilter
        ? rowIndex + 1
        : (safeCurrentPage - 1) * effectivePageSize + rowIndex + 1;
    }
    if (colKey === "title") {
      return item.title ?? "";
    }
    if (colKey === "category") {
      const value = item.category || "";
      if (!value) return "";
      const modifier = value.toLowerCase().replace(/[^a-z0-9]/g, "");
      return (
        <span
          className={`dd-dashboard__badge dd-dashboard__badge--${modifier}`}
        >
          {value}
        </span>
      );
    }
    if (colKey === "posted_on") {
      return formatDate(item.posted_on);
    }
    return item[colKey] ?? "";
  };

  return (
    <main className="dd-dashboard">
      <div className="dd-dashboard__container">
        <div className="dd-dashboard__header">
          <div>
            <h1 className="dd-dashboard__title">Dashboard</h1>
            <p className="dd-dashboard__subtitle">
              Latest IGNOU circulars, notifications, and announcements.
            </p>
          </div>
          <div className="dd-dashboard__meta">
            <button
              type="button"
              className="dd-dashboard__refresh-btn"
              onClick={() => setMyAlertsOpen(true)}
            >
              My alerts
            </button>
            <span className="dd-dashboard__count">
              {hasActiveFilter
                ? `${filteredNotices.length} of ${notices.length} on page`
                : `${totalCount} ${totalCount === 1 ? "notice" : "notices"}`}
            </span>
            <button
              type="button"
              className="dd-dashboard__refresh-btn"
              onClick={handleRefresh}
              disabled={loading}
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        <section className="dd-dashboard__card" aria-label="Notices table">
          <div className="dd-dashboard__toolbar">
            <input
              type="search"
              className="dd-dashboard__search"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search by notice title or issuer..."
              aria-label="Search notices"
            />

            <div
              className="dd-dashboard__filters"
              role="group"
              aria-label="Filter by category"
            >
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`dd-dashboard__filter-btn ${
                    selectedCategory === category ? "is-active" : ""
                  }`}
                  onClick={() => handleCategoryChange(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="dd-dashboard__table-wrap">
            <table className="dd-dashboard__table">
              <colgroup>
                {COLUMNS.map((col) => (
                  <col
                    key={col.key}
                    className={`dd-dashboard__col--${col.key}`}
                  />
                ))}
              </colgroup>
              <thead>
                <tr>
                  {COLUMNS.map((col) => (
                    <th
                      key={col.key}
                      scope="col"
                      className={`dd-dashboard__th dd-dashboard__th--${col.key}`}
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading && notices.length === 0 ? (
                  <tr>
                    <td
                      colSpan={COLUMNS.length}
                      className="dd-dashboard__state"
                    >
                      <span
                        className="dd-dashboard__spinner"
                        aria-hidden="true"
                      />
                      Loading notices...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td
                      colSpan={COLUMNS.length}
                      className="dd-dashboard__state dd-dashboard__state--error"
                    >
                      <div>{error}</div>
                      <div className="dd-dashboard__state-action">
                        <button
                          type="button"
                          className="dd-dashboard__refresh-btn"
                          onClick={handleRefresh}
                        >
                          Try again
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : filteredNotices.length > 0 ? (
                  filteredNotices.map((item, rowIndex) => (
                    <tr
                      key={
                        item.id ??
                        `${item.posted_on || ""}-${item.title || ""}-${rowIndex}`
                      }
                      className="dd-dashboard__tr"
                      tabIndex={0}
                      onClick={(e) => handleRowClick(item, e)}
                      onKeyDown={(e) => handleRowKeyDown(item, e)}
                    >
                      {COLUMNS.map((col) => (
                        <td
                          key={col.key}
                          className={`dd-dashboard__td dd-dashboard__td--${col.key}`}
                        >
                          {renderCell(item, col.key, rowIndex)}
                        </td>
                      ))}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={COLUMNS.length}
                      className="dd-dashboard__state"
                    >
                      <div>
                        {notices.length > 0
                          ? "No notices match your current search or filter."
                          : "No notices available."}
                      </div>
                      {notices.length > 0 && (
                        <div className="dd-dashboard__state-action">
                          <button
                            type="button"
                            className="dd-dashboard__refresh-btn"
                            onClick={handleResetFilters}
                          >
                            Clear filters
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {!error && (notices.length > 0 || prevUrl || nextUrl) && (
            <div className="dd-dashboard__pagination">
              <div className="dd-dashboard__page-meta">
                <span className="dd-dashboard__page-info">
                  {hasActiveFilter
                    ? `Page ${safeCurrentPage} of ${totalPages} · Showing ${filteredNotices.length} of ${notices.length} on page (${totalCount} total)`
                    : `Page ${safeCurrentPage} of ${totalPages} · ${totalCount} ${totalCount === 1 ? "notice" : "notices"}`}
                </span>

                <select
                  className="dd-dashboard__page-select"
                  value={pageSize}
                  onChange={handlePageSizeChange}
                  disabled={loading}
                  aria-label="Items per page"
                >
                  {PAGE_SIZE_OPTIONS.map((size) => (
                    <option key={size} value={size}>
                      {size} per page
                    </option>
                  ))}
                </select>
              </div>

              <div
                className="dd-dashboard__page-controls"
                role="navigation"
                aria-label="Pagination"
              >
                <button
                  type="button"
                  className="dd-dashboard__page-btn"
                  onClick={handlePrevious}
                  disabled={!prevUrl || loading}
                >
                  Previous
                </button>
                {pageItems.map((item) =>
                  typeof item === "number" ? (
                    <button
                      key={item}
                      type="button"
                      className={`dd-dashboard__page-btn ${
                        item === safeCurrentPage ? "is-active" : ""
                      }`}
                      onClick={() => handlePageSelect(item)}
                      disabled={item === safeCurrentPage || loading}
                      aria-current={
                        item === safeCurrentPage ? "page" : undefined
                      }
                    >
                      {item}
                    </button>
                  ) : (
                    <span
                      key={item}
                      className="dd-dashboard__page-ellipsis"
                      aria-hidden="true"
                    >
                      …
                    </span>
                  ),
                )}
                <button
                  type="button"
                  className="dd-dashboard__page-btn"
                  onClick={handleNext}
                  disabled={!nextUrl || loading}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      <NoticeDetailsDialog
        isOpen={isModalOpen}
        notice={selectedNotice}
        onClose={() => setIsModalOpen(false)}
        returnFocusRef={lastFocusedRowRef}
      />

      <MyAlertsDialog
        isOpen={myAlertsOpen}
        onClose={() => setMyAlertsOpen(false)}
      />
    </main>
  );
}
