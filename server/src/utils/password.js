'use strict';

const bcrypt   = require('bcrypt');
const AppError = require('./AppError');

const SALT_ROUNDS = 12; // bcrypt cost factor — 12 is strong without being unusably slow

/**
 * Hash a plain-text password.
 * @param {string} plainPassword
 * @returns {Promise<string>} bcrypt hash
 */
async function hashPassword(plainPassword) {
  if (!plainPassword || typeof plainPassword !== 'string') {
    throw new AppError('Password must be a non-empty string.', 400, 'INVALID_PASSWORD');
  }
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
}

/**
 * Compare a plain-text password against a stored hash.
 * @param {string} plainPassword
 * @param {string} hash          - Stored bcrypt hash
 * @returns {Promise<boolean>}   - true if match, false otherwise
 *
 * IMPORTANT: Never throw on mismatch — return false.
 * This prevents timing-based user enumeration.
 */
async function comparePassword(plainPassword, hash) {
  if (!plainPassword || !hash) return false;
  return bcrypt.compare(plainPassword, hash);
}

module.exports = { hashPassword, comparePassword };
