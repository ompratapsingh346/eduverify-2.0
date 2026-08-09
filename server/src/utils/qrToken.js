'use strict';

const crypto = require('crypto');
const env    = require('../config/env');

/**
 * Generate a cryptographically secure random QR token (256-bit entropy).
 * @returns {string} 64-character hexadecimal string
 */
function generateQrToken() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Compute SHA-256 hash of raw QR token for safe database storage.
 * @param {string} rawToken
 * @returns {string} 64-character hexadecimal SHA-256 hash
 */
function hashQrToken(rawToken) {
  if (!rawToken || typeof rawToken !== 'string') return '';
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

/**
 * Verify raw QR token against stored SHA-256 hash using timing-safe comparison.
 * @param {string} rawToken
 * @param {string} storedHash
 * @returns {boolean}
 */
function verifyQrToken(rawToken, storedHash) {
  if (!rawToken || !storedHash) return false;
  const computedHash = hashQrToken(rawToken);
  
  if (computedHash.length !== storedHash.length) return false;
  
  try {
    return crypto.timingSafeEqual(Buffer.from(computedHash), Buffer.from(storedHash));
  } catch (e) {
    return false;
  }
}

/**
 * Calculate expiration timestamp for QR token.
 * @param {number} [ttlSeconds]
 * @returns {Date}
 */
function calculateQrExpiry(ttlSeconds = env.ATTENDANCE_QR_TTL_SECONDS) {
  return new Date(Date.now() + (ttlSeconds * 1000));
}

module.exports = {
  generateQrToken,
  hashQrToken,
  verifyQrToken,
  calculateQrExpiry,
};
