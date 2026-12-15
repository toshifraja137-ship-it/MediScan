import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const AddMedicine = () => {
  const navigate = useNavigate();

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFileId, setImageFileId] = useState("");
  const [imageUploading, setImageUploading] = useState(false);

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
    setImageUrl("");
    setImageFileId("");
  };

  const handleImageUpload = async () => {
    if (!selectedImage) return;

    const formData = new FormData();
    formData.append("image", selectedImage);

    try {
      setImageUploading(true);

      const response = await api.post("/medicines/upload-image", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setImageUrl(response.data.imageUrl);
      setImageFileId(response.data.fileId);

      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Image upload failed");
    } finally {
      setImageUploading(false);
    }
  };

  const [formData, setFormData] = useState({
    medicineName: "",
    strength: "",
    dosageForm: "",
    quantity: 1,
    expiryDate: "",
    manufacturer: "",
    batchNumber: "",
    notes: "",
    imageUrl: "",
    imageFileId: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      let uploadedImageUrl = imageUrl;
      let uploadedFileId = imageFileId;

      if (selectedImage && !uploadedImageUrl) {
        const uploadedImage = await handleImageUpload();

        uploadedImageUrl = uploadedImage.imageUrl;
        uploadedFileId = uploadedImage.fileId;
      }

      const medicineData = {
        ...formData,
        quantity: Number(formData.quantity),
        imageUrl: uploadedImageUrl,
        imageFileId: uploadedFileId,
      };

      // Debugging
      console.log("Medicine Data:", medicineData);

      const response = await api.post("/medicines", medicineData);

      console.log("Save Response:", response.data);

      navigate("/medicines");
    } catch (err) {
      console.error("Add Medicine Error:", err);
      setError(
        err.response?.data?.message || err.message || "Failed to add medicine.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="medicine-form-page">
      <div className="page-header">
        <div>
          <h1>Add New Medicine</h1>
          <p>Add a medicine to your personal inventory.</p>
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
            placeholder="Enter medicine name"
            required
          />
        </div>

        <div className="form-group">
          <label>Medicine Image</label>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
          />

          {imagePreview && (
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
                  setImageUrl("");
                  setImageFileId("");
                }}
              >
                Remove Image
              </button>
            </div>
          )}

          {imageUploading && <p>Uploading image...</p>}

          {imageUrl && (
            <p className="image-upload-success">Image uploaded successfully!</p>
          )}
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
              placeholder="Enter manufacturer"
            />
          </div>

          <div className="form-group">
            <label>Batch Number</label>
            <input
              type="text"
              name="batchNumber"
              value={formData.batchNumber}
              onChange={handleChange}
              placeholder="Enter batch number"
            />
          </div>
        </div>

        <div className="form-group">
          <label>Notes</label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Add optional notes..."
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

          <button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save Medicine"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddMedicine;
