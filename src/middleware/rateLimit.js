const rateLimit = require("express-rate-limit");

// General API rate limiter for all routes
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message:
      "Too many requests from this IP, please try again after 15 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict limiter for authentication routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 7, // Limit each IP to 7 login attempts per windowMs
  message: {
    success: false,
    message:
      "Too many login attempts from this IP, please try again after 15 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Investment creation rate limiter
const investmentLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Limit each user to 10 investments per hour
  message: {
    success: false,
    message: "Too many investment requests, please try again after 1 hour.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Withdrawal rate limiter
const withdrawalLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 5, // Limit each user to 5 withdrawals per day
  message: {
    success: false,
    message: "Daily withdrawal limit exceeded. Please try again tomorrow.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Deposit rate limiter
const depositLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Limit each user to 10 deposits per hour
  message: {
    success: false,
    message: "Too many deposit requests, please try again after 1 hour.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = {
  generalLimiter,
  authLimiter,
  investmentLimiter,
  withdrawalLimiter,
  depositLimiter,
};
