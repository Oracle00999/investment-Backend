const express = require("express");
const {
  getUserProfile,
  updateUserProfile,
  getDashboard,
} = require("../controllers/userController");
const { protect } = require("../middleware/auth");

const router = express.Router();

// All routes are protected
router.use(protect);

router.get("/profile", getUserProfile);
router.put("/profile", updateUserProfile);
router.get("/dashboard", getDashboard);

module.exports = router;
