const express = require("express");
const router = express.Router();

const {
  createReminder,
  getReminders,
  getReminderById,
  updateReminder,
  deleteReminder,
  toggleReminderStatus,
} = require("../controllers/reminderController");
const protect = require("../middleware/authMiddleware");

// All reminder routes are protected with JWT auth
router.post("/", protect, createReminder);
router.get("/", protect, getReminders);
router.get("/:id", protect, getReminderById);
router.put("/:id", protect, updateReminder);
router.delete("/:id", protect, deleteReminder);
router.patch("/:id/toggle", protect, toggleReminderStatus);

module.exports = router;
