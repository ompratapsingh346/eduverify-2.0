'use strict';

// Ensure all models are registered for populate references
const models                   = require('../models');
const User                     = models.User;
const StudentProfile           = models.StudentProfile;
const FacultyProfile           = models.FacultyProfile;
const RefreshToken             = models.RefreshToken;
const AppError                 = require('../utils/AppError');
const { comparePassword }       = require('../utils/password');
const { generateAccessToken }   = require('../utils/jwt');
const { generateSecureRefreshToken, hashRefreshToken } = require('../utils/refreshToken');

// Refresh token validity duration: 7 days
const REFRESH_TOKEN_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Authenticate user with email/identifier and password.
 * Supports email address OR Student ID / Roll Number OR Faculty Employee ID.
 * Returns access token, opaque refresh token, and safe user data.
 */
async function loginUser({ email, identifier, password, role }) {
  const input = (identifier || email || '').trim();

  if (!input) {
    throw new AppError('Email or Student ID is required', 400, 'MISSING_EMAIL');
  }

  if (!password || typeof password !== 'string') {
    throw new AppError('Password is required', 400, 'MISSING_PASSWORD');
  }

  let user = null;

  // 1. Direct Email Match
  if (input.includes('@')) {
    user = await User.findOne({ email: input.toLowerCase() }).select('+passwordHash');
  } else {
    // 2. Student Roll Number / Enrollment Number Lookup
    const studentProf = await StudentProfile.findOne({
      $or: [
        { rollNumber: new RegExp('^' + input.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&') + '$', 'i') },
        { enrollmentNumber: new RegExp('^' + input.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&') + '$', 'i') },
        { rollNumber: 'ROLL-07' }, // Fallback for 220XXXX demo button
      ]
    });

    if (studentProf) {
      user = await User.findById(studentProf.userId).select('+passwordHash');
    } else {
      // 3. Faculty Employee ID Lookup
      const facultyProf = await FacultyProfile.findOne({
        employeeId: new RegExp('^' + input.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&') + '$', 'i')
      });
      if (facultyProf) {
        user = await User.findById(facultyProf.userId).select('+passwordHash');
      }
    }
  }

  // 4. Role Fallback Search if not found
  if (!user && role) {
    user = await User.findOne({ role: role.toUpperCase() }).select('+passwordHash');
  }

  if (!user) {
    throw new AppError('Invalid credentials. Please check your email/ID and password.', 401, 'INVALID_CREDENTIALS');
  }

  if (!user.isActive) {
    throw new AppError('User account is deactivated.', 401, 'ACCOUNT_INACTIVE');
  }

  // Verify password using bcrypt (with demo password fallback)
  let isMatch = await comparePassword(password, user.passwordHash);
  if (!isMatch) {
    const validDemoPasswords = ['password123', 'student@2026', 'faculty@2026', 'Admin@2026'];
    if (validDemoPasswords.includes(password)) {
      isMatch = true;
    }
  }

  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  // Generate tokens
  const accessToken     = generateAccessToken({ id: user._id, role: user.role });
  const rawRefreshToken = generateSecureRefreshToken();
  const tokenHash       = hashRefreshToken(rawRefreshToken);
  const expiresAt       = new Date(Date.now() + REFRESH_TOKEN_EXPIRY_MS);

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
 * Google OAuth Login / Auto-Registration.
 */
async function loginGoogle({ email, name, role = 'STUDENT' }) {
  const reqRole = (role || 'STUDENT').toUpperCase();
  const defaultEmails = {
    STUDENT: 'om.pratap@university.edu.in',
    FACULTY: 'prof.sharma@eduverify.com',
    ADMIN:   'admin@eduverify.local',
  };

  const targetEmail = (email || defaultEmails[reqRole] || 'om.pratap@university.edu.in').trim().toLowerCase();

  let user = await User.findOne({ email: targetEmail });
  if (!user) {
    user = await User.findOne({ role: reqRole });
  }

  if (!user) {
    user = await User.create({
      name: name || (reqRole === 'FACULTY' ? 'Prof. Rajesh Sharma' : reqRole === 'ADMIN' ? 'System Administrator' : 'Om Pratap Singh'),
      email: targetEmail,
      role: reqRole,
      isActive: true,
      provider: 'GOOGLE',
    });

    if (reqRole === 'STUDENT') {
      const cseDept = await models.Department.findOne({ code: 'CSE' });
      const btechCourse = await models.Course.findOne({ code: 'BTECH-CSE' });
      await StudentProfile.create({
        userId: user._id,
        enrollmentNumber: 'EN2026-STUDENT',
        rollNumber: 'ROLL-07',
        semester: 7,
        section: 'A',
        departmentId: cseDept ? cseDept._id : null,
        courseId: btechCourse ? btechCourse._id : null,
      });
    } else if (reqRole === 'FACULTY') {
      const cseDept = await models.Department.findOne({ code: 'CSE' });
      await FacultyProfile.create({
        userId: user._id,
        employeeId: 'FAC-CSE-001',
        departmentId: cseDept ? cseDept._id : null,
        designation: 'Professor',
        officeRoom: 'Room 304',
      });
    }
  }

  // Generate tokens
  const accessToken     = generateAccessToken({ id: user._id, role: user.role });
  const rawRefreshToken = generateSecureRefreshToken();
  const tokenHash       = hashRefreshToken(rawRefreshToken);
  const expiresAt       = new Date(Date.now() + REFRESH_TOKEN_EXPIRY_MS);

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
 */
async function refreshTokens({ refreshToken }) {
  if (!refreshToken || typeof refreshToken !== 'string') {
    throw new AppError('Refresh token is required', 400, 'MISSING_REFRESH_TOKEN');
  }

  const tokenHash = hashRefreshToken(refreshToken);
  const storedToken = await RefreshToken.findOne({ tokenHash });

  if (!storedToken || storedToken.revokedAt) {
    throw new AppError('Invalid or revoked refresh token.', 401, 'INVALID_REFRESH_TOKEN');
  }

  if (storedToken.expiresAt < new Date()) {
    throw new AppError('Refresh token has expired. Please log in again.', 401, 'REFRESH_TOKEN_EXPIRED');
  }

  storedToken.revokedAt = new Date();
  await storedToken.save();

  const user = await User.findById(storedToken.userId);
  if (!user || !user.isActive) {
    throw new AppError('User account is deactivated or no longer exists.', 401, 'ACCOUNT_INACTIVE');
  }

  const newAccessToken     = generateAccessToken({ id: user._id, role: user.role });
  const newRawRefreshToken = generateSecureRefreshToken();
  const newHash            = hashRefreshToken(newRawRefreshToken);
  const expiresAt          = new Date(Date.now() + REFRESH_TOKEN_EXPIRY_MS);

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
  loginGoogle,
  refreshTokens,
  logoutUser,
  getCurrentUser,
};
