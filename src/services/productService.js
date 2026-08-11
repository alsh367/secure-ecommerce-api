const pool = require('../config/database');

async function listProducts({ search } = {}) {
  if (search) {
    // Parameterized ILIKE search — the user-supplied value is never concatenated
    // into the query string, it is always passed as a bound parameter.
    const { rows } = await pool.query(
      'SELECT * FROM products WHERE is_active = true AND name ILIKE $1 ORDER BY id',
      [`%${search}%`]
    );
    return rows;
  }
  const { rows } = await pool.query('SELECT * FROM products WHERE is_active = true ORDER BY id');
  return rows;
}

async function findById(id) {
  const { rows } = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
  return rows[0] || null;
}

async function createProduct({ name, description, price, stock_quantity, category_id }) {
  const { rows } = await pool.query(
    `INSERT INTO products (name, description, price, stock_quantity, category_id)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [name, description, price, stock_quantity, category_id ?? null]
  );
  return rows[0];
}

// `fields` keys always come from a Zod schema (createProductSchema/updateProductSchema),
// so they are restricted to a known, safe set of column names — never raw client keys.
async function updateProduct(id, fields) {
  const keys = Object.keys(fields);
  if (keys.length === 0) return findById(id);

  const setClause = keys.map((key, i) => `${key} = $${i + 1}`).join(', ');
  const values = keys.map((key) => fields[key]);

  const { rows } = await pool.query(
    `UPDATE products SET ${setClause} WHERE id = $${keys.length + 1} RETURNING *`,
    [...values, id]
  );
  return rows[0] || null;
}

async function deactivateProduct(id) {
  const { rows } = await pool.query(
    'UPDATE products SET is_active = false WHERE id = $1 RETURNING *',
    [id]
  );
  return rows[0] || null;
}

module.exports = { listProducts, findById, createProduct, updateProduct, deactivateProduct };
