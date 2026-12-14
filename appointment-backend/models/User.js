const { query } = require("../config/database");

const User = {
  findByEmail: async (email) => {
    const { rows } = await query(
      "SELECT id, name, email, password, role, phone, dob, gender, address FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1",
      [email]
    );
    return rows[0] || null;
  },

  findById: async (id) => {
    const { rows } = await query(
      "SELECT id, name, email, role, phone, dob, gender, address, created_at FROM users WHERE id = $1 LIMIT 1",
      [id]
    );
    return rows[0] || null;
  },

  findAllPublic: async () => {
    const { rows } = await query(
      "SELECT id, name, email, role, phone, dob, gender, address, created_at FROM users ORDER BY id DESC"
    );
    return rows;
  },

  create: async ({ name, email, password, role }) => {
    const { rows } = await query(
      "INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role",
      [name, email, password, role]
    );
    return rows[0];
  },

  updateProfile: async (id, { name, email, phone, dob, gender, address }) => {
    const result = await query(
      `UPDATE users
       SET name = $1, email = $2, phone = $3, dob = $4, gender = $5, address = $6
       WHERE id = $7`,
      [name, email, phone, dob, gender, address, id]
    );
    return result.rowCount > 0;
  },
};

module.exports = User;
