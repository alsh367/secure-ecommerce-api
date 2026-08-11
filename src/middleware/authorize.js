const { logSecurityEvent } = require('../utils/securityLogger');

/**
 * requireRole('admin') / requireRole('admin', 'customer')
 * Must run after `authenticate`, since it relies on req.user.
 * Returns 403 (not 401) when the user is known but not allowed —
 * 401 is reserved for "who are you", 403 for "I know who you are and it's not enough".
 */
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      logSecurityEvent('AUTHZ_DENIED', {
        userId: req.user.id,
        ip: req.ip,
        detail: `role=${req.user.role} needed=${allowedRoles.join('|')} path=${req.originalUrl}`,
      });
      return res.status(403).json({ success: false, message: 'Insufficient permissions' });
    }

    return next();
  };
}

module.exports = requireRole;
