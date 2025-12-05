const express = require("express");
const {
  registerUser,
  verifyEmail,
  loginUser,
  forgotPassword,
  resetPassword,
  registerAdmin,
} = require("../controllers/authController");
const {
  validateRegistration,
  validateLogin,
} = require("../middleware/validation");

const router = express.Router();

router.post("/register", validateRegistration, registerUser);
router.get("/verify-email/:token", verifyEmail);
router.post("/login", validateLogin, loginUser);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);
router.post("/register-admin", validateRegistration, registerAdmin);

module.exports = router;
