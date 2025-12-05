const User = require("../models/User");
const Transaction = require("../models/Transaction");
const Investment = require("../models/Investment");
const InvestmentPlan = require("../models/InvestmentPlan");
const DepositAddress = require("../models/DepositAddress");
const { payReferralCommission } = require("../services/referralService");
const {
  sendDepositConfirmedEmail,
  sendWithdrawalProcessedEmail,
} = require("../services/emailService");

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching users",
    });
  }
};

// @desc    Get pending transactions
// @route   GET /api/admin/transactions/pending
// @access  Private/Admin
const getPendingTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ status: "pending" })
      .populate("userId", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: transactions.length,
      data: transactions,
    });
  } catch (error) {
    console.error("Get pending transactions error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching pending transactions",
    });
  }
};

// @desc    Confirm deposit
// @route   PUT /api/admin/transactions/deposit/:id/confirm
// @access  Private/Admin
const confirmDeposit = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id).populate(
      "userId"
    );

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    if (transaction.type !== "deposit") {
      return res.status(400).json({
        success: false,
        message: "This is not a deposit transaction",
      });
    }

    if (transaction.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Transaction already processed",
      });
    }

    // Update transaction status
    transaction.status = "completed";
    transaction.approvedBy = req.user.id;
    await transaction.save();

    // Update user balance
    const user = await User.findById(transaction.userId);
    user.accountBalance += transaction.amount;
    user.totalDeposits += transaction.amount;
    await user.save();

    await sendDepositConfirmedEmail(user, transaction.amount, transaction._id);

    // PAY REFERRAL COMMISSION if user was referred
    if (user.referredBy) {
      await payReferralCommission(user, transaction.amount);
    }

    res.status(200).json({
      success: true,
      message: "Deposit confirmed successfully",
      data: transaction,
    });
  } catch (error) {
    console.error("Confirm deposit error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while confirming deposit",
    });
  }
};

// @desc    Process withdrawal
// @route   PUT /api/admin/transactions/withdrawal/:id/process
// @access  Private/Admin
const processWithdrawal = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id).populate(
      "userId"
    );

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    if (transaction.type !== "withdrawal") {
      return res.status(400).json({
        success: false,
        message: "This is not a withdrawal transaction",
      });
    }

    if (transaction.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Transaction already processed",
      });
    }

    // Update transaction status
    transaction.status = "completed";
    transaction.approvedBy = req.user.id;
    await transaction.save();

    // Update user total withdrawals (USD amount already deducted)
    const user = await User.findById(transaction.userId);
    user.totalWithdrawals += transaction.amount; // USD amount
    await user.save();

    // DEDUCT BALANCE ONLY WHEN ADMIN CONFIRMS
    // user.accountBalance -= transaction.amount;
    // user.totalWithdrawals += transaction.amount;
    // await user.save();

    // Send withdrawal processed email
    await sendWithdrawalProcessedEmail(
      user,
      transaction.amount,
      transaction._id,
      transaction.currency
    );

    res.status(200).json({
      success: true,
      message: `Withdrawal processed successfully. $${transaction.amount} USD sent as ${transaction.currency}.`,
      data: transaction,
    });
  } catch (error) {
    console.error("Process withdrawal error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while processing withdrawal",
    });
  }
};

// @desc    Get all investments
// @route   GET /api/admin/investments
// @access  Private/Admin
const getAllInvestments = async (req, res) => {
  try {
    const investments = await Investment.find()
      .populate("userId", "name email")
      .populate("planId", "name roi")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: investments.length,
      data: investments,
    });
  } catch (error) {
    console.error("Get all investments error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching investments",
    });
  }
};

// @desc    Create investment plan
// @route   POST /api/admin/investment-plans
// @access  Private/Admin
const createInvestmentPlan = async (req, res) => {
  try {
    const plan = await InvestmentPlan.create(req.body);

    res.status(201).json({
      success: true,
      message: "Investment plan created successfully",
      data: plan,
    });
  } catch (error) {
    console.error("Create investment plan error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating investment plan",
    });
  }
};

// @desc    Add deposit address
// @route   POST /api/admin/deposit-addresses
// @access  Private/Admin
const addDepositAddress = async (req, res) => {
  try {
    const address = await DepositAddress.create(req.body);

    res.status(201).json({
      success: true,
      message: "Deposit address added successfully",
      data: address,
    });
  } catch (error) {
    console.error("Add deposit address error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while adding deposit address",
    });
  }
};

