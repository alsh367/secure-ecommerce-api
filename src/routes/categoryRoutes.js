const express = require('express');
const categoryController = require('../controllers/categoryController');
const authenticate = require('../middleware/authenticate');
const requireRole = require('../middleware/authorize');
const validate = require('../middleware/validate');
const { idParamSchema } = require('../validators/productValidators');
const { createCategorySchema, updateCategorySchema } = require('../validators/categoryValidators');

const router = express.Router();

router.get('/', categoryController.list);
router.get('/:id', validate(idParamSchema, 'params'), categoryController.getOne);

router.post(
  '/',
  authenticate,
  requireRole('admin'),
  validate(createCategorySchema),
  categoryController.create
);
router.patch(
  '/:id',
  authenticate,
  requireRole('admin'),
  validate(idParamSchema, 'params'),
  validate(updateCategorySchema),
  categoryController.update
);
router.delete(
  '/:id',
  authenticate,
  requireRole('admin'),
  validate(idParamSchema, 'params'),
  categoryController.remove
);

module.exports = router;
