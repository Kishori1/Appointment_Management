const Stripe = require("stripe");
const config = require("../config/env");
const Appointment = require("../models/Appointment");
const Payment = require("../models/Payment");
const { AppError, asyncHandler } = require("../middleware/errorHandler");
const { isPositiveInt } = require("../validators/validateRequest");

const getStripeClient = () => {
  if (!config.stripe.secretKey) {
    throw new AppError("Stripe is not configured on the server (missing STRIPE_SECRET_KEY)", 503);
  }
  return Stripe(config.stripe.secretKey);
};

const verifyAppointmentOwnership = (appointment, reqUser) => {
  if (reqUser.role === "admin") return;
  const ownsById = appointment.user_id != null && appointment.user_id === reqUser.id;
  const ownsByLegacyEmail =
    appointment.user_id == null &&
    appointment.email?.toLowerCase() === reqUser.email?.toLowerCase();

  if (!ownsById && !ownsByLegacyEmail) {
    throw new AppError("Forbidden: cannot pay for another user's appointment", 403);
  }
};

const createPaymentIntent = asyncHandler(async (req, res) => {
  const { appointmentId } = req.body;
  if (!isPositiveInt(appointmentId)) {
    throw new AppError("Valid numeric appointmentId is required", 400);
  }

  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) {
    throw new AppError("Appointment not found", 404);
  }

  verifyAppointmentOwnership(appointment, req.user);

  if (appointment.payment_status === "paid") {
    throw new AppError("This appointment is already paid", 400);
  }

  const amountInCents = Number(appointment.amount) > 0 ? Number(appointment.amount) : 2000;
  const stripe = getStripeClient();

  const paymentIntent = await stripe.paymentIntents.create({
    amount: amountInCents,
    currency: "usd",
    metadata: {
      appointmentId: String(appointment.id),
      userId: String(req.user.id),
    },
  });

  res.json({
    clientSecret: paymentIntent.client_secret,
    amount: amountInCents,
  });
});

const savePayment = asyncHandler(async (req, res) => {
  const { appointmentId, stripePaymentId } = req.body;
  if (!isPositiveInt(appointmentId) || !stripePaymentId) {
    throw new AppError("Valid numeric appointmentId and stripePaymentId are required", 400);
  }

  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) {
    throw new AppError("Appointment not found", 404);
  }

  verifyAppointmentOwnership(appointment, req.user);

  // Verify the PaymentIntent status directly with Stripe rather than trusting client payload
  const stripe = getStripeClient();
  const paymentIntent = await stripe.paymentIntents.retrieve(stripePaymentId);

  if (paymentIntent.metadata?.appointmentId !== String(appointment.id)) {
    throw new AppError("PaymentIntent does not match this appointment", 400);
  }

  if (paymentIntent.status !== "succeeded") {
    throw new AppError(`Payment not completed (status: ${paymentIntent.status})`, 400);
  }

  const saved = await Payment.upsert({
    userId: req.user.id,
    appointmentId: appointment.id,
    stripePaymentId: paymentIntent.id,
    amountInCents: paymentIntent.amount_received || paymentIntent.amount,
    status: paymentIntent.status,
  });

  await Appointment.updatePaymentStatus(appointment.id, "paid");

  res.json({ success: true, payment: saved });
});

const handleWebhook = async (req, res) => {
  if (!config.stripe.secretKey || !config.stripe.webhookSecret) {
    return res.status(503).json({ error: "Stripe webhook is not configured" });
  }

  const stripe = Stripe(config.stripe.secretKey);
  const sig = req.headers["stripe-signature"];

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, config.stripe.webhookSecret);
  } catch (err) {
    console.error("Stripe webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    if (event.type === "payment_intent.succeeded") {
      const intent = event.data.object;
      const appointmentId = Number(intent.metadata?.appointmentId);
      const userId = Number(intent.metadata?.userId);

      if (appointmentId && userId) {
        await Payment.upsert({
          userId,
          appointmentId,
          stripePaymentId: intent.id,
          amountInCents: intent.amount_received || intent.amount,
          status: intent.status,
        });
        await Appointment.updatePaymentStatus(appointmentId, "paid");
      }
    } else if (event.type === "payment_intent.payment_failed") {
      const intent = event.data.object;
      const appointmentId = Number(intent.metadata?.appointmentId);
      if (appointmentId) {
        await Appointment.updatePaymentStatus(appointmentId, "failed");
      }
    }

    return res.json({ received: true });
  } catch (err) {
    console.error("Stripe webhook processing error:", err);
    return res.status(500).json({ error: "Webhook processing failed" });
  }
};

const getPaymentHistory = asyncHandler(async (req, res) => {
  const payments = await Payment.findByUserId(req.user.id);
  res.json(payments);
});

module.exports = {
  createPaymentIntent,
  savePayment,
  handleWebhook,
  getPaymentHistory,
};
