import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

const EditReminder = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [medicines, setMedicines] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  const [formData, setFormData] = useState({
    medicine: "",
    title: "",
    reminderTime: "08:00",
    frequency: "daily",
    daysOfWeek: [],
    startDate: "",
    endDate: "",
    notes: "",
    isActive: true,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoadingData(true);
        const [medRes, remRes] = await Promise.all([
          api.get("/medicines"),
          api.get(`/reminders/${id}`),
        ]);

        setMedicines(medRes.data.medicines || []);

        const rem = remRes.data.reminder;
        if (rem) {
          setFormData({
            medicine: rem.medicine?._id || rem.medicine || "",
            title: rem.title || "",
            reminderTime: rem.reminderTime || "08:00",
            frequency: rem.frequency || "daily",
            daysOfWeek: rem.daysOfWeek || [],
            startDate: rem.startDate ? rem.startDate.split("T")[0] : "",
            endDate: rem.endDate ? rem.endDate.split("T")[0] : "",
            notes: rem.notes || "",
            isActive: rem.isActive !== undefined ? rem.isActive : true,
          });
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load reminder details.");
      } finally {
        setLoadingData(false);
      }
    };

    fetchData();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox") {
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleDayToggle = (dayIndex) => {
    setFormData((prev) => {
      const exists = prev.daysOfWeek.includes(dayIndex);
      const updatedDays = exists
        ? prev.daysOfWeek.filter((d) => d !== dayIndex)
        : [...prev.daysOfWeek, dayIndex].sort();
      return { ...prev, daysOfWeek: updatedDays };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (
      (formData.frequency === "weekly" || formData.frequency === "custom") &&
      formData.daysOfWeek.length === 0
    ) {
      setError("Please select at least one day of the week for weekly/custom frequency.");
      setLoading(false);
      return;
    }

    try {
      await api.put(`/reminders/${id}`, formData);
      navigate("/reminders");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update reminder.");
    } finally {
      setLoading(false);
    }
  };

  const weekDays = [
    { label: "Sun", value: 0 },
    { label: "Mon", value: 1 },
    { label: "Tue", value: 2 },
    { label: "Wed", value: 3 },
    { label: "Thu", value: 4 },
    { label: "Fri", value: 5 },
    { label: "Sat", value: 6 },
  ];

  if (loadingData) {
    return (
      <div className="medicine-form-page">
        <p className="medicine-message">Loading reminder...</p>
      </div>
    );
  }

  return (
    <div className="medicine-form-page">
      <div className="page-header">
        <div>
          <h1>Edit Medicine Reminder</h1>
          <p>Modify reminder schedule and alerts.</p>
        </div>
      </div>

      <form className="medicine-form" onSubmit={handleSubmit}>
        {error && <p className="form-error">{error}</p>}

        <div className="form-group">
          <label>Select Medicine *</label>
          <select
            name="medicine"
            value={formData.medicine}
            onChange={handleChange}
            required
          >
            {medicines.map((med) => (
              <option key={med._id} value={med._id}>
                {med.medicineName} {med.strength ? `(${med.strength})` : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Reminder Title (Optional)</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. Morning dose after breakfast"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Reminder Time *</label>
            <input
              type="time"
              name="reminderTime"
              value={formData.reminderTime}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Frequency *</label>
            <select
              name="frequency"
              value={formData.frequency}
              onChange={handleChange}
              required
            >
              <option value="once">Once</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="custom">Custom Days</option>
            </select>
          </div>
        </div>

        {(formData.frequency === "weekly" || formData.frequency === "custom") && (
          <div className="form-group">
            <label>Select Days of the Week *</label>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "5px" }}>
              {weekDays.map((day) => {
                const selected = formData.daysOfWeek.includes(day.value);
                return (
                  <button
                    type="button"
                    key={day.value}
                    onClick={() => handleDayToggle(day.value)}
                    style={{
                      padding: "8px 14px",
                      borderRadius: "8px",
                      border: selected ? "1px solid #16845b" : "1px solid #dce5df",
                      background: selected ? "#16845b" : "#fff",
                      color: selected ? "#fff" : "#34483d",
                      fontWeight: "600",
                      cursor: "pointer",
                      fontSize: "13px",
                    }}
                  >
                    {day.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="form-row">
          <div className="form-group">
            <label>Start Date *</label>
            <input
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>End Date (Optional)</label>
            <input
              type="date"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Notes / Instructions</label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Add any special instructions..."
            rows="3"
          />
        </div>

        <div className="form-group" style={{ flexDirection: "row", alignItems: "center", gap: "10px" }}>
          <input
            type="checkbox"
            name="isActive"
            id="isActive"
            checked={formData.isActive}
            onChange={handleChange}
            style={{ width: "18px", height: "18px", accentColor: "#16845b" }}
          />
          <label htmlFor="isActive" style={{ margin: 0, cursor: "pointer" }}>
            Active Reminder
          </label>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="cancel-btn"
            onClick={() => navigate("/reminders")}
          >
            Cancel
          </button>

          <button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Update Reminder"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditReminder;
