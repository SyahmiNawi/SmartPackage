/**
 * Express error-handling middleware.
 * Catches AppError (known) and unexpected errors, returns clean JSON.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  if (statusCode === 500) {
    console.error('[Unhandled Error]', err);
  }

  res.status(statusCode).json({ error: message });
}

module.exports = { errorHandler };
