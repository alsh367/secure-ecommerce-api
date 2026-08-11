const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const categoryService = require('../services/categoryService');
const { logSecurityEvent } = require('../utils/securityLogger');

const list = asyncHandler(async (req, res) => {
  const categories = await categoryService.listCategories();
  res.status(200).json({ success: true, data: categories });
});

const getOne = asyncHandler(async (req, res) => {
  const category = await categoryService.findById(req.params.id);
  if (!category) throw new AppError('Category not found', 404);
  res.status(200).json({ success: true, data: category });
});

const create = asyncHandler(async (req, res) => {
  const category = await categoryService.createCategory(req.body);
  logSecurityEvent('ADMIN_CATEGORY_CREATE', { userId: req.user.id, detail: `id=${category.id}` });
  res.status(201).json({ success: true, data: category });
});

const update = asyncHandler(async (req, res) => {
  const category = await categoryService.updateCategory(req.params.id, req.body);
  if (!category) throw new AppError('Category not found', 404);
  logSecurityEvent('ADMIN_CATEGORY_UPDATE', { userId: req.user.id, detail: `id=${category.id}` });
  res.status(200).json({ success: true, data: category });
});

const remove = asyncHandler(async (req, res) => {
  const deleted = await categoryService.deleteCategory(req.params.id);
  if (!deleted) throw new AppError('Category not found', 404);
  logSecurityEvent('ADMIN_CATEGORY_DELETE', { userId: req.user.id, detail: `id=${req.params.id}` });
  res.status(200).json({ success: true, message: 'Category deleted' });
});

module.exports = { list, getOne, create, update, remove };
