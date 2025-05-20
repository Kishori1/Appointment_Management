const express = require('express');
const router = express.Router();
const faqController = require('../controllers/faqController');

router.post('/get-answer', faqController.getAnswer);
router.post('/add-faq', faqController.addFAQ);

module.exports = router;
