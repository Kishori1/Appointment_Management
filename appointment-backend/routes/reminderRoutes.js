const express = require("express");
const verifyToken = require("../middleware/verifyToken");
const requireRole = require("../middleware/requireRole");
const { sendReminder } = require("../controllers/reminderController");

const router = express.Router();

router.post("/send-reminder", verifyToken, requireRole("admin"), sendReminder);

module.exports = router;
