const ReferralEarning = require("../models/ReferralEarning");
const User = require("../models/User");

// Get user's referral earnings and stats
const getReferralStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get referral earnings
    const referralEarnings = await ReferralEarning.find({ referrerId: userId })
      .populate("referredUserId", "name email")
      .sort({ createdAt: -1 });

    // Calculate total earnings
    const totalEarnings = referralEarnings.reduce(
      (sum, earning) => sum + earning.amount,
      0
    );

    // Get user to access referralCount
    const user = await User.findById(userId);

    res.status(200).json({
      success: true,
      data: {
        referralCode: user.referralCode,
        referralCount: user.referralCount,
        totalEarnings: totalEarnings,
        referralLink: `${process.env.CLIENT_URL}/register?ref=${user.referralCode}`,
        earnings: referralEarnings,
      },
    });
  } catch (error) {
    console.error("Get referral stats error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching referral stats",
    });
  }
};

// Get users referred by current user
const getReferredUsers = async (req, res) => {
  try {
    const referredUsers = await User.find({ referredBy: req.user.id })
      .select("name email createdAt accountBalance totalDeposits")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: referredUsers.length,
      data: referredUsers,
    });
  } catch (error) {
    console.error("Get referred users error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching referred users",
    });
  }
};

module.exports = {
  getReferralStats,
  getReferredUsers,
};
