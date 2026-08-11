const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const orderService = require('../services/orderService');
const { logSecurityEvent } = require('../utils/securityLogger');

const create = asyncHandler(async (req, res) => {
  const { items } = req.body; // [{ product_id, quantity }]

  const productIds = items.map((i) => i.product_id);
  const products = await orderService.getProductsByIds(productIds);

  if (products.length !== new Set(productIds).size) {
    throw new AppError('One or more products do not exist or are unavailable', 400);
  }

  const priceById = new Map(products.map((p) => [p.id, Number(p.price)]));
  const stockById = new Map(products.map((p) => [p.id, p.stock_quantity]));

  for (const item of items) {
    if (stockById.get(item.product_id) < item.quantity) {
      throw new AppError(`Insufficient stock for product ${item.product_id}`, 400);
    }
  }

  const enrichedItems = items.map((i) => ({
    product_id: i.product_id,
    quantity: i.quantity,
    unit_price: priceById.get(i.product_id),
  }));

  const order = await orderService.createOrder(req.user.id, enrichedItems);
  res.status(201).json({ success: true, data: order });
});

const listMine = asyncHandler(async (req, res) => {
  const orders = await orderService.listForUser(req.user.id);
  res.status(200).json({ success: true, data: orders });
});

const listAll = asyncHandler(async (req, res) => {
  const orders = await orderService.listAll();
  res.status(200).json({ success: true, data: orders });
});

// GET /api/orders/:id
// Ownership check: a customer may only fetch their own order. An admin may
// fetch any order. Both cases return 404 (not 403) for a non-owned order to
// avoid confirming to an attacker that the order id exists (task 8).
const getOne = asyncHandler(async (req, res) => {
  const orderId = req.params.id;

  if (req.user.role === 'admin') {
    const order = await orderService.findByIdAsAdmin(orderId);
    if (!order) throw new AppError('Order not found', 404);
    return res.status(200).json({ success: true, data: order });
  }

  const order = await orderService.findByIdForUser(orderId, req.user.id);
  if (!order) {
    logSecurityEvent('IDOR_ATTEMPT', {
      userId: req.user.id,
      ip: req.ip,
      detail: `orderId=${orderId}`,
    });
    throw new AppError('Order not found', 404);
  }
  return res.status(200).json({ success: true, data: order });
});

module.exports = { create, listMine, listAll, getOne };
