const { Client } = require("pg");
const config = require("../config/env");
const migration001 = require("./001_initial_schema");
const migration002 = require("./002_doctor_scheduling");

const migrations = [migration001, migration002];

const ensureDatabaseExists = async () => {
  const adminClient = new Client({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    database: "postgres",
  });

  await adminClient.connect();
  try {
    const { rows } = await adminClient.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [config.db.database]
    );
    if (rows.length === 0) {
      const safeDbName = config.db.database.replace(/[^a-zA-Z0-9_]/g, "");
      await adminClient.query(`CREATE DATABASE "${safeDbName}"`);
      console.log(`Created PostgreSQL database "${safeDbName}"`);
    }
  } finally {
    await adminClient.end();
  }
};

const runMigrations = async () => {
  await ensureDatabaseExists();

  const client = new Client({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    database: config.db.database,
  });

  await client.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    const { rows: appliedRows } = await client.query("SELECT name FROM schema_migrations");
    const applied = new Set(appliedRows.map((row) => row.name));

    for (const migration of migrations) {
      if (applied.has(migration.name)) {
        console.log(`Skipping already applied migration: ${migration.name}`);
        continue;
      }

      console.log(`Applying migration: ${migration.name}...`);
      await client.query("BEGIN");
      try {
        await migration.up(client);
        await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [migration.name]);
        await client.query("COMMIT");
        console.log(`Applied migration: ${migration.name}`);
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      }
    }

    console.log("All migrations completed.");
  } finally {
    await client.end();
  }
};

if (require.main === module) {
  runMigrations()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Migration failed:", err.message);
      process.exit(1);
    });
}

module.exports = runMigrations;
