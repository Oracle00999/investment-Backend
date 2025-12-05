const mongoose = require("mongoose");

const depositAddressSchema = new mongoose.Schema(
  {
    currency: {
      type: String,
      required: [true, "Currency is required"],
      enum: ["BTC", "ETH", "USDT", "USDC", "BUSD"],
    },
    address: {
      type: String,
      required: [true, "Wallet address is required"],
      unique: true,
    },
    network: {
      type: String,
      required: [true, "Network is required"],
    },
    qrCode: String,
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("DepositAddress", depositAddressSchema);
