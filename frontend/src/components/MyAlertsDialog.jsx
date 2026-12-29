import { useEffect, useRef, useState } from "react";
import { deleteAlertApi, fetchMyAlertsApi } from "../auth/alert_fetch";
import "../css/MyAlertsDialog.css";

function formatAlertDate(dateStr) {
  if (!dateStr) return "";
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function MyAlertsDialog({ isOpen, onClose }) {
  const dialogRef = useRef(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [removingId, setRemovingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      setLoading(true);
      setError("");
      setSuccess("");
      fetchMyAlertsApi()
        .then((data) => setAlerts(Array.isArray(data) ? data : data?.results ?? []))
        .catch((err) => setError(err.message || "Failed to load alerts."))
        .finally(() => setLoading(false));
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleRemove = async (alertId) => {
    setRemovingId(alertId);
    setError("");
    setSuccess("");
    try {
      await deleteAlertApi(alertId);
      setAlerts((prev) => prev.filter((a) => a.id !== alertId));
      setSuccess("Alert removed.");
    } catch (err) {
      setError(err.message || "Could not remove alert.");
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="dd-alerts-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="dd-alerts-dialog__header">
        <h2 className="dd-alerts-dialog__title">My alerts</h2>
        <button
          type="button"
          className="dd-alerts-dialog__close"
          onClick={onClose}
          aria-label="Close my alerts"
        >
          X
        </button>
      </div>

      <div className="dd-alerts-dialog__body">
        {loading && <div className="dd-alerts-dialog__status">Loading alerts...</div>}

        {error && (
          <div className="dd-alerts-dialog__status dd-alerts-dialog__status--error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="dd-alerts-dialog__status dd-alerts-dialog__status--success" role="status">
            {success}
          </div>
        )}

        {!loading && alerts.length === 0 && (
          <div className="dd-alerts-dialog__empty">No alerts yet</div>
        )}

        {!loading && alerts.length > 0 && (
          <ul className="dd-alerts-dialog__list">
            {alerts.map((alert) => (
              <li key={alert.id} className="dd-alerts-dialog__item">
                <div className="dd-alerts-dialog__info">
                  <span className="dd-alerts-dialog__notice-title">
                    {alert.notice_title || "Untitled notice"}
                  </span>
                  <span className="dd-alerts-dialog__meta">
                    {alert.is_sent
                      ? `Alert sent on ${formatAlertDate(alert.alert_date)}`
                      : `Alert will be sent on ${formatAlertDate(alert.alert_date)}`}
                  </span>
                </div>
                <button
                  type="button"
                  className="dd-alerts-dialog__remove-btn"
                  onClick={() => handleRemove(alert.id)}
                  disabled={removingId === alert.id}
                >
                  {removingId === alert.id ? "Removing..." : "Remove"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  );
}
