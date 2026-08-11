const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const productService = require('../services/productService');
const { logSecurityEvent } = require('../utils/securityLogger');

const list = asyncHandler(async (req, res) => {
  // req.query.search is a plain string forwarded to a parameterized query —
  // never interpolated into SQL text (see task 4).
  const search = typeof req.query.search === 'string' ? req.query.search.slice(0, 200) : undefined;
  const products = await productService.listProducts({ search });
  res.status(200).json({ success: true, data: products });
});

const getOne = asyncHandler(async (req, res) => {
  const product = await productService.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404);
  res.status(200).json({ success: true, data: product });
});

const create = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body);
  logSecurityEvent('ADMIN_PRODUCT_CREATE', { userId: req.user.id, detail: `id=${product.id}` });
  res.status(201).json({ success: true, data: product });
});

const update = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body);
  if (!product) throw new AppError('Product not found', 404);
  logSecurityEvent('ADMIN_PRODUCT_UPDATE', { userId: req.user.id, detail: `id=${product.id}` });
  res.status(200).json({ success: true, data: product });
});

const deactivate = asyncHandler(async (req, res) => {
  const product = await productService.deactivateProduct(req.params.id);
  if (!product) throw new AppError('Product not found', 404);
  logSecurityEvent('ADMIN_PRODUCT_DEACTIVATE', { userId: req.user.id, detail: `id=${product.id}` });
  res.status(200).json({ success: true, data: product });
});

module.exports = { list, getOne, create, update, deactivate };
