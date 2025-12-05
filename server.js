const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();
const connectDB = require("./src/config/database");
const { initCronJobs } = require("./src/services/cronJobs");
const { generalLimiter, authLimiter } = require("./src/middleware/rateLimit");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Apply general rate limiter to all requests
app.use(generalLimiter);

// Routes
app.get("/", (req, res) => {
  res.json({
    message: "Crypto Investment Platform API",
    version: "1.0.0",
  });
});
app.use("/api/auth", authLimiter);
app.use("/api/auth", require("./src/routes/auth"));
app.use("/api/users", require("./src/routes/users"));
app.use("/api/investments", require("./src/routes/investments"));
app.use("/api/transactions", require("./src/routes/transactions"));
app.use("/api/admin", require("./src/routes/admin."));
app.use("/api/referrals", require("./src/routes/referrals"));

// Error handling middleware
app.use((error, req, res, next) => {
  console.error("Unhandled error:", error);
  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

// Handle undefined routes
// app.all("*", (req, res) => {
//   res.status(404).json({
//     success: false,
//     message: "Route not found",
//   });
// });
const PORT = process.env.PORT || 5000;
const startServer = async () => {
  try {
    await connectDB(); // Wait for database connection
    console.log(" Database connected successfully");

    // Now initialize cron jobs after DB is connected
    initCronJobs();

    app.listen(PORT, () => {
      console.log(` Server running on port ${PORT}`);
      console.log(` Environment: ${process.env.NODE_ENV || "development"}`);
    });
  } catch (error) {
    console.error(" Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
