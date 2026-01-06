const express = require("express");
const {
  userLeadsController,
  getUserLeads,
} = require("../controller/userDetail");
const {
  userInterestController,
} = require("../controller/userIntrestController");

const router = express.Router();

router.post("/userLeads", userLeadsController);
router.get("/userLeads", getUserLeads);
router.post("/userInterest", userInterestController);

module.exports = router;
