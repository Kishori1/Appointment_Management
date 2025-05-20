// appointmentController.js

const jwt = require('jsonwebtoken');
const db = require('../db');
const Appointment = require("../models/Appointment");
const User = require("../models/User");



const JWT_SECRET = 'your_jwt_secret_key'; 
const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.findAll({
        include: [{ model: User, attributes: ["name", "email"] }] 
    });

    res.status(200).json(appointments);
} catch (error) {
    console.error("Error fetching appointments:", error);
    res.status(500).json({ error: "Failed to fetch appointments" });
}
};

const updateAppointmentStatus = async (req, res) => {
  const { id } = req.params;
    const { status } = req.body;

    try {
        
        db.query("SELECT * FROM appointments WHERE id = ?", [id], (err, result) => {
            if (err) {
                console.error("🔥 Error finding appointment:", err);
                return res.status(500).json({ error: "Database error" });
            }

            if (result.length === 0) {
                return res.status(404).json({ error: "Appointment not found" });
            }

          
            db.query("UPDATE appointments SET status = ? WHERE id = ?", [status, id], (err, updateResult) => {
                if (err) {
                    console.error("🔥 Error updating appointment:", err);
                    return res.status(500).json({ error: "Failed to update appointment" });
                }
                console.log(`✅ Appointment ID: ${id} updated to Status: ${status}`);
                res.status(200).json({ message: "Appointment status updated successfully" });
            });
        });

    } catch (error) {
        console.error("🔥 Server Error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};


const getAppointments = (req, res) => {
  const { date, status, name, sort } = req.query;

  let query = 'SELECT * FROM appointments WHERE 1=1';
  const params = [];

  if (date) {
    query += ' AND date = ?';
    params.push(date);
  }
  if (status) {
    query += ' AND status = ?';
    params.push(status);
  }
  if (name) {
    query += ' AND name LIKE ?';
    params.push(`%${name}%`);
  }
  if (sort === 'recent') query += ' ORDER BY date DESC';
  if (sort === 'alphabetical') query += ' ORDER BY name ASC';

  db.query(query, params, (err, results) => {
    if (err) {
      console.error('Error fetching appointments:', err);
      return res.status(500).json({ error: 'Failed to fetch appointments' });
    }
    res.json(results);
  });
};


const createAppointment = (req, res) => {
  const { name, email, date, time, doctor_name } = req.body;
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(403).json({ error: 'Authentication required' });
  }

  const token = authHeader.split(' ')[1];

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      console.error('JWT verification failed:', err);
      return res.status(403).json({ error: 'Invalid or expired token' });
    }

    if (!doctor_name) {
      return res.status(400).json({ error: 'Doctor name is required' });
    }

    db.query(
      'INSERT INTO appointments (name, email, date, time, doctor_name) VALUES (?, ?, ?, ?, ?)',
      [name, email, date, time, doctor_name],
      (err, result) => {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ error: 'Failed to create appointment' });
        }
        res.status(201).json({ id: result.insertId, name, email, date, time, doctor_name });
      }
    );
  });
};


const rescheduleAppointment = (req, res) => {
  const { id } = req.params;
  const { date, time, email } = req.body;

 
  db.query('SELECT * FROM appointments WHERE id = ? AND email = ?', [id, email], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Failed to verify appointment' });
    }

    if (results.length === 0) {
      return res.status(403).json({ error: 'Unauthorized: Email does not match' });
    }

    
    db.query(
      'UPDATE appointments SET date = ?, time = ? WHERE id = ? AND status != "Cancelled"',
      [date, time, id],
      (updateErr, result) => {
        if (updateErr) {
          console.error('Error rescheduling appointment:', updateErr);
          return res.status(500).json({ error: 'Failed to reschedule' });
        }
        res.json({ message: 'Appointment rescheduled successfully' });
      }
    );
  });
};

