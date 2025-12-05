const mongoose = require("mongoose");

const investmentPlanSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Plan name is required"],
      trim: true,
      maxlength: [100, "Plan name cannot be more than 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Plan description is required"],
      maxlength: [500, "Description cannot be more than 500 characters"],
    },
    roi: {
      type: Number,
      required: [true, "ROI percentage is required"],
      min: [0, "ROI cannot be negative"],
    },
    duration: {
      type: Number,
      required: [true, "Duration is required"],
      min: [1, "Duration must be at least 1"],
    },
    durationUnit: {
      type: String,
      enum: ["minutes", "hours", "days"],
      default: "hours",
    },
    minAmount: {
      type: Number,
      required: [true, "Minimum amount is required"],
      min: [0, "Minimum amount cannot be negative"],
    },
    maxAmount: {
      type: Number,
      required: [true, "Maximum amount is required"],
      min: [0, "Maximum amount cannot be negative"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Add index for better query performance
investmentPlanSchema.index({ isActive: 1 });

module.exports = mongoose.model("InvestmentPlan", investmentPlanSchema);
