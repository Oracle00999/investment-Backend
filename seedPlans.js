const mongoose = require("mongoose");
require("dotenv").config();

const InvestmentPlan = require("./src/models/InvestmentPlan");

const samplePlans = [
  {
    name: "Starter Plan",
    description: "Perfect for beginners with quick returns",
    roi: 10,
    duration: 24,
    durationUnit: "hours",
    minAmount: 50,
    maxAmount: 1000,
    isActive: true,
  },
  {
    name: "Premium Plan",
    description: "Higher returns for serious investors",
    roi: 25,
    duration: 72,
    durationUnit: "hours",
    minAmount: 500,
    maxAmount: 5000,
    isActive: true,
  },
  {
    name: "Weekly Plan",
    description: "Weekly investment with great returns",
    roi: 50,
    duration: 7,
    durationUnit: "days",
    minAmount: 1000,
    maxAmount: 10000,
    isActive: true,
  },
];

const seedPlans = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    await InvestmentPlan.deleteMany({});
    await InvestmentPlan.insertMany(samplePlans);

    console.log("Sample plans created successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding plans:", error);
    process.exit(1);
  }
};

seedPlans();
