'use strict';

const models = require('../models');
const {
  AttendanceSession, FacultyAssignment, Class, Subject, Room, User,
  Enrollment, AttendanceVerification, AttendanceRecord, StudentProfile, Timetable
} = models;

const env                 = require('../config/env');
const AppError            = require('../utils/AppError');
const { isValidObjectId } = require('../utils/objectId');
const { logAudit }        = require('../utils/auditLogger');
const {
  generateQrToken, hashQrToken, calculateQrExpiry
} = require('../utils/qrToken');

/**
 * 1. START ATTENDANCE SESSION
 */
async function startSession({ classId, subjectId, roomId }, facultyUserId, req) {
  if (!isValidObjectId(classId)) throw new AppError('Invalid class ID format', 400, 'INVALID_ID');
  if (!isValidObjectId(subjectId)) throw new AppError('Invalid subject ID format', 400, 'INVALID_ID');
  if (!isValidObjectId(roomId)) throw new AppError('Invalid room ID format', 400, 'INVALID_ID');

  // Verify Faculty
  const faculty = await User.findById(facultyUserId).lean();
  if (!faculty || faculty.role !== 'FACULTY' || !faculty.isActive) {
    throw new AppError('Faculty account is inactive or not found', 403, 'FACULTY_INACTIVE');
  }

  // Verify Class, Subject, Room existence and active status
  const [cls, subject, room] = await Promise.all([
    Class.findOne({ _id: classId, status: 'ACTIVE' }).lean(),
    Subject.findOne({ _id: subjectId, status: 'ACTIVE' }).lean(),
    Room.findOne({ _id: roomId, status: 'ACTIVE' }).lean(),
  ]);

  if (!cls) throw new AppError('Class not found or inactive', 404, 'CLASS_NOT_FOUND');
  if (!subject) throw new AppError('Subject not found or inactive', 404, 'SUBJECT_NOT_FOUND');
  if (!room) throw new AppError('Room not found or inactive', 404, 'ROOM_NOT_FOUND');

  // Verify Faculty Assignment
  const assignment = await FacultyAssignment.findOne({
    facultyId: facultyUserId,
    classId,
    subjectId,
    status: 'ACTIVE',
  }).lean();

  if (!assignment) {
    throw new AppError('You are not assigned to teach this subject for this class.', 403, 'UNASSIGNED_FACULTY');
  }

  // Active Session Duplicate Check
  const [existingFacultySession, existingClassSession] = await Promise.all([
    AttendanceSession.findOne({ facultyId: facultyUserId, status: 'ACTIVE' }).lean(),
    AttendanceSession.findOne({ classId, status: 'ACTIVE' }).lean(),
  ]);

  if (existingFacultySession) {
    throw new AppError('You already have an active attendance session running.', 409, 'ACTIVE_SESSION_EXISTS');
  }
  if (existingClassSession) {
    throw new AppError('An attendance session is already active for this class.', 409, 'ACTIVE_SESSION_EXISTS');
  }

  // Generate QR Token & Hash
  const rawQrToken = generateQrToken();
  const qrHash     = hashQrToken(rawQrToken);
  const qrExpiresAt= calculateQrExpiry(env.ATTENDANCE_QR_TTL_SECONDS);

  const session = await AttendanceSession.create({
    classId,
    subjectId,
    facultyId: facultyUserId,
    roomId,
    status: 'ACTIVE',
    startedAt: new Date(),
    currentQrTokenHash: qrHash,
    qrExpiresAt,
  });

  await logAudit({
    userId: facultyUserId,
    action: 'START_ATTENDANCE_SESSION',
    targetModel: 'AttendanceSession',
    targetId: session._id,
    details: `Started attendance session for ${cls.name} (${subject.code}) in ${room.name}`,
    req,
  });

  return {
    sessionId: session._id,
    status: session.status,
    startedAt: session.startedAt,
    qrToken: rawQrToken, // Raw token returned ONLY to starting faculty client
    qrExpiresAt,
  };
}

/**
 * 2. GET ACTIVE SESSION DETAILS
 */
