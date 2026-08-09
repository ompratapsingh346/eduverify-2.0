'use strict';

const env      = require('../config/env');
const AppError = require('../utils/AppError');

/**
 * Global Express error handler.
 *
 * All errors thrown anywhere in the application bubble up here.
 * Format is always the standardised JSON envelope:
 *   { success: false, message, code }
 *
 * In development:  includes stack trace for debugging
 * In production:   never exposes stack, DB details, or secrets
 */
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  let { statusCode = 500, message, code = 'INTERNAL_ERROR' } = err;

  // ── Mongoose: Validation Error ──────────────────────────
  if (err.name === 'ValidationError') {
    statusCode = 400;
    code       = 'VALIDATION_ERROR';
    // Collect all validation messages into one string
    message    = Object.values(err.errors)
      .map(e => e.message)
      .join('. ');
  }

  // ── Mongoose: Cast Error (bad ObjectId format) ──────────
  if (err.name === 'CastError') {
    statusCode = 400;
    code       = 'INVALID_ID';
    message    = `Invalid value for field: ${err.path}`;
  }

  // ── MongoDB: Duplicate Key ───────────────────────────────
  if (err.code === 11000) {
    statusCode = 409;
    code       = 'DUPLICATE_KEY';
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `${field} already exists.`;
  }

  // ── JWT Errors (passthrough from utils/jwt.js) ───────────
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    code       = 'TOKEN_INVALID';
    message    = 'Invalid authentication token.';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    code       = 'TOKEN_EXPIRED';
    message    = 'Authentication token has expired.';
  }

  // ── Non-operational / Unknown errors ────────────────────
  if (!err.isOperational) {
    // Log full error so developers can investigate
    console.error('[ERROR] Unhandled exception:', err);
    // In production, mask the real message
    if (env.isProduction) {
      message = 'An unexpected error occurred. Please try again.';
      code    = 'INTERNAL_ERROR';
    }
  }

  const response = {
    success: false,
    message,
    code,
  };

  // Attach stack trace only in development
  if (env.isDevelopment && err.stack) {
    response.stack = err.stack;
  }

  return res.status(statusCode).json(response);
}

module.exports = errorHandler;
