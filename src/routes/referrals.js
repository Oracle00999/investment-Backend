const express = require("express");
const {
  getReferralStats,
  getReferredUsers,
} = require("../controllers/referralController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.get("/stats", getReferralStats);
router.get("/referred-users", getReferredUsers);

module.exports = router;
