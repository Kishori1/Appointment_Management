const nodemailer = require("nodemailer");
const config = require("../config/env");

let transporter = null;

const getTransporter = () => {
  if (!config.email.user || !config.email.pass) {
    return null;
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: config.email.user,
        pass: config.email.pass,
      },
    });
  }

  return transporter;
};

const sendEmailReminder = async (email, name, date, time, doctorName = "") => {
  const mailer = getTransporter();
  if (!mailer) {
    console.warn("Skipping email reminder: EMAIL_USER / EMAIL_PASS not configured.");
    return false;
  }

  const doctorLine = doctorName ? ` with ${doctorName}` : "";
  const mailOptions = {
    from: config.email.user,
    to: email,
    subject: "Appointment Reminder",
    text: `Hello ${name},\n\nThis is a reminder for your appointment${doctorLine} on ${date} at ${time}.\n\nThank you!`,
  };

  try {
    await mailer.sendMail(mailOptions);
    console.log(`Reminder email sent to ${email}`);
    return true;
  } catch (error) {
    console.error("Error sending reminder email:", error.message);
    return false;
  }
};

module.exports = sendEmailReminder;
