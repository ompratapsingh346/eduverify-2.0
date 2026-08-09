'use strict';

const mongoose = require('mongoose');
const models   = require('../models');

const {
  User, FacultyProfile, StudentProfile, Department, Course, Class, Subject, Room,
  Enrollment, FacultyAssignment, Timetable, AttendanceSession, AttendanceRecord, Notification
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

  // Get today's classes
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

  const unreadCount = await Notification.countDocuments({ userId, isRead: false });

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
 * 3. UPDATE FACULTY PROFILE (ONLY SAFE FIELDS: phone, profileImage)
 */
async function updateFacultyProfile(userId, { phone, profileImage }) {
  const user = await User.findById(userId);
  if (!user || user.role !== 'FACULTY') throw new AppError('Faculty member not found', 404, 'FACULTY_NOT_FOUND');

  if (phone !== undefined) user.phone = phone ? phone.trim() : '';
  if (profileImage !== undefined) user.profileImage = profileImage;

  await user.save();
  return getFacultyProfile(userId);
}

/**
 * 4. GET FACULTY ASSIGNED CLASSES
 */
async function getFacultyClasses(userId) {
  const assignments = await FacultyAssignment.find({ facultyId: userId, status: 'ACTIVE' })
    .populate({
      path: 'classId',
      populate: { path: 'courseId', select: 'name code' },
    })
    .populate('subjectId', 'name code credits type')
    .sort({ createdAt: -1 })
    .lean();

  const classMap = {};
  for (const a of assignments) {
    if (!a.classId) continue;
    const cid = a.classId._id.toString();
    if (!classMap[cid]) {
      const studentCount = await Enrollment.countDocuments({ classId: a.classId._id, status: 'ACTIVE' });
      classMap[cid] = {
        classId:       a.classId._id,
        className:     a.classId.name,
        semester:      a.classId.semester,
        section:       a.classId.section,
        academicYear:  a.academicYear,
        course:        a.classId.courseId ? { id: a.classId.courseId._id, name: a.classId.courseId.name, code: a.classId.courseId.code } : null,
        studentCount,
        subjects:      [],
      };
    }
    if (a.subjectId) {
      classMap[cid].subjects.push({
        id: a.subjectId._id,
        name: a.subjectId.name,
        code: a.subjectId.code,
        credits: a.subjectId.credits,
        type: a.subjectId.type,
      });
    }
  }

  return Object.values(classMap);
}

/**
 * 5. GET FACULTY CLASS DETAILS
 */
async function getFacultyClassDetails(userId, classId) {
  if (!isValidObjectId(classId)) throw new AppError('Invalid class ID format', 400, 'INVALID_ID');

  // Verify faculty assignment
  const assignment = await FacultyAssignment.findOne({ facultyId: userId, classId, status: 'ACTIVE' }).lean();
  if (!assignment) {
    throw new AppError('You are not assigned to teach this class.', 403, 'FORBIDDEN');
  }

  const cls = await Class.findById(classId).populate('courseId', 'name code').lean();
  if (!cls) throw new AppError('Class not found', 404, 'CLASS_NOT_FOUND');

  const assignments = await FacultyAssignment.find({ facultyId: userId, classId, status: 'ACTIVE' })
    .populate('subjectId', 'name code credits type')
    .lean();

  const studentCount = await Enrollment.countDocuments({ classId, status: 'ACTIVE' });

  return {
    classId:      cls._id,
    className:    cls.name,
    semester:     cls.semester,
    section:      cls.section,
    academicYear: cls.academicYear,
    course:       cls.courseId ? { id: cls.courseId._id, name: cls.courseId.name, code: cls.courseId.code } : null,
    studentCount,
    assignedSubjects: assignments.map(a => a.subjectId ? {
      id: a.subjectId._id,
      name: a.subjectId.name,
      code: a.subjectId.code,
      credits: a.subjectId.credits,
      type: a.subjectId.type,
    } : null).filter(Boolean),
  };
}

/**
 * 6. GET FACULTY CLASS STUDENTS
 */
async function getFacultyClassStudents(userId, classId, { page, limit, search }) {
  if (!isValidObjectId(classId)) throw new AppError('Invalid class ID format', 400, 'INVALID_ID');

  // Verify faculty assignment
  const assignment = await FacultyAssignment.findOne({ facultyId: userId, classId, status: 'ACTIVE' }).lean();
  if (!assignment) {
    throw new AppError('You are not assigned to teach this class.', 403, 'FORBIDDEN');
  }

  const { page: p, limit: l, skip } = parsePagination(page, limit);

  const enrollments = await Enrollment.find({ classId, status: 'ACTIVE' })
    .populate('studentId', '-passwordHash')
    .sort({ createdAt: -1 })
    .lean();

  const studentIds = enrollments.map(e => e.studentId?._id).filter(Boolean);
  const profiles = await StudentProfile.find({ userId: { $in: studentIds } }).lean();
  const profileMap = {};
  profiles.forEach(pr => { profileMap[pr.userId.toString()] = pr; });

  let students = enrollments.map(e => {
    const s = e.studentId;
    if (!s) return null;
    const pr = profileMap[s._id.toString()];
    return {
      id:               s._id,
      name:             s.name,
      email:            s.email,
      phone:            s.phone,
      enrollmentNumber: pr ? pr.enrollmentNumber : '',
      rollNumber:       pr ? pr.rollNumber : '',
      semester:         pr ? pr.semester : 1,
      section:          pr ? pr.section : 'A',
      faceEnrolled:     pr ? pr.faceEnrolled : false,
      status:           s.isActive ? 'ACTIVE' : 'INACTIVE',
    };
  }).filter(Boolean);

  if (search && search.trim()) {
    const s = search.trim().toLowerCase();
    students = students.filter(st =>
      st.name.toLowerCase().includes(s) ||
      st.email.toLowerCase().includes(s) ||
      st.rollNumber.toLowerCase().includes(s) ||
      st.enrollmentNumber.toLowerCase().includes(s)
    );
  }

  const total = students.length;
  const paginated = students.slice(skip, skip + l);

  return { students: paginated, pagination: buildPagination(p, l, total) };
}

/**
 * 7. GET FACULTY TIMETABLE
 */
async function getFacultyTimetable(userId, { day, academicYear }) {
  const filter = { facultyId: userId, status: 'ACTIVE' };
  if (day) filter.dayOfWeek = day.toUpperCase();
  if (academicYear) filter.academicYear = academicYear;

  const slots = await Timetable.find(filter)
    .populate('classId', 'name semester section academicYear')
    .populate('subjectId', 'name code credits type')
    .populate('roomId', 'name building capacity')
    .sort({ dayOfWeek: 1, startTime: 1 })
    .lean();

  return slots.map(s => ({
    id:          s._id,
    dayOfWeek:   s.dayOfWeek,
    startTime:   s.startTime,
    endTime:     s.endTime,
    academicYear:s.academicYear,
    class:       s.classId ? { id: s.classId._id, name: s.classId.name, semester: s.classId.semester, section: s.classId.section } : null,
    subject:     s.subjectId ? { id: s.subjectId._id, name: s.subjectId.name, code: s.subjectId.code, credits: s.subjectId.credits, type: s.subjectId.type } : null,
    room:        s.roomId ? { id: s.roomId._id, name: s.roomId.name, building: s.roomId.building } : null,
  }));
}

/**
 * 8. GET FACULTY TODAY'S CLASSES
 */
async function getFacultyTodayClasses(userId) {
  const currentDay = getCurrentDayOfWeek();
  return getFacultyTimetable(userId, { day: currentDay });
}

/**
 * 9. GET FACULTY ASSIGNED SUBJECTS
 */
async function getFacultySubjects(userId) {
  const assignments = await FacultyAssignment.find({ facultyId: userId, status: 'ACTIVE' })
    .populate('subjectId', 'name code credits type courseId')
    .populate({
      path: 'classId',
      select: 'name semester section academicYear',
      populate: { path: 'courseId', select: 'name code' },
    })
    .sort({ createdAt: -1 })
    .lean();

  return assignments
    .filter(a => a.subjectId)
    .map(a => ({
      assignmentId: a._id,
      academicYear: a.academicYear,
      subject:      { id: a.subjectId._id, name: a.subjectId.name, code: a.subjectId.code, credits: a.subjectId.credits, type: a.subjectId.type },
      class:        a.classId ? { id: a.classId._id, name: a.classId.name, semester: a.classId.semester, section: a.classId.section } : null,
    }));
}

/**
 * 10. GET FACULTY NOTIFICATIONS
 */
async function getFacultyNotifications(userId, { page, limit, isRead }) {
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

/**
 * 13. GET FACULTY ATTENDANCE HISTORY (READ-ONLY)
 */
async function getFacultyAttendanceHistory(userId, { page, limit, classId, subjectId, startDate, endDate }) {
  const { page: p, limit: l, skip } = parsePagination(page, limit);
  const filter = { facultyId: userId };

  if (classId && isValidObjectId(classId)) filter.classId = classId;
  if (subjectId && isValidObjectId(subjectId)) filter.subjectId = subjectId;
  if (startDate || endDate) {
    filter.startedAt = {};
    if (startDate) filter.startedAt.$gte = new Date(startDate);
    if (endDate) filter.startedAt.$lte = new Date(endDate);
  }

  const [sessions, total] = await Promise.all([
    AttendanceSession.find(filter)
      .populate('classId', 'name semester section')
      .populate('subjectId', 'name code')
      .populate('roomId', 'name')
      .sort({ startedAt: -1 })
      .skip(skip)
      .limit(l)
      .lean(),
    AttendanceSession.countDocuments(filter),
  ]);

  return { sessions, pagination: buildPagination(p, l, total) };
}

/**
 * 14. GET FACULTY ATTENDANCE SUMMARY
 */
async function getFacultyAttendanceSummary(userId) {
  const sessions = await AttendanceSession.find({ facultyId: userId }).lean();
  const sessionIds = sessions.map(s => s._id);

  const totalSessions = sessions.length;
  const records = await AttendanceRecord.find({ sessionId: { $in: sessionIds } }).lean();
  const totalTracked = records.length;
  const presentTracked = records.filter(r => r.status === 'PRESENT').length;
  const averageAttendance = totalTracked > 0 ? parseFloat(((presentTracked / totalTracked) * 100).toFixed(1)) : 0;

  return {
    sessions: totalSessions,
    studentsTracked: totalTracked,
    averageAttendance,
    subjects: [],
  };
}

module.exports = {
  getFacultyDashboard,
  getFacultyProfile,
  updateFacultyProfile,
  getFacultyClasses,
  getFacultyClassDetails,
  getFacultyClassStudents,
  getFacultyTimetable,
  getFacultyTodayClasses,
  getFacultySubjects,
  getFacultyNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  getFacultyAttendanceHistory,
  getFacultyAttendanceSummary,
};
