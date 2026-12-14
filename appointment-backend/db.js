const { pool, query, testConnection } = require("./config/database");

module.exports = pool;
module.exports.pool = pool;
module.exports.query = query;
module.exports.testConnection = testConnection;
