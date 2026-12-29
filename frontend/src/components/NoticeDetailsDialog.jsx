import { useCallback, useEffect, useRef, useState } from "react";
import SetAlertPanel from "./SetAlertPanel";
import { fetchNoticeDescriptionApi } from "../auth/noticeDescriptionApi";
import { fetchMyAlertsApi } from "../auth/alert_fetch";
import "../css/NoticeDetailsDialog.css";
import baseUrl from "../scripts/baseUrl";

/* ============================================================================
   CONFIG — Edit backend URL, endpoint path, and JSON field mappings here
   ============================================================================ */

function buildDescriptionUrl(noticeId) {
  return `${baseUrl.baseURL}/notice/${encodeURIComponent(noticeId)}/description/`;
}

const FIELD_MAP = {
  // Fields on the table row object (already loaded, not re-fetched)
  row: {
    id: "id",
    title: "title",
    issuer: "issuer",
    postedDate: "posted_on",
    originalLink: "url",
  },
  // Fields in the description JSON response
  description: {
    summary: "summary",
    whatToDo: "what_to_do",
    lastDate: "last_date",
    link: "link",
  },
};
/* ============================================================================ */

const SHORT_MONTHS = [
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

function formatDisplayDate(rawValue) {
  if (!rawValue) return "";
  const str = String(rawValue).trim();
  if (!str) return "";

  const ymdMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
  let date;
  if (ymdMatch) {
    const year = Number(ymdMatch[1]);
    const month = Number(ymdMatch[2]) - 1;
    const day = Number(ymdMatch[3]);
    date = new Date(year, month, day);
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month ||
      date.getDate() !== day
    ) {
      return str;
    }
  } else {
    date = new Date(str);
    if (Number.isNaN(date.getTime())) {
      return str;
    }
  }

  return `${date.getDate()} ${SHORT_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

function getDaysLeftInfo(rawLastDate) {
  if (!rawLastDate) return null;
  const str = String(rawLastDate).trim();
  if (!str) return null;

  let target;
  const ymdMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
  if (ymdMatch) {
    const year = Number(ymdMatch[1]);
    const month = Number(ymdMatch[2]) - 1;
    const day = Number(ymdMatch[3]);
    target = new Date(year, month, day);
    if (
      target.getFullYear() !== year ||
      target.getMonth() !== month ||
      target.getDate() !== day
    ) {
      return null;
    }
  } else {
    const parsed = new Date(str);
    if (Number.isNaN(parsed.getTime())) return null;
    target = new Date(
      parsed.getFullYear(),
      parsed.getMonth(),
      parsed.getDate()
    );
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays < 0) {
    return { label: "Closed", tone: "closed" };
  }
  if (diffDays === 0) {
    return { label: "Last day today", tone: "urgent" };
  }
  const label = diffDays === 1 ? "1 day left" : `${diffDays} days left`;
  if (diffDays <= 5) {
    return { label, tone: "urgent" };
  }
  if (diffDays <= 14) {
    return { label, tone: "warning" };
  }
  return { label, tone: "safe" };
}

function isSafeHttpUrl(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  return trimmed.startsWith("http://") || trimmed.startsWith("https://");
}

function parseSteps(rawSteps) {
  if (typeof rawSteps !== "string") return [];
  return rawSteps
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.replace(/^(?:\d+[.)]|[-*•])\s*/, "").trim())
    .filter(Boolean);
}

export default function NoticeDetailsDialog({
  isOpen,
  notice,
  onClose,
  returnFocusRef,
}) {
  const dialogRef = useRef(null);
  const abortControllerRef = useRef(null);

  const [fetchState, setFetchState] = useState("idle"); // idle | loading | ready | empty | error
  const [descriptionData, setDescriptionData] = useState(null);
  const [isAlertSet, setIsAlertSet] = useState(false);

  const noticeId = notice ? notice[FIELD_MAP.row.id] : null;

  useEffect(() => {
    if (!isOpen || !noticeId) {
      setIsAlertSet(false);
      return;
    }
    let cancelled = false;
    fetchMyAlertsApi()
      .then((alerts) => {
        if (!cancelled) {
          const list = Array.isArray(alerts) ? alerts : alerts?.results ?? [];
          setIsAlertSet(list.some((a) => Number(a.notice ?? a.noticeId) === Number(noticeId)));
        }
      })
      .catch(() => {
        if (!cancelled) setIsAlertSet(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, noticeId]);

  const loadDescription = useCallback((id) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    if (id === null || id === undefined || id === "") {
      setDescriptionData(null);
      setFetchState("empty");
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setFetchState("loading");
    setDescriptionData(null);

    fetchNoticeDescriptionApi(id, controller.signal)
      .then(async (response) => {
        if (controller.signal.aborted) return;

        if (response.status === 404) {
          setDescriptionData(null);
          setFetchState("empty");
          return;
        }

        if (!response.ok) {
          setFetchState("error");
          return;
        }

        const json = await response.json();
        if (controller.signal.aborted) return;

        const summary =
          typeof json?.[FIELD_MAP.description.summary] === "string"
            ? json[FIELD_MAP.description.summary].trim()
            : "";
        const whatToDo =
          typeof json?.[FIELD_MAP.description.whatToDo] === "string"
            ? json[FIELD_MAP.description.whatToDo].trim()
            : "";
        const lastDate = json?.[FIELD_MAP.description.lastDate] || null;
        const link =
          typeof json?.[FIELD_MAP.description.link] === "string"
            ? json[FIELD_MAP.description.link].trim()
            : "";

        if (!summary && !whatToDo && !lastDate) {
          setDescriptionData({ summary: "", whatToDo: "", lastDate: null, link });
          setFetchState("empty");
          return;
        }

        setDescriptionData({ summary, whatToDo, lastDate, link });
        setFetchState("ready");
      })
      .catch((err) => {
        if (err?.name === "AbortError" || controller.signal.aborted) {
          return;
        }
        setFetchState("error");
      });
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      document.body.style.overflow = "hidden";
      const closeBtn = dialog.querySelector(".dd-dashboard__dialog-close");
      if (closeBtn) {
        closeBtn.focus();
      }
      loadDescription(noticeId);
    } else {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      setDescriptionData(null);
      setFetchState("idle");
      if (dialog.open) {
        dialog.close();
      }
      document.body.style.overflow = "";
      if (returnFocusRef?.current) {
        returnFocusRef.current.focus();
      }
    }

    return () => {
      document.body.style.overflow = "";
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    };
  }, [isOpen, noticeId, loadDescription, returnFocusRef]);

  const title = notice?.[FIELD_MAP.row.title]
    ? String(notice[FIELD_MAP.row.title])
    : "";
  const issuer = notice?.[FIELD_MAP.row.issuer]
    ? String(notice[FIELD_MAP.row.issuer]).trim()
    : "";
  const postedRaw = notice?.[FIELD_MAP.row.postedDate]
    ? String(notice[FIELD_MAP.row.postedDate]).trim()
    : "";
  const postedFormatted = formatDisplayDate(postedRaw);

  const originalLinkRaw = notice?.[FIELD_MAP.row.originalLink]
    ? String(notice[FIELD_MAP.row.originalLink]).trim()
    : "";
  const hasOriginalLink = isSafeHttpUrl(originalLinkRaw);

  const lastDateRaw = descriptionData?.lastDate || "";
  const lastDateFormatted = formatDisplayDate(lastDateRaw);
  const daysLeftInfo = getDaysLeftInfo(lastDateRaw);

  const docLinkRaw = descriptionData?.link || "";
  const hasDocLink = isSafeHttpUrl(docLinkRaw);

  const summary = descriptionData?.summary || "";
  const steps = parseSteps(descriptionData?.whatToDo || "");

  return (
    <dialog
      ref={dialogRef}
      className="dd-dashboard__dialog"
      aria-label="Notice details"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (dialogRef.current) {
          const rect = dialogRef.current.getBoundingClientRect();
          if (
            e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom
          ) {
            onClose();
          }
        }
      }}
    >
      <div className="dd-dashboard__dialog-header">
        <h2 className="dd-dashboard__dialog-title">Notice details</h2>
        <button
          type="button"
          className="dd-dashboard__dialog-close"
          onClick={onClose}
          aria-label="Close dialog"
        >
          X
        </button>
      </div>

      <div className="dd-dashboard__dialog-body dd-notice-dialog__body">
        <aside className="dd-notice-dialog__facts">
          <div className="dd-notice-dialog__facts-list">
            {issuer && (
              <div className="dd-notice-dialog__fact">
                <span className="dd-notice-dialog__fact-label">Issued by</span>
                <span className="dd-notice-dialog__fact-value">{issuer}</span>
              </div>
            )}

            {postedFormatted && (
              <div className="dd-notice-dialog__fact">
                <span className="dd-notice-dialog__fact-label">Posted</span>
                <span className="dd-notice-dialog__fact-value">
                  {postedFormatted}
                </span>
              </div>
            )}

            {lastDateFormatted && (
              <div className="dd-notice-dialog__fact">
                <span className="dd-notice-dialog__fact-label">Last date</span>
                <span className="dd-notice-dialog__fact-value">
                  {lastDateFormatted}
                </span>
              </div>
            )}

            {daysLeftInfo && (
              <div className="dd-notice-dialog__fact">
                <span className="dd-notice-dialog__fact-label">Time left</span>
                <span
                  className={`dd-notice-dialog__pill dd-notice-dialog__pill--${daysLeftInfo.tone}`}
                >
                  {daysLeftInfo.label}
                </span>
              </div>
            )}
          </div>

          {(hasOriginalLink || hasDocLink) && (
            <div className="dd-notice-dialog__actions">
              {hasOriginalLink && (
                <a
                  href={originalLinkRaw}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="dd-notice-dialog__btn dd-notice-dialog__btn--yellow"
                >
                  Open original notice
                </a>
              )}
              {hasDocLink && (
                <a
                  href={docLinkRaw}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="dd-notice-dialog__btn dd-notice-dialog__btn--white"
                >
                  Open document
                </a>
              )}
            </div>
          )}
        </aside>

        <section className="dd-notice-dialog__main">
          {title && <h3 className="dd-notice-dialog__heading">{title}</h3>}

          {fetchState === "loading" && (
            <p className="dd-notice-dialog__status" aria-live="polite">
              Loading details...
            </p>
          )}

          {fetchState === "empty" && (
            <p className="dd-notice-dialog__status" aria-live="polite">
              Description coming soon.
            </p>
          )}

          {fetchState === "error" && (
            <div className="dd-notice-dialog__error" role="alert">
              <p className="dd-notice-dialog__error-text">
                Could not load details. Please try again.
              </p>
              <button
                type="button"
                className="dd-notice-dialog__btn dd-notice-dialog__btn--white dd-notice-dialog__retry-btn"
                onClick={() => loadDescription(noticeId)}
              >
                Try again
              </button>
            </div>
          )}

          {fetchState === "ready" && (
            <>
              {summary && (
                <div className="dd-notice-dialog__section">
                  <h4 className="dd-notice-dialog__section-title">Summary</h4>
                  <p className="dd-notice-dialog__summary">{summary}</p>
                </div>
              )}

              {steps.length > 0 && (
                <div className="dd-notice-dialog__section">
                  <h4 className="dd-notice-dialog__section-title">
                    What to do
                  </h4>
                  <ol className="dd-notice-dialog__steps">
                    {steps.map((step, index) => (
                      <li key={index} className="dd-notice-dialog__step">
                        <span
                          className="dd-notice-dialog__step-num"
                          aria-hidden="true"
                        >
                          {index + 1}
                        </span>
                        <span className="dd-notice-dialog__step-text">
                          {step}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </>
          )}

          <p className="dd-notice-dialog__disclaimer">
            DeadlineDesk is not run by IGNOU. Always confirm dates on the
            official IGNOU website.
          </p>
        </section>

        <SetAlertPanel
          key={noticeId}
          noticeId={noticeId}
          noticeTitle={title}
          isAlertSet={isAlertSet}
          onAlertSaved={() => setIsAlertSet(true)}
        />
      </div>
    </dialog>
  );
}
