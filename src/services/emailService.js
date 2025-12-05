const { createTransporter, getFromAddress } = require("../config/email");
const { generateEmailToken } = require("../utils/generateToken");
const { Resend } = require("resend");
const resend = new Resend(process.env.RESEND_API_KEY);

const sendEmail = async (options) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
      to: options.email,
      subject: options.subject,
      html: options.html,
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Email sending failed:", error);
    // Throw specific error code for transaction handling
    const emailError = new Error("Email sending failed");
    emailError.code = "EEMAIL";
    throw emailError;
  }
};

// Using Resend service instead of nodemailer
// const sendEmail = async (options) => {
//   try {
//     const { data, error } = await resend.emails.send({
//       from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
//       to: options.email,
//       subject: options.subject,
//       html: options.html,
//     });

//     if (error) {
//       console.error("Resend email error:", error);
//       throw error;
//     }

//     console.log("Email sent successfully:", data.id);
//     return data;
//   } catch (error) {
//     console.error("Email sending failed:", error);
//     throw error;
//   }
// };

const sendVerificationEmail = async (user) => {
  const verificationToken = generateEmailToken(user._id); // 👈 Pass user ID

  // Save verification token to user
  user.verificationToken = verificationToken;
  await user.save();

  const verificationUrl = `${process.env.CLIENT_URL}/api/auth/verify-email/${verificationToken}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Welcome to Crypto Investment Platform!</h2>
      <p>Hello ${user.name},</p>
      <p>Thank you for registering. Please verify your email address by clicking the button below:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${verificationUrl}" 
           style="background-color: #007bff; color: white; padding: 12px 24px; 
                  text-decoration: none; border-radius: 5px; display: inline-block;">
          Verify Email Address
        </a>
      </div>
      <p>If the button doesn't work, copy and paste this link in your browser:</p>
      <p>${verificationUrl}</p>
      <p>This link will expire in 24 hours.</p>
    </div>
  `;

  await sendEmail({
    email: user.email,
    subject: "Verify Your Email - Crypto Investment Platform",
    html,
  });
};

const sendWelcomeEmail = async (user) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Welcome to Crypto Investment Platform!</h2>
      <p>Hello ${user.name},</p>
      <p>Your account has been successfully verified and is now active.</p>
      <p>You can now login and start investing in our various plans.</p>
      <p>Don't forget to share your referral code: <strong>${user.referralCode}</strong></p>
      <p>Earn 10% commission on every deposit made by your referrals!</p>
    </div>
  `;

  await sendEmail({
    email: user.email,
    subject: "Welcome to Crypto Investment Platform!",
    html,
  });
};

const sendPasswordResetEmail = async (user, resetToken) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Password Reset Request</h2>
      <p>Hello ${user.name},</p>
      <p>You requested to reset your password. Click the button below to create a new password:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetUrl}" 
           style="background-color: #dc3545; color: white; padding: 12px 24px; 
                  text-decoration: none; border-radius: 5px; display: inline-block;">
          Reset Password
        </a>
      </div>
      <p>If the button doesn't work, copy and paste this link in your browser:</p>
      <p>${resetUrl}</p>
      <p><strong>This link will expire in 1 hour.</strong></p>
      <p>If you didn't request this reset, please ignore this email.</p>
    </div>
  `;

  await sendEmail({
    email: user.email,
    subject: "Password Reset Request - Crypto Investment Platform",
    html,
  });
};

const sendDepositConfirmedEmail = async (user, amount, transactionId) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Deposit Confirmed!</h2>
      <p>Hello ${user.name},</p>
      <p>Your deposit has been successfully confirmed and credited to your account.</p>
      <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p style="margin: 0;"><strong>Amount:</strong> $${amount}</p>
        <p style="margin: 0;"><strong>Transaction ID:</strong> ${transactionId}</p>
        <p style="margin: 0;"><strong>New Balance:</strong> $${user.accountBalance}</p>
      </div>
      <p>You can now start investing in our various plans to grow your funds.</p>
      <p>Thank you for choosing our platform!</p>
    </div>
  `;

  await sendEmail({
    email: user.email,
    subject: "Deposit Confirmed - Crypto Investment Platform",
    html,
  });
};

const sendWithdrawalProcessedEmail = async (
  user,
  amount,
  transactionId,
  currency
) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Withdrawal Processed!</h2>
      <p>Hello ${user.name},</p>
      <p>Your withdrawal request has been processed successfully.</p>
      <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p style="margin: 0;"><strong>USD Amount:</strong> $${amount}</p>
        <p style="margin: 0;"><strong>Sent as:</strong> ${currency}</p>
        <p style="margin: 0;"><strong>Transaction ID:</strong> ${transactionId}</p>
        <p style="margin: 0;"><strong>Remaining Balance:</strong> $${user.accountBalance}</p>
      </div>
      <p>Funds have been sent to your specified wallet address as ${currency}.</p>
      <p>Thank you for investing with us!</p>
    </div>
  `;

  await sendEmail({
    email: user.email,
    subject: `Withdrawal Processed - $${amount} as ${currency} - Crypto Investment Platform`,
    html,
  });
};

