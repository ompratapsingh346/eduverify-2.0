'use strict';

const mongoose = require('mongoose');

/**
 * Validate whether a string or ObjectId object is a valid 24-character hexadecimal MongoDB ObjectId.
 * @param {string|mongoose.Types.ObjectId} id
 * @returns {boolean}
 */
function isValidObjectId(id) {
  if (!id) return false;
  const str = id.toString();
  return mongoose.Types.ObjectId.isValid(str) && /^[0-9a-fA-F]{24}$/.test(str);
}

module.exports = { isValidObjectId };
