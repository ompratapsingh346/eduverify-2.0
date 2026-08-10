'use strict';

const authService = require('../services/auth.service');
const { sendSuccess } = require('../utils/response');

/**
 * POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const result = await authService.loginUser(req.body);
    return sendSuccess(res, {
      message: 'Login successful',
      data:    result,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/google
 */
async function loginGoogle(req, res, next) {
  try {
    const result = await authService.loginGoogle(req.body);
    return sendSuccess(res, {
      message: 'Google login successful',
      data:    result,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/refresh
 */
async function refresh(req, res, next) {
  try {
    const result = await authService.refreshTokens(req.body);
    return sendSuccess(res, {
      message: 'Tokens refreshed successfully',
      data:    result,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/logout
 */
async function logout(req, res, next) {
  try {
    const result = await authService.logoutUser(req.body);
    return sendSuccess(res, {
      message: result.message,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/auth/me
 */
async function me(req, res, next) {
  try {
    const userData = await authService.getCurrentUser(req.user.id);
    return sendSuccess(res, {
      data: userData,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  login,
  loginGoogle,
  refresh,
  logout,
  me,
};
