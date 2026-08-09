'use strict';

const models = require('../models');
const {
  AttendanceVerification, AttendanceSession, StudentProfile, Enrollment, User
} = models;

const env                 = require('../config/env');
const AppError            = require('../utils/AppError');
const { isValidObjectId } = require('../utils/objectId');
const { logAudit }        = require('../utils/auditLogger');
const faceProvider        = require('./faceProvider');

const CHALLENGES = ['BLINK', 'TURN_LEFT', 'TURN_RIGHT', 'SMILE'];

/**
 * Issue Liveness Challenge to Student
 */
async function issueLivenessChallenge({ verificationId }, studentUserId, req) {
  if (!verificationId || !isValidObjectId(verificationId)) {
    throw new AppError('Valid verification ID is required', 400, 'INVALID_ID');
  }

  // 1. Find Verification Record
  const verification = await AttendanceVerification.findOne({
    _id: verificationId,
    studentId: studentUserId,
  });

  if (!verification) {
    throw new AppError('Verification record not found', 404, 'VERIFICATION_NOT_FOUND');
  }

  // 2. State Machine Check
  if (verification.status !== 'GPS_VERIFIED') {
    if (verification.status === 'QR_VERIFIED') {
      throw new AppError('Location verification (GPS) must be completed prior to face verification', 400, 'GPS_VERIFICATION_REQUIRED');
    }
    throw new AppError('Invalid verification state for face challenge', 400, 'INVALID_VERIFICATION_STATE');
  }

  // 3. Expiration Check
  if (new Date() > new Date(verification.expiresAt)) {
    verification.status = 'EXPIRED';
    await verification.save();
    throw new AppError('Verification session has expired. Please scan the QR code again.', 409, 'VERIFICATION_EXPIRED');
  }

  // 4. Session Active Check
  const session = await AttendanceSession.findById(verification.sessionId);
  if (!session || session.status !== 'ACTIVE') {
    throw new AppError('Attendance session is no longer active', 409, 'SESSION_NOT_ACTIVE');
  }

  // 5. Student Profile & Face Enrollment Check
  const profile = await StudentProfile.findOne({ userId: studentUserId });
  if (!profile || profile.faceEnrolled !== true) {
    throw new AppError('Face verification is not enrolled for this student.', 409, 'FACE_NOT_ENROLLED');
  }

  // Select Random Challenge
  const randomChallenge = CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)];
  const now = new Date();
  const expiresAt = new Date(now.getTime() + env.FACE_LIVENESS_TTL_SECONDS * 1000);

  verification.livenessChallenge          = randomChallenge;
  verification.livenessChallengeIssuedAt  = now;
  verification.livenessChallengeExpiresAt = expiresAt;
  await verification.save();

  await logAudit({
    userId: studentUserId,
    action: 'FACE_CHALLENGE_ISSUED',
    targetModel: 'AttendanceVerification',
    targetId: verification._id,
    details: `Issued liveness challenge ${randomChallenge}`,
    req,
  });

  return {
    verificationId: verification._id,
    challenge: randomChallenge,
    expiresAt,
  };
}

/**
 * Verify Face Biometrics & Liveness
 */
