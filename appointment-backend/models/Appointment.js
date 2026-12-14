const { query } = require("../config/database");

const buildFilterClauses = ({ date, status, name, userId, email, doctorId }) => {
  const conditions = [];
  const params = [];
  let idx = 1;

  if (userId != null) {
    conditions.push(`(user_id = $${idx} OR (user_id IS NULL AND LOWER(email) = LOWER($${idx + 1})))`);
    params.push(userId, email || "");
    idx += 2;
  }
  if (doctorId != null) {
    conditions.push(`doctor_id = $${idx}`);
    params.push(doctorId);
    idx += 1;
  }
  if (date) {
    conditions.push(`date = $${idx}::date`);
    params.push(date);
    idx += 1;
  }
  if (status) {
    conditions.push(`status = $${idx}`);
    params.push(status);
    idx += 1;
  }
  if (name) {
    conditions.push(`name ILIKE $${idx}`);
    params.push(`%${name}%`);
    idx += 1;
  }

  return {
    whereClause: conditions.length ? `WHERE ${conditions.join(" AND ")}` : "",
    params,
  };
};

const SELECT_FIELDS = `
  id, user_id, name, email, TO_CHAR(date, 'YYYY-MM-DD') AS date, time,
  doctor_id, doctor_name, status, reminder_sent, payment_status, amount,
  consultation_notes, prescription, created_at
`;

const Appointment = {
  findAll: async (filters = {}) => {
    const { whereClause, params } = buildFilterClauses(filters);
    let orderBy = "ORDER BY date DESC, time DESC";
    if (filters.sort === "recent") orderBy = "ORDER BY date DESC, time DESC";
    if (filters.sort === "alphabetical") orderBy = "ORDER BY name ASC";

    const { rows } = await query(
      `SELECT ${SELECT_FIELDS} FROM appointments ${whereClause} ${orderBy}`,
      params
    );
    return rows;
  },

  findById: async (id) => {
    const { rows } = await query(
      `SELECT ${SELECT_FIELDS} FROM appointments WHERE id = $1 LIMIT 1`,
      [id]
    );
    return rows[0] || null;
  },

  findActiveSlotConflict: async (doctorId, date, time, excludeId = null) => {
    if (!doctorId) return null;
    const params = [doctorId, date, time.slice(0, 5)];
    let excludeSql = "";
    if (excludeId) {
      excludeSql = "AND id != $4";
      params.push(excludeId);
    }

    const { rows } = await query(
      `SELECT id FROM appointments
       WHERE doctor_id = $1 AND date = $2::date AND LEFT(time, 5) = $3 AND status != 'Cancelled' ${excludeSql}
       LIMIT 1`,
      params
    );
    return rows[0] || null;
  },

  create: async ({ userId, name, email, date, time, doctorId, doctorName, amount = 2000 }) => {
    const { rows } = await query(
      `INSERT INTO appointments (user_id, name, email, date, time, doctor_id, doctor_name, status, payment_status, amount)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'Pending', 'unpaid', $8)
       RETURNING id`,
      [userId, name, email, date, time.slice(0, 5), doctorId || null, doctorName, amount]
    );
    return Appointment.findById(rows[0].id);
  },

  updateStatus: async (id, status) => {
    const result = await query("UPDATE appointments SET status = $1 WHERE id = $2", [status, id]);
    return result.rowCount > 0;
  },

  updateClinicalDetails: async (id, { status, consultationNotes, prescription }) => {
    const result = await query(
      `UPDATE appointments
       SET status = COALESCE($1, status),
           consultation_notes = COALESCE($2, consultation_notes),
           prescription = COALESCE($3, prescription)
       WHERE id = $4`,
      [status || null, consultationNotes ?? null, prescription ?? null, id]
    );
    return result.rowCount > 0 ? Appointment.findById(id) : null;
  },

  reschedule: async (id, date, time) => {
    const result = await query(
      "UPDATE appointments SET date = $1, time = $2, reminder_sent = FALSE WHERE id = $3 AND status != 'Cancelled'",
      [date, time.slice(0, 5), id]
    );
    return result.rowCount > 0;
  },

  cancel: async (id) => {
    const result = await query("UPDATE appointments SET status = 'Cancelled' WHERE id = $1", [id]);
    return result.rowCount > 0;
  },

  updatePaymentStatus: async (id, paymentStatus) => {
    const result = await query("UPDATE appointments SET payment_status = $1 WHERE id = $2", [
      paymentStatus,
      id,
    ]);
    return result.rowCount > 0;
  },

  findTomorrowPendingReminders: async () => {
    const { rows } = await query(
      `SELECT id, email, name, TO_CHAR(date, 'YYYY-MM-DD') AS date, time, doctor_name
       FROM appointments
       WHERE date = CURRENT_DATE + INTERVAL '1 day'
         AND reminder_sent = FALSE
         AND status != 'Cancelled'`
    );
    return rows;
  },

  markReminderSent: async (id) => {
    await query("UPDATE appointments SET reminder_sent = TRUE WHERE id = $1", [id]);
  },
};

module.exports = Appointment;
