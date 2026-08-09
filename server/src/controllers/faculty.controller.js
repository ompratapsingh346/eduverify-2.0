'use strict';

const facultyService = require('../services/faculty.service');
const { sendSuccess, sendList } = require('../utils/response');

async function getDashboard(req, res, next) {
  try {
    const data = await facultyService.getFacultyDashboard(req.user.id);
    return sendSuccess(res, { data, message: 'Faculty dashboard loaded successfully' });
  } catch (err) { next(err); }
}

async function getProfile(req, res, next) {
  try {
    const data = await facultyService.getFacultyProfile(req.user.id);
    return sendSuccess(res, { data });
  } catch (err) { next(err); }
}

async function updateProfile(req, res, next) {
  try {
    const data = await facultyService.updateFacultyProfile(req.user.id, req.body);
    return sendSuccess(res, { data, message: 'Profile updated successfully' });
  } catch (err) { next(err); }
}

async function getClasses(req, res, next) {
  try {
    const data = await facultyService.getFacultyClasses(req.user.id);
    return sendSuccess(res, { data, message: 'Assigned classes loaded' });
  } catch (err) { next(err); }
}

async function getClassDetails(req, res, next) {
  try {
    const data = await facultyService.getFacultyClassDetails(req.user.id, req.params.classId);
    return sendSuccess(res, { data });
  } catch (err) { next(err); }
}

async function getClassStudents(req, res, next) {
  try {
    const { students, pagination } = await facultyService.getFacultyClassStudents(req.user.id, req.params.classId, req.query);
    return sendList(res, { data: students, pagination, message: 'Class students loaded' });
  } catch (err) { next(err); }
}

async function getTimetable(req, res, next) {
  try {
    const data = await facultyService.getFacultyTimetable(req.user.id, req.query);
    return sendSuccess(res, { data, message: 'Faculty timetable loaded' });
  } catch (err) { next(err); }
}

async function getTodayClasses(req, res, next) {
  try {
    const data = await facultyService.getFacultyTodayClasses(req.user.id);
    return sendSuccess(res, { data, message: "Today's classes loaded" });
  } catch (err) { next(err); }
}

async function getSubjects(req, res, next) {
  try {
    const data = await facultyService.getFacultySubjects(req.user.id);
    return sendSuccess(res, { data, message: 'Assigned subjects loaded' });
  } catch (err) { next(err); }
}

async function getNotifications(req, res, next) {
  try {
    const { notifications, pagination } = await facultyService.getFacultyNotifications(req.user.id, req.query);
    return sendList(res, { data: notifications, pagination, message: 'Notifications loaded' });
  } catch (err) { next(err); }
}

async function markNotificationRead(req, res, next) {
  try {
    const data = await facultyService.markNotificationRead(req.user.id, req.params.id);
    return sendSuccess(res, { data, message: 'Notification marked as read' });
  } catch (err) { next(err); }
}

async function markAllNotificationsRead(req, res, next) {
  try {
    const result = await facultyService.markAllNotificationsRead(req.user.id);
    return sendSuccess(res, { message: result.message });
  } catch (err) { next(err); }
}

async function getAttendanceHistory(req, res, next) {
  try {
    const { sessions, pagination } = await facultyService.getFacultyAttendanceHistory(req.user.id, req.query);
    return sendList(res, { data: sessions, pagination, message: 'Attendance history loaded' });
  } catch (err) { next(err); }
}

async function getAttendanceSummary(req, res, next) {
  try {
    const data = await facultyService.getFacultyAttendanceSummary(req.user.id);
    return sendSuccess(res, { data, message: 'Attendance summary loaded' });
  } catch (err) { next(err); }
}

module.exports = {
  getDashboard,
  getProfile,
  updateProfile,
  getClasses,
  getClassDetails,
  getClassStudents,
  getTimetable,
  getTodayClasses,
  getSubjects,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  getAttendanceHistory,
  getAttendanceSummary,
};