async function verifyFace({ verificationId, faceData, livenessData }, studentUserId, req) {
  if (!verificationId || !isValidObjectId(verificationId)) {
    throw new AppError('Valid verification ID is required', 400, 'INVALID_ID');
  }

  // 1. Find Verification Record
  const verification = await AttendanceVerification.findOne({
    _id: verificationId,
    studentId: studentUserId,
  });

  if (!verification) {
    throw new AppError('Verification record not found', 404, 'VERIFICATION_NOT_FOUND');
  }

  // 2. State Machine Check
  if (verification.status !== 'GPS_VERIFIED') {
    if (verification.status === 'QR_VERIFIED') {
      throw new AppError('Location verification (GPS) must be completed prior to face verification', 400, 'GPS_VERIFICATION_REQUIRED');
    }
    throw new AppError('Invalid verification state for face verification', 400, 'INVALID_VERIFICATION_STATE');
  }

  // 3. Expiration Check
  if (new Date() > new Date(verification.expiresAt)) {
    verification.status = 'EXPIRED';
    await verification.save();
    throw new AppError('Verification session has expired. Please scan the QR code again.', 409, 'VERIFICATION_EXPIRED');
  }

  // 4. Max Attempts Guard
  if (verification.faceAttempts >= env.FACE_MAX_ATTEMPTS) {
    verification.status = 'FAILED';
    await verification.save();
    await logAudit({
      userId: studentUserId,
      action: 'FACE_VERIFICATION_LOCKED',
      targetModel: 'AttendanceVerification',
      targetId: verification._id,
      details: 'Maximum face verification attempts exceeded',
      req,
    });
    throw new AppError('Maximum face verification attempts exceeded. Please scan the QR code to restart.', 409, 'FACE_VERIFICATION_LOCKED');
  }

  // 5. Session Active Check
  const session = await AttendanceSession.findById(verification.sessionId);
  if (!session || session.status !== 'ACTIVE') {
    throw new AppError('Attendance session is no longer active', 409, 'SESSION_NOT_ACTIVE');
  }

  // 6. Liveness Challenge Expiration Check
  if (!verification.livenessChallenge || !verification.livenessChallengeExpiresAt) {
    throw new AppError('No active liveness challenge found. Please request a challenge first.', 400, 'CHALLENGE_REQUIRED');
  }

  if (new Date() > new Date(verification.livenessChallengeExpiresAt)) {
    verification.faceAttempts += 1;
    await verification.save();
    throw new AppError('Liveness challenge has expired. Please request a new challenge.', 409, 'LIVENESS_CHALLENGE_EXPIRED');
  }

  // 7. Student Face Template Lookup
  const profile = await StudentProfile.findOne({ userId: studentUserId }).select('+faceEmbedding');
  if (!profile || profile.faceEnrolled !== true) {
    verification.faceAttempts += 1;
    await verification.save();
    throw new AppError('Face verification is not enrolled for this student.', 409, 'FACE_NOT_ENROLLED');
  }

  // 8. Face Detection & Quality Analysis
  let faceAnalysis;
  try {
    faceAnalysis = faceProvider.detectAndAnalyzeFace(faceData);
  } catch (err) {
    verification.faceAttempts += 1;
    await verification.save();
    await logAudit({
      userId: studentUserId,
      action: 'FACE_VERIFICATION_FAILED',
      targetModel: 'AttendanceVerification',
      targetId: verification._id,
      details: `Face quality/detection check failed: ${err.message}`,
      req,
    });
    throw err;
  }

  // 9. Biometric Face Comparison
  const comparison = faceProvider.compareFaces(profile.faceEmbedding, faceAnalysis.descriptor);
  if (!comparison.isMatch) {
    verification.faceAttempts += 1;
    if (verification.faceAttempts >= env.FACE_MAX_ATTEMPTS) {
      verification.status = 'FAILED';
    }
    await verification.save();

    await logAudit({
      userId: studentUserId,
      action: 'FACE_VERIFICATION_FAILED',
      targetModel: 'AttendanceVerification',
      targetId: verification._id,
      details: `Face biometric match failed (distance ${comparison.distance} > threshold ${comparison.threshold})`,
      req,
    });
    throw new AppError('Face verification failed. Face does not match enrolled record.', 400, 'FACE_NOT_MATCHED');
  }

  // 10. Liveness Challenge Verification
  const livenessPassed = faceProvider.verifyLiveness(livenessData, verification.livenessChallenge);
  if (!livenessPassed) {
    verification.faceAttempts += 1;
    if (verification.faceAttempts >= env.FACE_MAX_ATTEMPTS) {
      verification.status = 'FAILED';
    }
    await verification.save();

    await logAudit({
      userId: studentUserId,
      action: 'LIVENESS_FAILED',
      targetModel: 'AttendanceVerification',
      targetId: verification._id,
      details: `Liveness challenge check failed for expected challenge ${verification.livenessChallenge}`,
      req,
    });
    throw new AppError('Liveness verification failed. Please follow the challenge instruction.', 400, 'LIVENESS_FAILED');
  }

  // 11. Pipeline State Transition to FACE_VERIFIED
  verification.faceVerified       = true;
  verification.faceVerifiedAt     = new Date();
  verification.livenessVerified   = true;
  verification.livenessVerifiedAt = new Date();
  verification.status             = 'FACE_VERIFIED';
  await verification.save();

  await logAudit({
    userId: studentUserId,
    action: 'FACE_VERIFICATION_SUCCESS',
    targetModel: 'AttendanceVerification',
    targetId: verification._id,
    details: 'Face verification and liveness challenge passed successfully',
    req,
  });

  await logAudit({
    userId: studentUserId,
    action: 'LIVENESS_SUCCESS',
    targetModel: 'AttendanceVerification',
    targetId: verification._id,
    details: `Liveness challenge ${verification.livenessChallenge} verified`,
    req,
  });

  return {
    verificationId: verification._id,
    verificationStatus: verification.status,
    nextStep: 'ATTENDANCE',
  };
}

module.exports = {
  issueLivenessChallenge,
  verifyFace,
};
