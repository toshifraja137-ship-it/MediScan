import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "../styles/reminders.css";

const Reminders = () => {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const fetchReminders = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/reminders");
      setReminders(response.data.reminders || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load reminders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReminders();
  }, []);

  const handleToggle = async (id) => {
    try {
      const response = await api.patch(`/reminders/${id}/toggle`);
      const updated = response.data.reminder;
      setReminders((prev) =>
        prev.map((r) => (r._id === id ? updated : r))
      );
    } catch (err) {
      alert(err.response?.data?.message || "Failed to toggle reminder status.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this reminder?")) return;

    try {
      await api.delete(`/reminders/${id}`);
      setReminders((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete reminder.");
    }
  };

  const formatFrequency = (freq, days) => {
    if (freq === "daily") return "Daily";
    if (freq === "once") return "Once";
    if (freq === "weekly" || freq === "custom") {
      const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const selected = (days || [])
        .map((d) => dayNames[d])
        .filter(Boolean)
        .join(", ");
      return `${freq === "weekly" ? "Weekly" : "Custom"} (${selected || "No days"})`;
    }
    return freq;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="reminders-page">
      <div className="page-heading reminders-heading">
        <div>
          <h1>Medicine Reminders</h1>
          <p>Organize and track your medicine schedules and dosage times.</p>
        </div>

        <Link to="/reminders/add" className="add-reminder-btn">
          + Add Reminder
        </Link>
      </div>

      {loading ? (
        <p className="medicine-message">Loading reminders...</p>
      ) : error ? (
        <p className="medicine-error">{error}</p>
      ) : reminders.length === 0 ? (
        <div className="medicine-empty">
          <h3>No reminders set</h3>
          <p>Start by adding your first medicine reminder schedule.</p>
          <div style={{ marginTop: "20px" }}>
            <Link to="/reminders/add" className="add-reminder-btn">
              + Add Reminder
            </Link>
          </div>
        </div>
      ) : (
        <div className="reminders-grid">
          {reminders.map((reminder) => (
            <div
              key={reminder._id}
              className={`reminder-card ${!reminder.isActive ? "inactive" : ""}`}
            >
              <div>
                <div className="reminder-card-header">
                  <div>
                    <h3 className="reminder-medicine-name">
                      {reminder.medicine?.medicineName || "Unknown Medicine"}
                    </h3>
                    {reminder.title && (
                      <p className="reminder-title">{reminder.title}</p>
                    )}
                  </div>
                  <span
                    className={`reminder-status-badge ${
                      reminder.isActive ? "active" : "inactive"
                    }`}
                  >
                    {reminder.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="reminder-card-body">
                  <div className="reminder-detail-row">
                    <span className="reminder-detail-label">Time:</span>
                    <span className="reminder-detail-value">
                      {reminder.reminderTime}
                    </span>
                  </div>

                  <div className="reminder-detail-row">
                    <span className="reminder-detail-label">Frequency:</span>
                    <span className="reminder-detail-value">
                      {formatFrequency(reminder.frequency, reminder.daysOfWeek)}
                    </span>
                  </div>

                  <div className="reminder-detail-row">
                    <span className="reminder-detail-label">Start Date:</span>
                    <span className="reminder-detail-value">
                      {formatDate(reminder.startDate)}
                    </span>
                  </div>

                  {reminder.endDate && (
                    <div className="reminder-detail-row">
                      <span className="reminder-detail-label">End Date:</span>
                      <span className="reminder-detail-value">
                        {formatDate(reminder.endDate)}
                      </span>
                    </div>
                  )}

                  {reminder.notes && (
                    <div className="reminder-notes">
                      <strong>Notes:</strong> {reminder.notes}
                    </div>
                  )}
                </div>
              </div>

              <div className="reminder-card-actions">
                <button
                  className={`reminder-action-btn toggle-btn ${
                    reminder.isActive ? "active" : ""
                  }`}
                  onClick={() => handleToggle(reminder._id)}
                  title={reminder.isActive ? "Deactivate reminder" : "Activate reminder"}
                >
                  {reminder.isActive ? "Deactivate" : "Activate"}
                </button>

                <Link
                  to={`/reminders/${reminder._id}/edit`}
                  className="reminder-action-btn edit-btn"
                >
                  Edit
                </Link>

                <button
                  className="reminder-action-btn delete-btn"
                  onClick={() => handleDelete(reminder._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Reminders;
