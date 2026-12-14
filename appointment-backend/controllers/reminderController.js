const Appointment = require("../models/Appointment");
const sendEmailReminder = require("../services/emailService");
const { AppError, asyncHandler } = require("../middleware/errorHandler");
const { isPositiveInt } = require("../validators/validateRequest");

const sendReminder = asyncHandler(async (req, res) => {
  const { id } = req.body;
  if (!isPositiveInt(id)) {
    throw new AppError("Valid numeric appointment id is required", 400);
  }

  const appointment = await Appointment.findById(id);
  if (!appointment) {
    throw new AppError("Appointment not found", 404);
  }

  const sent = await sendEmailReminder(
    appointment.email,
    appointment.name,
    appointment.date,
    appointment.time,
    appointment.doctor_name
  );

  if (!sent) {
    throw new AppError("Email service is not configured or failed to send", 502);
  }

  await Appointment.markReminderSent(appointment.id);
  res.status(200).json({ message: "Reminder Email Sent Successfully!" });
});

module.exports = { sendReminder };
