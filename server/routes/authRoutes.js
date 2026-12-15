
const express = require("express");
const router = express.Router();

const { registerUser, loginUser, getMe, logoutUser, updateProfile, changePassword } = require("../controllers/authController");
const protect = require("../middleware/authMiddleware");

// Register route
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// protected route
router.get("/me", protect, getMe);

// logout
router.post("/logout", logoutUser);

//update proflie 
router.put("/profile", protect, updateProfile);

//change password 
router.put("/change-password", protect, changePassword);

module.exports = router;
