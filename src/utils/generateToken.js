const jwt = require("jsonwebtoken");

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

const generateEmailToken = (userId) => {
  // 👈 Add userId parameter
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    // 👈 Include userId
    expiresIn: "1d",
  });
};

module.exports = { generateToken, generateEmailToken };
