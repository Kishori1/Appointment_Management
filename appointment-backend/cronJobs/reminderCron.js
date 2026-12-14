const cron = require("node-cron");
const sendEmailReminder = require("../services/emailService");
const Appointment = require("../models/Appointment");

let reminderTask = null;

const runDailyReminders = async () => {
  try {
    const appointments = await Appointment.findTomorrowPendingReminders();
    if (appointments.length === 0) {
      return;
    }

    for (const appt of appointments) {
      const sent = await sendEmailReminder(
        appt.email,
        appt.name,
        appt.date,
        appt.time,
        appt.doctor_name
      );
      if (sent) {
        await Appointment.markReminderSent(appt.id);
      }
    }
  } catch (err) {
    console.error("Daily reminder job failed:", err.message);
  }
};

const startReminderCron = () => {
  if (reminderTask) return reminderTask;

  // Runs daily at 9:00 AM server time
  reminderTask = cron.schedule("0 9 * * *", runDailyReminders);
  console.log("Cron job scheduled for daily appointment reminders (09:00).");
  return reminderTask;
};

const stopReminderCron = () => {
  if (reminderTask) {
    reminderTask.stop();
    reminderTask = null;
    console.log("Reminder cron job stopped.");
  }
};

module.exports = {
  startReminderCron,
  stopReminderCron,
  runDailyReminders,
};
