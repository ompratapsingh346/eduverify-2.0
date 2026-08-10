'use strict';

const models = require('../models');
const {
  User, StudentProfile, Enrollment, AttendanceRecord, AttendanceSession, Timetable, Notification, Subject
} = models;

const AppError = require('../utils/AppError');
const { isValidObjectId } = require('../utils/objectId');

const MAX_LIMIT = 100;

function parsePagination(queryPage, queryLimit) {
  const page  = Math.max(1, parseInt(queryPage, 10) || 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, parseInt(queryLimit, 10) || 20));
  const skip  = (page - 1) * limit;
  return { page, limit, skip };
}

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
  let classId = null;

  if (enrollment && enrollment.classId) {
    classId = enrollment.classId._id;
    todayClasses = await Timetable.find({
      classId,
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

  // Find active session for student's class
  let activeSession = null;
  if (classId) {
    const liveSession = await AttendanceSession.findOne({ classId, status: 'ACTIVE' })
      .populate('subjectId', 'name code')
      .populate('facultyId', 'name')
      .populate('roomId', 'name building')
      .lean();

    if (liveSession) {
      activeSession = {
        id:        liveSession._id,
        sessionId: liveSession._id,
        subject:   liveSession.subjectId ? { name: liveSession.subjectId.name, code: liveSession.subjectId.code } : null,
        faculty:   liveSession.facultyId ? { name: liveSession.facultyId.name } : null,
        room:      liveSession.roomId ? { name: liveSession.roomId.name, building: liveSession.roomId.building } : null,
        status:    liveSession.status,
        startedAt: liveSession.startTime,
      };
    }
  }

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
    summary: {
      overallPercentage: attendancePercentage,
      totalClasses,
      presentClasses: presentCount,
      absentClasses: totalClasses - presentCount,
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
    activeSession,
    lowAttendanceAlert: attendancePercentage < 75 && totalClasses > 0 ? {
      isLow: true,
      message: `Your attendance is ${attendancePercentage}%, which is below the required 75%.`,
    } : null,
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
 * 3. UPDATE STUDENT PROFILE
 */
async function updateStudentProfile(userId, { phone, profileImage }) {
  const user = await User.findById(userId);
  if (!user || user.role !== 'STUDENT') throw new AppError('Student not found', 404, 'STUDENT_NOT_FOUND');

  if (phone !== undefined) user.phone = phone;
  if (profileImage !== undefined) user.profileImage = profileImage;
  await user.save();

  return getStudentProfile(userId);
}

/**
 * 4. GET STUDENT TIMETABLE
 */
async function getStudentTimetable(userId, { day }) {
  const enrollment = await Enrollment.findOne({ studentId: userId, status: 'ACTIVE' }).lean();
  if (!enrollment || !enrollment.classId) return [];

  const filter = { classId: enrollment.classId, status: 'ACTIVE' };
  if (day) filter.dayOfWeek = day.toUpperCase();

  const slots = await Timetable.find(filter)
    .populate('subjectId', 'name code type credits')
    .populate('facultyId', 'name email')
    .populate('roomId', 'name building')
    .sort({ startTime: 1 })
    .lean();

  return slots.map(s => ({
    id:        s._id,
    dayOfWeek: s.dayOfWeek,
    startTime: s.startTime,
    endTime:   s.endTime,
    subject:   s.subjectId ? { id: s.subjectId._id, name: s.subjectId.name, code: s.subjectId.code, type: s.subjectId.type } : null,
    faculty:   s.facultyId ? { id: s.facultyId._id, name: s.facultyId.name } : null,
    room:      s.roomId ? { id: s.roomId._id, name: s.roomId.name, building: s.roomId.building } : null,
  }));
}

/**
 * 5. GET STUDENT TODAY CLASSES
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
      populate: { path: 'courseId', select: 'name code' }
    })
    .lean();

  return enrollments.map(e => ({
    id: e.classId ? e.classId._id : e._id,
    name: e.classId ? e.classId.name : 'Unknown Class',
    semester: e.classId ? e.classId.semester : 1,
    section: e.classId ? e.classId.section : 'A',
    academicYear: e.classId ? e.classId.academicYear : '2026-27',
    course: e.classId?.courseId ? { id: e.classId.courseId._id, name: e.classId.courseId.name } : null,
  }));
}

/**
 * 7. GET STUDENT ATTENDANCE HISTORY
 */
async function getStudentAttendanceHistory(userId, query) {
  const { page, limit, skip } = parsePagination(query.page, query.limit);

  const filter = { studentId: userId };
  if (query.status) filter.status = query.status.toUpperCase();

  const total = await AttendanceRecord.countDocuments(filter);
  const records = await AttendanceRecord.find(filter)
    .populate({
      path: 'sessionId',
      populate: [
        { path: 'subjectId', select: 'name code' },
        { path: 'classId', select: 'name semester section' },
        { path: 'facultyId', select: 'name' },
        { path: 'roomId', select: 'name building' },
      ]
    })
    .sort({ markedAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  const formattedRecords = records.map(r => {
    const s = r.sessionId;
    return {
      id:                 r._id,
      markedAt:           r.markedAt,
      status:             r.status,
      verificationMethod: r.verificationMethod,
      subject:            s && s.subjectId ? { id: s.subjectId._id, name: s.subjectId.name, code: s.subjectId.code } : null,
      class:              s && s.classId ? { id: s.classId._id, name: s.classId.name } : null,
      faculty:            s && s.facultyId ? { id: s.facultyId._id, name: s.facultyId.name } : null,
      room:               s && s.roomId ? { id: s.roomId._id, name: s.roomId.name } : null,
    };
  });

  return {
    records: formattedRecords,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

/**
 * 8. GET STUDENT ATTENDANCE SUMMARY BY SUBJECT
 */
async function getStudentAttendanceSummary(userId) {
  const records = await AttendanceRecord.find({ studentId: userId })
    .populate('subjectId', 'name code credits')
    .lean();

  const subjectMap = {};

  records.forEach(r => {
    if (!r.subjectId) return;
    const sId = r.subjectId._id.toString();
    if (!subjectMap[sId]) {
      subjectMap[sId] = {
        id: sId,
        name: r.subjectId.name,
        code: r.subjectId.code,
        credits: r.subjectId.credits,
        totalClasses: 0,
        presentCount: 0,
        absentCount: 0,
      };
    }

    subjectMap[sId].totalClasses += 1;
    if (r.status === 'PRESENT') subjectMap[sId].presentCount += 1;
    else subjectMap[sId].absentCount += 1;
  });

  const subjects = Object.values(subjectMap).map(s => ({
    ...s,
    percentage: s.totalClasses > 0 ? parseFloat(((s.presentCount / s.totalClasses) * 100).toFixed(1)) : 0,
  }));

  const totalClasses = records.length;
  const totalPresent = records.filter(r => r.status === 'PRESENT').length;
  const overallPercentage = totalClasses > 0 ? parseFloat(((totalPresent / totalClasses) * 100).toFixed(1)) : 0;

  return {
    summary: {
      totalClasses,
      totalPresent,
      totalAbsent: totalClasses - totalPresent,
      overallPercentage,
    },
    subjects,
  };
}

/**
 * 9. GET STUDENT NOTIFICATIONS
 */
async function getStudentNotifications(userId, query) {
  const { page, limit, skip } = parsePagination(query.page, query.limit);
  const filter = { userId };
  if (query.unreadOnly === 'true') filter.isRead = false;

  const total = await Notification.countDocuments(filter);
  const notifications = await Notification.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  return {
    notifications: notifications.map(n => ({
      id:        n._id,
      title:     n.title,
      message:   n.message,
      type:      n.type,
      isRead:    n.isRead,
      createdAt: n.createdAt,
    })),
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

/**
 * 10. MARK NOTIFICATION AS READ
 */
async function markNotificationAsRead(userId, notificationId) {
  if (!isValidObjectId(notificationId)) throw new AppError('Invalid notification ID', 400, 'INVALID_ID');

  const notif = await Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { isRead: true },
    { new: true }
  );

  if (!notif) throw new AppError('Notification not found', 404, 'NOT_FOUND');
  return { id: notif._id, isRead: notif.isRead };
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
  getStudentNotifications,
  markNotificationAsRead,
};