const sendProfitEarnedEmail = async (
  user,
  profitAmount,
  investmentAmount,
  totalReturn
) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Profit Earned!</h2>
      <p>Hello ${user.name},</p>
      <p>Your investment has matured and profits have been credited to your account.</p>
      <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p style="margin: 0;"><strong>Initial Investment:</strong> $${investmentAmount}</p>
        <p style="margin: 0;"><strong>Profit Earned:</strong> $${profitAmount}</p>
        <p style="margin: 0;"><strong>Total Return:</strong> $${totalReturn}</p>
        <p style="margin: 0;"><strong>New Balance:</strong> $${user.accountBalance}</p>
      </div>
      <p>Ready to reinvest and grow your earnings even more?</p>
      <p>Thank you for investing with us!</p>
    </div>
  `;

  await sendEmail({
    email: user.email,
    subject: "Profit Earned - Crypto Investment Platform",
    html,
  });
};

const sendReferralCommissionEmail = async (
  user,
  commissionAmount,
  referredUser
) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Referral Commission Earned!</h2>
      <p>Hello ${user.name},</p>
      <p>You have earned a referral commission from your referral's deposit.</p>
      <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p style="margin: 0;"><strong>Referred User:</strong> ${referredUser.name}</p>
        <p style="margin: 0;"><strong>Commission Amount:</strong> $${commissionAmount}</p>
        <p style="margin: 0;"><strong>New Balance:</strong> $${user.accountBalance}</p>
      </div>
      <p>Keep sharing your referral link to earn more commissions!</p>
      <p><strong>Your Referral Link:</strong> ${process.env.CLIENT_URL}/register?ref=${user.referralCode}</p>
      <p>Thank you for growing our community!</p>
    </div>
  `;

  await sendEmail({
    email: user.email,
    subject: "Referral Commission Earned - Crypto Investment Platform",
    html,
  });
};

const sendInvestmentCreatedEmail = async (user, amount, planName, endDate) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Investment Created!</h2>
      <p>Hello ${user.name},</p>
      <p>Your investment has been successfully created and is now active.</p>
      <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p style="margin: 0;"><strong>Plan:</strong> ${planName}</p>
        <p style="margin: 0;"><strong>Investment Amount:</strong> $${amount}</p>
        <p style="margin: 0;"><strong>Maturity Date:</strong> ${new Date(
          endDate
        ).toLocaleDateString()}</p>
      </div>
      <p>We'll notify you when your investment matures and profits are credited.</p>
      <p>Thank you for investing with us!</p>
    </div>
  `;

  await sendEmail({
    email: user.email,
    subject: "Investment Created - Crypto Investment Platform",
    html,
  });
};

const sendAdminDepositNotification = async (
  user,
  amount,
  depositCurrency,
  depositAddress
) => {
  const adminEmail = process.env.ADMIN_EMAIL;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">📥 New Deposit Request</h2>
      <p>A user has requested a deposit.</p>
      
      <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p style="margin: 0;"><strong>User:</strong> ${user.name} (${
    user.email
  })</p>
        <p style="margin: 0;"><strong>Amount:</strong> $${amount} USD</p>
        <p style="margin: 0;"><strong>Deposit Currency:</strong> ${depositCurrency}</p>
        <p style="margin: 0;"><strong>Deposit Address:</strong> ${depositAddress}</p>
        <p style="margin: 0;"><strong>Time:</strong> ${new Date().toLocaleString()}</p>
      </div>
      
      <p>Please check the admin panel to confirm this deposit once funds are received.</p>
      <a href="${process.env.CLIENT_URL}/admin/transactions" 
         style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
        Go to Admin Panel
      </a>
    </div>
  `;

  await sendEmail({
    email: adminEmail,
    subject: `New Deposit Request - $${amount} ${depositCurrency}`,
    html,
  });
};

