const express = require('express');
const productController = require('../controllers/productController');
const authenticate = require('../middleware/authenticate');
const requireRole = require('../middleware/authorize');
const validate = require('../middleware/validate');
const {
  idParamSchema,
  createProductSchema,
  updateProductSchema,
} = require('../validators/productValidators');

const router = express.Router();

// Public browsing — anyone (even unauthenticated) can view active products.
router.get('/', productController.list);
router.get('/:id', validate(idParamSchema, 'params'), productController.getOne);

// Admin-only management.
router.post(
  '/',
  authenticate,
  requireRole('admin'),
  validate(createProductSchema),
  productController.create
);
router.patch(
  '/:id',
  authenticate,
  requireRole('admin'),
  validate(idParamSchema, 'params'),
  validate(updateProductSchema),
  productController.update
);
router.delete(
  '/:id',
  authenticate,
  requireRole('admin'),
  validate(idParamSchema, 'params'),
  productController.deactivate
);

module.exports = router;
