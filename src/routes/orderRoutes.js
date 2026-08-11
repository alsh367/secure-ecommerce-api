const express = require('express');
const orderController = require('../controllers/orderController');
const authenticate = require('../middleware/authenticate');
const requireRole = require('../middleware/authorize');
const validate = require('../middleware/validate');
const { createOrderSchema } = require('../validators/orderValidators');
const { idParamSchema } = require('../validators/productValidators');

const router = express.Router();

router.use(authenticate); // every order route requires a logged-in user

router.post('/', validate(createOrderSchema), orderController.create);
router.get('/mine', orderController.listMine);
router.get('/', requireRole('admin'), orderController.listAll);
router.get('/:id', validate(idParamSchema, 'params'), orderController.getOne);

module.exports = router;
