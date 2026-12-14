/**
 * Phase 2 migration:
 * - Links doctors to user accounts (`doctors.user_id`)
 * - Adds `doctor_schedules` and `doctor_leaves` tables
 * - Adds `consultation_notes` and `prescription` to `appointments`
 * - Enforces conflict-free active booking via a partial unique index
 * - Seeds default Mon-Sat schedules for existing doctors
 */

const up = async (client) => {
  await client.query(`ALTER TABLE doctors ADD COLUMN IF NOT EXISTS user_id INTEGER NULL REFERENCES users(id) ON DELETE SET NULL`);
  await client.query(`ALTER TABLE doctors ADD COLUMN IF NOT EXISTS slot_duration_minutes INTEGER NOT NULL DEFAULT 30`);

  await client.query(`
    CREATE TABLE IF NOT EXISTS doctor_schedules (
      id SERIAL PRIMARY KEY,
      doctor_id INTEGER NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
      day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
      start_time VARCHAR(5) NOT NULL DEFAULT '09:00',
      end_time VARCHAR(5) NOT NULL DEFAULT '17:00',
      slot_duration_minutes INTEGER NOT NULL DEFAULT 30,
      is_available BOOLEAN NOT NULL DEFAULT TRUE,
      UNIQUE (doctor_id, day_of_week)
    )
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS doctor_leaves (
      id SERIAL PRIMARY KEY,
      doctor_id INTEGER NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
      leave_date DATE NOT NULL,
      reason VARCHAR(255) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (doctor_id, leave_date)
    )
  `);

  await client.query(`ALTER TABLE appointments ADD COLUMN IF NOT EXISTS consultation_notes TEXT NULL`);
  await client.query(`ALTER TABLE appointments ADD COLUMN IF NOT EXISTS prescription TEXT NULL`);

  // Prevent double-booking the same doctor at the same date + time for non-cancelled appointments
  await client.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_doctor_slot
    ON appointments (doctor_id, date, time)
    WHERE doctor_id IS NOT NULL AND status != 'Cancelled'
  `);

  // Seed default Mon-Sat (1..6) schedule for existing doctors without schedules
  const { rows: doctors } = await client.query("SELECT id, slot_duration_minutes FROM doctors");
  for (const doc of doctors) {
    const { rows: existing } = await client.query(
      "SELECT COUNT(*)::int AS count FROM doctor_schedules WHERE doctor_id = $1",
      [doc.id]
    );
    if (existing[0].count === 0) {
      for (let day = 0; day <= 6; day += 1) {
        const isAvailable = day >= 1 && day <= 6; // Mon-Sat available, Sun off
        await client.query(
          `INSERT INTO doctor_schedules (doctor_id, day_of_week, start_time, end_time, slot_duration_minutes, is_available)
           VALUES ($1, $2, '09:00', '17:00', $3, $4)
           ON CONFLICT (doctor_id, day_of_week) DO NOTHING`,
          [doc.id, day, doc.slot_duration_minutes || 30, isAvailable]
        );
      }
    }
  }
};

module.exports = {
  name: "002_doctor_scheduling",
  up,
};
