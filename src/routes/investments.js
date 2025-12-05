const express = require("express");
const {
  getInvestmentPlans,
  getMyInvestments,
  createInvestment,
  testProfitCalculation,
} = require("../controllers/investmentController");
const { protect } = require("../middleware/auth");
const { investmentLimiter } = require("../middleware/rateLimit");

const router = express.Router();

// Public route
router.get("/plans", getInvestmentPlans);

// Protected routes
router.use(protect);

router.get("/my-investments", getMyInvestments);
router.post("/", investmentLimiter, createInvestment);
router.post("/test-profit-calculation", testProfitCalculation);

module.exports = router;