const cancelAppointment = (req, res) => {
  const { id } = req.params;
  const { email } = req.body; 

  db.query('SELECT date, email FROM appointments WHERE id = ?', [id], (err, results) => {
    if (err || results.length === 0) {
      console.error('Appointment not found:', err);
      return res.status(404).json({ error: 'Appointment not found' });
    }

    const appointment = results[0];

    
    if (appointment.email !== email) {
      return res.status(403).json({ error: 'Unauthorized: Email does not match our records' });
    }

    const appointmentDate = new Date(appointment.date);
    const currentTime = new Date();
    const timeDiff = (appointmentDate - currentTime) / (1000 * 60 * 60); 

    if (timeDiff < 24) {
      return res.status(400).json({ error: 'Cancellations allowed only 24 hours before' });
    }

    db.query(
      'UPDATE appointments SET status = "Cancelled" WHERE id = ?',
      [id],
      (err, result) => {
        if (err) {
          console.error('Error cancelling appointment:', err);
          return res.status(500).json({ error: 'Failed to cancel appointment' });
        }
        res.json({ message: 'Appointment cancelled successfully' });
      }
    );
  });
};

module.exports = { 
  getAllAppointments,
  updateAppointmentStatus,
  getAppointments, 
  createAppointment, 
  rescheduleAppointment, 
  cancelAppointment 
};






// const jwt = require('jsonwebtoken');
// const db = require('../db');
// const Appointment = require("../models/Appointment");
// const User = require("../models/User");

// const JWT_SECRET = 'your_jwt_secret_key';

// const getAllAppointments = async (req, res) => {
//   try {
//     const appointments = await Appointment.findAll({
//       include: [{ model: User, attributes: ["name", "email"] }]
//     });

//     res.status(200).json(appointments);
//   } catch (error) {
//     console.error("Error fetching appointments:", error);
//     res.status(500).json({ error: "Failed to fetch appointments" });
//   }
// };

// const getAppointments = (req, res) => {
//   const { date, status, name, sort } = req.query;
//   let query = 'SELECT * FROM appointments WHERE 1=1';
//   const params = [];

//   if (date) {
//     query += ' AND date = ?';
//     params.push(date);
//   }
//   if (status) {
//     query += ' AND status = ?';
//     params.push(status);
//   }
//   if (name) {
//     query += ' AND name LIKE ?';
//     params.push(`%${name}%`);
//   }
//   if (sort === 'recent') query += ' ORDER BY date DESC';
//   if (sort === 'alphabetical') query += ' ORDER BY name ASC';

//   db.query(query, params, (err, results) => {
//     if (err) {
//       console.error('Error fetching appointments:', err);
//       return res.status(500).json({ error: 'Failed to fetch appointments' });
//     }
//     res.json(results);
//   });
// };

// // ✅ New function: Fetch appointments of the currently logged-in user
// const getUserAppointments = (req, res) => {
//   console.log("✅ getUserAppointments HIT");

//   const authHeader = req.headers['authorization'];
//   if (!authHeader || !authHeader.startsWith('Bearer ')) {
//     return res.status(403).json({ error: 'Authentication token missing or malformed' });
//   }

//   const token = authHeader.split(' ')[1];  // Extract the token from the header

//   jwt.verify(token, JWT_SECRET, (err, decoded) => {
//     if (err) {
//       return res.status(403).json({ error: 'Invalid or expired token' });
//     }

//     const email = decoded.email; // Email from decoded token
//     console.log('Decoded email:', decoded.email);

//     if (!email) {
//       return res.status(400).json({ error: 'Email not found in token' });
//     }

//     // Query to fetch appointments for the logged-in user by their email
//     db.query('SELECT * FROM appointments WHERE email = ?', [email], (err, results) => {
//       if (err) {
//         console.error('Error fetching user appointments:', err);
//         return res.status(500).json({ error: 'Failed to fetch appointments' });
//       }

//       console.log('User appointments:', results); // Log query results

