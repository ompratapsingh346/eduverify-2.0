'use strict';

const User              = require('../models/User');
const { verifyAccessToken } = require('../utils/jwt');
const AppError          = require('../utils/AppError');

/**
 * Authentication Middleware.
 *
 * Verifies Bearer JWT access token in the Authorization header.
 * Attaches safe user object to req.user (id, email, name, role).
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
    }

    // Verify JWT token signature and expiration
    const decoded = verifyAccessToken(token);

    // Fetch user from DB to verify user exists and is active
    const user = await User.findById(decoded.sub).select('_id email name role isActive');
    if (!user) {
      throw new AppError('Invalid or expired access token', 401, 'INVALID_TOKEN');
    }

    if (!user.isActive) {
      throw new AppError('User account is deactivated.', 401, 'ACCOUNT_INACTIVE');
    }

    // Attach safe user identity to request object
    req.user = {
      id:       user._id.toString(),
      email:    user.email,
      name:     user.name,
      role:     user.role,
    };

    next();
  } catch (err) {
    next(err);
  }
}

module.exports = authenticate;