const sendAdminWithdrawalNotification = async (
  user,
  amount,
  currency,
  walletAddress,
  network
) => {
  const adminEmail = process.env.ADMIN_EMAIL;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">📤 New Withdrawal Request</h2>
      <p>A user has requested a withdrawal.</p>
      
      <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p style="margin: 0;"><strong>User:</strong> ${user.name} (${
    user.email
  })</p>
        <p style="margin: 0;"><strong>Amount:</strong> $${amount} USD</p>
        <p style="margin: 0;"><strong>Send as:</strong> ${currency}</p>
        <p style="margin: 0;"><strong>Network:</strong> ${network}</p>
        <p style="margin: 0;"><strong>Wallet Address:</strong> ${walletAddress}</p>
        <p style="margin: 0;"><strong>Time:</strong> ${new Date().toLocaleString()}</p>
      </div>
      
      <p>Please process this withdrawal in the admin panel.</p>
      <a href="${process.env.CLIENT_URL}/admin/transactions" 
         style="background-color: #dc3545; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
        Process Withdrawal
      </a>
    </div>
  `;

  await sendEmail({
    email: adminEmail,
    subject: `New Withdrawal Request - $${amount} as ${currency}`,
    html,
  });
};

const sendDepositInstructionsEmail = async (
  user,
  amount,
  depositCurrency,
  depositAddress,
  network
) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Deposit Instructions</h2>
      <p>Hello ${user.name},</p>
      <p>Your deposit request has been received. Please send the funds using the details below:</p>
      
      <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p style="margin: 0;"><strong>Amount to Send:</strong> Equivalent of $${amount} USD</p>
        <p style="margin: 0;"><strong>Currency:</strong> ${depositCurrency}</p>
        <p style="margin: 0;"><strong>Network:</strong> ${network}</p>
        <p style="margin: 0;"><strong>Deposit Address:</strong></p>
        <p style="background: #e9ecef; padding: 10px; border-radius: 3px; word-break: break-all;">${depositAddress}</p>
      </div>

      <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <h4 style="color: #856404; margin-top: 0;">⚠️ Important Instructions:</h4>
        <ul style="color: #856404;">
          <li>Send <strong>only ${depositCurrency}</strong> to this address</li>
          <li>Use <strong>only ${network}</strong> network</li>
          <li>Do not send any other cryptocurrency</li>
          <li>Allow 1-3 confirmations for the funds to be credited</li>
        </ul>
      </div>

      <p>Once we receive your funds, we will credit your account and notify you.</p>
      <p>Thank you for choosing our platform!</p>
    </div>
  `;

  await sendEmail({
    email: user.email,
    subject: `Deposit Instructions - $${amount} ${depositCurrency} - Crypto Investment Platform`,
    html,
  });
};

const sendWithdrawalRequestEmail = async (
  user,
  amount,
  currency,
  walletAddress,
  network
) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Withdrawal Request Received</h2>
      <p>Hello ${user.name},</p>
      <p>Your withdrawal request has been received and is pending admin approval.</p>
      
      <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p style="margin: 0;"><strong>Withdrawal Amount:</strong> $${amount} USD</p>
        <p style="margin: 0;"><strong>Receiving as:</strong> ${currency}</p>
        <p style="margin: 0;"><strong>Network:</strong> ${network}</p>
        <p style="margin: 0;"><strong>Wallet Address:</strong></p>
        <p style="background: #e9ecef; padding: 10px; border-radius: 3px; word-break: break-all;">${walletAddress}</p>
        <p style="margin: 0;"><strong>Status:</strong> <span style="color: #ffc107;">Pending Approval</span></p>
      </div>

      <div style="background-color: #d1ecf1; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <h4 style="color: #0c5460; margin-top: 0;">📋 Next Steps:</h4>
        <ul style="color: #0c5460;">
          <li>Your withdrawal is pending admin approval</li>
          <li>Typically processed within 1-24 hours</li>
          <li>You will receive another email once processed</li>
          <li>Funds will be sent to the wallet address above</li>
        </ul>
      </div>

      <p>If you did not request this withdrawal, please contact support immediately.</p>
      <p>Thank you for using our platform!</p>
    </div>
  `;

  await sendEmail({
    email: user.email,
    subject: `Withdrawal Request - $${amount} as ${currency} - Crypto Investment Platform`,
    html,
  });
};

module.exports = {
  sendEmail,
  sendVerificationEmail,
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendDepositConfirmedEmail,
  sendWithdrawalProcessedEmail,
  sendProfitEarnedEmail,
  sendReferralCommissionEmail,
  sendInvestmentCreatedEmail,
  sendAdminDepositNotification,
  sendAdminWithdrawalNotification,
  sendDepositInstructionsEmail,
  sendWithdrawalRequestEmail,
};