//       if (results.length > 0) {
//         return res.json(results); // Send back appointments if found
//       } else {
//         return res.status(404).json({ message: 'No appointments found for this user' });
//       }
//     });
//   });
// };


// const createAppointment = (req, res) => {
//   const { name, email, date, time, doctor_name } = req.body;
//   const authHeader = req.headers['authorization'];

//   if (!authHeader || !authHeader.startsWith('Bearer ')) {
//     return res.status(403).json({ error: 'Authentication required' });
//   }

//   const token = authHeader.split(' ')[1];

//   jwt.verify(token, JWT_SECRET, (err, decoded) => {
//     if (err) {
//       return res.status(403).json({ error: 'Invalid or expired token' });
//     }

//     if (!doctor_name) {
//       return res.status(400).json({ error: 'Doctor name is required' });
//     }

//     db.query(
//       'INSERT INTO appointments (name, email, date, time, doctor_name) VALUES (?, ?, ?, ?, ?)',
//       [name, email, date, time, doctor_name],
//       (err, result) => {
//         if (err) {
//           return res.status(500).json({ error: 'Failed to create appointment' });
//         }
//         res.status(201).json({ id: result.insertId, name, email, date, time, doctor_name });
//       }
//     );
//   });
// };

// const updateAppointmentStatus = (req, res) => {
//   const { id } = req.params;
//   const { status } = req.body;

//   db.query("SELECT * FROM appointments WHERE id = ?", [id], (err, result) => {
//     if (err || result.length === 0) {
//       return res.status(404).json({ error: "Appointment not found" });
//     }

//     db.query("UPDATE appointments SET status = ? WHERE id = ?", [status, id], (err) => {
//       if (err) {
//         return res.status(500).json({ error: "Failed to update appointment" });
//       }
//       res.status(200).json({ message: "Appointment status updated successfully" });
//     });
//   });
// };

// const rescheduleAppointment = (req, res) => {
//   const { id } = req.params;
//   const { date, time, email } = req.body;

//   db.query('SELECT * FROM appointments WHERE id = ? AND email = ?', [id, email], (err, results) => {
//     if (err || results.length === 0) {
//       return res.status(403).json({ error: 'Unauthorized: Email does not match' });
//     }

//     db.query(
//       'UPDATE appointments SET date = ?, time = ? WHERE id = ? AND status != "Cancelled"',
//       [date, time, id],
//       (updateErr) => {
//         if (updateErr) {
//           return res.status(500).json({ error: 'Failed to reschedule' });
//         }
//         res.json({ message: 'Appointment rescheduled successfully' });
//       }
//     );
//   });
// };

// const cancelAppointment = (req, res) => {
//   const { id } = req.params;
//   const { email } = req.body;

//   db.query('SELECT date, email FROM appointments WHERE id = ?', [id], (err, results) => {
//     if (err || results.length === 0) {
//       return res.status(404).json({ error: 'Appointment not found' });
//     }

//     const appointment = results[0];

//     if (appointment.email !== email) {
//       return res.status(403).json({ error: 'Unauthorized: Email does not match our records' });
//     }

//     const appointmentDate = new Date(appointment.date);
//     const currentTime = new Date();
//     const timeDiff = (appointmentDate - currentTime) / (1000 * 60 * 60);

//     if (timeDiff < 24) {
//       return res.status(400).json({ error: 'Cancellations allowed only 24 hours before' });
//     }

//     db.query(
//       'UPDATE appointments SET status = "Cancelled" WHERE id = ?',
//       [id],
//       (err) => {
//         if (err) {
//           return res.status(500).json({ error: 'Failed to cancel appointment' });
//         }
//         res.json({ message: 'Appointment cancelled successfully' });
//       }
//     );
//   });
// };

// module.exports = {
//   getAllAppointments,
//   updateAppointmentStatus,
//   getAppointments,
//   getUserAppointments, // ✅ Added
//   createAppointment,
//   rescheduleAppointment,
//   cancelAppointment
// };
