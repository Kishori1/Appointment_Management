const { Pool } = require("pg");
const config = require("./env");

const pool = new Pool({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL pool error:", err.message);
});

const query = (text, params = []) => pool.query(text, params);

const testConnection = async () => {
  try {
    const client = await pool.connect();
    console.log(`Connected to PostgreSQL database "${config.db.database}"`);
    client.release();
    return true;
  } catch (err) {
    console.error("PostgreSQL connection error:", err.message);
    return false;
  }
};

module.exports = {
  pool,
  query,
  testConnection,
};
