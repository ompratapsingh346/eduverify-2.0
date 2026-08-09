'use strict';

const express                     = require('express');
const router                      = express.Router();
const facultyController           = require('../controllers/faculty.controller');
const facultyAttendanceController = require('../controllers/facultyAttendance.controller');
const authenticate                = require('../middleware/authenticate');
const authorize                   = require('../middleware/authorize');
const { qrRefreshLimiter }        = require('../middleware/rateLimiter');

// Protect all faculty routes with authentication & FACULTY role authorization
router.use(authenticate);
router.use(authorize('FACULTY'));

// Dashboard & Profile
router.get('/dashboard',              facultyController.getDashboard);
router.get('/profile',                facultyController.getProfile);
router.put('/profile',                facultyController.updateProfile);

// Classes & Timetable & Subjects
router.get('/classes',                facultyController.getClasses);
router.get('/classes/:classId',       facultyController.getClassDetails);
router.get('/classes/:classId/students', facultyController.getClassStudents);
router.get('/timetable',              facultyController.getTimetable);
router.get('/today',                  facultyController.getTodayClasses);
router.get('/subjects',               facultyController.getSubjects);

// Notifications
router.get('/notifications',          facultyController.getNotifications);
router.patch('/notifications/read-all',facultyController.markAllNotificationsRead);
router.patch('/notifications/:id/read',facultyController.markNotificationRead);

// Attendance Sessions (Part 8 & Part 11 Engine)
router.post('/attendance/sessions',                           facultyAttendanceController.startSession);
router.get('/attendance/sessions/:sessionId',                 facultyAttendanceController.getSessionDetails);
router.get('/attendance/sessions/:sessionId/summary',         facultyAttendanceController.getSessionSummary);
router.get('/attendance/sessions/:sessionId/students',        facultyAttendanceController.getSessionStudents);
router.post('/attendance/sessions/:sessionId/qr/refresh',   qrRefreshLimiter, facultyAttendanceController.refreshQr);
router.post('/attendance/sessions/:sessionId/end',          facultyAttendanceController.endSession);
router.post('/attendance/sessions/:sessionId/cancel',       facultyAttendanceController.cancelSession);

// Attendance History & Summary (Read-Only)
router.get('/attendance/history',     facultyController.getAttendanceHistory);
router.get('/attendance/summary',     facultyController.getAttendanceSummary);

module.exports = router;
