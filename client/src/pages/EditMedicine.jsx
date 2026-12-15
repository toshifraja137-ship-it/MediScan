import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import "../styles/medicines.css";

const EditMedicine = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    medicineName: "",
    strength: "",
    dosageForm: "",
    quantity: 1,
    expiryDate: "",
    manufacturer: "",
    batchNumber: "",
    notes: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFileId, setImageFileId] = useState("");
  const [removeImage, setRemoveImage] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);

  // Fetch medicine details
  useEffect(() => {
    const fetchMedicine = async () => {
      try {
        const response = await api.get("/medicines");

        const medicine = response.data.medicines.find(
          (item) => item._id === id,
        );

        if (!medicine) {
          setError("Medicine not found.");
          return;
        }

        setFormData({
          medicineName: medicine.medicineName || "",
          strength: medicine.strength || "",
          dosageForm: medicine.dosageForm || "",
          quantity: medicine.quantity ?? 1,
          expiryDate: medicine.expiryDate
            ? new Date(medicine.expiryDate).toISOString().split("T")[0]
            : "",
          manufacturer: medicine.manufacturer || "",
          batchNumber: medicine.batchNumber || "",
          notes: medicine.notes || "",
        });
        setImageUrl(medicine.imageUrl || "");
        setImageFileId(medicine.imageFileId || "");
        setImagePreview(medicine.imageUrl || "");
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load medicine details.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMedicine();
  }, [id]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      alert("Only JPG, PNG and WEBP images are allowed");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5MB");
      e.target.value = "";
      return;
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
    setRemoveImage(false);
  };

  const handleImageUpload = async () => {
    if (!selectedImage) {
      throw new Error("Please select an image first");
    }

    const data = new FormData();
    data.append("image", selectedImage);

    try {
      setImageUploading(true);

      const response = await api.post("/medicines/upload-image", data);

      return response.data;
    } catch (error) {
      console.error("Image Upload Error:", error.response?.data);

      throw new Error(error.response?.data?.message || "Image upload failed");
    } finally {
      setImageUploading(false);
    }
  };
  // Update medicine
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");

    try {
      let updatedImageUrl = imageUrl;
      let updatedFileId = imageFileId;

      // Upload replacement image
      if (selectedImage) {
        const uploadedImage = await handleImageUpload();

        updatedImageUrl = uploadedImage.imageUrl;
        updatedFileId = uploadedImage.fileId;
      }

      // Remove image references if requested
      if (removeImage) {
        updatedImageUrl = "";
        updatedFileId = "";
      }

      const medicineData = {
        ...formData,
        quantity: Number(formData.quantity),
        imageUrl: updatedImageUrl,
        imageFileId: updatedFileId,
      };

      await api.put(`/medicines/${id}`, medicineData);

      navigate("/medicines");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to update medicine.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p>Loading medicine details...</p>;
  }

  if (error && !formData.medicineName) {
    return (
      <div className="medicine-form-page">
        <p className="form-error">{error}</p>
        <button onClick={() => navigate("/medicines")}>
          Back to Medicines
        </button>
      </div>
    );
  }

  return (
    <div className="medicine-form-page">
      <div className="page-header">
        <div>
          <h1>Edit Medicine</h1>
          <p>Update your medicine information.</p>
        </div>
      </div>

      <form className="medicine-form" onSubmit={handleSubmit}>
        {error && <p className="form-error">{error}</p>}

        <div className="form-group">
          <label>Medicine Name *</label>
          <input
            type="text"
            name="medicineName"
            value={formData.medicineName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Medicine Image</label>

          {imagePreview && !removeImage && (
            <div className="image-preview-container">
              <img
                src={imagePreview}
                alt="Medicine preview"
                className="medicine-image-preview"
              />

              <button
                type="button"
                onClick={() => {
                  setSelectedImage(null);
                  setImagePreview("");
                  setRemoveImage(true);
                }}
              >
                Remove Image
              </button>
            </div>
          )}

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
          />

          {removeImage && <p>Image will be removed when you save changes.</p>}

          {imageUploading && <p>Uploading image...</p>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Strength</label>
            <input
              type="text"
              name="strength"
              value={formData.strength}
              onChange={handleChange}
              placeholder="e.g. 500 mg"
            />
          </div>

          <div className="form-group">
            <label>Dosage Form</label>
            <select
              name="dosageForm"
              value={formData.dosageForm}
              onChange={handleChange}
            >
              <option value="">Select form</option>
              <option value="Tablet">Tablet</option>
              <option value="Capsule">Capsule</option>
              <option value="Syrup">Syrup</option>
              <option value="Injection">Injection</option>
              <option value="Cream">Cream</option>
              <option value="Drops">Drops</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Quantity *</label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              min="0"
              required
            />
          </div>

          <div className="form-group">
            <label>Expiry Date *</label>
            <input
              type="date"
              name="expiryDate"
              value={formData.expiryDate}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Manufacturer</label>
            <input
              type="text"
              name="manufacturer"
              value={formData.manufacturer}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Batch Number</label>
            <input
              type="text"
              name="batchNumber"
              value={formData.batchNumber}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Notes</label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows="4"
          />
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="cancel-btn"
            onClick={() => navigate("/medicines")}
          >
            Cancel
          </button>

          <button type="submit" disabled={saving}>
            {saving ? "Updating..." : "Update Medicine"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditMedicine;
