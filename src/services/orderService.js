const pool = require('../config/database');

async function createOrder(userId, items, client = pool) {
  // items: [{ product_id, quantity, unit_price }]
  const total = items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);

  const { rows } = await client.query(
    'INSERT INTO orders (user_id, total_price) VALUES ($1, $2) RETURNING *',
    [userId, total]
  );
  const order = rows[0];

  for (const item of items) {
    await client.query(
      'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ($1, $2, $3, $4)',
      [order.id, item.product_id, item.quantity, item.unit_price]
    );
  }

  return order;
}

async function findByIdForUser(orderId, userId) {
  // Ownership is enforced in the query itself, not only in application code —
  // this is the primary IDOR defense for this resource (task 8).
  const { rows } = await pool.query(
    'SELECT * FROM orders WHERE id = $1 AND user_id = $2',
    [orderId, userId]
  );
  return rows[0] || null;
}

async function findByIdAsAdmin(orderId) {
  const { rows } = await pool.query('SELECT * FROM orders WHERE id = $1', [orderId]);
  return rows[0] || null;
}

async function listForUser(userId) {
  const { rows } = await pool.query(
    'SELECT * FROM orders WHERE user_id = $1 ORDER BY id DESC',
    [userId]
  );
  return rows;
}

async function listAll() {
  const { rows } = await pool.query('SELECT * FROM orders ORDER BY id DESC');
  return rows;
}

async function getProductsByIds(ids) {
  if (ids.length === 0) return [];
  const { rows } = await pool.query(
    'SELECT * FROM products WHERE id = ANY($1::int[]) AND is_active = true',
    [ids]
  );
  return rows;
}

module.exports = {
  createOrder,
  findByIdForUser,
  findByIdAsAdmin,
  listForUser,
  listAll,
  getProductsByIds,
  pool,
};
