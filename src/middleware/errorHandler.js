/**
 * Centralized error handler. Must be registered last, after all routes.
 * - In development: logs the full error (message + stack) to the server console only.
 * - In every environment: the client only ever receives a generic message and
 *   an appropriate status code — never a stack trace, SQL text, or file paths.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const status = err.statusCode && Number.isInteger(err.statusCode) ? err.statusCode : 500;

  if (process.env.NODE_ENV !== 'production') {
    // eslint-disable-next-line no-console
    console.error(`[ERROR] ${req.method} ${req.originalUrl} ->`, err.message);
    // eslint-disable-next-line no-console
    if (err.stack) console.error(err.stack);
  } else {
    // eslint-disable-next-line no-console
    console.error(`[ERROR] ${req.method} ${req.originalUrl} -> ${err.message}`);
  }

  const publicMessage = status < 500 && err.publicMessage
    ? err.publicMessage
    : status < 500
      ? err.message
      : 'Internal server error';

  res.status(status).json({ success: false, message: publicMessage });
}

module.exports = errorHandler;
