const db = require('../db');  // Make sure you import the correct db connection

// Get all users (Admin)
exports.getAllUsers = (req, res) => {
  const query = 'SELECT id, name, email, phone, address FROM users';
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching users:', err);
      return res.status(500).json({ error: 'Failed to fetch users' });
    }
    res.json(results);
  });
};
