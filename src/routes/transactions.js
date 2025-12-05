const express = require("express");
const {
  getDepositAddresses,
  createDeposit,
  createWithdrawal,
  getUserTransactions,
} = require("../controllers/transactionController");
const {
  depositLimiter,
  withdrawalLimiter,
} = require("../middleware/rateLimit");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Public route
router.get("/deposit-addresses", getDepositAddresses);

// Protected routes
router.use(protect);

router.get("/", getUserTransactions);
router.post("/deposit", depositLimiter, createDeposit);
router.post("/withdrawal", withdrawalLimiter, createWithdrawal);

module.exports = router;
