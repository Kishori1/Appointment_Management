const nodemailer = require("nodemailer");

// Email Credentials Hardcoded
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "kb2526172001@gmail.com",     
    pass: "xqbr ldxe ishh tnwo",      
  },
});


const sendEmailReminder = async (email, name, date, time) => {
  try {
    const mailOptions = {
      from: "kb2526172001@gmail.com",   
      to: email,
      subject: "Appointment Reminder",
      text: `Hello ${name},\n\nThis is a reminder for your appointment on ${date} at ${time}.\n\nThank you!`,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Reminder email sent to ${email}`);
  } catch (error) {
    console.error("Error sending email:", error);
  }
};

module.exports = sendEmailReminder;
