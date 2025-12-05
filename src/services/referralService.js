const User = require("../models/User");
const ReferralEarning = require("../models/ReferralEarning");
const Transaction = require("../models/Transaction");
const { sendReferralCommissionEmail } = require("./emailService");

const payReferralCommission = async (referredUser, depositAmount) => {
  try {
    const referrer = await User.findById(referredUser.referredBy);

    if (!referrer) {
      console.log("Referrer not found for user:", referredUser._id);
      return;
    }

    // Calculate 10% commission
    const commissionAmount = depositAmount * 0.1;

    // Update referrer's balance and earnings
    referrer.accountBalance += commissionAmount;
    referrer.referralEarnings += commissionAmount;
    await referrer.save();

    await sendReferralCommissionEmail(referrer, commissionAmount, referredUser);

    // Create referral earning record
    await ReferralEarning.create({
      referrerId: referrer._id,
      referredUserId: referredUser._id,
      amount: commissionAmount,
      percentage: 10,
      status: "paid",
    });

    // Create transaction record for referral commission
    await Transaction.create({
      userId: referrer._id,
      type: "referral",
      amount: commissionAmount,
      currency: "USD",
      status: "completed",
    });

    console.log(
      `Referral commission paid: $${commissionAmount} to ${referrer.email} for referral ${referredUser.email}`
    );
  } catch (error) {
    console.error("Error paying referral commission:", error);
    throw error;
  }
};

module.exports = {
  payReferralCommission,
};
