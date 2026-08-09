'use strict';

const models = require('../models');
const {
  AttendanceSession, Enrollment, AttendanceVerification, AttendanceRecord, User
} = models;

const env                 = require('../config/env');
const AppError            = require('../utils/AppError');
const { isValidObjectId } = require('../utils/objectId');
const { logAudit }        = require('../utils/auditLogger');
const { verifyQrToken }   = require('../utils/qrToken');

/**
 * STUDENT QR SCAN VALIDATION & VERIFICATION PIPELINE INIT
 */
async function scanQr({ sessionId, qrToken }, studentUserId, req) {
  if (!sessionId || !isValidObjectId(sessionId)) {
    throw new AppError('Valid session ID is required', 400, 'INVALID_ID');
  }
  if (!qrToken || typeof qrToken !== 'string' || !qrToken.trim()) {
    throw new AppError('QR token is required', 400, 'QR_TOKEN_REQUIRED');
  }

  // Verify Student Identity
  const student = await User.findById(studentUserId).lean();
  if (!student || student.role !== 'STUDENT' || !student.isActive) {
    throw new AppError('Student account is inactive or not found', 403, 'STUDENT_INACTIVE');
  }

  // Find Session (explicitly select currentQrTokenHash for comparison)
  const session = await AttendanceSession.findById(sessionId).select('+currentQrTokenHash');
  if (!session) {
    throw new AppError('Attendance session not found', 404, 'SESSION_NOT_FOUND');
  }

  if (session.status !== 'ACTIVE') {
    throw new AppError(`Attendance session is ${session.status.toLowerCase()}`, 409, 'SESSION_NOT_ACTIVE');
  }

  // Session Stale Timeout Check
  const maxSessionDurationMs = env.ATTENDANCE_SESSION_MAX_MINUTES * 60 * 1000;
  if (Date.now() - new Date(session.startedAt).getTime() > maxSessionDurationMs) {
    session.status = 'COMPLETED';
    session.endedAt = new Date();
    session.currentQrTokenHash = null;
    await session.save();
    throw new AppError('Attendance session has expired', 409, 'SESSION_EXPIRED');
  }

  // QR Expiry Check
  if (!session.qrExpiresAt || new Date() > new Date(session.qrExpiresAt)) {
    await logAudit({
      userId: studentUserId,
      action: 'QR_VERIFICATION_FAILURE',
      targetModel: 'AttendanceSession',
      targetId: session._id,
      details: 'Scanned expired QR token',
      req,
    });
    throw new AppError('QR code has expired. Please scan the updated QR displayed by your faculty.', 401, 'QR_TOKEN_EXPIRED');
  }

  // QR Token Hash Verification
  const isQrValid = verifyQrToken(qrToken.trim(), session.currentQrTokenHash);
  if (!isQrValid) {
    await logAudit({
      userId: studentUserId,
      action: 'QR_VERIFICATION_FAILURE',
      targetModel: 'AttendanceSession',
      targetId: session._id,
      details: 'Scanned invalid QR token',
      req,
    });
    throw new AppError('Invalid QR code scanned.', 401, 'INVALID_QR_TOKEN');
  }

  // Student Enrollment Check
  const enrollment = await Enrollment.findOne({
    studentId: studentUserId,
    classId: session.classId,
    status: 'ACTIVE',
  }).lean();

  if (!enrollment) {
    throw new AppError('Student is not enrolled in this class.', 403, 'STUDENT_NOT_ENROLLED');
  }

  // Duplicate Attendance Check
  const existingRecord = await AttendanceRecord.findOne({
    sessionId: session._id,
    studentId: studentUserId,
  }).lean();

  if (existingRecord) {
    throw new AppError('Attendance already marked for this session.', 409, 'ATTENDANCE_ALREADY_MARKED');
  }

  // Duplicate Verification State Check
  let verification = await AttendanceVerification.findOne({
    sessionId: session._id,
    studentId: studentUserId,
  });

  const verificationExpiry = new Date(Date.now() + env.ATTENDANCE_VERIFICATION_TTL_SECONDS * 1000);

  if (verification) {
    verification.qrVerified   = true;
    verification.qrVerifiedAt = new Date();
    verification.status       = 'QR_VERIFIED';
    verification.expiresAt    = verificationExpiry;
    await verification.save();
  } else {
    try {
      verification = await AttendanceVerification.create({
        sessionId: session._id,
        studentId: studentUserId,
        qrVerified: true,
        qrVerifiedAt: new Date(),
        status: 'QR_VERIFIED',
        expiresAt: verificationExpiry,
      });
    } catch (err) {
      if (err.code === 11000) {
        // Race condition handler for unique index
        verification = await AttendanceVerification.findOne({ sessionId: session._id, studentId: studentUserId });
      } else {
        throw err;
      }
    }
  }

  await logAudit({
    userId: studentUserId,
    action: 'QR_VERIFICATION_SUCCESS',
    targetModel: 'AttendanceVerification',
    targetId: verification._id,
    details: `QR verification successful for session ${session._id}`,
    req,
  });

  return {
    verificationId: verification._id,
    sessionId: session._id,
    verificationStatus: verification.status,
    nextStep: 'GPS',
  };
}

module.exports = {
  scanQr,
};