async function getSessionDetails(sessionId, facultyUserId) {
  if (!isValidObjectId(sessionId)) throw new AppError('Invalid session ID format', 400, 'INVALID_ID');

  const session = await AttendanceSession.findById(sessionId)
    .populate('classId', 'name semester section academicYear')
    .populate('subjectId', 'name code credits type')
    .populate('roomId', 'name building capacity latitude longitude allowedRadius');

  if (!session || session.facultyId.toString() !== facultyUserId.toString()) {
    throw new AppError('Attendance session not found', 404, 'SESSION_NOT_FOUND');
  }

  // Lazy timeout check for stale session
  const maxSessionDurationMs = env.ATTENDANCE_SESSION_MAX_MINUTES * 60 * 1000;
  if (session.status === 'ACTIVE' && (Date.now() - new Date(session.startedAt).getTime() > maxSessionDurationMs)) {
    session.status = 'COMPLETED';
    session.endedAt = new Date(new Date(session.startedAt).getTime() + maxSessionDurationMs);
    session.currentQrTokenHash = null;
    await session.save();
  }

  const [totalStudents, verifiedStudents] = await Promise.all([
    Enrollment.countDocuments({ classId: session.classId._id, status: 'ACTIVE' }),
    AttendanceRecord.countDocuments({ sessionId: session._id, status: 'PRESENT' }),
  ]);

  return {
    id:               session._id,
    status:           session.status,
    startedAt:        session.startedAt,
    endedAt:          session.endedAt,
    qrExpiresAt:      session.qrExpiresAt,
    class:            session.classId ? { id: session.classId._id, name: session.classId.name, semester: session.classId.semester, section: session.classId.section } : null,
    subject:          session.subjectId ? { id: session.subjectId._id, name: session.subjectId.name, code: session.subjectId.code, type: session.subjectId.type } : null,
    room:             session.roomId ? { id: session.roomId._id, name: session.roomId.name, building: session.roomId.building, capacity: session.roomId.capacity } : null,
    totalStudents,
    verifiedStudents,
  };
}

/**
 * 3. REFRESH QR TOKEN
 */
async function refreshQrToken(sessionId, facultyUserId, req) {
  if (!isValidObjectId(sessionId)) throw new AppError('Invalid session ID format', 400, 'INVALID_ID');

  const session = await AttendanceSession.findById(sessionId);
  if (!session || session.facultyId.toString() !== facultyUserId.toString()) {
    throw new AppError('Attendance session not found', 404, 'SESSION_NOT_FOUND');
  }

  if (session.status !== 'ACTIVE') {
    throw new AppError('Cannot refresh QR token for an inactive or completed session', 409, 'SESSION_NOT_ACTIVE');
  }

  // Check if session timed out
  const maxSessionDurationMs = env.ATTENDANCE_SESSION_MAX_MINUTES * 60 * 1000;
  if (Date.now() - new Date(session.startedAt).getTime() > maxSessionDurationMs) {
    session.status = 'COMPLETED';
    session.endedAt = new Date();
    session.currentQrTokenHash = null;
    await session.save();
    throw new AppError('Attendance session time limit reached', 409, 'SESSION_EXPIRED');
  }

  const rawQrToken  = generateQrToken();
  const qrHash      = hashQrToken(rawQrToken);
  const qrExpiresAt = calculateQrExpiry(env.ATTENDANCE_QR_TTL_SECONDS);

  session.currentQrTokenHash = qrHash;
  session.qrExpiresAt        = qrExpiresAt;
  await session.save();

  await logAudit({
    userId: facultyUserId,
    action: 'REFRESH_ATTENDANCE_QR',
    targetModel: 'AttendanceSession',
    targetId: session._id,
    details: 'Refreshed QR token for attendance session',
    req,
  });

  return {
    qrToken: rawQrToken,
    expiresAt: qrExpiresAt,
  };
}

/**
 * 4. END ATTENDANCE SESSION
 */
async function endSession(sessionId, facultyUserId, req) {
  if (!isValidObjectId(sessionId)) throw new AppError('Invalid session ID format', 400, 'INVALID_ID');

  const session = await AttendanceSession.findById(sessionId);
  if (!session || session.facultyId.toString() !== facultyUserId.toString()) {
    throw new AppError('Attendance session not found', 404, 'SESSION_NOT_FOUND');
  }

  if (session.status !== 'ACTIVE') {
    throw new AppError(`Session is already ${session.status.toLowerCase()}`, 409, 'SESSION_NOT_ACTIVE');
  }

  session.status             = 'COMPLETED';
  session.endedAt            = new Date();
  session.currentQrTokenHash = null;
  await session.save();

  await logAudit({
    userId: facultyUserId,
    action: 'END_ATTENDANCE_SESSION',
    targetModel: 'AttendanceSession',
    targetId: session._id,
    details: 'Ended attendance session',
    req,
  });

  return {
    sessionId: session._id,
    status: session.status,
    endedAt: session.endedAt,
  };
}

