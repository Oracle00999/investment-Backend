const mongoose = require("mongoose");

const referralEarningSchema = new mongoose.Schema(
  {
    referrerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    referredUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    percentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    status: {
      type: String,
      enum: ["pending", "paid"],
      default: "paid",
    },
  },
  {
    timestamps: true,
  }
);

// Add indexes for better query performance
referralEarningSchema.index({ referrerId: 1 });
referralEarningSchema.index({ referredUserId: 1 });
referralEarningSchema.index({ createdAt: -1 });

module.exports = mongoose.model("ReferralEarning", referralEarningSchema);
