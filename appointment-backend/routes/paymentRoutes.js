const express = require("express");
const verifyToken = require("../middleware/verifyToken");
const paymentController = require("../controllers/paymentController");

const router = express.Router();

router.use(verifyToken);

router.post("/create-payment-intent", paymentController.createPaymentIntent);
router.post("/save-payment", paymentController.savePayment);
router.get("/history", paymentController.getPaymentHistory);

module.exports = router;
