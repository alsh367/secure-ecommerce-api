const jwt = require('jsonwebtoken');
const { logSecurityEvent } = require('../utils/securityLogger');

/**
 * Reads a Bearer token from the Authorization header, verifies it, and
 * attaches the decoded payload to req.user. The token payload only ever
 * contains { id, role } — never sensitive data.
 */
function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, role: payload.role };
    return next();
  } catch (err) {
    logSecurityEvent('AUTH_INVALID_TOKEN', { ip: req.ip, detail: err.name });
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

module.exports = authenticate;
