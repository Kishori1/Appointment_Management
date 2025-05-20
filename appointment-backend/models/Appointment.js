const db = require("../db");

const Appointment = {
  createTable: () => {
    const query = `
      CREATE TABLE IF NOT EXISTS Appointments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        date DATETIME NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
      )
    `;
    db.query(query, (err, result) => {
      if (err) console.error("Error creating Appointments table:", err);
      else console.log("Appointments table is ready");
    });
  },

  addAppointment: (userId, date, status = "pending", callback) => {
    const query = `INSERT INTO Appointments (user_id, date, status) VALUES (?, ?, ?)`;
    db.query(query, [userId, date, status], (err, result) => {
      if (err) return callback(err, null);
      callback(null, result);
    });
  },

  getAppointmentsByUser: (userId, callback) => {
    const query = `SELECT * FROM Appointments WHERE user_id = ? ORDER BY date ASC`;
    db.query(query, [userId], (err, results) => {
      if (err) return callback(err, null);
      callback(null, results);
    });
  },

  cancelAppointment: (appointmentId, callback) => {
    const query = `DELETE FROM Appointments WHERE id = ?`;
    db.query(query, [appointmentId], (err, result) => {
      if (err) return callback(err, null);
      callback(null, result);
    });
  },
};

module.exports = Appointment;
