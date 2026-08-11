const { z } = require('zod');

const idParamSchema = z.object({
  id: z.string().regex(/^\d+$/, 'id must be a positive integer').transform(Number),
});

const createProductSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(150),
  description: z.string().trim().max(1000).optional().default(''),
  price: z.number({ invalid_type_error: 'Price must be a number' }).positive('Price must be greater than zero'),
  stock_quantity: z
    .number({ invalid_type_error: 'stock_quantity must be a number' })
    .int('stock_quantity must be an integer')
    .nonnegative('stock_quantity cannot be negative'),
  category_id: z.number().int().positive().optional().nullable(),
});

const updateProductSchema = createProductSchema.partial();

module.exports = { idParamSchema, createProductSchema, updateProductSchema };
