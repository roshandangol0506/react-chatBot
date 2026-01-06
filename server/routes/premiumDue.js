const express = require("express");
const { premiumController } = require("../controller/premiumDue");
const router = express.Router();

router.post("/viewpremiumdue", premiumController);

module.exports = router;
