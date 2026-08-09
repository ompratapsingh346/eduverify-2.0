'use strict';

// Ensure all models are registered for populate references
const models             = require('../models');
const User               = models.User;
const StudentProfile     = models.StudentProfile;
const FacultyProfile     = models.FacultyProfile;
const RefreshToken       = models.RefreshToken;
const AppError           = require('../utils/AppError');
const { comparePassword } = require('../utils/password');
const { generateAccessToken } = require('../utils/jwt');
const { generateSecureRefreshToken, hashRefreshToken } = require('../utils/refreshToken');

// Refresh token validity duration: 7 days
const REFRESH_TOKEN_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Authenticate user with email and password.
 * Returns access token, opaque refresh token, and safe user data.
 */
async function loginUser({ email, password }) {
  if (!email || typeof email !== 'string' || !email.trim()) {
    throw new AppError('Email is required', 400, 'MISSING_EMAIL');
  }

  if (!password || typeof password !== 'string') {
    throw new AppError('Password is required', 400, 'MISSING_PASSWORD');
  }

  // Find user by normalized email, explicitly including passwordHash
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');

  // Generic authentication error to prevent email/user enumeration
  if (!user) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  if (!user.isActive) {
    throw new AppError('User account is deactivated.', 401, 'ACCOUNT_INACTIVE');
  }

  // Verify password using bcrypt
  const isMatch = await comparePassword(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  // Generate tokens
  const accessToken  = generateAccessToken({ id: user._id, role: user.role });
  const rawRefreshToken = generateSecureRefreshToken();
  const tokenHash    = hashRefreshToken(rawRefreshToken);
  const expiresAt    = new Date(Date.now() + REFRESH_TOKEN_EXPIRY_MS);

  // Store hashed refresh token in database
  await RefreshToken.create({
    userId:    user._id,
    tokenHash,
    expiresAt,
  });

  const safeUser = {
    id:       user._id.toString(),
    name:     user.name,
    email:    user.email,
    role:     user.role,
    isActive: user.isActive,
  };

  return {
    accessToken,
    refreshToken: rawRefreshToken,
    user: safeUser,
  };
}

/**
 * Refresh tokens with Refresh Token Rotation.
 * Revokes old refresh token and issues a fresh token pair.
 */
async function refreshTokens({ refreshToken }) {
  if (!refreshToken || typeof refreshToken !== 'string') {
    throw new AppError('Refresh token is required', 400, 'MISSING_REFRESH_TOKEN');
  }

  const tokenHash = hashRefreshToken(refreshToken);
  const storedToken = await RefreshToken.findOne({ tokenHash });

  // If token doesn't exist or has already been revoked
  if (!storedToken || storedToken.revokedAt) {
    throw new AppError('Invalid or revoked refresh token.', 401, 'INVALID_REFRESH_TOKEN');
  }

  // Check if token has expired
  if (storedToken.expiresAt < new Date()) {
    throw new AppError('Refresh token has expired. Please log in again.', 401, 'REFRESH_TOKEN_EXPIRED');
  }

  // Revoke the used refresh token (Rotation)
  storedToken.revokedAt = new Date();
  await storedToken.save();

  // Verify user remains active
  const user = await User.findById(storedToken.userId);
  if (!user || !user.isActive) {
    throw new AppError('User account is deactivated or no longer exists.', 401, 'ACCOUNT_INACTIVE');
  }

  // Generate new token pair
  const newAccessToken   = generateAccessToken({ id: user._id, role: user.role });
  const newRawRefreshToken = generateSecureRefreshToken();
  const newHash          = hashRefreshToken(newRawRefreshToken);
  const expiresAt        = new Date(Date.now() + REFRESH_TOKEN_EXPIRY_MS);

  await RefreshToken.create({
    userId:    user._id,
    tokenHash: newHash,
    expiresAt,
  });

  const safeUser = {
    id:       user._id.toString(),
    name:     user.name,
    email:    user.email,
    role:     user.role,
    isActive: user.isActive,
  };

  return {
    accessToken: newAccessToken,
    refreshToken: newRawRefreshToken,
    user: safeUser,
  };
}

/**
 * Revoke a refresh token on logout.
 */
async function logoutUser({ refreshToken }) {
  if (refreshToken && typeof refreshToken === 'string') {
    const tokenHash = hashRefreshToken(refreshToken);
    await RefreshToken.updateOne(
      { tokenHash, revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );
  }
  return { message: 'Logged out successfully' };
}

/**
 * Fetch enriched user profile for /api/auth/me endpoint.
 */
async function getCurrentUser(userId) {
  const user = await User.findById(userId).select('-passwordHash');
  if (!user || !user.isActive) {
    throw new AppError('User account not found or deactivated.', 401, 'ACCOUNT_INACTIVE');
  }

  const safeData = {
    id:           user._id.toString(),
    name:         user.name,
    email:        user.email,
    role:         user.role,
    phone:        user.phone,
    profileImage: user.profileImage,
    isActive:     user.isActive,
    createdAt:    user.createdAt,
  };

  // Enrich profile based on role
  if (user.role === 'STUDENT') {
    const profile = await StudentProfile.findOne({ userId: user._id })
      .populate('departmentId', 'name code')
      .populate('courseId', 'name code');

    safeData.studentProfile = profile ? {
      enrollmentNumber: profile.enrollmentNumber,
      rollNumber:       profile.rollNumber,
      semester:         profile.semester,
      section:          profile.section,
      faceEnrolled:     profile.faceEnrolled,
      department:       profile.departmentId,
      course:           profile.courseId,
    } : null;
  } else if (user.role === 'FACULTY') {
    const profile = await FacultyProfile.findOne({ userId: user._id })
      .populate('departmentId', 'name code');

    safeData.facultyProfile = profile ? {
      employeeId:    profile.employeeId,
      designation:   profile.designation,
      officeRoom:    profile.officeRoom,
      qualification: profile.qualification,
      department:    profile.departmentId,
    } : null;
  }

  return safeData;
}

module.exports = {
  loginUser,
  refreshTokens,
  logoutUser,
  getCurrentUser,
};
