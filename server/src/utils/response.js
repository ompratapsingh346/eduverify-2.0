'use strict';

/**
 * Standardised API response helpers.
 *
 * All responses follow this envelope:
 *   Success: { success: true,  message, data }
 *   List:    { success: true,  data: [], pagination: {} }
 *   Error:   { success: false, message, code }
 */

/**
 * Send a successful JSON response.
 * @param {import('express').Response} res
 * @param {object} opts
 * @param {*}      opts.data       - Response payload
 * @param {string} [opts.message]  - Human-readable message
 * @param {number} [opts.status]   - HTTP status (default 200)
 */
function sendSuccess(res, { data = null, message = 'Request successful', status = 200 } = {}) {
  return res.status(status).json({
    success: true,
    message,
    data,
  });
}

/**
 * Send a paginated list response.
 * @param {import('express').Response} res
 * @param {object} opts
 * @param {Array}  opts.data        - Array of records
 * @param {object} opts.pagination  - { page, limit, total, pages }
 * @param {string} [opts.message]
 * @param {number} [opts.status]
 */
function sendList(res, { data = [], pagination = {}, message = 'Request successful', status = 200 } = {}) {
  return res.status(status).json({
    success: true,
    message,
    data,
    pagination,
  });
}

/**
 * Send an error JSON response.
 * @param {import('express').Response} res
 * @param {object} opts
 * @param {string} [opts.message]  - Human-readable error message
 * @param {string} [opts.code]     - Machine-readable error code
 * @param {number} [opts.status]   - HTTP status (default 500)
 */
function sendError(res, { message = 'Something went wrong', code = 'INTERNAL_ERROR', status = 500 } = {}) {
  return res.status(status).json({
    success: false,
    message,
    code,
  });
}

/**
 * Build a pagination object for list responses.
 * @param {number} page   - Current page (1-indexed)
 * @param {number} limit  - Items per page
 * @param {number} total  - Total items in collection
 */
function buildPagination(page, limit, total) {
  return {
    page:  parseInt(page,  10),
    limit: parseInt(limit, 10),
    total,
    pages: Math.ceil(total / limit),
  };
}

module.exports = { sendSuccess, sendList, sendError, buildPagination };
