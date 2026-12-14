const express = require("express");
const verifyToken = require("../middleware/verifyToken");
const requireRole = require("../middleware/requireRole");
const faqController = require("../controllers/faqController");

const router = express.Router();

router.post("/get-answer", faqController.getAnswer);
router.post("/add-faq", verifyToken, requireRole("admin"), faqController.addFAQ);

module.exports = router;
