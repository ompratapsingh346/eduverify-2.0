'use strict';

const jwt      = require('jsonwebtoken');
const env      = require('../config/env');
const AppError = require('./AppError');

/**
 * Generate a short-lived access token containing minimal identity information.
 * Payload format: { sub: userId, role: userRole }
 * @param {object} payload - { id, role }
 * @returns {string} Signed JWT access token
 */
function generateAccessToken({ id, role }) {
  return jwt.sign(
    { sub: id.toString(), role },
    env.JWT_ACCESS_SECRET,
    {
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
      issuer:    'eduverify-api',
    }
  );
}

/**
 * Verify an access token string.
 * @param {string} token - JWT access token string
 * @returns {object} Decoded payload { sub, role, iat, exp, iss }
 * @throws {AppError} 401 if invalid or expired
 */
function verifyAccessToken(token) {
  try {
    return jwt.verify(token, env.JWT_ACCESS_SECRET, { issuer: 'eduverify-api' });
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new AppError('Access token has expired. Please refresh.', 401, 'TOKEN_EXPIRED');
    }
    throw new AppError('Invalid or expired access token.', 401, 'INVALID_TOKEN');
  }
}

module.exports = { generateAccessToken, verifyAccessToken };
