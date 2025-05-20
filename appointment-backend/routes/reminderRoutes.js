const express = require("express");
const { sendReminder } = require("../controllers/reminderController");
const router = express.Router();

router.post("/send-reminder", sendReminder);

module.exports = router;
