const { z } = require('zod');

const idParamSchema = z.object({
  id: z.string().regex(/^\d+$/, 'id must be a positive integer').transform(Number),
});

// Only 'customer' and 'admin' are ever valid — anything else (e.g. 'superadmin')
// is rejected with a 400 by this schema before it reaches the database.
const updateRoleSchema = z.object({
  role: z.enum(['customer', 'admin'], { errorMap: () => ({ message: 'role must be customer or admin' }) }),
});

module.exports = { idParamSchema, updateRoleSchema };
