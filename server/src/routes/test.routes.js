'use strict';

const express      = require('express');
const router       = express.Router();
const authenticate = require('../middleware/authenticate');
const authorize    = require('../middleware/authorize');
const { sendSuccess } = require('../utils/response');

/**
 * ⚠️ TEMPORARY DEVELOPMENT TEST ROUTES
 * Used for verifying Authentication & Role-Based Access Control.
 */

// Student protected route
router.get('/student', authenticate, authorize('STUDENT'), (req, res) => {
  return sendSuccess(res, {
    message: 'Access granted to Student protected route',
    data:    { user: req.user },
  });
});

// Faculty protected route
router.get('/faculty', authenticate, authorize('FACULTY'), (req, res) => {
  return sendSuccess(res, {
    message: 'Access granted to Faculty protected route',
    data:    { user: req.user },
  });
});

// Admin protected route
router.get('/admin', authenticate, authorize('ADMIN'), (req, res) => {
  return sendSuccess(res, {
    message: 'Access granted to Admin protected route',
    data:    { user: req.user },
  });
});

module.exports = router;
