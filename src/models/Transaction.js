const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },
    type: {
      type: String,
      enum: ["deposit", "withdrawal", "profit", "investment", "referral"],
      required: [true, "Transaction type is required"],
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0, "Amount cannot be negative"],
    },
    currency: {
      type: String,
      enum: ["USD", "BTC", "ETH", "USDT", "BNB"],
      default: "USD",
    },
    network: {
      type: String,
      required: function () {
        return this.currency !== "USD";
      },
    },
    status: {
      type: String,
      enum: ["pending", "completed", "cancelled", "failed"],
      default: "pending",
    },

    depositNote: String, // For manual funding notes
    withdrawalNote: String, // For manual deduction notes

    // For deposits - which cryptocurrency was used
    depositCurrency: {
      type: String,
      enum: ["BTC", "ETH", "USDT", "BNB"],
    },

    // For deposits
    depositAddress: String,
    paymentGatewayId: String,
    // For withdrawals
    walletAddress: String,
    // For admin tracking
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    // For investments
    investmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Investment",
    },
  },

  {
    timestamps: true,
  }
);

// Add indexes for better query performance
transactionSchema.index({ userId: 1, type: 1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Transaction", transactionSchema);
