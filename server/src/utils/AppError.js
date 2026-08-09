'use strict';

/**
 * AppError — Custom application error class.
 *
 * Usage:
 *   throw new AppError('User not found', 404, 'USER_NOT_FOUND');
 *
 * The global error handler (errorHandler.js) detects isOperational=true
 * and returns a clean JSON response without leaking internals.
 */
class AppError extends Error {
  /**
   * @param {string} message     - Human-readable error message
   * @param {number} statusCode  - HTTP status code (default 500)
   * @param {string} code        - Machine-readable error code (default 'INTERNAL_ERROR')
   */
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR') {
    super(message);

    this.statusCode    = statusCode;
    this.code          = code;
    this.isOperational = true; // Flag: error we deliberately created

    // Capture stack trace, excluding the constructor from it
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
