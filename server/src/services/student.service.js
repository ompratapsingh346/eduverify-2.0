'use strict';

const mongoose = require('mongoose');
const models   = require('../models');

const {
  User, StudentProfile, Department, Course, Class, Subject, Room,
  Enrollment, Timetable, AttendanceSession, AttendanceRecord, Notification
} = models;

const AppError            = require('../utils/AppError');
const { buildPagination } = require('../utils/response');
const { isValidObjectId } = require('../utils/objectId');

const MAX_LIMIT = 100;

function parsePagination(queryPage, queryLimit) {
  const page  = Math.max(1, parseInt(queryPage, 10) || 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, parseInt(queryLimit, 10) || 20));
  const skip  = (page - 1) * limit;
  return { page, limit, skip };
}

/**
 * Helper to get current day of week string in uppercase (MONDAY..SUNDAY).
 */
function getCurrentDayOfWeek() {
  const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  return days[new Date().getDay()];
}

/**
 * 1. GET STUDENT DASHBOARD
 */
async function getStudentDashboard(userId) {
  const user = await User.findById(userId).select('-passwordHash').lean();
  if (!user || user.role !== 'STUDENT') throw new AppError('Student profile not found', 404, 'STUDENT_NOT_FOUND');

  const profile = await StudentProfile.findOne({ userId })
    .populate('departmentId', 'name code')
    .populate('courseId', 'name code')
    .lean();

  // Find active enrollment
  const enrollment = await Enrollment.findOne({ studentId: userId, status: 'ACTIVE' })
    .populate('classId')
    .sort({ createdAt: -1 })
    .lean();

  const currentDay = getCurrentDayOfWeek();
  let todayClasses = [];

  if (enrollment && enrollment.classId) {
    todayClasses = await Timetable.find({
      classId: enrollment.classId._id,
      dayOfWeek: currentDay,
      status: 'ACTIVE',
    })
      .populate('subjectId', 'name code type')
      .populate('facultyId', 'name email')
      .populate('roomId', 'name building')
      .sort({ startTime: 1 })
      .lean();
  }

  // Calculate attendance metrics from AttendanceRecord
  const records = await AttendanceRecord.find({ studentId: userId }).lean();
  const totalClasses = records.length;
  const presentCount = records.filter(r => r.status === 'PRESENT').length;
  const attendancePercentage = totalClasses > 0 ? parseFloat(((presentCount / totalClasses) * 100).toFixed(1)) : 0;

  // Unread notifications count
  const unreadCount = await Notification.countDocuments({ userId, isRead: false });

  return {
    student: {
      id:               user._id,
      name:             user.name,
      email:            user.email,
      phone:            user.phone,
      rollNumber:       profile ? profile.rollNumber : '',
      enrollmentNumber: profile ? profile.enrollmentNumber : '',
      semester:         profile ? profile.semester : (enrollment?.classId?.semester || 1),
      section:          profile ? profile.section : (enrollment?.classId?.section || 'A'),
      department:       profile?.departmentId ? profile.departmentId.name : '',
      course:           profile?.courseId ? profile.courseId.name : '',
    },
    today: {
      day: currentDay,
      totalClasses: todayClasses.length,
      attendancePercentage,
    },
    todayClasses: todayClasses.map(c => ({
      id:        c._id,
      startTime: c.startTime,
      endTime:   c.endTime,
      subject:   c.subjectId ? { id: c.subjectId._id, name: c.subjectId.name, code: c.subjectId.code, type: c.subjectId.type } : null,
      faculty:   c.facultyId ? { id: c.facultyId._id, name: c.facultyId.name } : null,
      room:      c.roomId ? { id: c.roomId._id, name: c.roomId.name, building: c.roomId.building } : null,
    })),
    unreadNotifications: unreadCount,
  };
}

/**
 * 2. GET STUDENT PROFILE
 */
async function getStudentProfile(userId) {
  const user = await User.findById(userId).select('-passwordHash').lean();
  if (!user || user.role !== 'STUDENT') throw new AppError('Student not found', 404, 'STUDENT_NOT_FOUND');

  const profile = await StudentProfile.findOne({ userId })
    .populate('departmentId', 'name code')
    .populate('courseId', 'name code')
    .lean();

  return {
    id:               user._id,
    name:             user.name,
    email:            user.email,
    phone:            user.phone || '',
    profileImage:     user.profileImage || null,
    role:             user.role,
    isActive:         user.isActive,
    enrollmentNumber: profile ? profile.enrollmentNumber : '',
    rollNumber:       profile ? profile.rollNumber : '',
    semester:         profile ? profile.semester : 1,
    section:          profile ? profile.section : 'A',
    faceEnrolled:     profile ? profile.faceEnrolled : false,
    department:       profile ? profile.departmentId : null,
    course:           profile ? profile.courseId : null,
    createdAt:        user.createdAt,
  };
}

