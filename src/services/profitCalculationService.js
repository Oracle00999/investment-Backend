const Investment = require("../models/Investment");
const User = require("../models/User");
const Transaction = require("../models/Transaction");
const { sendProfitEarnedEmail } = require("./emailService");

// Calculate and distribute profits for matured investments
const calculateProfits = async () => {
  try {
    console.log(" Checking for matured investments...");

    // Find all active investments that have reached end date
    const maturedInvestments = await Investment.find({
      status: "active",
      endDate: { $lte: new Date() },
      profitAdded: false,
    })
      .populate("userId")
      .populate("planId");

    console.log(` Found ${maturedInvestments.length} matured investments`);

    for (const investment of maturedInvestments) {
      try {
        // Update investment status
        investment.status = "completed";
        investment.profitAdded = true;
        await investment.save();

        // Update user balance with total return (principal + profit)
        const user = await User.findById(investment.userId._id);
        user.accountBalance += investment.totalReturn;
        user.totalEarnings += investment.expectedProfit;
        user.activeDeposit -= investment.amount; // Remove from active deposits

        await user.save();

        await sendProfitEarnedEmail(
          user,
          investment.expectedProfit,
          investment.amount,
          investment.totalReturn
        );

        // Create profit transaction record
        await Transaction.create({
          userId: investment.userId._id,
          type: "profit",
          amount: investment.expectedProfit,
          currency: "USD",
          status: "completed",
          investmentId: investment._id,
        });

        console.log(
          `Profit distributed for investment ${investment._id}: $${investment.expectedProfit} to ${investment.userId.email}`
        );
      } catch (error) {
        console.error(` Error processing investment ${investment._id}:`, error);
      }
    }

    console.log(" Profit calculation completed");
    return maturedInvestments.length;
  } catch (error) {
    console.error(" Profit calculation service error:", error);
    throw error;
  }
};

// Calculate estimated profit for an investment (for display)
const calculateEstimatedProfit = (amount, roi) => {
  return (amount * roi) / 100;
};

module.exports = {
  calculateProfits,
  calculateEstimatedProfit,
};
