'use strict';

const adminService = require('../services/admin.service');
const { sendSuccess, sendList } = require('../utils/response');

// ── Departments ──────────────────────────────────────────────
async function getDepartments(req, res, next) {
  try {
    const { departments, pagination } = await adminService.getDepartments(req.query);
    return sendList(res, { data: departments, pagination, message: 'Departments retrieved successfully' });
  } catch (err) { next(err); }
}

async function getDepartmentById(req, res, next) {
  try {
    const dept = await adminService.getDepartmentById(req.params.id);
    return sendSuccess(res, { data: dept });
  } catch (err) { next(err); }
}

async function createDepartment(req, res, next) {
  try {
    const dept = await adminService.createDepartment(req.body, req.user.id, req);
    return sendSuccess(res, { data: dept, message: 'Department created successfully', status: 201 });
  } catch (err) { next(err); }
}

async function updateDepartment(req, res, next) {
  try {
    const dept = await adminService.updateDepartment(req.params.id, req.body, req.user.id, req);
    return sendSuccess(res, { data: dept, message: 'Department updated successfully' });
  } catch (err) { next(err); }
}

async function updateDepartmentStatus(req, res, next) {
  try {
    const dept = await adminService.updateDepartmentStatus(req.params.id, req.body.status, req.user.id, req);
    return sendSuccess(res, { data: dept, message: 'Department status updated successfully' });
  } catch (err) { next(err); }
}

async function deleteDepartment(req, res, next) {
  try {
    const result = await adminService.deleteDepartment(req.params.id, req.user.id, req);
    return sendSuccess(res, { message: result.message });
  } catch (err) { next(err); }
}

// ── Courses ──────────────────────────────────────────────────
async function getCourses(req, res, next) {
  try {
    const { courses, pagination } = await adminService.getCourses(req.query);
    return sendList(res, { data: courses, pagination, message: 'Courses retrieved successfully' });
  } catch (err) { next(err); }
}

async function getCourseById(req, res, next) {
  try {
    const course = await adminService.getCourseById(req.params.id);
    return sendSuccess(res, { data: course });
  } catch (err) { next(err); }
}

async function createCourse(req, res, next) {
  try {
    const course = await adminService.createCourse(req.body, req.user.id, req);
    return sendSuccess(res, { data: course, message: 'Course created successfully', status: 201 });
  } catch (err) { next(err); }
}

async function updateCourse(req, res, next) {
  try {
    const course = await adminService.updateCourse(req.params.id, req.body, req.user.id, req);
    return sendSuccess(res, { data: course, message: 'Course updated successfully' });
  } catch (err) { next(err); }
}

async function updateCourseStatus(req, res, next) {
  try {
    const course = await adminService.updateCourseStatus(req.params.id, req.body.status, req.user.id, req);
    return sendSuccess(res, { data: course, message: 'Course status updated successfully' });
  } catch (err) { next(err); }
}

async function deleteCourse(req, res, next) {
  try {
    const result = await adminService.deleteCourse(req.params.id, req.user.id, req);
    return sendSuccess(res, { message: result.message });
  } catch (err) { next(err); }
}

// ── Classes ──────────────────────────────────────────────────
async function getClasses(req, res, next) {
  try {
    const { classes, pagination } = await adminService.getClasses(req.query);
    return sendList(res, { data: classes, pagination, message: 'Classes retrieved successfully' });
  } catch (err) { next(err); }
}

async function getClassById(req, res, next) {
  try {
    const cls = await adminService.getClassById(req.params.id);
    return sendSuccess(res, { data: cls });
  } catch (err) { next(err); }
}

async function createClass(req, res, next) {
  try {
    const cls = await adminService.createClass(req.body, req.user.id, req);
    return sendSuccess(res, { data: cls, message: 'Class created successfully', status: 201 });
  } catch (err) { next(err); }
}

async function updateClass(req, res, next) {
  try {
    const cls = await adminService.updateClass(req.params.id, req.body, req.user.id, req);
    return sendSuccess(res, { data: cls, message: 'Class updated successfully' });
  } catch (err) { next(err); }
}

async function updateClassStatus(req, res, next) {
  try {
    const cls = await adminService.updateClassStatus(req.params.id, req.body.status, req.user.id, req);
    return sendSuccess(res, { data: cls, message: 'Class status updated successfully' });
  } catch (err) { next(err); }
}

async function deleteClass(req, res, next) {
  try {
    const result = await adminService.deleteClass(req.params.id, req.user.id, req);
    return sendSuccess(res, { message: result.message });
  } catch (err) { next(err); }
}

// ── Subjects ─────────────────────────────────────────────────
async function getSubjects(req, res, next) {
  try {
    const { subjects, pagination } = await adminService.getSubjects(req.query);
    return sendList(res, { data: subjects, pagination, message: 'Subjects retrieved successfully' });
  } catch (err) { next(err); }
}

async function getSubjectById(req, res, next) {
  try {
    const subj = await adminService.getSubjectById(req.params.id);
    return sendSuccess(res, { data: subj });
  } catch (err) { next(err); }
}

