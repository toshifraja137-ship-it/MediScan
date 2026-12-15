const express = require("express");
const router = express.Router();

const {
  processMedicineImage,
} = require("../controllers/ocrController");
const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// POST /api/ocr/process
// Protected: requires JWT authentication
// Uses Multer middleware to validate and receive the image field
router.post(
  "/process",
  protect,
  upload.single("image"),
  processMedicineImage,
);

module.exports = router;
