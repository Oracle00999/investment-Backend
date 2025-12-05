const express = require("express");
const {
  getUsers,
  getPendingTransactions,
  confirmDeposit,
  processWithdrawal,
  getAllInvestments,
  createInvestmentPlan,
  addDepositAddress,
  rejectDeposit,
  rejectWithdrawal,
  deleteDepositAddress,
  activateDepositAddress,
  getAllDepositAddresses,
  deleteInvestmentPlan,
  activateInvestmentPlan,
  getAllInvestmentPlans,
  suspendUser,
  activateUser,
  deleteUser,
  fundUserAccount,
  deductFromUserAccount,
} = require("../controllers/adminController");
const { protect, admin } = require("../middleware/auth");

const router = express.Router();

// All admin routes are protected and require admin role
router.use(protect);
router.use(admin);

// User management
router.get("/users", getUsers);

// Transaction management
router.get("/transactions/pending", getPendingTransactions);
router.put("/transactions/deposit/:id/confirm", confirmDeposit);
router.put("/transactions/withdrawal/:id/process", processWithdrawal);
router.put("/transactions/deposit/:id/reject", rejectDeposit);
router.put("/transactions/withdrawal/:id/reject", rejectWithdrawal);

// Investment management
router.get("/investments", getAllInvestments);
router.post("/investment-plans", createInvestmentPlan);
router.get("/investment-plans", getAllInvestmentPlans);
router.delete("/investment-plans/:id", deleteInvestmentPlan);
router.put("/investment-plans/:id/activate", activateInvestmentPlan);

// System management
router.post("/deposit-addresses", addDepositAddress);
router.get("/deposit-addresses", getAllDepositAddresses);
router.delete("/deposit-addresses/:id", deleteDepositAddress);
router.put("/deposit-addresses/:id/activate", activateDepositAddress);

// User account management
router.put("/users/:id/suspend", suspendUser);
router.put("/users/:id/activate", activateUser);
router.delete("/users/:id", deleteUser);
router.put("/users/:id/fund", fundUserAccount);
router.put("/users/:id/deduct", deductFromUserAccount);

module.exports = router;
