const { Pool } = require('pg');

// DATABASE_URL is loaded from process.env (populated from .env by dotenv in server.js).
// Never hard-code the connection string here.
if (!process.env.DATABASE_URL) {
  // Fail fast and loudly in logs, but never leak the expected value.
  // eslint-disable-next-line no-console
  console.error('Missing DATABASE_URL environment variable.');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: true }, // Neon requires SSL
});

pool.on('error', (err) => {
  // Log internally only; never expose to clients.
  // eslint-disable-next-line no-console
  console.error('Unexpected PostgreSQL pool error:', err.message);
});

module.exports = pool;