// @desc    Reject deposit
// @route   PUT /api/admin/transactions/deposit/:id/reject
// @access  Private/Admin
const rejectDeposit = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id).populate(
      "userId"
    );

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    if (transaction.type !== "deposit") {
      return res.status(400).json({
        success: false,
        message: "This is not a deposit transaction",
      });
    }

    if (transaction.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Transaction already processed",
      });
    }

    // Update transaction status to cancelled
    transaction.status = "cancelled";
    transaction.approvedBy = req.user.id;
    await transaction.save();

    res.status(200).json({
      success: true,
      message: "Deposit rejected successfully",
      data: transaction,
    });
  } catch (error) {
    console.error("Reject deposit error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while rejecting deposit",
    });
  }
};

// @desc    Reject withdrawal
// @route   PUT /api/admin/transactions/withdrawal/:id/reject
// @access  Private/Admin
const rejectWithdrawal = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id).populate(
      "userId"
    );

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    if (transaction.type !== "withdrawal") {
      return res.status(400).json({
        success: false,
        message: "This is not a withdrawal transaction",
      });
    }

    if (transaction.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Transaction already processed",
      });
    }

    // Update transaction status and return funds to user
    transaction.status = "cancelled";
    transaction.approvedBy = req.user.id;
    await transaction.save();

    // Return the held funds to user balance
    const user = await User.findById(transaction.userId);
    user.accountBalance += transaction.amount;
    await user.save();

    res.status(200).json({
      success: true,
      message:
        "Withdrawal rejected successfully. Funds returned to user balance.",
      data: transaction,
    });
  } catch (error) {
    console.error("Reject withdrawal error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while rejecting withdrawal",
    });
  }
};

// @desc    Delete (disable) deposit address
// @route   DELETE /api/admin/deposit-addresses/:id
// @access  Private/Admin
const deleteDepositAddress = async (req, res) => {
  try {
    const depositAddress = await DepositAddress.findById(req.params.id);

    if (!depositAddress) {
      return res.status(404).json({
        success: false,
        message: "Deposit address not found",
      });
    }

    // Soft delete - set isActive to false
    depositAddress.isActive = false;
    await depositAddress.save();

    res.status(200).json({
      success: true,
      message: "Deposit address disabled successfully",
      data: depositAddress,
    });
  } catch (error) {
    console.error("Delete deposit address error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while disabling deposit address",
    });
  }
};

// @desc    Activate deposit address
// @route   PUT /api/admin/deposit-addresses/:id/activate
// @access  Private/Admin
const activateDepositAddress = async (req, res) => {
  try {
    const depositAddress = await DepositAddress.findById(req.params.id);

    if (!depositAddress) {
      return res.status(404).json({
        success: false,
        message: "Deposit address not found",
      });
    }

    // Activate the address
    depositAddress.isActive = true;
    await depositAddress.save();

    res.status(200).json({
      success: true,
      message: "Deposit address activated successfully",
      data: depositAddress,
    });
  } catch (error) {
    console.error("Activate deposit address error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while activating deposit address",
    });
  }
};

// @desc    Get all deposit addresses (including inactive)
// @route   GET /api/admin/deposit-addresses
// @access  Private/Admin
const getAllDepositAddresses = async (req, res) => {
  try {
    const depositAddresses = await DepositAddress.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: depositAddresses.length,
      data: depositAddresses,
    });
  } catch (error) {
    console.error("Get all deposit addresses error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching deposit addresses",
    });
  }
};

// @desc    Delete (disable) investment plan
// @route   DELETE /api/admin/investment-plans/:id
// @access  Private/Admin
const deleteInvestmentPlan = async (req, res) => {
  try {
    const investmentPlan = await InvestmentPlan.findById(req.params.id);

    if (!investmentPlan) {
      return res.status(404).json({
        success: false,
        message: "Investment plan not found",
      });
    }

    // Soft delete - set isActive to false
    investmentPlan.isActive = false;
    await investmentPlan.save();

    res.status(200).json({
      success: true,
      message: "Investment plan disabled successfully",
      data: investmentPlan,
    });
  } catch (error) {
    console.error("Delete investment plan error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while disabling investment plan",
    });
  }
};

// @desc    Activate investment plan
// @route   PUT /api/admin/investment-plans/:id/activate
// @access  Private/Admin
const activateInvestmentPlan = async (req, res) => {
  try {
    const investmentPlan = await InvestmentPlan.findById(req.params.id);

    if (!investmentPlan) {
      return res.status(404).json({
        success: false,
        message: "Investment plan not found",
      });
    }

    // Activate the plan
    investmentPlan.isActive = true;
    await investmentPlan.save();

    res.status(200).json({
      success: true,
      message: "Investment plan activated successfully",
      data: investmentPlan,
    });
  } catch (error) {
    console.error("Activate investment plan error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while activating investment plan",
    });
  }
};

