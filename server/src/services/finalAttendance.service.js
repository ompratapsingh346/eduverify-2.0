'use strict';

const models = require('../models');
const {
  AttendanceVerification, AttendanceSession, AttendanceRecord, Enrollment, StudentProfile
} = models;

const AppError            = require('../utils/AppError');
const { isValidObjectId } = require('../utils/objectId');
const { logAudit }        = require('../utils/auditLogger');

/**
 * FINAL ATTENDANCE TRANSACTION (`POST /api/student/attendance/confirm`)
 */
async function confirmAttendance({ verificationId }, studentUserId, req) {
  if (!isValidObjectId(verificationId)) {
    throw new AppError('Invalid verification ID format', 400, 'INVALID_ID');
  }

  // 1. Fetch verification record
  const verification = await AttendanceVerification.findById(verificationId);
  if (!verification) {
    throw new AppError('Attendance verification record not found', 404, 'VERIFICATION_NOT_FOUND');
  }

  // 2. Ownership verification: Must belong to authenticated student
  if (verification.studentId.toString() !== studentUserId.toString()) {
    throw new AppError('Unauthorized: Verification record does not belong to you', 403, 'VERIFICATION_OWNERSHIP_MISMATCH');
  }

  // 3. Status checks
  if (verification.status === 'COMPLETED') {
    throw new AppError('Attendance has already been completed for this verification attempt', 409, 'ATTENDANCE_ALREADY_COMPLETED');
  }

  if (verification.status === 'QR_VERIFIED') {
    throw new AppError('GPS location verification is required before confirming attendance', 400, 'GPS_VERIFICATION_REQUIRED');
  }

  if (verification.status === 'GPS_VERIFIED') {
    throw new AppError('Face verification is required before confirming attendance', 400, 'FACE_VERIFICATION_REQUIRED');
  }

  const validStates = ['FACE_VERIFIED', 'FACE_DETECTED', 'READY_FOR_ATTENDANCE'];
  if (!validStates.includes(verification.status)) {
    throw new AppError(`Invalid verification state: ${verification.status}`, 400, 'INVALID_VERIFICATION_STATE');
  }

  // 4. Expiration check
  if (new Date() > new Date(verification.expiresAt)) {
    verification.status = 'EXPIRED';
    await verification.save();
    throw new AppError('Attendance verification session has expired. Please re-scan QR.', 409, 'VERIFICATION_EXPIRED');
  }

  // 5. Verify Session is ACTIVE
  const session = await AttendanceSession.findById(verification.sessionId);
  if (!session || session.status !== 'ACTIVE') {
    throw new AppError('Attendance session is no longer active', 409, 'SESSION_NOT_ACTIVE');
  }

  // 6. Verify Active Student Enrollment
  const enrollment = await Enrollment.findOne({
    studentId: studentUserId,
    classId: session.classId,
    status: 'ACTIVE',
  }).lean();

  if (!enrollment) {
    throw new AppError('You are not actively enrolled in this class', 403, 'STUDENT_NOT_ENROLLED');
  }

  // 7. Duplicate Check: Prevent duplicate record for same session + student
  const existingRecord = await AttendanceRecord.findOne({
    sessionId: session._id,
    studentId: studentUserId,
  }).lean();

  if (existingRecord) {
    verification.status = 'COMPLETED';
    verification.completedAt = new Date();
    await verification.save();

    throw new AppError('Attendance already marked for this session', 409, 'ATTENDANCE_ALREADY_MARKED');
  }

  // 8. Create AttendanceRecord (Atomic Compound Unique Index Protection)
  let attendanceRecord;
  try {
    attendanceRecord = await AttendanceRecord.create({
      sessionId: session._id,
      studentId: studentUserId,
      status: 'PRESENT',
      markedAt: new Date(),
      verificationMethod: 'QR_GPS_FACE',
    });
  } catch (err) {
    if (err.code === 11000) {
      verification.status = 'COMPLETED';
      verification.completedAt = new Date();
      await verification.save();

      throw new AppError('Attendance already marked for this session', 409, 'ATTENDANCE_ALREADY_MARKED');
    }
    throw err;
  }

  // 9. Update Verification Record Status to COMPLETED
  verification.status = 'COMPLETED';
  verification.completedAt = new Date();
  await verification.save();

  // 10. Audit Logging
  await logAudit({
    userId: studentUserId,
    action: 'ATTENDANCE_MARKED',
    targetModel: 'AttendanceRecord',
    targetId: attendanceRecord._id,
    details: `Marked attendance PRESENT via QR_GPS_FACE`,
    req,
  });

  return {
    attendanceId: attendanceRecord._id,
    sessionId: session._id,
    status: attendanceRecord.status,
    verificationMethod: attendanceRecord.verificationMethod,
    markedAt: attendanceRecord.markedAt,
  };
}

module.exports = {
  confirmAttendance,
};