/**
 * 3. UPDATE STUDENT PROFILE (ONLY SAFE FIELDS: phone, profileImage)
 */
async function updateStudentProfile(userId, { phone, profileImage }) {
  const user = await User.findById(userId);
  if (!user || user.role !== 'STUDENT') throw new AppError('Student not found', 404, 'STUDENT_NOT_FOUND');

  if (phone !== undefined) user.phone = phone ? phone.trim() : '';
  if (profileImage !== undefined) user.profileImage = profileImage;

  await user.save();
  return getStudentProfile(userId);
}

/**
 * 4. GET STUDENT TIMETABLE
 */
async function getStudentTimetable(userId, { day, academicYear }) {
  const enrollment = await Enrollment.findOne({ studentId: userId, status: 'ACTIVE' }).lean();
  if (!enrollment) return [];

  const filter = { classId: enrollment.classId, status: 'ACTIVE' };
  if (day) filter.dayOfWeek = day.toUpperCase();
  if (academicYear) filter.academicYear = academicYear;

  const slots = await Timetable.find(filter)
    .populate('subjectId', 'name code credits type')
    .populate('facultyId', 'name email')
    .populate('roomId', 'name building capacity')
    .sort({ dayOfWeek: 1, startTime: 1 })
    .lean();

  return slots.map(s => ({
    id:          s._id,
    dayOfWeek:   s.dayOfWeek,
    startTime:   s.startTime,
    endTime:     s.endTime,
    academicYear:s.academicYear,
    subject:     s.subjectId ? { id: s.subjectId._id, name: s.subjectId.name, code: s.subjectId.code, credits: s.subjectId.credits, type: s.subjectId.type } : null,
    faculty:     s.facultyId ? { id: s.facultyId._id, name: s.facultyId.name, email: s.facultyId.email } : null,
    room:        s.roomId ? { id: s.roomId._id, name: s.roomId.name, building: s.roomId.building } : null,
  }));
}

/**
 * 5. GET STUDENT TODAY'S CLASSES
 */
async function getStudentTodayClasses(userId) {
  const currentDay = getCurrentDayOfWeek();
  return getStudentTimetable(userId, { day: currentDay });
}

/**
 * 6. GET STUDENT ENROLLED CLASSES
 */
async function getStudentClasses(userId) {
  const enrollments = await Enrollment.find({ studentId: userId, status: 'ACTIVE' })
    .populate({
      path: 'classId',
      populate: [
        { path: 'courseId', select: 'name code' },
        { path: 'classTutorId', select: 'name email' },
      ],
    })
    .sort({ createdAt: -1 })
    .lean();

  return enrollments
    .filter(e => e.classId)
    .map(e => ({
      enrollmentId: e._id,
      academicYear: e.academicYear,
      enrolledAt:   e.enrolledAt,
      classId:      e.classId._id,
      className:    e.classId.name,
      semester:     e.classId.semester,
      section:      e.classId.section,
      course:       e.classId.courseId ? { id: e.classId.courseId._id, name: e.classId.courseId.name, code: e.classId.courseId.code } : null,
      tutor:        e.classId.classTutorId ? { id: e.classId.classTutorId._id, name: e.classId.classTutorId.name } : null,
    }));
}

/**
 * 7. GET STUDENT ATTENDANCE HISTORY
 */
async function getStudentAttendanceHistory(userId, { page, limit, subjectId, startDate, endDate, status }) {
  const { page: p, limit: l, skip } = parsePagination(page, limit);
  const filter = { studentId: userId };

  if (status) filter.status = status.toUpperCase();

  if (startDate || endDate) {
    filter.markedAt = {};
    if (startDate) filter.markedAt.$gte = new Date(startDate);
    if (endDate) filter.markedAt.$lte = new Date(endDate);
  }

  // If subjectId is specified, find sessions matching subject
  if (subjectId && isValidObjectId(subjectId)) {
    const sessions = await AttendanceSession.find({ subjectId }).select('_id').lean();
    const sessionIds = sessions.map(s => s._id);
    filter.sessionId = { $in: sessionIds };
  }

  const [records, total] = await Promise.all([
    AttendanceRecord.find(filter)
      .populate({
        path: 'sessionId',
        populate: [
          { path: 'subjectId', select: 'name code' },
          { path: 'facultyId', select: 'name' },
          { path: 'roomId', select: 'name' },
        ],
      })
      .sort({ markedAt: -1 })
      .skip(skip)
      .limit(l)
      .lean(),
    AttendanceRecord.countDocuments(filter),
  ]);

  const data = records.map(r => ({
    id:                 r._id,
    status:             r.status,
    markedAt:           r.markedAt,
    verificationMethod: r.verificationMethod,
    session:            r.sessionId ? {
      id:      r.sessionId._id,
      subject: r.sessionId.subjectId ? { name: r.sessionId.subjectId.name, code: r.sessionId.subjectId.code } : null,
      faculty: r.sessionId.facultyId ? { name: r.sessionId.facultyId.name } : null,
      room:    r.sessionId.roomId ? { name: r.sessionId.roomId.name } : null,
    } : null,
  }));

  return { records: data, pagination: buildPagination(p, l, total) };
}