// @desc    Get all investment plans (including inactive)
// @route   GET /api/admin/investment-plans
// @access  Private/Admin
const getAllInvestmentPlans = async (req, res) => {
  try {
    const investmentPlans = await InvestmentPlan.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: investmentPlans.length,
      data: investmentPlans,
    });
  } catch (error) {
    console.error("Get all investment plans error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching investment plans",
    });
  }
};

// @desc    Suspend user
// @route   PUT /api/admin/users/:id/suspend
// @access  Private/Admin
const suspendUser = async (req, res) => {
  try {
    const { reason } = req.body;
    const userId = req.params.id;

    // Cannot suspend yourself
    if (userId === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot suspend your own account",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!user.isActive) {
      return res.status(400).json({
        success: false,
        message: "User is already suspended",
      });
    }

    // Suspend user
    user.isActive = false;
    user.suspendedAt = new Date();
    user.suspendedBy = req.user.id;
    user.suspensionReason = reason || "No reason provided";

    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${user.email} has been suspended`,
      data: user,
    });
  } catch (error) {
    console.error("Suspend user error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while suspending user",
    });
  }
};

// @desc    Activate user
// @route   PUT /api/admin/users/:id/activate
// @access  Private/Admin
const activateUser = async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.isActive) {
      return res.status(400).json({
        success: false,
        message: "User is already active",
      });
    }

    // Activate user
    user.isActive = true;
    user.suspendedAt = undefined;
    user.suspendedBy = undefined;
    user.suspensionReason = undefined;

    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${user.email} has been activated`,
      data: user,
    });
  } catch (error) {
    console.error("Activate user error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while activating user",
    });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    // Cannot delete yourself
    if (userId === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Optional: Check if user has active investments
    const activeInvestments = await Investment.countDocuments({
      userId: userId,
      status: "active",
    });

    if (activeInvestments > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete user with active investments. Suspend instead.",
      });
    }

    // Delete user and associated data
    await User.findByIdAndDelete(userId);
    // Optional: Also delete investments, transactions, etc.
    // await Investment.deleteMany({ userId: userId });
    // await Transaction.deleteMany({ userId: userId });

    res.status(200).json({
      success: true,
      message: `User ${user.email} has been deleted permanently`,
    });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deleting user",
    });
  }
};

// @desc    Fund user account
// @route   PUT /api/admin/users/:id/fund
// @access  Private/Admin
const fundUserAccount = async (req, res) => {
  try {
    const { amount, note } = req.body;
    const userId = req.params.id;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid amount is required",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Update user balance
    user.accountBalance += amount;
    user.totalDeposits += amount; // Count as deposit
    await user.save();

    // Create transaction record
    const transaction = await Transaction.create({
      userId: user._id,
      type: "deposit",
      amount: amount,
      currency: "USD",
      status: "completed",
      approvedBy: req.user.id,
      // Store admin note
      depositNote: note || `Manual funding by admin`,
    });

    res.status(200).json({
      success: true,
      message: `Successfully funded $${amount} to ${user.email}'s account`,
      data: {
        user: {
          id: user._id,
          email: user.email,
          newBalance: user.accountBalance,
        },
        transaction,
      },
    });
  } catch (error) {
    console.error("Fund user account error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while funding user account",
    });
  }
};

// @desc    Deduct from user account
// @route   PUT /api/admin/users/:id/deduct
// @access  Private/Admin
const deductFromUserAccount = async (req, res) => {
  try {
    const { amount, note } = req.body;
    const userId = req.params.id;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid amount is required",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check if user has sufficient balance
    if (user.accountBalance < amount) {
      return res.status(400).json({
        success: false,
        message: `Insufficient balance. User has $${user.accountBalance}`,
      });
    }

    // Update user balance
    user.accountBalance -= amount;
    user.totalWithdrawals += amount; // Count as withdrawal
    await user.save();

    // Create transaction record
    const transaction = await Transaction.create({
      userId: user._id,
      type: "withdrawal",
      amount: amount,
      currency: "USD",
      status: "completed",
      approvedBy: req.user.id,
      // Store admin note
      withdrawalNote: note || `Manual deduction by admin`,
    });

    res.status(200).json({
      success: true,
      message: `Successfully deducted $${amount} from ${user.email}'s account`,
      data: {
        user: {
          id: user._id,
          email: user.email,
          newBalance: user.accountBalance,
        },
        transaction,
      },
    });
  } catch (error) {
    console.error("Deduct from user account error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deducting from user account",
    });
  }
};
module.exports = {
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
};
