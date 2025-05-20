const db = require("../db");

exports.getUserProfile = (req, res) => {
  const userId = req.query.id;
  console.log("Received userId:", userId);

  if (!userId) {
    return res.status(400).json({ message: "User ID is required" });
  }

  const query = `
    SELECT 
      name, 
      email, 
      phone, 
      dob, 
      gender, 
      address 
    FROM users 
    WHERE id = ?
  `;

  db.execute(query, [userId], (err, results) => {
    if (err) {
      console.error("Error executing query:", err);
      return res.status(500).json({ message: "Database error" });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(results[0]);
  });
};


// PUT /api/user/profile
exports.updateUserProfile = (req, res) => {
  const userId = req.query.id;
  console.log("Received userId from query parameters:", userId);

  if (!userId) {
    return res.status(400).json({ message: "User ID is required" });
  }

  const { name, email, phone, dob, gender, address } = req.body;

  if (!name || !email || !phone || !dob || !gender || !address) {
    return res.status(400).json({ message: "All fields are required" });
  }

  // 🛠️ Fix: Format DOB to MySQL-friendly string
  const formattedDOB = new Date(dob).toISOString().split('T')[0]; // 'YYYY-MM-DD'

  const query = `
    UPDATE users SET 
      name = ?, 
      email = ?, 
      phone = ?, 
      dob = ?, 
      gender = ?, 
      address = ? 
    WHERE id = ?
  `;

  const params = [name, email, phone, formattedDOB, gender, address, userId];

  db.execute(query, params, (err, results) => {
    if (err) {
      console.error("Error executing update query:", err);
      return res.status(500).json({ message: "Database error" });
    }

    if (results.affectedRows === 0) {
      return res.status(404).json({ message: "User not found or no changes made" });
    }

    res.json({ message: "Profile updated successfully" });
  });
};

