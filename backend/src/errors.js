/**
 * Application-level error with an HTTP status code.
 * Thrown by services and caught by the error handler middleware.
 */
class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}

module.exports = { AppError };
