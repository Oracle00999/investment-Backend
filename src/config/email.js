const nodemailer = require("nodemailer");

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const getFromAddress = () => {
  return {
    name: process.env.FROM_NAME,
    address: process.env.FROM_EMAIL,
  };
};
module.exports = { createTransporter, getFromAddress };
