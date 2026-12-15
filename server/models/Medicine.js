const mongoose = require("mongoose");

const medicineSchema = new mongoose.Schema(
  {
    medicineName: {
      type: String,
      required: true,
      trim: true,
    },

    strength: {
      type: String,
      trim: true,
      default: "",
    },

    dosageForm: {
      type: String,
      trim: true,
      default: "",
    },

    quantity: {
      type: Number,
      required: true,
      default: 1,
      min: 0,
    },

    expiryDate: {
      type: Date,
      required: true,
    },

    manufacturer: {
      type: String,
      trim: true,
      default: "",
    },

    batchNumber: {
      type: String,
      trim: true,
      default: "",
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    imageUrl: {
      type: String,
      default: "",
    },
    imageFileId: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

const Medicine = mongoose.model("Medicine", medicineSchema);

module.exports = Medicine;
