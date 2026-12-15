const Reminder = require("../models/Reminder");
const Medicine = require("../models/Medicine");

const createReminder = async (req, res) => {
  try {
    const {
      medicine: medicineId,
      title,
      reminderTime,
      frequency,
      daysOfWeek,
      startDate,
      endDate,
      notes,
      isActive,
    } = req.body || {};

    // Validate required fields
    if (!medicineId || !reminderTime || !frequency || !startDate) {
      return res.status(400).json({
        success: false,
        message: "Medicine, reminder time, frequency, and start date are required",
      });
    }

    // Validate medicine exists and belongs to user
    const medicine = await Medicine.findOne({
      _id: medicineId,
      user: req.user._id,
    });

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine not found or does not belong to you",
      });
    }

    // Validate frequency
    const validFrequencies = ["once", "daily", "weekly", "custom"];
    if (!validFrequencies.includes(frequency)) {
      return res.status(400).json({
        success: false,
        message: "Invalid frequency. Must be: once, daily, weekly, or custom",
      });
    }

    // Validate daysOfWeek for weekly and custom frequencies
    if ((frequency === "weekly" || frequency === "custom") && (!daysOfWeek || daysOfWeek.length === 0)) {
      return res.status(400).json({
        success: false,
        message: "Days of week are required for weekly and custom frequencies",
      });
    }

    // Validate daysOfWeek values
    if (daysOfWeek && daysOfWeek.length > 0) {
      const invalidDays = daysOfWeek.filter((day) => day < 0 || day > 6);
      if (invalidDays.length > 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid days of week. Must be numbers 0-6 (0=Sunday)",
        });
      }
    }

    // Validate startDate
    const start = new Date(startDate);
    if (isNaN(start.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid start date",
      });
    }

    // Validate endDate if provided
    if (endDate) {
      const end = new Date(endDate);
      if (isNaN(end.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid end date",
        });
      }
      if (end < start) {
        return res.status(400).json({
          success: false,
          message: "End date cannot be earlier than start date",
        });
      }
    }

    // Create reminder
    const reminder = await Reminder.create({
      user: req.user._id,
      medicine: medicineId,
      title: title || "",
      reminderTime,
      frequency,
      daysOfWeek: daysOfWeek || [],
      startDate: start,
      endDate: endDate ? new Date(endDate) : undefined,
      notes: notes || "",
      isActive: isActive !== undefined ? isActive : true,
    });

    // Populate medicine details for response
    await reminder.populate("medicine", "medicineName strength dosageForm");

    return res.status(201).json({
      success: true,
      message: "Reminder created successfully",
      reminder,
    });
  } catch (error) {
    console.error("Create Reminder Error:", error);

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: messages.join(", "),
      });
    }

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

const getReminders = async (req, res) => {
  try {
    const reminders = await Reminder.find({
      user: req.user._id,
    })
      .populate("medicine", "medicineName strength dosageForm")
      .sort({ reminderTime: 1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: reminders.length,
      reminders,
    });
  } catch (error) {
    console.error("Get Reminders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getReminderById = async (req, res) => {
  try {
    const { id } = req.params;

    const reminder = await Reminder.findOne({
      _id: id,
      user: req.user._id,
    }).populate("medicine", "medicineName strength dosageForm");

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: "Reminder not found",
      });
    }

    return res.status(200).json({
      success: true,
      reminder,
    });
  } catch (error) {
    console.error("Get Reminder By ID Error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid reminder ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const updateReminder = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      medicine: medicineId,
      title,
      reminderTime,
      frequency,
      daysOfWeek,
      startDate,
      endDate,
      notes,
      isActive,
    } = req.body || {};

    // Find reminder belonging to user
    const reminder = await Reminder.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: "Reminder not found",
      });
    }

    // If medicine is being updated, validate it exists and belongs to user
    if (medicineId) {
      const medicine = await Medicine.findOne({
        _id: medicineId,
        user: req.user._id,
      });

      if (!medicine) {
        return res.status(404).json({
          success: false,
          message: "Medicine not found or does not belong to you",
        });
      }
    }

    // Validate frequency if provided
    if (frequency) {
      const validFrequencies = ["once", "daily", "weekly", "custom"];
      if (!validFrequencies.includes(frequency)) {
        return res.status(400).json({
          success: false,
          message: "Invalid frequency. Must be: once, daily, weekly, or custom",
        });
      }
    }

    // Validate daysOfWeek if provided
    if (daysOfWeek && daysOfWeek.length > 0) {
      const invalidDays = daysOfWeek.filter((day) => day < 0 || day > 6);
      if (invalidDays.length > 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid days of week. Must be numbers 0-6 (0=Sunday)",
        });
      }
    }

    // Validate daysOfWeek for weekly and custom frequencies
    const newFrequency = frequency || reminder.frequency;
    const newDaysOfWeek = daysOfWeek !== undefined ? daysOfWeek : reminder.daysOfWeek;

    if ((newFrequency === "weekly" || newFrequency === "custom") && (!newDaysOfWeek || newDaysOfWeek.length === 0)) {
      return res.status(400).json({
        success: false,
        message: "Days of week are required for weekly and custom frequencies",
      });
    }

    // Validate startDate if provided
    if (startDate) {
      const start = new Date(startDate);
      if (isNaN(start.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid start date",
        });
      }
    }

    // Validate endDate if provided
    if (endDate) {
      const end = new Date(endDate);
      if (isNaN(end.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid end date",
        });
      }

      const start = startDate ? new Date(startDate) : reminder.startDate;
      if (end < start) {
        return res.status(400).json({
          success: false,
          message: "End date cannot be earlier than start date",
        });
      }
    }

    // Build update object with only provided fields
    const updates = {};
    if (medicineId !== undefined) updates.medicine = medicineId;
    if (title !== undefined) updates.title = title;
    if (reminderTime !== undefined) updates.reminderTime = reminderTime;
    if (frequency !== undefined) updates.frequency = frequency;
    if (daysOfWeek !== undefined) updates.daysOfWeek = daysOfWeek;
    if (startDate !== undefined) updates.startDate = new Date(startDate);
    if (endDate !== undefined) updates.endDate = endDate ? new Date(endDate) : undefined;
    if (notes !== undefined) updates.notes = notes;
    if (isActive !== undefined) updates.isActive = isActive;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    // Update reminder
    const updatedReminder = await Reminder.findOneAndUpdate(
      {
        _id: id,
        user: req.user._id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    ).populate("medicine", "medicineName strength dosageForm");

    return res.status(200).json({
      success: true,
      message: "Reminder updated successfully",
      reminder: updatedReminder,
    });
  } catch (error) {
    console.error("Update Reminder Error:", error);

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: messages.join(", "),
      });
    }

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid reminder ID or medicine ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const deleteReminder = async (req, res) => {
  try {
    const { id } = req.params;

    const reminder = await Reminder.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: "Reminder not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Reminder deleted successfully",
    });
  } catch (error) {
    console.error("Delete Reminder Error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid reminder ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const toggleReminderStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const reminder = await Reminder.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: "Reminder not found",
      });
    }

    reminder.isActive = !reminder.isActive;
    await reminder.save();

    await reminder.populate("medicine", "medicineName strength dosageForm");

    return res.status(200).json({
      success: true,
      message: `Reminder ${reminder.isActive ? "activated" : "deactivated"} successfully`,
      reminder,
    });
  } catch (error) {
    console.error("Toggle Reminder Status Error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid reminder ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  createReminder,
  getReminders,
  getReminderById,
  updateReminder,
  deleteReminder,
  toggleReminderStatus,
};