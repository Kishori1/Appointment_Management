const db = require("../db");

const User = {
  createTable: () => {
    const query = `
      CREATE TABLE IF NOT EXISTS Users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;
    db.query(query, (err, result) => {
      if (err) console.error("Error creating Users table:", err);
      else console.log("Users table is ready");
    });
  },

  addUser: (name, callback) => {
    const query = `INSERT INTO users (username) VALUES (?)`;
    db.query(query, [name], (err, result) => {
      if (err) return callback(err, null);
      callback(null, result);
    });
  },

  getUserById: (id, callback) => {
    const query = `SELECT * FROM users WHERE id = ?`;
    db.query(query, [id], (err, result) => {
      if (err) return callback(err, null);
      callback(null, result[0]);
    });
  },
};

module.exports = User;
