const db = require('../db');


// Get all doctors
const getDoctors = (req, res) => {
  db.query('SELECT name FROM doctors', (err, results) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch doctors' });
    res.json(results.map((doctor) => doctor.name));
  });
};


module.exports = { getDoctors };


