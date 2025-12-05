const mongoose = require("mongoose");

const investmentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },
    planId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InvestmentPlan",
      required: [true, "Plan ID is required"],
    },
    amount: {
      type: Number,
      required: [true, "Investment amount is required"],
      min: [0, "Amount cannot be negative"],
    },
    expectedProfit: {
      type: Number,
      required: true,
    },
    totalReturn: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "completed", "cancelled"],
      default: "active",
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    endDate: {
      type: Date,
      required: true,
    },
    profitAdded: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Add indexes for better query performance
investmentSchema.index({ userId: 1, status: 1 });
investmentSchema.index({ endDate: 1 });
investmentSchema.index({ status: 1 });
investmentSchema.index({ status: 1, endDate: 1, profitAdded: 1 });

module.exports = mongoose.model("Investment", investmentSchema);
