const pool = require('../config/database');

// SAFE_COLUMNS never includes password_hash — see task 5 / rule "no password
// or password_hash may ever be returned from any API response".
const SAFE_COLUMNS = 'id, name, email, role, created_at';

async function findByEmail(email) {
  // Includes password_hash ONLY for internal use during login — this row is
  // never sent back to the client (see authController.login).
  const { rows } = await pool.query(
    'SELECT id, name, email, password_hash, role FROM users WHERE email = $1',
    [email]
  );
  return rows[0] || null;
}

async function findById(id) {
  const { rows } = await pool.query(
    `SELECT ${SAFE_COLUMNS} FROM users WHERE id = $1`,
    [id]
  );
  return rows[0] || null;
}

async function createUser({ name, email, passwordHash, role = 'customer' }) {
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING ${SAFE_COLUMNS}`,
    [name, email, passwordHash, role]
  );
  return rows[0];
}

async function listUsers() {
  const { rows } = await pool.query(`SELECT ${SAFE_COLUMNS} FROM users ORDER BY id`);
  return rows;
}

async function updateRole(id, role) {
  const { rows } = await pool.query(
    `UPDATE users SET role = $1 WHERE id = $2 RETURNING ${SAFE_COLUMNS}`,
    [role, id]
  );
  return rows[0] || null;
}

module.exports = { findByEmail, findById, createUser, listUsers, updateRole };