/**
 * 5. CANCEL ATTENDANCE SESSION
 */
async function cancelSession(sessionId, facultyUserId, req) {
  if (!isValidObjectId(sessionId)) throw new AppError('Invalid session ID format', 400, 'INVALID_ID');

  const session = await AttendanceSession.findById(sessionId);
  if (!session || session.facultyId.toString() !== facultyUserId.toString()) {
    throw new AppError('Attendance session not found', 404, 'SESSION_NOT_FOUND');
  }

  if (session.status !== 'ACTIVE') {
    throw new AppError(`Session is already ${session.status.toLowerCase()}`, 409, 'SESSION_NOT_ACTIVE');
  }

  session.status             = 'CANCELLED';
  session.endedAt            = new Date();
  session.currentQrTokenHash = null;
  await session.save();

  await logAudit({
    userId: facultyUserId,
    action: 'CANCEL_ATTENDANCE_SESSION',
    targetModel: 'AttendanceSession',
    targetId: session._id,
    details: 'Cancelled attendance session',
    req,
  });

  return {
    sessionId: session._id,
    status: session.status,
    endedAt: session.endedAt,
  };
}

/**
 * 6. GET FACULTY SESSION SUMMARY
 */
async function getSessionSummary(sessionId, facultyUserId) {
  if (!isValidObjectId(sessionId)) throw new AppError('Invalid session ID format', 400, 'INVALID_ID');

  const session = await AttendanceSession.findById(sessionId).lean();
  if (!session || session.facultyId.toString() !== facultyUserId.toString()) {
    throw new AppError('Attendance session not found', 404, 'SESSION_NOT_FOUND');
  }

  const [totalStudents, present] = await Promise.all([
    Enrollment.countDocuments({ classId: session.classId, status: 'ACTIVE' }),
    AttendanceRecord.countDocuments({ sessionId: session._id, status: 'PRESENT' }),
  ]);

  const absent = Math.max(0, totalStudents - present);

  return {
    sessionId: session._id,
    totalStudents,
    present,
    absent,
  };
}

/**
 * 7. GET FACULTY SESSION STUDENTS ATTENDANCE STATUS LIST
 */
async function getSessionStudents(sessionId, facultyUserId) {
  if (!isValidObjectId(sessionId)) throw new AppError('Invalid session ID format', 400, 'INVALID_ID');

  const session = await AttendanceSession.findById(sessionId).lean();
  if (!session || session.facultyId.toString() !== facultyUserId.toString()) {
    throw new AppError('Attendance session not found', 404, 'SESSION_NOT_FOUND');
  }

  const enrollments = await Enrollment.find({ classId: session.classId, status: 'ACTIVE' })
    .populate('studentId', 'name email')
    .lean();

  const studentIds = enrollments.map(e => e.studentId?._id).filter(Boolean);
  const profiles   = await StudentProfile.find({ userId: { $in: studentIds } }).lean();
  const records    = await AttendanceRecord.find({ sessionId: session._id }).lean();

  const profileMap = new Map(profiles.map(p => [p.userId.toString(), p]));
  const recordMap  = new Map(records.map(r => [r.studentId.toString(), r]));

  const result = enrollments.map(e => {
    const student = e.studentId;
    if (!student) return null;
    const prof = profileMap.get(student._id.toString());
    const rec  = recordMap.get(student._id.toString());

    return {
      studentId: student._id,
      name: student.name,
      rollNumber: prof?.rollNumber || '',
      enrollmentNumber: prof?.enrollmentNumber || '',
      attendanceStatus: rec ? rec.status : 'NOT_MARKED',
      markedAt: rec ? rec.markedAt : null,
      verificationMethod: rec ? rec.verificationMethod : null,
    };
  }).filter(Boolean);

  return result;
}

module.exports = {
  startSession,
  getSessionDetails,
  refreshQrToken,
  endSession,
  cancelSession,
  getSessionSummary,
  getSessionStudents,
};