/**
 * 8. GET STUDENT ATTENDANCE SUMMARY
 */
async function getStudentAttendanceSummary(userId) {
  const records = await AttendanceRecord.find({ studentId: userId })
    .populate({
      path: 'sessionId',
      populate: { path: 'subjectId', select: 'name code' },
    })
    .lean();

  const totalClasses = records.length;
  const presentCount = records.filter(r => r.status === 'PRESENT').length;
  const absentCount  = records.filter(r => r.status === 'ABSENT').length;
  const overallPercentage = totalClasses > 0 ? parseFloat(((presentCount / totalClasses) * 100).toFixed(1)) : 0;

  // Group by subject
  const subjectMap = {};
  for (const r of records) {
    const subj = r.sessionId?.subjectId;
    if (!subj) continue;
    const subjId = subj._id.toString();
    if (!subjectMap[subjId]) {
      subjectMap[subjId] = {
        subjectId:   subj._id,
        subjectName: subj.name,
        subjectCode: subj.code,
        total:       0,
        present:     0,
        absent:      0,
      };
    }
    subjectMap[subjId].total++;
    if (r.status === 'PRESENT') subjectMap[subjId].present++;
    if (r.status === 'ABSENT') subjectMap[subjId].absent++;
  }

  const subjects = Object.values(subjectMap).map(s => ({
    ...s,
    percentage: s.total > 0 ? parseFloat(((s.present / s.total) * 100).toFixed(1)) : 0,
  }));

  return {
    overall: {
      totalClasses,
      present: presentCount,
      absent:  absentCount,
      percentage: overallPercentage,
    },
    subjects,
  };
}

/**
 * 9. GET STUDENT SUBJECT ATTENDANCE
 */
async function getStudentSubjectAttendance(userId, subjectId) {
  if (!isValidObjectId(subjectId)) throw new AppError('Invalid subject ID format', 400, 'INVALID_ID');

  const subject = await Subject.findById(subjectId).lean();
  if (!subject) throw new AppError('Subject not found', 404, 'SUBJECT_NOT_FOUND');

  // Verify student is enrolled in course belonging to this subject
  const profile = await StudentProfile.findOne({ userId }).lean();
  if (!profile || profile.courseId?.toString() !== subject.courseId.toString()) {
    throw new AppError('You are not enrolled in the course for this subject.', 403, 'FORBIDDEN');
  }

  const summary = await getStudentAttendanceSummary(userId);
  const subjectSummary = summary.subjects.find(s => s.subjectId.toString() === subjectId) || {
    subjectId: subject._id,
    subjectName: subject.name,
    subjectCode: subject.code,
    total: 0,
    present: 0,
    absent: 0,
    percentage: 0,
  };

  const history = await getStudentAttendanceHistory(userId, { subjectId, limit: 50 });

  return {
    subject: {
      id:       subject._id,
      name:     subject.name,
      code:     subject.code,
      credits:  subject.credits,
      type:     subject.type,
    },
    summary: subjectSummary,
    history: history.records,
  };
}

/**
 * 10. GET STUDENT NOTIFICATIONS
 */
async function getStudentNotifications(userId, { page, limit, isRead }) {
  const { page: p, limit: l, skip } = parsePagination(page, limit);
  const filter = { userId };

  if (isRead !== undefined && isRead !== '') {
    filter.isRead = isRead === 'true' || isRead === true;
  }

  const [notifications, total] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(l).lean(),
    Notification.countDocuments(filter),
  ]);

  return { notifications, pagination: buildPagination(p, l, total) };
}

/**
 * 11. MARK NOTIFICATION AS READ
 */
async function markNotificationRead(userId, notificationId) {
  if (!isValidObjectId(notificationId)) throw new AppError('Invalid notification ID', 400, 'INVALID_ID');

  const notif = await Notification.findOne({ _id: notificationId, userId });
  if (!notif) throw new AppError('Notification not found', 404, 'NOTIFICATION_NOT_FOUND');

  notif.isRead = true;
  await notif.save();
  return notif;
}

/**
 * 12. MARK ALL NOTIFICATIONS AS READ
 */
async function markAllNotificationsRead(userId) {
  await Notification.updateMany({ userId, isRead: false }, { $set: { isRead: true } });
  return { message: 'All notifications marked as read' };
}

module.exports = {
  getStudentDashboard,
  getStudentProfile,
  updateStudentProfile,
  getStudentTimetable,
  getStudentTodayClasses,
  getStudentClasses,
  getStudentAttendanceHistory,
  getStudentAttendanceSummary,
  getStudentSubjectAttendance,
  getStudentNotifications,
  markNotificationRead,
  markAllNotificationsRead,
};
