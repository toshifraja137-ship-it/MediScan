import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "../styles/dashboard.css";

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    totalMedicines: 0,
    expiringSoon: 0,
    expired: 0,
    recentlyAdded: "—",
    totalActiveReminders: 0,
    upcomingReminders: 0,
    nextReminder: null,
  });

  const [recentMedicines, setRecentMedicines] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const [medicineResponse, expiryResponse, remindersResponse] = await Promise.all([
          api.get("/medicines"),
          api.get("/medicines/expiry"),
          api.get("/reminders"),
        ]);

        const medicines = medicineResponse.data.medicines || [];
        const summary = expiryResponse.data.summary || {};
        const reminders = remindersResponse.data.reminders || [];

        // Calculate reminder stats
        const activeReminders = reminders.filter((r) => r.isActive);
        const totalActiveReminders = activeReminders.length;

        // Upcoming reminders (today or this week)
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const nextWeek = new Date(today);
        nextWeek.setDate(nextWeek.getDate() + 7);

        const upcomingReminders = activeReminders.filter((r) => {
          const start = new Date(r.startDate);
          start.setHours(0, 0, 0, 0);
          return start <= nextWeek && (!r.endDate || new Date(r.endDate) >= today);
        }).length;

        // Next scheduled reminder (earliest active reminder by time)
        const sortedReminders = [...activeReminders].sort((a, b) => {
          const timeA = a.reminderTime;
          const timeB = b.reminderTime;
          return timeA.localeCompare(timeB);
        });
        const nextReminder = sortedReminders[0] || null;

        setDashboardData({
          totalMedicines: medicines.length,
          expiringSoon: summary.expiringSoon || 0,
          expired: summary.expired || 0,
          recentlyAdded: medicines[0]?.medicineName || "—",
          totalActiveReminders,
          upcomingReminders,
          nextReminder,
        });

        setRecentMedicines(medicines.slice(0, 5));
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load dashboard data.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const stats = [
    {
      title: "Total Medicines",
      value: dashboardData.totalMedicines,
      description: "Your medicine collection",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2z" />
          <line x1="7" y1="8" x2="17" y2="8" />
          <line x1="7" y1="12" x2="17" y2="12" />
          <line x1="7" y1="16" x2="17" y2="16" />
        </svg>
      ),
    },
    {
      title: "Expiring Soon",
      value: dashboardData.expiringSoon,
      description: "Medicines nearing expiry",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      ),
    },
    {
      title: "Expired Medicines",
      value: dashboardData.expired,
      description: "Medicines past expiry",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
    },
    {
      title: "Recently Added",
      value: dashboardData.recentlyAdded,
      description: "Latest inventory entry",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      ),
    },
    {
      title: "Active Reminders",
      value: dashboardData.totalActiveReminders,
      description: "Currently active schedules",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      ),
    },
    {
      title: "Upcoming This Week",
      value: dashboardData.upcomingReminders,
      description: "Reminders starting soon",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
    },
  ];

  const formatTime = (timeStr) => {
    if (!timeStr) return "—";
    const [hours, minutes] = timeStr.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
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

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Here's an overview of your medicine management.</p>
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}

      <div className="stats-grid">
        {stats.map((stat) => (
          <div className="stat-card" key={stat.title}>
            <div className="stat-top">
              <h3>{stat.title}</h3>
              <span className="stat-icon">{stat.icon}</span>
            </div>

            <h2>{loading ? "..." : stat.value}</h2>

            <p>{stat.description}</p>
          </div>
        ))}
      </div>

      <div className="dashboard-welcome">
        <h2>Welcome to MediScan!</h2>
        <p>
          Your medicine management dashboard is ready. Start by adding your
          medicines to keep track of them.
        </p>
      </div>

      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-buttons-grid">
          <Link to="/scan-medicine" className="action-btn">
            <span className="action-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </span>
            <span className="action-label">Scan Medicine</span>
          </Link>
          <Link to="/medicines/add" className="action-btn">
            <span className="action-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </span>
            <span className="action-label">Add Medicine</span>
          </Link>
          <Link to="/reminders/add" className="action-btn">
            <span className="action-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </span>
            <span className="action-label">Add Reminder</span>
          </Link>
          <Link to="/expiry" className="action-btn">
            <span className="action-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </span>
            <span className="action-label">Expiry Tracking</span>
          </Link>
        </div>
      </div>

      <div className="recent-medicines">
        <div className="recent-header">
          <div>
            <h2>Recently Added Medicines</h2>
            <p>Your latest medicine inventory entries.</p>
          </div>
        </div>

        {loading ? (
          <p className="recent-message">Loading medicines...</p>
        ) : recentMedicines.length > 0 ? (
          <div className="recent-table-wrapper">
            <table className="recent-table">
              <thead>
                <tr>
                  <th>Medicine Name</th>
                  <th>Strength</th>
                  <th>Quantity</th>
                  <th>Expiry Date</th>
                </tr>
              </thead>

              <tbody>
                {recentMedicines.map((medicine) => (
                  <tr key={medicine._id}>
                    <td className="recent-medicine-name">
                      {medicine.medicineName}
                    </td>

                    <td>{medicine.strength || "—"}</td>

                    <td>{medicine.quantity}</td>

                    <td>
                      {new Date(medicine.expiryDate).toLocaleDateString(
                        "en-IN",
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        },
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="recent-message">
            No medicines added yet. Add your first medicine to see it here.
          </p>
        )}
      </div>

      {dashboardData.nextReminder && (
        <div className="next-reminder-section">
          <div className="next-reminder-header">
            <h2>Next Scheduled Reminder</h2>
            <Link to="/reminders" className="view-all-btn">
              View All Reminders
            </Link>
          </div>
          <div className="next-reminder-card">
            <div className="next-reminder-info">
              <h3>{dashboardData.nextReminder.medicine?.medicineName || "Unknown Medicine"}</h3>
              {dashboardData.nextReminder.title && (
                <p className="next-reminder-title">{dashboardData.nextReminder.title}</p>
              )}
              <div className="next-reminder-details">
                <span className="next-reminder-time">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: "6px" }}>
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  {formatTime(dashboardData.nextReminder.reminderTime)}
                </span>
                <span className="next-reminder-frequency">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: "6px" }}>
                    <polyline points="23 4 23 10 17 10" />
                    <polyline points="1 20 1 14 7 14" />
                    <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
                  </svg>
                  {formatFrequency(dashboardData.nextReminder.frequency, dashboardData.nextReminder.daysOfWeek)}
                </span>
              </div>
            </div>
            <Link to="/reminders" className="view-all-btn small">
              Manage Reminders
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
