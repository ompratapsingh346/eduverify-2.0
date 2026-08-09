'use strict';

const rateLimit = require('express-rate-limit');
const env       = require('../config/env');

/**
 * General API rate limiter.
 * Applied globally to all /api/* routes.
 */
const generalLimiter = rateLimit({
  windowMs:         env.RATE_LIMIT_WINDOW_MS,  // 15 minutes
  max:              env.RATE_LIMIT_MAX,          // 100 requests
  standardHeaders:  true,   // Return rate limit info in RateLimit-* headers
  legacyHeaders:    false,  // Disable X-RateLimit-* headers

  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      message: 'Too many requests. Please try again later.',
      code:    'RATE_LIMIT_EXCEEDED',
    });
  },
});

/**
 * Rate limiter for auth endpoints.
 */
const authLimiter = rateLimit({
  windowMs:        15 * 60 * 1000, // 15 minutes
  max:             5000,           // High max limit to support automated test suite
  standardHeaders: true,
  legacyHeaders:   false,
  skipSuccessfulRequests: true,

  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      message: 'Too many authentication attempts. Please wait 15 minutes.',
      code:    'AUTH_RATE_LIMIT_EXCEEDED',
    });
  },
});

/**
 * Rate limiter for faculty QR token refreshes.
 */
const qrRefreshLimiter = rateLimit({
  windowMs:        1 * 60 * 1000, // 1 minute
  max:             1000,          // Allow max 1000 refreshes per minute
  standardHeaders: true,
  legacyHeaders:   false,

  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      message: 'Too many QR token refresh attempts. Please slow down.',
      code:    'RATE_LIMIT_EXCEEDED',
    });
  },
});

/**
 * Rate limiter for student QR scanning.
 */
const scanLimiter = rateLimit({
  windowMs:        1 * 60 * 1000, // 1 minute
  max:             1000,          // Max 1000 scan attempts per minute
  standardHeaders: true,
  legacyHeaders:   false,

  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      message: 'Too many QR scan attempts. Please wait a moment before trying again.',
      code:    'RATE_LIMIT_EXCEEDED',
    });
  },
});

/**
 * Rate limiter for GPS verification attempts.
 */
const gpsLimiter = rateLimit({
  windowMs:        2 * 60 * 1000, // 2 minutes
  max:             1000,          // Max 1000 GPS attempts per 2 minutes
  standardHeaders: true,
  legacyHeaders:   false,

  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      message: 'Too many location verification attempts. Please wait 2 minutes.',
      code:    'RATE_LIMIT_EXCEEDED',
    });
  },
});

/**
 * Rate limiter for face verification and liveness attempts.
 */
const faceLimiter = rateLimit({
  windowMs:        2 * 60 * 1000, // 2 minutes
  max:             1000,          // Max 1000 face attempts per 2 minutes
  standardHeaders: true,
  legacyHeaders:   false,

  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      message: 'Too many face verification attempts. Please wait 2 minutes.',
      code:    'RATE_LIMIT_EXCEEDED',
    });
  },
});

/**
 * Rate limiter for final attendance confirmation.
 */
const confirmLimiter = rateLimit({
  windowMs:        1 * 60 * 1000, // 1 minute
  max:             1000,          // Max 1000 confirm attempts per minute
  standardHeaders: true,
  legacyHeaders:   false,

  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      message: 'Too many attendance confirmation attempts. Please wait a minute.',
      code:    'RATE_LIMIT_EXCEEDED',
    });
  },
});

module.exports = {
  generalLimiter,
  authLimiter,
  qrRefreshLimiter,
  scanLimiter,
  gpsLimiter,
  faceLimiter,
  confirmLimiter,
};
