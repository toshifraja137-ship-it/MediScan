const Medicine = require("../models/Medicine");
const uploadImage = require("../utils/uploadImage");

const addMedicine = async (req, res) => {
  try {
    const {
      medicineName,
      strength,
      dosageForm,
      quantity,
      expiryDate,
      manufacturer,
      batchNumber,
      notes,
      imageUrl,
      imageFileId,
    } = req.body || {};

    if (!medicineName || !expiryDate) {
      return res.status(400).json({
        success: false,
        message: "Medicine name and expiry date are required",
      });
    }

    const medicine = await Medicine.create({
      medicineName,
      strength,
      dosageForm,
      quantity,
      expiryDate,
      manufacturer,
      batchNumber,
      notes,
      imageUrl,
      imageFileId,
      user: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Medicine added successfully",
      medicine,
    });
  } catch (error) {
    console.error("Add Medicine Error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid medicine details",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getMedicines = async (req, res) => {
  try {
    // Find medicines belonging to the logged-in user
    const medicines = await Medicine.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: medicines.length,
      medicines,
    });
  } catch (error) {
    console.error("Get Medicines Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const updateMedicine = async (req, res) => {
  try {
    const { id } = req.params;

    const allowedFields = [
      "medicineName",
      "strength",
      "dosageForm",
      "quantity",
      "expiryDate",
      "manufacturer",
      "batchNumber",
      "notes",
      "imageUrl",
      "imageFileId",
    ];

    // Keep only fields that users are allowed to update
    const updates = {};

    for (const field of allowedFields) {
      if (req.body?.[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    // Find and update only the logged-in user's medicine
    const medicine = await Medicine.findOneAndUpdate(
      {
        _id: id,
        user: req.user._id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Medicine updated successfully",
      medicine,
    });
  } catch (error) {
    console.error("Update Medicine Error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid medicine details or ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const deleteMedicine = async (req, res) => {
  try {
    const { id } = req.params;

    // Delete only if the medicine belongs to the logged-in user
    const medicine = await Medicine.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Medicine deleted successfully",
    });
  } catch (error) {
    console.error("Delete Medicine Error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid medicine ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getExpiryTracking = async (req, res) => {
  try {
    // Get all medicines belonging to the logged-in user
    const medicines = await Medicine.find({
      user: req.user._id,
    }).sort({ expiryDate: 1 });

    // Use UTC calendar dates consistently
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const thirtyDaysLater = new Date(today);
    thirtyDaysLater.setUTCDate(thirtyDaysLater.getUTCDate() + 30);

    // Calculate expiry status for every medicine
    const trackedMedicines = medicines.map((medicine) => {
      const expiryDate = new Date(medicine.expiryDate);
      expiryDate.setUTCHours(0, 0, 0, 0);

      const daysLeft = Math.round((expiryDate - today) / (1000 * 60 * 60 * 24));

      let expiryStatus;

      if (expiryDate < today) {
        expiryStatus = "Expired";
      } else if (expiryDate <= thirtyDaysLater) {
        expiryStatus = "Expiring Soon";
      } else {
        expiryStatus = "Safe";
      }

      return {
        ...medicine.toObject(),
        expiryStatus,
        daysLeft,
      };
    });

    // Count medicines by expiry category
    const summary = {
      total: trackedMedicines.length,
      expired: trackedMedicines.filter((m) => m.expiryStatus === "Expired")
        .length,
      expiringSoon: trackedMedicines.filter(
        (m) => m.expiryStatus === "Expiring Soon",
      ).length,
      safe: trackedMedicines.filter((m) => m.expiryStatus === "Safe").length,
    };

    return res.status(200).json({
      success: true,
      summary,
      medicines: trackedMedicines,
    });
  } catch (error) {
    console.error("Expiry Tracking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const searchMedicines = async (req, res) => {
  try {
    const { search, dosageForm, expiryStatus } = req.query;

    // Build query for the logged-in user
    const query = {
      user: req.user._id,
    };

    // Search by medicine name
    if (search && search.trim()) {
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      query.medicineName = {
        $regex: escapedSearch,
        $options: "i",
      };
    }

    // Filter by dosage form
    if (dosageForm && dosageForm.trim()) {
      const escapedForm = dosageForm
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      query.dosageForm = {
        $regex: `^${escapedForm}$`,
        $options: "i",
      };
    }

    // Calculate today's date
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const thirtyDaysLater = new Date(today);
    thirtyDaysLater.setUTCDate(thirtyDaysLater.getUTCDate() + 30);

    // Filter by expiry status
    if (expiryStatus) {
      if (expiryStatus === "Expired") {
        query.expiryDate = { $lt: today };
      } else if (expiryStatus === "Expiring Soon") {
        query.expiryDate = {
          $gte: today,
          $lte: thirtyDaysLater,
        };
      } else if (expiryStatus === "Safe") {
        query.expiryDate = { $gt: thirtyDaysLater };
      } else {
        return res.status(400).json({
          success: false,
          message: "Invalid expiry status",
        });
      }
    }

    // Fetch matching medicines
    const medicines = await Medicine.find(query).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: medicines.length,
      medicines,
    });
  } catch (error) {
    console.error("Search Medicines Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const uploadMedicineImage = async (req, res) => {
  try {
    console.log("Uploaded File:", req.file);
    console.log("Request Body:", req.body);

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image",
      });
    }

    const uploadedImage = await uploadImage(req.file);

    res.status(200).json({
      success: true,
      message: "Image uploaded successfully",
      imageUrl: uploadedImage.url,
      fileId: uploadedImage.fileId,
    });
  } catch (error) {
    console.error("Image Upload Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to upload image",
    });
  }
};

module.exports = {
  addMedicine,
  getMedicines,
  updateMedicine,
  deleteMedicine,
  getExpiryTracking,
  searchMedicines,
  uploadMedicineImage,
};
