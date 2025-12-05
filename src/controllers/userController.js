const User = require("../models/User");

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          referralCode: user.referralCode,
          accountBalance: user.accountBalance,
          totalDeposits: user.totalDeposits,
          totalWithdrawals: user.totalWithdrawals,
          activeDeposit: user.activeDeposit,
          totalEarnings: user.totalEarnings,
          referralEarnings: user.referralEarnings,
          referralCount: user.referralCount,
          isVerified: user.isVerified,
          profile: user.profile,
        },
      },
    });
  } catch (error) {
    console.error("Get user profile error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching profile",
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (user) {
      user.name = req.body.name || user.name;
      user.profile.avatar = req.body.avatar || user.profile.avatar;
      user.profile.phone = req.body.phone || user.profile.phone;

      const updatedUser = await user.save();

      res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        data: {
          user: {
            id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            profile: updatedUser.profile,
          },
        },
      });
    } else {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while updating profile",
    });
  }
};

// @desc    Get user dashboard data
// @route   GET /api/users/dashboard
// @access  Private
const getDashboard = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    res.status(200).json({
      success: true,
      data: {
        dashboard: {
          accountBalance: user.accountBalance,
          activeDeposit: user.activeDeposit,
          totalEarnings: user.totalEarnings,
          totalDeposits: user.totalDeposits,
          totalWithdrawals: user.totalWithdrawals,
          referralEarnings: user.referralEarnings,
          referralCount: user.referralCount,
          referralCode: user.referralCode,
        },
      },
    });
  } catch (error) {
    console.error("Get dashboard error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching dashboard",
    });
  }
};

module.exports = {
  getUserProfile,
  updateUserProfile,
  getDashboard,
};
