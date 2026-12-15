import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/expiry.css";

const ExpiryTracking = () => {
  const [medicines, setMedicines] = useState([]);
  const [summary, setSummary] = useState({
    expired: 0,
    expiringSoon: 0,
    safe: 0,
  });

  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchExpiryData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/medicines/expiry");

      setMedicines(response.data.medicines || []);

      setSummary({
        expired: response.data.summary?.expired || 0,
        expiringSoon: response.data.summary?.expiringSoon || 0,
        safe: response.data.summary?.safe || 0,
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load expiry information.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpiryData();
  }, []);

  const filteredMedicines =
    filter === "All"
      ? medicines
      : medicines.filter((medicine) => medicine.expiryStatus === filter);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "Expired":
        return "expired";
      case "Expiring Soon":
        return "expiring";
      default:
        return "safe";
    }
  };

  if (loading) {
    return <div className="expiry-page">Loading expiry data...</div>;
  }

  return (
    <div className="expiry-page">
      <div className="page-header">
        <div>
          <h1>Expiry Tracking</h1>
          <p>Monitor the expiry dates of your medicines.</p>
        </div>

        <button className="refresh-btn" onClick={fetchExpiryData}>
          Refresh
        </button>
      </div>

      {error && <p className="form-error">{error}</p>}

      {/* Summary Cards */}
      <div className="expiry-stats">
        <div className="expiry-stat-card">
          <span>Total Medicines</span>
          <h2>{medicines.length}</h2>
        </div>

        <div className="expiry-stat-card expired-card">
          <span>Expired</span>
          <h2>{summary.expired}</h2>
        </div>

        <div className="expiry-stat-card expiring-card">
          <span>Expiring Soon</span>
          <h2>{summary.expiringSoon}</h2>
        </div>

        <div className="expiry-stat-card safe-card">
          <span>Safe</span>
          <h2>{summary.safe}</h2>
        </div>
      </div>

      {/* Filter */}
      <div className="expiry-toolbar">
        <div>
          <h2>Medicine Expiry Details</h2>
          <p>Review expiry information for your inventory.</p>
        </div>

        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="All">All Medicines</option>
          <option value="Expired">Expired</option>
          <option value="Expiring Soon">Expiring Soon</option>
          <option value="Safe">Safe</option>
        </select>
      </div>

      {/* Table */}
      <div className="expiry-table-wrapper">
        <table className="expiry-table">
          <thead>
            <tr>
              <th>Medicine Name</th>
              <th>Strength</th>
              <th>Expiry Date</th>
              <th>Days Left</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredMedicines.length > 0 ? (
              filteredMedicines.map((medicine) => (
                <tr key={medicine._id}>
                  <td className="medicine-name">{medicine.medicineName}</td>

                  <td>{medicine.strength || "—"}</td>

                  <td>{formatDate(medicine.expiryDate)}</td>

                  <td>
                    {medicine.daysLeft < 0
                      ? `${Math.abs(medicine.daysLeft)} days ago`
                      : medicine.daysLeft === 0
                        ? "Today"
                        : `${medicine.daysLeft} days`}
                  </td>

                  <td>
                    <span
                      className={`expiry-status ${getStatusClass(
                        medicine.expiryStatus,
                      )}`}
                    >
                      {medicine.expiryStatus}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="empty-expiry">
                  No medicines found for this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ExpiryTracking;
