const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const medicineRoutes = require("./routes/medicineRoutes");
const reminderRoutes = require("./routes/reminderRoutes");
const ocrRoutes = require("./routes/ocrRoutes");

const app = express();
app.use(cookieParser());

//Routes
const authRoutes = require("./routes/authRoutes");

// CORS configuration - dynamically allow Vercel preview URLs
const isVercelPreview = (origin) =>
  origin &&
  (origin.startsWith("https://mediscan") ||
    origin.startsWith("https://www.mediscan")) &&
  origin.endsWith(".vercel.app");

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "https://medi-scan-jtxp.vercel.app",
  "https://medi-scan-indol-nu.vercel.app",
  "https://mediscan-rust.vercel.app",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || isVercelPreview(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json());

//authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/medicines", medicineRoutes);
app.use("/api/ocr", ocrRoutes);
app.use("/api/reminders", reminderRoutes);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to MediScan API",
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`MediScan server running on port ${PORT}`);
  });
};

startServer();
