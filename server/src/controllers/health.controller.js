'use strict';

const mongoose   = require('mongoose');
const env        = require('../config/env');
const { sendSuccess } = require('../utils/response');

/**
 * GET /api/health
 *
 * Health check endpoint for system monitoring.
 */
function getHealth(req, res) {
  const dbState = mongoose.connection.readyState;
  const dbStatusMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  return sendSuccess(res, {
    message: 'EduVerify API is running',
    data: {
      environment: env.NODE_ENV,
      database:    dbStatusMap[dbState] || 'unknown',
      timestamp:   new Date().toISOString(),
    },
  });
}

module.exports = { getHealth };
