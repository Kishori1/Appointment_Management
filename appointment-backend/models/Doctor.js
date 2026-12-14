const { query } = require("../config/database");

const Doctor = {
  findAll: async () => {
    const { rows } = await query(
      "SELECT id, user_id, name, specialty, experience, consultation_fee, slot_duration_minutes FROM doctors ORDER BY id ASC"
    );
    return rows;
  },

  findById: async (id) => {
    const { rows } = await query(
      "SELECT id, user_id, name, specialty, experience, consultation_fee, slot_duration_minutes FROM doctors WHERE id = $1 LIMIT 1",
      [id]
    );
    return rows[0] || null;
  },

  findByUserId: async (userId) => {
    const { rows } = await query(
      "SELECT id, user_id, name, specialty, experience, consultation_fee, slot_duration_minutes FROM doctors WHERE user_id = $1 LIMIT 1",
      [userId]
    );
    return rows[0] || null;
  },

  findByName: async (name) => {
    const { rows } = await query(
      "SELECT id, user_id, name, specialty, experience, consultation_fee, slot_duration_minutes FROM doctors WHERE LOWER(name) = LOWER($1) LIMIT 1",
      [name]
    );
    return rows[0] || null;
  },

  create: async ({
    userId = null,
    name,
    specialty = "General Physician",
    experience = "5+ years",
    consultationFee = 2000,
    slotDurationMinutes = 30,
  }) => {
    const { rows } = await query(
      `INSERT INTO doctors (user_id, name, specialty, experience, consultation_fee, slot_duration_minutes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, user_id, name, specialty, experience, consultation_fee, slot_duration_minutes`,
      [userId, name, specialty, experience, consultationFee, slotDurationMinutes]
    );
    const created = rows[0];

    // Initialize default Mon-Sat weekly schedule for the new doctor
    for (let day = 0; day <= 6; day += 1) {
      await query(
        `INSERT INTO doctor_schedules (doctor_id, day_of_week, start_time, end_time, slot_duration_minutes, is_available)
         VALUES ($1, $2, '09:00', '17:00', $3, $4)
         ON CONFLICT (doctor_id, day_of_week) DO NOTHING`,
        [created.id, day, slotDurationMinutes, day >= 1 && day <= 6]
      );
    }

    return created;
  },

  getSchedules: async (doctorId) => {
    const { rows } = await query(
      `SELECT id, doctor_id, day_of_week, start_time, end_time, slot_duration_minutes, is_available
       FROM doctor_schedules
       WHERE doctor_id = $1
       ORDER BY day_of_week ASC`,
      [doctorId]
    );
    return rows;
  },

  getScheduleForDay: async (doctorId, dayOfWeek) => {
    const { rows } = await query(
      `SELECT id, doctor_id, day_of_week, start_time, end_time, slot_duration_minutes, is_available
       FROM doctor_schedules
       WHERE doctor_id = $1 AND day_of_week = $2
       LIMIT 1`,
      [doctorId, dayOfWeek]
    );
    return rows[0] || null;
  },

  upsertSchedules: async (doctorId, schedules) => {
    for (const item of schedules) {
      await query(
        `INSERT INTO doctor_schedules (doctor_id, day_of_week, start_time, end_time, slot_duration_minutes, is_available)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (doctor_id, day_of_week)
         DO UPDATE SET
           start_time = EXCLUDED.start_time,
           end_time = EXCLUDED.end_time,
           slot_duration_minutes = EXCLUDED.slot_duration_minutes,
           is_available = EXCLUDED.is_available`,
        [
          doctorId,
          item.day_of_week,
          item.start_time,
          item.end_time,
          item.slot_duration_minutes || 30,
          Boolean(item.is_available),
        ]
      );
    }
    return Doctor.getSchedules(doctorId);
  },

  getLeaves: async (doctorId) => {
    const { rows } = await query(
      `SELECT id, doctor_id, TO_CHAR(leave_date, 'YYYY-MM-DD') AS leave_date, reason
       FROM doctor_leaves
       WHERE doctor_id = $1
       ORDER BY leave_date ASC`,
      [doctorId]
    );
    return rows;
  },

  findLeaveByDate: async (doctorId, date) => {
    const { rows } = await query(
      `SELECT id, doctor_id, TO_CHAR(leave_date, 'YYYY-MM-DD') AS leave_date, reason
       FROM doctor_leaves
       WHERE doctor_id = $1 AND leave_date = $2::date
       LIMIT 1`,
      [doctorId, date]
    );
    return rows[0] || null;
  },

  addLeave: async (doctorId, leaveDate, reason = "") => {
    const { rows } = await query(
      `INSERT INTO doctor_leaves (doctor_id, leave_date, reason)
       VALUES ($1, $2::date, $3)
       ON CONFLICT (doctor_id, leave_date)
       DO UPDATE SET reason = EXCLUDED.reason
       RETURNING id, doctor_id, TO_CHAR(leave_date, 'YYYY-MM-DD') AS leave_date, reason`,
      [doctorId, leaveDate, reason]
    );
    return rows[0];
  },

  removeLeave: async (doctorId, leaveId) => {
    const result = await query(
      "DELETE FROM doctor_leaves WHERE id = $1 AND doctor_id = $2",
      [leaveId, doctorId]
    );
    return result.rowCount > 0;
  },

  getBookedTimesForDate: async (doctorId, date, excludeAppointmentId = null) => {
    const params = [doctorId, date];
    let excludeSql = "";
    if (excludeAppointmentId) {
      excludeSql = "AND id != $3";
      params.push(excludeAppointmentId);
    }
    const { rows } = await query(
      `SELECT time FROM appointments
       WHERE doctor_id = $1 AND date = $2::date AND status != 'Cancelled' ${excludeSql}`,
      params
    );
    return rows.map((r) => r.time.slice(0, 5));
  },
};

module.exports = Doctor;
