import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import "../styles/scanner.css";

const MedicineScanner = () => {
  const navigate = useNavigate();
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageFileId, setImageFileId] = useState("");
  const [imageUploading, setImageUploading] = useState(false);
  const [ocrProcessing, setOcrProcessing] = useState(false);
  const [ocrResults, setOcrResults] = useState(null);
  const [error, setError] = useState("");
  const [showRemoveImage, setShowRemoveImage] = useState(false);

  const uploadImage = async (file) => {
    setImageUploading(true);
    setError("");

    const formData = new FormData();
    formData.append("image", file);

    try {
      const response = await api.post("/ocr/process", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const data = response.data;

      if (data.success && data.extractedData) {
        setOcrResults({
          imageUrl: data.imageUrl,
          imageFileId: data.imageFileId,
          rawText: data.rawText,
          medicineName: data.extractedData.medicineName || "",
          genericName: data.extractedData.genericName || "",
          strength: data.extractedData.strength || "",
          dosageForm: data.extractedData.dosageForm || "",
          manufacturer: data.extractedData.manufacturer || "",
          batchNumber: data.extractedData.batchNumber || "",
          manufacturingDate: data.extractedData.manufacturingDate || "",
          manufacturingDateRaw: data.extractedData.manufacturingDateRaw || "",
          expiryDate: data.extractedData.expiryDate || "",
          expiryDateRaw: data.extractedData.expiryDateRaw || "",
          confidenceScores: data.confidenceScores,
        });
        setImageFileId(data.imageFileId);
      } else {
        setError(
          data.message ||
            "OCR processing completed but no structured data was extracted."
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Failed to process image."
      );
    } finally {
      setImageUploading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      alert("Only JPG, PNG, and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    // Validate file size (5 MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      alert("Image size must be less than 5MB.");
      e.target.value = "";
      return;
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
    setError("");
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreview("");
    setImageFileId("");
    setOcrResults(null);
    setError("");
  };

  const saveMedicineToCollection = async () => {
    if (!ocrResults || !ocrResults.medicineName) {
      alert("Please process an image first and ensure medicine name is available.");
      return;
    }

    try {
      const medicineData = {
        medicineName: ocrResults.medicineName,
        strength: ocrResults.strength || "",
        dosageForm: ocrResults.dosageForm || "",
        manufacturer: ocrResults.manufacturer || "",
        batchNumber: ocrResults.batchNumber || "",
        expiryDate: ocrResults.expiryDate || "",
        manufacturingDate: ocrResults.manufacturingDate || "",
        quantity: 1,
        imageUrl: ocrResults.imageUrl || "",
        imageFileId: ocrResults.imageFileId || "",
      };

      const response = await api.post("/medicines", medicineData);
      console.log("Medicine saved:", response.data);

      alert("Medicine saved to your collection successfully!");
      navigate("/reminders");
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Failed to save medicine."
      );
    }
  };

  return (
    <div className="medicine-scanner-page">
      <div className="page-header">
        <div>
          <h1>Medicine Scanner</h1>
          <p>Upload or scan a medicine package image to extract information.</p>
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}

      <div className="upload-area">
        {selectedImage ? (
          <>
            <img
              src={imagePreview}
              alt="Selected medicine package"
              className="medicine-image-preview"
            />
            {showRemoveImage ? (
              <button
                type="button"
                className="remove-image-btn"
                onClick={handleRemoveImage}
              >
                Remove Image
              </button>
            ) : (
              <button
                type="button"
                className="remove-image-btn"
                onClick={() => setShowRemoveImage(true)}
              >
                Remove
              </button>
            )}
          </>
        ) : (
          <div
            className="upload-placeholder"
            onClick={() =>
              document.getElementById("file-input").click()
            }
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="64"
              height="64"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="upload-icon"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              <line x1="12" y1="19" x2="12" y2="19.01" />
            </svg>
            <p>Click or drag & drop</p>
            <p>medicine package image</p>
          </div>
        )}

        <input
          type="file"
          id="file-input"
          accept="image/jpeg,image/png,image/webp"
          style={{display: "none"}}
          onChange={(e) => handleFileChange(e)}
        />
        <button
          type="button"
          className="upload-btn"
          onClick={() => document.getElementById("file-input").click()}
        >
          + Upload Image
        </button>
      </div>

      {selectedImage && !ocrProcessing && !ocrResults ? (
        <div>
          <button
            type="button"
            className="process-btn"
            onClick={() => uploadImage(selectedImage)}
            disabled={imageUploading}
          >
            {imageUploading ? "Processing..." : "Process Image with OCR"}
          </button>
        </div>
      ) : null}

      {ocrProcessing && (
        <div className="ocr-progress">
          <p>Processing image with Tesseract.js OCR...</p>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: "50%" }}
              aria-valuemin="0"
              aria-valuemax="100"
            />
          </div>
        </div>
      )}

      {ocrResults && (
        <div className="ocr-results-section">
          <h2>OCR Results</h2>

          <div className="results-grid">
            <div className="result-card">
              <h3>Medicine Name</h3>
              <input
                type="text"
                value={ocrResults.medicineName}
                onChange={(e) =>
                  setOcrResults((prev) => ({
                    ...prev,
                    medicineName: e.target.value,
                  }))
                }
                placeholder="e.g., Paracetamol 500mg"
                readOnly
                style={{ width: "100%", padding: "8px", marginTop: "4px" }}
              />
            </div>

            <div className="result-card">
              <h3>Strength</h3>
              <input
                type="text"
                value={ocrResults.strength}
                onChange={(e) =>
                  setOcrResults((prev) => ({
                    ...prev,
                    strength: e.target.value,
                  }))
                }
                placeholder="e.g., 500mg"
                readOnly
                style={{ width: "100%", padding: "8px", marginTop: "4px" }}
              />
            </div>

            <div className="result-card">
              <h3>Dosage Form</h3>
              <select
                value={ocrResults.dosageForm || ""}
                onChange={(e) =>
                  setOcrResults((prev) => ({
                    ...prev,
                    dosageForm: e.target.value,
                  }))
                }
                readOnly
                style={{ width: "100%", padding: "8px", marginTop: "4px" }}
              >
                <option value="">Select dosage form</option>
                <option value="Tablet">Tablet</option>
                <option value="Capsule">Capsule</option>
                <option value="Syrup">Syrup</option>
                <option value="Injection">Injection</option>
                <option value="Cream">Cream</option>
                <option value="Drops">Drops</option>
                <option value="Syrup">Syrup</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="result-card">
              <h3>Manufacturer</h3>
              <input
                type="text"
                value={ocrResults.manufacturer}
                onChange={(e) =>
                  setOcrResults((prev) => ({
                    ...prev,
                    manufacturer: e.target.value,
                  }))
                }
                placeholder="e.g., Pfizer Ltd."
                readOnly
                style={{ width: "100%", padding: "8px", marginTop: "4px" }}
              />
            </div>

            <div className="result-card">
              <h3>Batch Number</h3>
              <input
                type="text"
                value={ocrResults.batchNumber}
                onChange={(e) =>
                  setOcrResults((prev) => ({
                    ...prev,
                    batchNumber: e.target.value,
                  }))
                }
                placeholder="e.g., B12345"
                readOnly
                style={{ width: "100%", padding: "8px", marginTop: "4px" }}
              />
            </div>

            <div className="result-card">
              <h3>MFG Date</h3>
              <input
                type="text"
                value={ocrResults.manufacturingDate}
                onChange={(e) =>
                  setOcrResults((prev) => ({
                    ...prev,
                    manufacturingDate: e.target.value,
                  }))
                }
                placeholder="e.g., Jan 2024"
                readOnly
                style={{ width: "100%", padding: "8px", marginTop: "4px" }}
              />
            </div>

            <div className="result-card">
              <h3>EXP Date</h3>
              <input
                type="text"
                value={ocrResults.expiryDate}
                onChange={(e) =>
                  setOcrResults((prev) => ({
                    ...prev,
                    expiryDate: e.target.value,
                  }))
                }
                placeholder="e.g., Dec 2026"
                readOnly
                style={{ width: "100%", padding: "8px", marginTop: "4px" }}
              />
            </div>
          </div>

          <div className="raw-text-section">
            <h3>Raw OCR Text</h3>
            <pre>{ocrResults.rawText || "No text extracted"}</pre>
          </div>
        </div>
      )}

      {ocrResults && (
        <div className="action-buttons">
          <button
            type="button"
            className="save-btn"
            onClick={saveMedicineToCollection}
            disabled={!ocrResults.medicineName}
          >
            Save Medicine to Collection
          </button>

          <button
            type="button"
            className="cancel-btn"
            onClick={() => {
              setOcrResults(null);
              setError("");
            }}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
};

export default MedicineScanner;
