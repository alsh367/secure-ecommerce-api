const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const userService = require('../services/userService');
const { logSecurityEvent } = require('../utils/securityLogger');

const SALT_ROUNDS = 12;

function signToken(user) {
  // Payload only carries id + role — never email, name, or anything sensitive.
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );
}

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await userService.findByEmail(email);
  if (existing) {
    throw new AppError('An account with this email already exists', 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  // Role is always forced to 'customer' here — clients can never self-assign
  // 'admin' at registration (see task 3, "role غير مسموح" test).
  const user = await userService.createUser({ name, email, passwordHash, role: 'customer' });

  const token = signToken(user);
  res.status(201).json({ success: true, data: { user, token } });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await userService.findByEmail(email);
  const isValid = user ? await bcrypt.compare(password, user.password_hash) : false;

  if (!user || !isValid) {
    logSecurityEvent('LOGIN_FAILED', { ip: req.ip, detail: `email attempted` });
    throw new AppError('Invalid email or password', 401);
  }

  const token = signToken(user);
  // Strip password_hash before responding.
  const { password_hash, ...safeUser } = user;
  res.status(200).json({ success: true, data: { user: safeUser, token } });
});

const me = asyncHandler(async (req, res) => {
  const user = await userService.findById(req.user.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  res.status(200).json({ success: true, data: { user } });
});

module.exports = { register, login, me };
