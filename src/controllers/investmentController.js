const Investment = require("../models/Investment");
const InvestmentPlan = require("../models/InvestmentPlan");
const User = require("../models/User");
const {
  sendDepositConfirmedEmail,
  sendWithdrawalProcessedEmail,
  sendProfitEarnedEmail,
  sendReferralCommissionEmail,
  sendInvestmentCreatedEmail,
} = require("../services/emailService");

// @desc    Get all active investment plans
// @route   GET /api/investments/plans
// @access  Public
const getInvestmentPlans = async (req, res) => {
  try {
    const plans = await InvestmentPlan.find({ isActive: true });

    res.status(200).json({
      success: true,
      count: plans.length,
      data: plans,
    });
  } catch (error) {
    console.error("Get investment plans error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching investment plans",
    });
  }
};

// @desc    Get user's investments
// @route   GET /api/investments/my-investments
// @access  Private
const getMyInvestments = async (req, res) => {
  try {
    const investments = await Investment.find({ userId: req.user.id })
      .populate("planId", "name roi duration durationUnit")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: investments.length,
      data: investments,
    });
  } catch (error) {
    console.error("Get my investments error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching investments",
    });
  }
};

// @desc    Create new investment
// @route   POST /api/investments
// @access  Private
const createInvestment = async (req, res) => {
  try {
    const { planId, amount } = req.body;

    // Check if plan exists and is active
    const plan = await InvestmentPlan.findOne({ _id: planId, isActive: true });
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Investment plan not found or inactive",
      });
    }

    // Validate amount against plan limits
    if (amount < plan.minAmount || amount > plan.maxAmount) {
      return res.status(400).json({
        success: false,
        message: `Amount must be between $${plan.minAmount} and $${plan.maxAmount}`,
      });
    }

    // Check if user has sufficient balance
    const user = await User.findById(req.user.id);
    if (user.accountBalance < amount) {
      return res.status(400).json({
        success: false,
        message: "Insufficient balance",
      });
    }

    // Calculate expected profit and total return
    const expectedProfit = (amount * plan.roi) / 100;
    const totalReturn = amount + expectedProfit;

    // Calculate end date based on plan duration
    let endDate = new Date();
    if (plan.durationUnit === "minutes") {
      endDate.setMinutes(endDate.getMinutes() + plan.duration);
    } else if (plan.durationUnit === "hours") {
      endDate.setHours(endDate.getHours() + plan.duration);
    } else {
      endDate.setDate(endDate.getDate() + plan.duration);
    }

    // Create investment
    const investment = await Investment.create({
      userId: req.user.id,
      planId,
      amount,
      expectedProfit,
      totalReturn,
      endDate,
    });

    // Update user balance and active deposit
    user.accountBalance -= amount;
    user.activeDeposit += amount;
    user.totalDeposits += amount;
    await user.save();

    const plans = await InvestmentPlan.findById(planId);
    await sendInvestmentCreatedEmail(user, amount, plans.name, endDate);

    res.status(201).json({
      success: true,
      message: "Investment created successfully",
      data: investment,
    });
  } catch (error) {
    console.error("Create investment error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating investment",
    });
  }
};

// @desc    Manual trigger for profit calculation (TESTING ONLY)
// @route   POST /api/investments/test-profit-calculation
// @access  Private/Admin
const testProfitCalculation = async (req, res) => {
  try {
    const {
      calculateProfits,
    } = require("../services/profitCalculationService");
    const processedCount = await calculateProfits();

    res.status(200).json({
      success: true,
      message: `Profit calculation test completed. Processed ${processedCount} investments.`,
    });
  } catch (error) {
    console.error("Test profit calculation error:", error);
    res.status(500).json({
      success: false,
      message: "Error during profit calculation test",
    });
  }
};

module.exports = {
  getInvestmentPlans,
  getMyInvestments,
  createInvestment,
  testProfitCalculation,
};
