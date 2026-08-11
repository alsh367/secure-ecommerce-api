const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const userService = require('../services/userService');
const { logSecurityEvent } = require('../utils/securityLogger');

// GET /api/users/:id
// A customer may only read their own record; an admin may read any record.
// Ownership is compared as req.user.id vs the :id param, never inferred
// from a client-supplied field (task 8).
const getOne = asyncHandler(async (req, res) => {
  const targetId = req.params.id;

  if (req.user.role !== 'admin' && req.user.id !== targetId) {
    logSecurityEvent('IDOR_ATTEMPT', {
      userId: req.user.id,
      ip: req.ip,
      detail: `targetUserId=${targetId}`,
    });
    // 404 instead of 403 so we don't confirm whether the user id exists.
    throw new AppError('User not found', 404);
  }

  const user = await userService.findById(targetId);
  if (!user) throw new AppError('User not found', 404);
  res.status(200).json({ success: true, data: user });
});

const listAll = asyncHandler(async (req, res) => {
  const users = await userService.listUsers();
  res.status(200).json({ success: true, data: users });
});

const updateRole = asyncHandler(async (req, res) => {
  const targetId = req.params.id;
  const { role } = req.body;

  const user = await userService.updateRole(targetId, role);
  if (!user) throw new AppError('User not found', 404);

  logSecurityEvent('ADMIN_ROLE_CHANGE', {
    userId: req.user.id,
    detail: `targetUserId=${targetId} newRole=${role}`,
  });

  res.status(200).json({ success: true, data: user });
});

module.exports = { getOne, listAll, updateRole };
