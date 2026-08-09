'use strict';

const AppError = require('../utils/AppError');

/**
 * Role-Based Authorization Middleware.
 *
 * Usage:
 *   authorize('ADMIN')
 *   authorize('FACULTY', 'ADMIN')
 *   authorize('STUDENT')
 *
 * Checks if req.user.role is included in allowedRoles.
 * Returns 403 FORBIDDEN if unauthorized.
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return next(new AppError('Authentication required', 401, 'AUTH_REQUIRED'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          'You do not have permission to access this resource.',
          403,
          'FORBIDDEN'
        )
      );
    }

    next();
  };
}

module.exports = authorize;
