const Stripe = require('stripe');
const mysql = require('mysql2/promise');

// ✅ Use your real Stripe Secret Key
const stripe = Stripe('sk_test_51Ng76ASGj0lcS9yh5Ax6tHd1JMd7X4X1jDncLkwcRFTqRqaOBBDbbMKRyvk0dkJLp1ZSQQcy1QE6QQOVsVFLn75L00yYEaE6ew');

const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'kishori',
  database: 'appointment_db'
});

const PaymentController = {
  createPaymentIntent: async (req, res) => {
    const { amount, appointmentId } = req.body;

    try {
      if (!amount || typeof amount !== 'number') {
        return res.status(400).json({ error: "Invalid amount" });
      }

      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency: 'usd',
        metadata: { appointmentId }
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error) {
      console.error("Stripe Error:", error);
      res.status(500).json({ error: error.message });
    }
  },

  savePayment: async (req, res) => {
    const { userId, appointmentId, stripePaymentId, amount, status } = req.body;

    try {
      const [rows] = await db.query(
        `INSERT INTO payments (user_id, appointment_id, stripe_payment_id, amount, status) VALUES (?, ?, ?, ?, ?)`,
        [userId, appointmentId, stripePaymentId, amount / 100, status]
      );

      res.json({ success: true, id: rows.insertId });
    } catch (error) {
      console.error("MySQL Insert Error:", error);
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = PaymentController;
