const { processMedicineImage: extractOcrText } = require("../utils/ocrService");
const uploadImage = require("../utils/uploadImage");

/**
 * Controller to handle medicine package image processing and OCR text extraction.
 * Route: POST /api/ocr/process
 */
const processMedicineImage = async (req, res) => {
  try {
    // 1. Validate file upload presence
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a medicine package image.",
      });
    }

    // 2. Upload image to ImageKit for storage and retrieval
    let imageUrl = "";
    let imageFileId = "";
    try {
      const uploadedResult = await uploadImage(req.file);
      imageUrl = uploadedResult.url;
      imageFileId = uploadedResult.fileId;
    } catch (uploadErr) {
      console.warn("ImageKit upload warning (continuing with OCR):", uploadErr.message);
    }

    // 3. Process image with Tesseract.js OCR service
    const ocrResult = await extractOcrText(req.file.buffer);

    return res.status(200).json({
      success: true,
      message: "Image processed successfully",
      imageUrl,
      imageFileId,
      rawText: ocrResult.rawText,
      overallConfidence: ocrResult.overallConfidence,
      extractedData: ocrResult.extractedData,
      confidenceScores: ocrResult.confidenceScores,
    });
  } catch (error) {
    console.error("Process Medicine Image Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error during OCR processing.",
    });
  }
};

module.exports = {
  processMedicineImage,
};
