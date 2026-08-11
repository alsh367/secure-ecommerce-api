const express = require('express');
const userController = require('../controllers/userController');
const authenticate = require('../middleware/authenticate');
const requireRole = require('../middleware/authorize');
const validate = require('../middleware/validate');
const { idParamSchema, updateRoleSchema } = require('../validators/userValidators');

const router = express.Router();

router.use(authenticate);

router.get('/', requireRole('admin'), userController.listAll);
router.get('/:id', validate(idParamSchema, 'params'), userController.getOne);
router.patch(
  '/:id/role',
  requireRole('admin'),
  validate(idParamSchema, 'params'),
  validate(updateRoleSchema),
  userController.updateRole
);

module.exports = router;
