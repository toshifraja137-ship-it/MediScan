const express = require("express");
const router = express.Router();

const {
  addMedicine,
  getMedicines,
  updateMedicine,
  deleteMedicine,
  getExpiryTracking,
  searchMedicines,
} = require("../controllers/medicineController");
const protect = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");

const { uploadMedicineImage } = require("../controllers/medicineController");

// add medicine
router.post("/", protect, addMedicine);

// view medicine collection
router.get("/", protect, getMedicines);

//get expiry medicine
router.get("/expiry", protect, getExpiryTracking);

//search medicine
router.get("/search", protect, searchMedicines);

//update medicine
router.put("/:id", protect, updateMedicine);

//delete medicine
router.delete("/:id", protect, deleteMedicine);

router.post(
  "/upload-image",
  protect,
  upload.single("image"),
  uploadMedicineImage,
);

module.exports = router;
