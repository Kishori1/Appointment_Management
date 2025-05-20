const cron = require("node-cron");
const sendEmailReminder = require("../services/emailService"); 
const db = require("../db"); 

// Schedule: Runs daily at 9 AM
// cron.schedule("* * * * *" ,() => {
  cron.schedule("0 9 * * *", () => { 

    console.log("Running daily appointment reminder job...");

    // Get tomorrow's date
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateString = tomorrow.toISOString().split("T")[0]; 

    console.log("Executing reminder query for:", dateString);

    
    const query = `
        SELECT email, name, date, time 
        FROM appointments 
        WHERE DATE(date) = CURDATE() + INTERVAL 1 DAY
    `;

    db.query(query, (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return;
        }

        
        if (results.length === 0) {
            console.log("No appointments found for reminders.");
            return;
        }

        console.log("Appointments found for reminders:", results);

       
        results.forEach((appt) => {
            sendEmailReminder(appt.email, appt.name, appt.date, appt.time);
        });

        console.log("Daily appointment reminders sent.");
    });
});

console.log("Cron job scheduled for daily reminders.");


















































// const cron = require("node-cron");
// const sendEmailReminder = require("../services/emailService");
// const db = require("../db");

// // Schedule: Runs daily at 9 AM
// cron.schedule("0 9 * * *", () => {
//     console.log("Running daily appointment reminder job...");

//     const tomorrow = new Date();
//     tomorrow.setDate(tomorrow.getDate() + 1);
//     const dateString = tomorrow.toISOString().split("T")[0];

//     db.query("SELECT * FROM appointments WHERE date = ?", [dateString], (err, results) => {
//         if (err) {
//             console.error("Database error:", err);
//             return;
//         }

//         results.forEach((appt) => {
//             sendEmailReminder(appt.email, appt.name, appt.date, appt.time);
//         });

//         console.log("Daily appointment reminders sent.");
//     });
// });
