const mongoose = require("mongoose");

const reminderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    medicine: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Medicine",
      required: true,
    },

    title: {
      type: String,
      trim: true,
      default: "",
    },

    reminderTime: {
      type: String,
      required: true,
      match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/,
    },

    frequency: {
      type: String,
      enum: ["once", "daily", "weekly", "custom"],
      required: true,
      default: "once",
    },

    daysOfWeek: {
      type: [Number],
      default: [],
      validate: {
        validator: function (value) {
          // For "weekly" and "custom" frequencies, daysOfWeek must have valid values
          if (this.frequency === "weekly" || this.frequency === "custom") {
            return (
              value.length > 0 &&
              value.every((day) => day >= 0 && day <= 6)
            );
          }
          // For "once" and "daily", daysOfWeek should be empty
          return value.length === 0;
        },
        message: "Invalid days of week selection",
      },
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Reminder = mongoose.model("Reminder", reminderSchema);

module.exports = Reminder;