'use strict';

const crypto = require('crypto');

/**
 * Generate a cryptographically secure random opaque refresh token string.
 * @returns {string} 64-character hex string (256 bits of entropy)
 */
function generateSecureRefreshToken() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Hash an opaque refresh token using SHA-256 for secure database storage.
 * @param {string} token - Raw refresh token string
 * @returns {string} 64-character hex hash string
 */
function hashRefreshToken(token) {
  if (!token || typeof token !== 'string') {
    throw new Error('Refresh token must be a non-empty string');
  }
  return crypto.createHash('sha256').update(token).digest('hex');
}

module.exports = { generateSecureRefreshToken, hashRefreshToken };
