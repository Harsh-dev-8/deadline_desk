import { useState } from "react";
import { createAlertApi } from "../auth/alert_fetch";
import "../css/SetAlertPanel.css";

function getTodayInIST() {
  return new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

export default function SetAlertPanel({ noticeId, noticeTitle, isAlertSet, onAlertSaved }) {
  const [alertDate, setAlertDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (isAlertSet) {
    return (
      <aside className="dd-alert-panel" aria-label="Email alert status">
        <div className="dd-alert-panel__set-badge">Alert already set for this notice!</div>
      </aside>
    );
  }

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!alertDate) {
      setError("Please choose a date.");
      return;
    }

    const todayIST = getTodayInIST();
    if (alertDate < todayIST) {
      setError("Please pick a date today or in the future (IST).");
      return;
    }

    setLoading(true);
    try {
      const saved = await createAlertApi(noticeId, alertDate);
      setSuccess("Alert saved!");
      if (onAlertSaved) {
        onAlertSaved(saved);
      }
    } catch (err) {
      setError(err.message || "Could not save alert. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside className="dd-alert-panel" aria-label="Set email alert">
      <h3 className="dd-alert-panel__title">Set email alert</h3>

      <form onSubmit={handleSave} className="dd-alert-panel__field">
        <div className="dd-alert-panel__field">
          <label htmlFor="alert-date" className="dd-alert-panel__label">
            Date
          </label>
          <input
            id="alert-date"
            type="date"
            className="dd-alert-panel__input"
            value={alertDate}
            onChange={(e) => setAlertDate(e.target.value)}
            disabled={loading}
          />
        </div>

        {error && (
          <div className="dd-alert-panel__status dd-alert-panel__status--error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="dd-alert-panel__status dd-alert-panel__status--success" role="status">
            {success}
          </div>
        )}

        <button type="submit" className="dd-alert-panel__btn" disabled={loading}>
          {loading ? "Saving..." : "Save alert"}
        </button>
      </form>
    </aside>
  );
}
