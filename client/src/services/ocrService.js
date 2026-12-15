import api from "./api";

/**
 * Service to communicate with the backend OCR API.
 * Sends image files to the backend for text extraction.
 */

export const uploadMedicineImage = async (formData) => {
  try {
    const response = await api.post("/ocr/process", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error("OCR Service Error:", error);

    return {
      success: false,
      message:
        error.response?.data?.message ||
        error.message ||
        "Failed to process medicine image.",
    };
  }
};

export default {
  uploadMedicineImage,
};
