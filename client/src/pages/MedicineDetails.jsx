import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import "../styles/medicines.css";

const MedicineDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [medicine, setMedicine] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMedicine = async () => {
      try {
        const response = await api.get("/medicines");

        const foundMedicine = response.data.medicines.find(
          (item) => item._id === id,
        );

        if (!foundMedicine) {
          setError("Medicine not found");
          return;
        }

        setMedicine(foundMedicine);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to fetch medicine details",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMedicine();
  }, [id]);

  if (loading) {
    return <div className="medicines-page">Loading medicine details...</div>;
  }

  if (error) {
    return (
      <div className="medicines-page">
        <p>{error}</p>
        <button onClick={() => navigate("/medicines")}>
          Back to Medicines
        </button>
      </div>
    );
  }

  return (
    <div className="medicines-page">
      <div className="page-header">
        <div>
          <h1>Medicine Details</h1>
          <p>View complete information about your medicine.</p>
        </div>

        <button className="back-button" onClick={() => navigate("/medicines")}>
          Back to Medicines
        </button>
      </div>

      <div className="medicine-details-card">
        <div className="medicine-details-image">
          {medicine.imageUrl ? (
            <img
              src={medicine.imageUrl}
              alt={medicine.medicineName}
              className="medicine-detail-photo"
            />
          ) : (
            <div className="medicine-image-placeholder">
              <span>No Image Available</span>
            </div>
          )}
        </div>

        <div className="medicine-details-header">
          <div>
            <h2>{medicine.medicineName}</h2>
            <p>{medicine.strength || "Strength not specified"}</p>
          </div>

          <button onClick={() => navigate(`/medicines/${medicine._id}/edit`)}>
            Edit Medicine
          </button>
        </div>

        <div className="medicine-details-grid">
          <div>
            <span>Dosage Form</span>
            <strong>{medicine.dosageForm || "—"}</strong>
          </div>

          <div>
            <span>Quantity</span>
            <strong>{medicine.quantity}</strong>
          </div>

          <div>
            <span>Expiry Date</span>
            <strong>
              {new Date(medicine.expiryDate).toLocaleDateString()}
            </strong>
          </div>

          <div>
            <span>Manufacturer</span>
            <strong>{medicine.manufacturer || "—"}</strong>
          </div>

          <div>
            <span>Batch Number</span>
            <strong>{medicine.batchNumber || "—"}</strong>
          </div>

          <div>
            <span>Added On</span>
            <strong>{new Date(medicine.createdAt).toLocaleDateString()}</strong>
          </div>
        </div>

        <div className="medicine-notes">
          <h3>Additional Notes</h3>
          <p>{medicine.notes || "No additional notes available."}</p>
        </div>
      </div>
    </div>
  );
};

export default MedicineDetails;
