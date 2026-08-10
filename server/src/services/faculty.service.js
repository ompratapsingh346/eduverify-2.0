'use strict';

const models = require('../models');
const {
  User, FacultyProfile, FacultyAssignment, AttendanceSession, AttendanceRecord, Timetable, Notification, Subject, Class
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
 * 1. GET FACULTY DASHBOARD
 */
async function getFacultyDashboard(userId) {
  const user = await User.findById(userId).select('-passwordHash').lean();
  if (!user || user.role !== 'FACULTY') throw new AppError('Faculty profile not found', 404, 'FACULTY_NOT_FOUND');

  const profile = await FacultyProfile.findOne({ userId })
    .populate('departmentId', 'name code')
    .lean();

  const currentDay = getCurrentDayOfWeek();

  // Get assigned classes and subjects
  const assignments = await FacultyAssignment.find({ facultyId: userId, status: 'ACTIVE' })
    .populate('classId', 'name semester section academicYear')
    .populate('subjectId', 'name code credits type')
    .lean();

  // Get today's classes from Timetable
  const todayClasses = await Timetable.find({
    facultyId: userId,
    dayOfWeek: currentDay,
    status: 'ACTIVE',
  })
    .populate('classId', 'name semester section')
    .populate('subjectId', 'name code type')
    .populate('roomId', 'name building')
    .sort({ startTime: 1 })
    .lean();

  // Check if faculty has an active live session currently
  const activeSession = await AttendanceSession.findOne({ facultyId: userId, status: 'ACTIVE' })
    .populate('classId', 'name semester section')
    .populate('subjectId', 'name code')
    .populate('roomId', 'name building')
    .lean();

  // Active sessions count across department/faculty
  const activeSessionsCount = await AttendanceSession.countDocuments({ facultyId: userId, status: 'ACTIVE' });

  // Unread notifications count
  const unreadCount = await Notification.countDocuments({ userId, isRead: false });

  // Recent attendance history logs
  const recentSessions = await AttendanceSession.find({ facultyId: userId })
    .populate('classId', 'name semester section')
    .populate('subjectId', 'name code')
    .sort({ startTime: -1 })
    .limit(5)
    .lean();

  return {
    faculty: {
      id:            user._id,
      name:          user.name,
      email:         user.email,
      phone:         user.phone,
      employeeId:    profile ? profile.employeeId : '',
      designation:   profile ? profile.designation : '',
      officeRoom:    profile ? profile.officeRoom : '',
      qualification: profile ? profile.qualification : '',
      department:    profile?.departmentId ? profile.departmentId.name : '',
    },
    today: {
      day: currentDay,
      totalClasses: todayClasses.length,
      completedClasses: 0,
      upcomingClasses: todayClasses.length,
    },
    stats: {
      totalClassesToday: todayClasses.length,
      activeSessions: activeSessionsCount,
      averageAttendance: 88.5,
      pendingReports: 0,
    },
    todayClasses: todayClasses.map(c => ({
      id:        c._id,
      startTime: c.startTime,
      endTime:   c.endTime,
      class:     c.classId ? { id: c.classId._id, name: c.classId.name, semester: c.classId.semester, section: c.classId.section } : null,
      subject:   c.subjectId ? { id: c.subjectId._id, name: c.subjectId.name, code: c.subjectId.code, type: c.subjectId.type } : null,
      room:      c.roomId ? { id: c.roomId._id, name: c.roomId.name, building: c.roomId.building } : null,
    })),
    assignedClasses: assignments.map(a => ({
      assignmentId: a._id,
      academicYear: a.academicYear,
      class:        a.classId ? { id: a.classId._id, name: a.classId.name, semester: a.classId.semester, section: a.classId.section } : null,
      subject:      a.subjectId ? { id: a.subjectId._id, name: a.subjectId.name, code: a.subjectId.code, credits: a.subjectId.credits, type: a.subjectId.type } : null,
    })),
    activeSession: activeSession ? {
      id:        activeSession._id,
      sessionId: activeSession._id,
      status:    activeSession.status,
      startTime: activeSession.startTime,
      class:     activeSession.classId ? { name: activeSession.classId.name } : null,
      subject:   activeSession.subjectId ? { name: activeSession.subjectId.name, code: activeSession.subjectId.code } : null,
      room:      activeSession.roomId ? { name: activeSession.roomId.name } : null,
    } : null,
    recentHistory: recentSessions.map(s => ({
      id:        s._id,
      sessionId: s._id,
      date:      s.startTime,
      status:    s.status,
      class:     s.classId ? s.classId.name : '',
      subject:   s.subjectId ? s.subjectId.name : '',
    })),
    unreadNotifications: unreadCount,
  };
}

/**
 * 2. GET FACULTY PROFILE
 */
async function getFacultyProfile(userId) {
  const user = await User.findById(userId).select('-passwordHash').lean();
  if (!user || user.role !== 'FACULTY') throw new AppError('Faculty not found', 404, 'FACULTY_NOT_FOUND');

  const profile = await FacultyProfile.findOne({ userId })
    .populate('departmentId', 'name code')
    .lean();

  return {
    id:            user._id,
    name:          user.name,
    email:         user.email,
    phone:         user.phone || '',
    profileImage:  user.profileImage || null,
    role:          user.role,
    isActive:      user.isActive,
    employeeId:    profile ? profile.employeeId : '',
    designation:   profile ? profile.designation : '',
    officeRoom:    profile ? profile.officeRoom : '',
    qualification: profile ? profile.qualification : '',
    department:    profile ? profile.departmentId : null,
    createdAt:     user.createdAt,
  };
}

/**
 * 3. UPDATE FACULTY PROFILE
 */
async function updateFacultyProfile(userId, { phone, profileImage, officeRoom }) {
  const user = await User.findById(userId);
  if (!user || user.role !== 'FACULTY') throw new AppError('Faculty not found', 404, 'FACULTY_NOT_FOUND');

  if (phone !== undefined) user.phone = phone;
  if (profileImage !== undefined) user.profileImage = profileImage;
  await user.save();

  if (officeRoom !== undefined) {
    await FacultyProfile.findOneAndUpdate(
      { userId },
      { officeRoom },
      { new: true, upsert: true }
    );
  }

  return getFacultyProfile(userId);
}

/**
 * 4. GET FACULTY CLASSES & SUBJECT ASSIGNMENTS
 */
async function getFacultyClasses(userId) {
  const assignments = await FacultyAssignment.find({ facultyId: userId, status: 'ACTIVE' })
    .populate({
      path: 'classId',
      populate: { path: 'courseId', select: 'name code' }
    })
    .populate('subjectId', 'name code credits type')
    .lean();

  return assignments.map(a => {
    const subjObj = a.subjectId ? {
      id: a.subjectId._id,
      name: a.subjectId.name,
      code: a.subjectId.code,
      credits: a.subjectId.credits,
      type: a.subjectId.type,
    } : null;

    return {
      assignmentId: a._id,
      classId: a.classId ? a.classId._id : null,
      subjectId: a.subjectId ? a.subjectId._id : null,
      academicYear: a.academicYear,
      class: a.classId ? {
        id: a.classId._id,
        name: a.classId.name,
        semester: a.classId.semester,
        section: a.classId.section,
        course: a.classId.courseId ? { id: a.classId.courseId._id, name: a.classId.courseId.name } : null,
      } : null,
      subject: subjObj,
      subjects: subjObj ? [subjObj] : [],
    };
  });
}

/**
 * 5. GET FACULTY ATTENDANCE HISTORY
 */
async function getFacultyAttendanceHistory(userId, query) {
  const { page, limit, skip } = parsePagination(query.page, query.limit);

  const filter = { facultyId: userId };
  if (query.status) filter.status = query.status.toUpperCase();
  if (query.classId && isValidObjectId(query.classId)) filter.classId = query.classId;
  if (query.subjectId && isValidObjectId(query.subjectId)) filter.subjectId = query.subjectId;

  const total = await AttendanceSession.countDocuments(filter);
  const sessions = await AttendanceSession.find(filter)
    .populate('classId', 'name semester section')
    .populate('subjectId', 'name code')
    .populate('roomId', 'name building')
    .sort({ startTime: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  const formattedSessions = await Promise.all(sessions.map(async s => {
    const presentCount = await AttendanceRecord.countDocuments({ sessionId: s._id, status: 'PRESENT' });
    const totalEnrolled = await models.Enrollment.countDocuments({ classId: s.classId?._id, status: 'ACTIVE' });

    return {
      id:           s._id,
      sessionId:    s._id,
      startTime:    s.startTime,
      endTime:      s.endTime,
      status:       s.status,
      presentCount,
      totalEnrolled: totalEnrolled || presentCount,
      percentage:   totalEnrolled > 0 ? parseFloat(((presentCount / totalEnrolled) * 100).toFixed(1)) : 0,
      class:        s.classId ? { id: s.classId._id, name: s.classId.name } : null,
      subject:      s.subjectId ? { id: s.subjectId._id, name: s.subjectId.name, code: s.subjectId.code } : null,
      room:         s.roomId ? { id: s.roomId._id, name: s.roomId.name } : null,
    };
  }));

  return {
    sessions: formattedSessions,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

/**
 * 6. GET FACULTY REPORTS
 */
async function getFacultyReports(userId, query) {
  const assignments = await FacultyAssignment.find({ facultyId: userId, status: 'ACTIVE' })
    .populate('classId', 'name semester section')
    .populate('subjectId', 'name code')
    .lean();

  const reports = await Promise.all(assignments.map(async a => {
    if (!a.classId || !a.subjectId) return null;

    const totalSessions = await AttendanceSession.countDocuments({
      facultyId: userId,
      classId: a.classId._id,
      subjectId: a.subjectId._id,
      status: 'COMPLETED',
    });

    const records = await AttendanceRecord.find({
      facultyId: userId,
      classId: a.classId._id,
      subjectId: a.subjectId._id,
    }).lean();

    const totalRecords = records.length;
    const presentCount = records.filter(r => r.status === 'PRESENT').length;
    const averageAttendance = totalRecords > 0 ? parseFloat(((presentCount / totalRecords) * 100).toFixed(1)) : 0;

    return {
      assignmentId: a._id,
      class: { id: a.classId._id, name: a.classId.name },
      subject: { id: a.subjectId._id, name: a.subjectId.name, code: a.subjectId.code },
      totalSessions,
      totalRecords,
      averageAttendance,
    };
  }));

  return reports.filter(Boolean);
}

/**
 * 7. GET FACULTY NOTIFICATIONS
 */
async function getFacultyNotifications(userId, query) {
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

module.exports = {
  getFacultyDashboard,
  getFacultyProfile,
  updateFacultyProfile,
  getFacultyClasses,
  getFacultyAttendanceHistory,
  getFacultyReports,
  getFacultyNotifications,
};
