const Transaction = require("../models/Transaction");
const DepositAddress = require("../models/DepositAddress");
const User = require("../models/User");
const {
  sendAdminDepositNotification,
  sendAdminWithdrawalNotification,
  sendDepositInstructionsEmail,
  sendWithdrawalRequestEmail,
} = require("../services/emailService");

// @desc    Get deposit addresses
// @route   GET /api/transactions/deposit-addresses
// @access  Public
const getDepositAddresses = async (req, res) => {
  try {
    const addresses = await DepositAddress.find({ isActive: true });

    res.status(200).json({
      success: true,
      data: addresses,
    });
  } catch (error) {
    console.error("Get deposit addresses error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching deposit addresses",
    });
  }
};

// @desc    Create deposit request
// @route   POST /api/transactions/deposit
// @access  Private
const createDeposit = async (req, res) => {
  try {
    const { amount, depositCurrency } = req.body;

    // Validate deposit currency
    if (!depositCurrency) {
      return res.status(400).json({
        success: false,
        message: "Please select a deposit currency",
      });
    }

    // Get active deposit address for the selected currency
    const depositAddress = await DepositAddress.findOne({
      currency: depositCurrency,
      isActive: true,
    });

    if (!depositAddress) {
      return res.status(400).json({
        success: false,
        message: `No deposit address available for ${depositCurrency}`,
      });
    }

    // Create deposit transaction
    const transaction = await Transaction.create({
      userId: req.user.id,
      type: "deposit",
      amount,
      currency: "USD", // Always USD for account balance
      depositAddress: depositAddress.address,
      depositCurrency: depositCurrency, // Store which crypto was used
      status: "pending",
    });

    await sendDepositInstructionsEmail(
      req.user,
      amount,
      depositCurrency,
      depositAddress.address,
      depositAddress.network
    );
    await sendAdminDepositNotification(
      req.user,
      amount,
      depositCurrency,
      depositAddress.address
    );

    res.status(201).json({
      success: true,
      message: `Deposit request created successfully. Please send ${depositCurrency} to: ${depositAddress.address}`,
      data: {
        transaction,
        depositAddress: depositAddress.address,
        currency: depositCurrency,
        network: depositAddress.network,
        qrCode: depositAddress.qrCode,
      },
    });
  } catch (error) {
    console.error("Create deposit error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating deposit request",
    });
  }
};

// @desc    Create withdrawal request
// @route   POST /api/transactions/withdrawal
// @access  Private
const createWithdrawal = async (req, res) => {
  try {
    const { amount, walletAddress, currency, network } = req.body;

    // Validate required fields
    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid amount is required",
      });
    }

    if (!walletAddress) {
      return res.status(400).json({
        success: false,
        message: "Wallet address is required",
      });
    }

    // Validate network for crypto withdrawals
    if (currency !== "USD" && !network) {
      return res.status(400).json({
        success: false,
        message: "Network is required for cryptocurrency withdrawals",
      });
    }

    // Check if user has sufficient USD balance (ALWAYS check USD balance)
    const user = await User.findById(req.user.id);
    if (user.accountBalance < amount) {
      return res.status(400).json({
        success: false,
        message: "Insufficient USD balance for withdrawal",
      });
    }

    // Create withdrawal transaction
    const transaction = await Transaction.create({
      userId: req.user.id,
      type: "withdrawal",
      amount, // This is the USD amount being withdrawn
      currency: currency || "USD",
      network,
      walletAddress,
      status: "pending",
    });

    await sendWithdrawalRequestEmail(
      req.user,
      amount,
      currency,
      walletAddress,
      network
    );
    await sendAdminWithdrawalNotification(
      req.user,
      amount,
      currency,
      walletAddress,
      network
    );
    // ALWAYS deduct from USD accountBalance
    user.accountBalance -= amount;
    await user.save();

    res.status(201).json({
      success: true,
      message: `Withdrawal request created successfully for $${amount} USD to be sent as ${currency}. Please wait for admin approval.`,
      data: transaction,
    });
  } catch (error) {
    console.error("Create withdrawal error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating withdrawal request",
    });
  }
};

// @desc    Get user transactions
// @route   GET /api/transactions
// @access  Private
const getUserTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: transactions.length,
      data: transactions,
    });
  } catch (error) {
    console.error("Get transactions error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching transactions",
    });
  }
};

module.exports = {
  getDepositAddresses,
  createDeposit,
  createWithdrawal,
  getUserTransactions,
};
