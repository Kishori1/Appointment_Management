const { query } = require("../config/database");

const Faq = {
  findAll: async () => {
    const { rows } = await query("SELECT id, question, answer FROM faqs ORDER BY id ASC");
    return rows;
  },

  create: async (question, answer) => {
    const { rows } = await query(
      "INSERT INTO faqs (question, answer) VALUES ($1, $2) RETURNING id, question, answer",
      [question, answer]
    );
    return rows[0];
  },
};

module.exports = Faq;
