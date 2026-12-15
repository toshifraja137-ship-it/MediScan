const { createWorker } = require("tesseract.js");

const { parseMedicineText } = require("./textParser");

/**
 * Reusable OCR service function to process a medicine image buffer
 * using Tesseract.js and parse structured medicine fields.
 *
 * @param {Buffer} imageBuffer - Buffer of the uploaded image
 * @returns {Promise<Object>} Object containing rawText, parsed fields, and confidence
 */
const processMedicineImage = async (imageBuffer) => {
  if (!imageBuffer || !Buffer.isBuffer(imageBuffer)) {
    throw new Error("Invalid image buffer provided");
  }

  let worker = null;

  try {
    // Initialize Tesseract worker with English language
    worker = await createWorker("eng");

    // Perform OCR recognition on the image buffer
    const result = await worker.recognize(imageBuffer);

    const rawText = result?.data?.text || "";
    const overallConfidence = result?.data?.confidence || 0;

    // Parse structured medicine details from the raw OCR text
    const parsedData = parseMedicineText(rawText, overallConfidence);

    return {
      rawText,
      overallConfidence,
      extractedData: {
        medicineName: parsedData.medicineName,
        genericName: parsedData.genericName || "",
        strength: parsedData.strength,
        dosageForm: parsedData.dosageForm,
        manufacturer: parsedData.manufacturer,
        batchNumber: parsedData.batchNumber,
        manufacturingDate: parsedData.manufacturingDate,
        manufacturingDateRaw: parsedData.manufacturingDateRaw || "",
        expiryDate: parsedData.expiryDate,
        expiryDateRaw: parsedData.expiryDateRaw || "",
      },
      confidenceScores: parsedData.confidenceScores,
    };
  } catch (error) {
    console.error("OCR Processing Error:", error);
    throw new Error(`Failed to extract text from image: ${error.message}`);
  } finally {
    // Ensure Tesseract worker resources are terminated properly to avoid memory leaks
    if (worker) {
      try {
        await worker.terminate();
      } catch (termErr) {
        console.error("Failed to terminate Tesseract worker:", termErr);
      }
    }
  }
};

module.exports = {
  processMedicineImage,
};