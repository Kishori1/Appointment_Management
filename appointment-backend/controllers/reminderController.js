const sendEmailReminder = require("../services/emailService");
const db = require("../db");

// Send Reminder Manually
const sendReminder = async (req, res) => {
  const { id } = req.body;

  db.query("SELECT * FROM appointments WHERE id = ?", [id], async (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    if (results.length === 0) return res.status(404).json({ error: "Appointment not found" });

    const appointment = results[0];
    try {
      await sendEmailReminder(appointment.email, appointment.name, appointment.date, appointment.time);
      res.status(200).json({ message: "Reminder Email Sent Successfully!" });
    } catch (error) {
      res.status(500).json({ error: "Error sending reminder email" });
    }
  });
};

module.exports = { sendReminder };