async function createSubject(req, res, next) {
  try {
    const subj = await adminService.createSubject(req.body, req.user.id, req);
    return sendSuccess(res, { data: subj, message: 'Subject created successfully', status: 201 });
  } catch (err) { next(err); }
}

async function updateSubject(req, res, next) {
  try {
    const subj = await adminService.updateSubject(req.params.id, req.body, req.user.id, req);
    return sendSuccess(res, { data: subj, message: 'Subject updated successfully' });
  } catch (err) { next(err); }
}

async function updateSubjectStatus(req, res, next) {
  try {
    const subj = await adminService.updateSubjectStatus(req.params.id, req.body.status, req.user.id, req);
    return sendSuccess(res, { data: subj, message: 'Subject status updated successfully' });
  } catch (err) { next(err); }
}

async function deleteSubject(req, res, next) {
  try {
    const result = await adminService.deleteSubject(req.params.id, req.user.id, req);
    return sendSuccess(res, { message: result.message });
  } catch (err) { next(err); }
}

// ── Rooms ────────────────────────────────────────────────────
async function getRooms(req, res, next) {
  try {
    const { rooms, pagination } = await adminService.getRooms(req.query);
    return sendList(res, { data: rooms, pagination, message: 'Rooms retrieved successfully' });
  } catch (err) { next(err); }
}

async function getRoomById(req, res, next) {
  try {
    const room = await adminService.getRoomById(req.params.id);
    return sendSuccess(res, { data: room });
  } catch (err) { next(err); }
}

async function createRoom(req, res, next) {
  try {
    const room = await adminService.createRoom(req.body, req.user.id, req);
    return sendSuccess(res, { data: room, message: 'Room created successfully', status: 201 });
  } catch (err) { next(err); }
}

async function updateRoom(req, res, next) {
  try {
    const room = await adminService.updateRoom(req.params.id, req.body, req.user.id, req);
    return sendSuccess(res, { data: room, message: 'Room updated successfully' });
  } catch (err) { next(err); }
}

async function updateRoomStatus(req, res, next) {
  try {
    const room = await adminService.updateRoomStatus(req.params.id, req.body.status, req.user.id, req);
    return sendSuccess(res, { data: room, message: 'Room status updated successfully' });
  } catch (err) { next(err); }
}

async function deleteRoom(req, res, next) {
  try {
    const result = await adminService.deleteRoom(req.params.id, req.user.id, req);
    return sendSuccess(res, { message: result.message });
  } catch (err) { next(err); }
}

// ── Students ─────────────────────────────────────────────────
async function getStudents(req, res, next) {
  try {
    const { students, pagination } = await adminService.getStudents(req.query);
    return sendList(res, { data: students, pagination, message: 'Students retrieved successfully' });
  } catch (err) { next(err); }
}

async function getStudentById(req, res, next) {
  try {
    const student = await adminService.getStudentById(req.params.id);
    return sendSuccess(res, { data: student });
  } catch (err) { next(err); }
}

async function createStudent(req, res, next) {
  try {
    const student = await adminService.createStudent(req.body, req.user.id, req);
    return sendSuccess(res, { data: student, message: 'Student created successfully', status: 201 });
  } catch (err) { next(err); }
}

async function updateStudent(req, res, next) {
  try {
    const student = await adminService.updateStudent(req.params.id, req.body, req.user.id, req);
    return sendSuccess(res, { data: student, message: 'Student updated successfully' });
  } catch (err) { next(err); }
}

async function updateStudentStatus(req, res, next) {
  try {
    const student = await adminService.updateStudentStatus(req.params.id, req.body.status, req.user.id, req);
    return sendSuccess(res, { data: student, message: 'Student status updated successfully' });
  } catch (err) { next(err); }
}

// ── Faculty ──────────────────────────────────────────────────
async function getFaculty(req, res, next) {
  try {
    const { faculty, pagination } = await adminService.getFaculty(req.query);
    return sendList(res, { data: faculty, pagination, message: 'Faculty members retrieved successfully' });
  } catch (err) { next(err); }
}

async function getFacultyById(req, res, next) {
  try {
    const faculty = await adminService.getFacultyById(req.params.id);
    return sendSuccess(res, { data: faculty });
  } catch (err) { next(err); }
}

async function createFaculty(req, res, next) {
  try {
    const faculty = await adminService.createFaculty(req.body, req.user.id, req);
    return sendSuccess(res, { data: faculty, message: 'Faculty member created successfully', status: 201 });
  } catch (err) { next(err); }
}

async function updateFaculty(req, res, next) {
  try {
    const faculty = await adminService.updateFaculty(req.params.id, req.body, req.user.id, req);
    return sendSuccess(res, { data: faculty, message: 'Faculty member updated successfully' });
  } catch (err) { next(err); }
}

async function updateFacultyStatus(req, res, next) {
  try {
    const faculty = await adminService.updateFacultyStatus(req.params.id, req.body.status, req.user.id, req);
    return sendSuccess(res, { data: faculty, message: 'Faculty status updated successfully' });
  } catch (err) { next(err); }
}

