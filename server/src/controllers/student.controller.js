'use strict';

const studentService = require('../services/student.service');
const { sendSuccess, sendList } = require('../utils/response');

async function getDashboard(req, res, next) {
  try {
    const data = await studentService.getStudentDashboard(req.user.id);
    return sendSuccess(res, { data, message: 'Student dashboard loaded successfully' });
  } catch (err) { next(err); }
}

async function getProfile(req, res, next) {
  try {
    const data = await studentService.getStudentProfile(req.user.id);
    return sendSuccess(res, { data });
  } catch (err) { next(err); }
}

async function updateProfile(req, res, next) {
  try {
    const data = await studentService.updateStudentProfile(req.user.id, req.body);
    return sendSuccess(res, { data, message: 'Profile updated successfully' });
  } catch (err) { next(err); }
}

async function getTimetable(req, res, next) {
  try {
    const data = await studentService.getStudentTimetable(req.user.id, req.query);
    return sendSuccess(res, { data, message: 'Student timetable loaded' });
  } catch (err) { next(err); }
}

async function getTodayClasses(req, res, next) {
  try {
    const data = await studentService.getStudentTodayClasses(req.user.id);
    return sendSuccess(res, { data, message: "Today's classes loaded" });
  } catch (err) { next(err); }
}

async function getClasses(req, res, next) {
  try {
    const data = await studentService.getStudentClasses(req.user.id);
    return sendSuccess(res, { data, message: 'Enrolled classes loaded' });
  } catch (err) { next(err); }
}

async function getAttendanceHistory(req, res, next) {
  try {
    const { records, pagination } = await studentService.getStudentAttendanceHistory(req.user.id, req.query);
    return sendList(res, { data: records, pagination, message: 'Attendance history loaded' });
  } catch (err) { next(err); }
}

async function getAttendanceSummary(req, res, next) {
  try {
    const data = await studentService.getStudentAttendanceSummary(req.user.id);
    return sendSuccess(res, { data, message: 'Attendance summary calculated' });
  } catch (err) { next(err); }
}

async function getSubjectAttendance(req, res, next) {
  try {
    const data = await studentService.getStudentSubjectAttendance(req.user.id, req.params.subjectId);
    return sendSuccess(res, { data, message: 'Subject attendance details loaded' });
  } catch (err) { next(err); }
}

async function getNotifications(req, res, next) {
  try {
    const { notifications, pagination } = await studentService.getStudentNotifications(req.user.id, req.query);
    return sendList(res, { data: notifications, pagination, message: 'Notifications loaded' });
  } catch (err) { next(err); }
}

async function markNotificationRead(req, res, next) {
  try {
    const data = await studentService.markNotificationRead(req.user.id, req.params.id);
    return sendSuccess(res, { data, message: 'Notification marked as read' });
  } catch (err) { next(err); }
}

async function markAllNotificationsRead(req, res, next) {
  try {
    const result = await studentService.markAllNotificationsRead(req.user.id);
    return sendSuccess(res, { message: result.message });
  } catch (err) { next(err); }
}

module.exports = {
  getDashboard,
  getProfile,
  updateProfile,
  getTimetable,
  getTodayClasses,
  getClasses,
  getAttendanceHistory,
  getAttendanceSummary,
  getSubjectAttendance,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
};
