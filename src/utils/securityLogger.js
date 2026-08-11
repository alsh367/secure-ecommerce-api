/**
 * Minimal security event logger.
 *
 * Rules (see SECURITY_REVIEW.md task 14):
 *  - Never log passwords, password_hash, full JWTs, or DATABASE_URL.
 *  - Always include a timestamp, an event type, and the user id when available.
 *  - Output is plain, readable text so it can be reviewed manually or piped
 *    into a log aggregator later.
 */

function logSecurityEvent(eventType, { userId = null, ip = null, detail = '' } = {}) {
  const entry = {
    time: new Date().toISOString(),
    event: eventType,
    userId,
    ip,
    detail,
  };
  // eslint-disable-next-line no-console
  console.log(`[SECURITY] ${JSON.stringify(entry)}`);
}

module.exports = { logSecurityEvent };
