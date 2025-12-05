const cron = require("node-cron");
const { calculateProfits } = require("./profitCalculationService");

// Initialize all cron jobs
const initCronJobs = () => {
  console.log("Initializing cron jobs...");

  // Run every minute for testing (change to hourly in production)
  cron.schedule("*/10 * * * *", async () => {
    console.log("Running profit calculation cron job...");
    try {
      const processedCount = await calculateProfits();
      if (processedCount > 0) {
        console.log(` Successfully processed ${processedCount} investments`);
      }
    } catch (error) {
      console.error(" Cron job error:", error);
    }
  });

  // For production - run every hour:
  // cron.schedule('0 * * * *', async () => { ... });

  console.log(" Cron jobs initialized");
};

module.exports = { initCronJobs };
