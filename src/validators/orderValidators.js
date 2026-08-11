const { z } = require('zod');

const orderItemSchema = z.object({
  product_id: z.number().int().positive('product_id must be a positive integer'),
  quantity: z.number().int().positive('quantity must be a positive integer'),
});

const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1, 'Order must contain at least one item'),
});

const updateOrderStatusSchema = z.object({
  status: z.enum(['pending', 'paid', 'shipped', 'cancelled']),
});

module.exports = { createOrderSchema, updateOrderStatusSchema };
