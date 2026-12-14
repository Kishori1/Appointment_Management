const { query } = require("../config/database");

const Payment = {
  findByStripePaymentId: async (stripePaymentId) => {
    const { rows } = await query(
      "SELECT * FROM payments WHERE stripe_payment_id = $1 LIMIT 1",
      [stripePaymentId]
    );
    return rows[0] || null;
  },

  findByUserId: async (userId) => {
    const { rows } = await query(
      `SELECT p.id, p.user_id, p.appointment_id, p.stripe_payment_id, p.amount, p.status, p.created_at,
              a.doctor_name, TO_CHAR(a.date, 'YYYY-MM-DD') AS appointment_date, a.time AS appointment_time
       FROM payments p
       LEFT JOIN appointments a ON a.id = p.appointment_id
       WHERE p.user_id = $1
       ORDER BY p.created_at DESC`,
      [userId]
    );
    return rows;
  },

  upsert: async ({ userId, appointmentId, stripePaymentId, amountInCents, status }) => {
    const amountDollars = Number((amountInCents / 100).toFixed(2));
    const { rows } = await query(
      `INSERT INTO payments (user_id, appointment_id, stripe_payment_id, amount, status)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (stripe_payment_id)
       DO UPDATE SET status = EXCLUDED.status, amount = EXCLUDED.amount
       RETURNING *`,
      [userId, appointmentId, stripePaymentId, amountDollars, status]
    );
    return rows[0];
  },
};

module.exports = Payment;
