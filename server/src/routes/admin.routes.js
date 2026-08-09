'use strict';

const express         = require('express');
const router          = express.Router();
const adminController = require('../controllers/admin.controller');
const authenticate    = require('../middleware/authenticate');
const authorize       = require('../middleware/authorize');

// Protect all admin routes with authentication & ADMIN role authorization
router.use(authenticate);
router.use(authorize('ADMIN'));

// ── Dashboard & Global Search ────────────────────────────────
router.get('/dashboard', adminController.getDashboardSummary);
router.get('/search',    adminController.globalSearch);
router.get('/audit-logs',adminController.getAuditLogs);

// ── Departments ──────────────────────────────────────────────
router.get('/departments',            adminController.getDepartments);
router.get('/departments/:id',        adminController.getDepartmentById);
router.post('/departments',           adminController.createDepartment);
router.put('/departments/:id',        adminController.updateDepartment);
router.patch('/departments/:id/status', adminController.updateDepartmentStatus);
router.delete('/departments/:id',     adminController.deleteDepartment);

// ── Courses ──────────────────────────────────────────────────
router.get('/courses',                adminController.getCourses);
router.get('/courses/:id',            adminController.getCourseById);
router.post('/courses',               adminController.createCourse);
router.put('/courses/:id',            adminController.updateCourse);
router.patch('/courses/:id/status',   adminController.updateCourseStatus);
router.delete('/courses/:id',         adminController.deleteCourse);

// ── Classes ──────────────────────────────────────────────────
router.get('/classes',                adminController.getClasses);
router.get('/classes/:id',            adminController.getClassById);
router.post('/classes',               adminController.createClass);
router.put('/classes/:id',            adminController.updateClass);
router.patch('/classes/:id/status',   adminController.updateClassStatus);
router.delete('/classes/:id',         adminController.deleteClass);

// ── Subjects ─────────────────────────────────────────────────
router.get('/subjects',               adminController.getSubjects);
router.get('/subjects/:id',           adminController.getSubjectById);
router.post('/subjects',              adminController.createSubject);
router.put('/subjects/:id',           adminController.updateSubject);
router.patch('/subjects/:id/status',  adminController.updateSubjectStatus);
router.delete('/subjects/:id',        adminController.deleteSubject);

// ── Rooms ────────────────────────────────────────────────────
router.get('/rooms',                  adminController.getRooms);
router.get('/rooms/:id',              adminController.getRoomById);
router.post('/rooms',                 adminController.createRoom);
router.put('/rooms/:id',              adminController.updateRoom);
router.patch('/rooms/:id/status',     adminController.updateRoomStatus);
router.delete('/rooms/:id',           adminController.deleteRoom);

// ── Students ─────────────────────────────────────────────────
router.get('/students',               adminController.getStudents);
router.get('/students/:id',           adminController.getStudentById);
router.post('/students',              adminController.createStudent);
router.put('/students/:id',           adminController.updateStudent);
router.patch('/students/:id/status',  adminController.updateStudentStatus);

// ── Faculty ──────────────────────────────────────────────────
router.get('/faculty',                adminController.getFaculty);
router.get('/faculty/:id',            adminController.getFacultyById);
router.post('/faculty',               adminController.createFaculty);
router.put('/faculty/:id',            adminController.updateFaculty);
router.patch('/faculty/:id/status',   adminController.updateFacultyStatus);

// ── Enrollments ──────────────────────────────────────────────
router.get('/enrollments',            adminController.getEnrollments);
router.post('/enrollments',           adminController.createEnrollment);
router.delete('/enrollments/:id',     adminController.deleteEnrollment);

// ── Faculty Assignments ──────────────────────────────────────
router.get('/assignments',            adminController.getAssignments);
router.post('/assignments',           adminController.createAssignment);
router.delete('/assignments/:id',     adminController.deleteAssignment);

// ── Timetable ────────────────────────────────────────────────
router.get('/timetable',              adminController.getTimetable);
router.get('/timetable/:id',          adminController.getTimetableSlotById);
router.post('/timetable',             adminController.createTimetableSlot);
router.put('/timetable/:id',          adminController.updateTimetableSlot);
router.delete('/timetable/:id',       adminController.deleteTimetableSlot);

module.exports = router;
