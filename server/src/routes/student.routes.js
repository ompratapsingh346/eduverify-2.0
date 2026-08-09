'use strict';

const express                                                = require('express');
const router                                                 = express.Router();
const studentController                                      = require('../controllers/student.controller');
const studentAttendanceController                            = require('../controllers/studentAttendance.controller');
const authenticate                                           = require('../middleware/authenticate');
const authorize                                              = require('../middleware/authorize');
const { scanLimiter, gpsLimiter, faceLimiter, confirmLimiter } = require('../middleware/rateLimiter');

// Protect all student routes with authentication & STUDENT role authorization
router.use(authenticate);
router.use(authorize('STUDENT'));

// Dashboard & Profile
router.get('/dashboard',                  studentController.getDashboard);
router.get('/profile',                    studentController.getProfile);
router.put('/profile',                    studentController.updateProfile);

// Classes & Timetable
router.get('/timetable',                  studentController.getTimetable);
router.get('/today',                      studentController.getTodayClasses);
router.get('/classes',                    studentController.getClasses);

// Attendance Verification Pipeline (Part 8, 9, 10 & 11 Engine)
router.post('/attendance/scan',           scanLimiter,    studentAttendanceController.scanQr);
router.post('/attendance/verify-gps',     gpsLimiter,     studentAttendanceController.verifyGps);
router.post('/attendance/face/challenge', faceLimiter,    studentAttendanceController.issueFaceChallenge);
router.post('/attendance/verify-face',    faceLimiter,    studentAttendanceController.verifyFace);
router.post('/attendance/confirm',        confirmLimiter, studentAttendanceController.confirmAttendance);

// Attendance History & Summary (Read-Only)
router.get('/attendance',                 studentController.getAttendanceHistory);
router.get('/attendance/summary',         studentController.getAttendanceSummary);
router.get('/attendance/subject/:subjectId', studentController.getSubjectAttendance);

// Notifications
router.get('/notifications',              studentController.getNotifications);
router.patch('/notifications/read-all',   studentController.markAllNotificationsRead);
router.patch('/notifications/:id/read',   studentController.markNotificationRead);

module.exports = router;
