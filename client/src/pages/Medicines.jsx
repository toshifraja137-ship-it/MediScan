import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "../styles/medicines.css";

const Medicines = () => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const navigate = useNavigate();

  // Fetch medicines from backend
  const fetchMedicines = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/medicines");

      setMedicines(response.data.medicines);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load medicines.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, []);

  // Delete medicine
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this medicine?",
    );

    if (!confirmed) return;

    try {
      await api.delete(`/medicines/${id}`);

      setMedicines((prev) => prev.filter((medicine) => medicine._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete medicine.");
    }
  };

  // Filter medicines by name
  const filteredMedicines = medicines.filter((medicine) =>
    medicine.medicineName.toLowerCase().includes(search.toLowerCase()),
  );

  // Format expiry date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="medicines-page">
      <div className="page-heading medicines-heading">
        <div>
          <h1>My Medicines</h1>
          <p>View and manage your medicine collection.</p>
        </div>

        <Link to="/medicines/add" className="add-medicine-btn">
          + Add Medicine
        </Link>
      </div>

      <div className="medicine-toolbar">
        <input
          type="text"
          placeholder="Search medicines..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <span>{filteredMedicines.length} medicines found</span>
      </div>

      {loading ? (
        <p className="medicine-message">Loading medicines...</p>
      ) : error ? (
        <p className="medicine-error">{error}</p>
      ) : filteredMedicines.length === 0 ? (
        <div className="medicine-empty">
          <h3>No medicines found</h3>
          <p>
            {search
              ? "Try another search term."
              : "Start by adding your first medicine."}
          </p>
        </div>
      ) : (
        <div className="medicine-table-wrapper">
          <table className="medicine-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Medicine Name</th>
                <th>Strength</th>
                <th>Quantity</th>
                <th>Expiry Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredMedicines.map((medicine) => (
                <tr key={medicine._id}>
                  <td>
                    {medicine.imageUrl ? (
                      <img
                        src={medicine.imageUrl}
                        alt={medicine.medicineName}
                        className="medicine-table-image"
                      />
                    ) : (
                      <div className="medicine-table-placeholder">No Image</div>
                    )}
                  </td>

                  <td>
                    <span
                      className="medicine-name-link"
                      onClick={() => navigate(`/medicines/${medicine._id}`)}
                    >
                      {medicine.medicineName}
                    </span>
                  </td>

                  <td>{medicine.strength || "—"}</td>
                  <td>{medicine.quantity}</td>
                  <td>{formatDate(medicine.expiryDate)}</td>

                  <td className="medicine-actions">
                    <button
                      className="edit-btn"
                      onClick={() =>
                        navigate(`/medicines/${medicine._id}/edit`)
                      }
                    >
                      Edit
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(medicine._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Medicines;
