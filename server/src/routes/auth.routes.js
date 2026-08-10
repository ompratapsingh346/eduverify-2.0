'use strict';

const express        = require('express');
const router         = express.Router();
const authController = require('../controllers/auth.controller');
const authenticate   = require('../middleware/authenticate');
const { authLimiter } = require('../middleware/rateLimiter');

// Public auth endpoints (protected by rate limiter)
router.post('/login',   authLimiter, authController.login);
router.post('/google',  authLimiter, authController.loginGoogle);
router.post('/refresh', authLimiter, authController.refresh);
router.post('/logout',  authController.logout);

// Protected endpoints
router.get('/me', authenticate, authController.me);

module.exports = router;
