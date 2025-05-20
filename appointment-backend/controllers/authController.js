const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

const JWT_SECRET = 'your_jwt_secret_key';
const ADMIN_SECRET_KEY = "YOUR_SECRET_KEY";

const signup = (req, res) => {
  const { name, email, password, role, adminSecret } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: "All fields are required" });
  }

  if (!["admin", "user"].includes(role)) {
    return res.status(400).json({ error: "Invalid role selected" });
  }

  if (role === "admin" && adminSecret !== ADMIN_SECRET_KEY) {
    return res.status(403).json({ error: "Unauthorized to create an admin account" });
  }

  db.query("SELECT * FROM users WHERE email = ?", [email], (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    if (results.length > 0) return res.status(400).json({ error: "Email already exists" });

    bcrypt.hash(password, 10, (err, hashedPassword) => {
      if (err) return res.status(500).json({ error: "Failed to hash password" });

      db.query(
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
        [name, email, hashedPassword, role],
        (err, result) => {
          if (err) return res.status(500).json({ error: "Failed to create user" });

          res.status(201).json({ message: "User created successfully", role });
        }
      );
    });
  });
};

const signin = (req, res) => {
  const { email, password, role } = req.body;

  if (!email || !password || !role) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  db.query('SELECT * FROM users WHERE email = ?', [email], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });

    if (results.length === 0) return res.status(400).json({ error: 'User not found' });

    const user = results[0];

    if (user.role.toLowerCase() !== role.toLowerCase()) {
      return res.status(403).json({ error: `Unauthorized! You are registered as ${user.role}` });
    }

    bcrypt.compare(password, user.password, (err, isMatch) => {
      if (err) return res.status(500).json({ error: 'Error verifying password' });

      if (!isMatch) return res.status(400).json({ error: 'Invalid password' });

      const token = jwt.sign({ id: user.id, role: user.role, email: user.email}, JWT_SECRET, { expiresIn: '1h' });

      res.status(200).json({
        message: 'Sign-in successful!',
        token,
        id: user.id,
        role: user.role,
        name: user.name, // Send the user's name
        email: user.email, // Send the user's email
      });
    });
  });
};

module.exports = { signup, signin };
