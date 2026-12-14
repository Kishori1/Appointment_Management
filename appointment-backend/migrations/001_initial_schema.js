/**
 * Non-destructive PostgreSQL initial schema & upgrade migration.
 * Creates missing tables and adds missing columns without dropping existing data.
 */

const up = async (client) => {
  await client.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'doctor', 'admin')),
      phone VARCHAR(30) NULL,
      dob DATE NULL,
      gender VARCHAR(30) NULL,
      address TEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await client.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(30) NULL`);
  await client.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS dob DATE NULL`);
  await client.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS gender VARCHAR(30) NULL`);
  await client.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS address TEXT NULL`);
  await client.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP`);

  await client.query(`
    CREATE TABLE IF NOT EXISTS doctors (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      specialty VARCHAR(255) NOT NULL DEFAULT 'General Physician',
      experience VARCHAR(255) NOT NULL DEFAULT '5+ years',
      consultation_fee INTEGER NOT NULL DEFAULT 2000,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await client.query(`ALTER TABLE doctors ADD COLUMN IF NOT EXISTS specialty VARCHAR(255) NOT NULL DEFAULT 'General Physician'`);
  await client.query(`ALTER TABLE doctors ADD COLUMN IF NOT EXISTS experience VARCHAR(255) NOT NULL DEFAULT '5+ years'`);
  await client.query(`ALTER TABLE doctors ADD COLUMN IF NOT EXISTS consultation_fee INTEGER NOT NULL DEFAULT 2000`);
  await client.query(`ALTER TABLE doctors ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP`);

  await client.query(`
    CREATE TABLE IF NOT EXISTS appointments (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      date DATE NOT NULL,
      time VARCHAR(20) NOT NULL,
      doctor_id INTEGER NULL REFERENCES doctors(id) ON DELETE SET NULL,
      doctor_name VARCHAR(255) NOT NULL DEFAULT '',
      status VARCHAR(50) NOT NULL DEFAULT 'Pending',
      reminder_sent BOOLEAN NOT NULL DEFAULT FALSE,
      payment_status VARCHAR(50) NOT NULL DEFAULT 'unpaid',
      amount INTEGER NOT NULL DEFAULT 2000,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await client.query(`ALTER TABLE appointments ADD COLUMN IF NOT EXISTS user_id INTEGER NULL`);
  await client.query(`ALTER TABLE appointments ADD COLUMN IF NOT EXISTS doctor_id INTEGER NULL`);
  await client.query(`ALTER TABLE appointments ADD COLUMN IF NOT EXISTS doctor_name VARCHAR(255) NOT NULL DEFAULT ''`);
  await client.query(`ALTER TABLE appointments ADD COLUMN IF NOT EXISTS status VARCHAR(50) NOT NULL DEFAULT 'Pending'`);
  await client.query(`ALTER TABLE appointments ADD COLUMN IF NOT EXISTS reminder_sent BOOLEAN NOT NULL DEFAULT FALSE`);
  await client.query(`ALTER TABLE appointments ADD COLUMN IF NOT EXISTS payment_status VARCHAR(50) NOT NULL DEFAULT 'unpaid'`);
  await client.query(`ALTER TABLE appointments ADD COLUMN IF NOT EXISTS amount INTEGER NOT NULL DEFAULT 2000`);
  await client.query(`ALTER TABLE appointments ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP`);

  await client.query(`
    CREATE TABLE IF NOT EXISTS payments (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      appointment_id INTEGER NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
      stripe_payment_id VARCHAR(255) NOT NULL UNIQUE,
      amount NUMERIC(10, 2) NOT NULL,
      status VARCHAR(50) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await client.query(`ALTER TABLE payments ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP`);

  await client.query(`
    CREATE TABLE IF NOT EXISTS faqs (
      id SERIAL PRIMARY KEY,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const { rows: doctorRows } = await client.query("SELECT COUNT(*)::int AS count FROM doctors");
  if (doctorRows[0].count === 0) {
    await client.query(
      `INSERT INTO doctors (name, specialty, experience, consultation_fee) VALUES
        ('Dr. John Doe', 'Cardiologist', '16 years - Heart Surgeon', 2500),
        ('Dr. Jane Smith', 'Neurologist', '12 years - Brain Specialist', 3000),
        ('Dr. Emily Johnson', 'Orthopedic', '10 years - Bone & Joint Specialist', 2000),
        ('Dr. Michael Brown', 'Dermatologist', '8 years - Skin Specialist', 1800)`
    );
    console.log("  Seeded default doctors");
  }

  const { rows: faqRows } = await client.query("SELECT COUNT(*)::int AS count FROM faqs");
  if (faqRows[0].count === 0) {
    await client.query(
      `INSERT INTO faqs (question, answer) VALUES
        ('How do I book an appointment?', 'Sign in to your account, go to Appointments, select a doctor, date, and time, then click Create Appointment.'),
        ('What is the cancellation policy?', 'Appointments can be cancelled at least 24 hours before the scheduled appointment date.'),
        ('How do I reschedule my appointment?', 'Open Upcoming Appointments on the Appointments page and click Reschedule next to your booking.'),
        ('How do I contact support?', 'You can reach support at support@healthcare.com or call +91-9876543210.')`
    );
    console.log("  Seeded default FAQs");
  }
};

module.exports = {
  name: "001_initial_schema",
  up,
};
