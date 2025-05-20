// routes/paymentRoutes.js or in your main router
const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

router.post('/create-payment-intent', paymentController.createPaymentIntent);

module.exports = router;