// ── Enrollments ──────────────────────────────────────────────
async function getEnrollments(req, res, next) {
  try {
    const { enrollments, pagination } = await adminService.getEnrollments(req.query);
    return sendList(res, { data: enrollments, pagination, message: 'Enrollments retrieved successfully' });
  } catch (err) { next(err); }
}

async function createEnrollment(req, res, next) {
  try {
    const enrollment = await adminService.createEnrollment(req.body, req.user.id, req);
    return sendSuccess(res, { data: enrollment, message: 'Student enrolled successfully', status: 201 });
  } catch (err) { next(err); }
}

async function deleteEnrollment(req, res, next) {
  try {
    const result = await adminService.deleteEnrollment(req.params.id, req.user.id, req);
    return sendSuccess(res, { message: result.message });
  } catch (err) { next(err); }
}

// ── Assignments ──────────────────────────────────────────────
async function getAssignments(req, res, next) {
  try {
    const { assignments, pagination } = await adminService.getAssignments(req.query);
    return sendList(res, { data: assignments, pagination, message: 'Faculty assignments retrieved successfully' });
  } catch (err) { next(err); }
}

async function createAssignment(req, res, next) {
  try {
    const assignment = await adminService.createAssignment(req.body, req.user.id, req);
    return sendSuccess(res, { data: assignment, message: 'Faculty assigned successfully', status: 201 });
  } catch (err) { next(err); }
}

async function deleteAssignment(req, res, next) {
  try {
    const result = await adminService.deleteAssignment(req.params.id, req.user.id, req);
    return sendSuccess(res, { message: result.message });
  } catch (err) { next(err); }
}

// ── Timetable ────────────────────────────────────────────────
async function getTimetable(req, res, next) {
  try {
    const { timetable, pagination } = await adminService.getTimetable(req.query);
    return sendList(res, { data: timetable, pagination, message: 'Timetable slots retrieved successfully' });
  } catch (err) { next(err); }
}

async function getTimetableSlotById(req, res, next) {
  try {
    const slot = await adminService.getTimetableSlotById(req.params.id);
    return sendSuccess(res, { data: slot });
  } catch (err) { next(err); }
}

async function createTimetableSlot(req, res, next) {
  try {
    const slot = await adminService.createTimetableSlot(req.body, req.user.id, req);
    return sendSuccess(res, { data: slot, message: 'Timetable slot created successfully', status: 201 });
  } catch (err) { next(err); }
}

async function updateTimetableSlot(req, res, next) {
  try {
    const slot = await adminService.updateTimetableSlot(req.params.id, req.body, req.user.id, req);
    return sendSuccess(res, { data: slot, message: 'Timetable slot updated successfully' });
  } catch (err) { next(err); }
}

async function deleteTimetableSlot(req, res, next) {
  try {
    const result = await adminService.deleteTimetableSlot(req.params.id, req.user.id, req);
    return sendSuccess(res, { message: result.message });
  } catch (err) { next(err); }
}

// ── Dashboard & Search ───────────────────────────────────────
async function getDashboardSummary(req, res, next) {
  try {
    const summary = await adminService.getDashboardSummary();
    return sendSuccess(res, { data: summary, message: 'Dashboard summary retrieved' });
  } catch (err) { next(err); }
}

async function globalSearch(req, res, next) {
  try {
    const results = await adminService.globalSearch(req.query.q);
    return sendSuccess(res, { data: results, message: 'Search results' });
  } catch (err) { next(err); }
}

// ── Audit Logs ───────────────────────────────────────────────
async function getAuditLogs(req, res, next) {
  try {
    const { logs, pagination } = await adminService.getAuditLogs(req.query);
    return sendList(res, { data: logs, pagination, message: 'Audit logs retrieved' });
  } catch (err) { next(err); }
}

module.exports = {
  // Departments
  getDepartments, getDepartmentById, createDepartment, updateDepartment, updateDepartmentStatus, deleteDepartment,
  // Courses
  getCourses, getCourseById, createCourse, updateCourse, updateCourseStatus, deleteCourse,
  // Classes
  getClasses, getClassById, createClass, updateClass, updateClassStatus, deleteClass,
  // Subjects
  getSubjects, getSubjectById, createSubject, updateSubject, updateSubjectStatus, deleteSubject,
  // Rooms
  getRooms, getRoomById, createRoom, updateRoom, updateRoomStatus, deleteRoom,
  // Students
  getStudents, getStudentById, createStudent, updateStudent, updateStudentStatus,
  // Faculty
  getFaculty, getFacultyById, createFaculty, updateFaculty, updateFacultyStatus,
  // Enrollments
  getEnrollments, createEnrollment, deleteEnrollment,
  // Assignments
  getAssignments, createAssignment, deleteAssignment,
  // Timetable
  getTimetable, getTimetableSlotById, createTimetableSlot, updateTimetableSlot, deleteTimetableSlot,
  // Dashboard & Search
  getDashboardSummary, globalSearch,
  // Audit Logs
  getAuditLogs,
};
