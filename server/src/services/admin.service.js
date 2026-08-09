'use strict';

const mongoose = require('mongoose');
const models   = require('../models');

const {
  User, StudentProfile, FacultyProfile, Department, Course, Class,
  Subject, Room, Enrollment, FacultyAssignment, Timetable, AttendanceSession,
  AuditLog, Notification
} = models;

const AppError               = require('../utils/AppError');
const { hashPassword }       = require('../utils/password');
const { buildPagination }    = require('../utils/response');
const { isValidObjectId }    = require('../utils/objectId');
const { logAudit }           = require('../utils/auditLogger');
const { isTimeOverlapping }  = require('../utils/timeOverlap');

const MAX_LIMIT = 100;

function parsePagination(queryPage, queryLimit) {
  const page  = Math.max(1, parseInt(queryPage, 10) || 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, parseInt(queryLimit, 10) || 10));
  const skip  = (page - 1) * limit;
  return { page, limit, skip };
}

// ============================================================================
// 1. DEPARTMENTS
// ============================================================================
async function getDepartments({ page, limit, search, status }) {
  const { page: p, limit: l, skip } = parsePagination(page, limit);
  const filter = {};

  if (status) filter.status = status.toUpperCase();
  if (search && search.trim()) {
    const s = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: new RegExp(s, 'i') },
      { code: new RegExp(s, 'i') },
    ];
  }

  const [departments, total] = await Promise.all([
    Department.find(filter).populate('hodUserId', 'name email').sort({ createdAt: -1 }).skip(skip).limit(l),
    Department.countDocuments(filter),
  ]);

  return { departments, pagination: buildPagination(p, l, total) };
}

async function getDepartmentById(id) {
  if (!isValidObjectId(id)) throw new AppError('Invalid department ID format', 400, 'INVALID_ID');
  const dept = await Department.findById(id).populate('hodUserId', 'name email');
  if (!dept) throw new AppError('Department not found', 404, 'DEPARTMENT_NOT_FOUND');
  return dept;
}

async function createDepartment({ name, code, description }, adminUserId, req) {
  if (!name || !name.trim()) throw new AppError('Department name is required', 400, 'MISSING_NAME');
  if (!code || !code.trim()) throw new AppError('Department code is required', 400, 'MISSING_CODE');

  const cleanCode = code.trim().toUpperCase();
  const existing = await Department.findOne({ code: cleanCode });
  if (existing) throw new AppError(`Department code ${cleanCode} already exists`, 409, 'DUPLICATE_CODE');

  const dept = await Department.create({
    name: name.trim(),
    code: cleanCode,
    description: description ? description.trim() : '',
  });

  await logAudit({
    userId: adminUserId,
    action: 'CREATE_DEPARTMENT',
    entity: 'Department',
    entityId: dept._id,
    metadata: { name: dept.name, code: dept.code },
    req,
  });

  return dept;
}

async function updateDepartment(id, { name, code, description, hodUserId }, adminUserId, req) {
  const dept = await getDepartmentById(id);

  if (code && code.trim().toUpperCase() !== dept.code) {
    const cleanCode = code.trim().toUpperCase();
    const existing = await Department.findOne({ code: cleanCode });
    if (existing) throw new AppError(`Department code ${cleanCode} already exists`, 409, 'DUPLICATE_CODE');
    dept.code = cleanCode;
  }

  if (name && name.trim()) dept.name = name.trim();
  if (description !== undefined) dept.description = description ? description.trim() : '';
  if (hodUserId !== undefined) {
    if (hodUserId && !isValidObjectId(hodUserId)) throw new AppError('Invalid HOD user ID', 400, 'INVALID_HOD_ID');
    dept.hodUserId = hodUserId || null;
  }

  await dept.save();

  await logAudit({
    userId: adminUserId,
    action: 'UPDATE_DEPARTMENT',
    entity: 'Department',
    entityId: dept._id,
    metadata: { name: dept.name, code: dept.code },
    req,
  });

  return dept;
}

async function updateDepartmentStatus(id, status, adminUserId, req) {
  if (!['ACTIVE', 'INACTIVE'].includes(status)) throw new AppError('Status must be ACTIVE or INACTIVE', 400, 'INVALID_STATUS');
  const dept = await getDepartmentById(id);
  dept.status = status;
  await dept.save();

  await logAudit({
    userId: adminUserId,
    action: 'DEACTIVATE_DEPARTMENT',
    entity: 'Department',
    entityId: dept._id,
    metadata: { status },
    req,
  });

  return dept;
}

async function deleteDepartment(id, adminUserId, req) {
  const dept = await getDepartmentById(id);

  // Dependency checks
  const [coursesCount, facultyCount] = await Promise.all([
    Course.countDocuments({ departmentId: dept._id }),
    FacultyProfile.countDocuments({ departmentId: dept._id }),
  ]);

  if (coursesCount > 0 || facultyCount > 0) {
    throw new AppError(
      'Department cannot be deleted because it has associated courses or faculty members.',
      409,
      'DEPARTMENT_HAS_DEPENDENCIES'
    );
  }

  await Department.findByIdAndDelete(dept._id);

  await logAudit({
    userId: adminUserId,
    action: 'DELETE_DEPARTMENT',
    entity: 'Department',
    entityId: dept._id,
    metadata: { name: dept.name, code: dept.code },
    req,
  });

  return { message: 'Department deleted successfully' };
}

// ============================================================================
// 2. COURSES
// ============================================================================
async function getCourses({ page, limit, search, departmentId, status }) {
  const { page: p, limit: l, skip } = parsePagination(page, limit);
  const filter = {};

  if (status) filter.status = status.toUpperCase();
  if (departmentId && isValidObjectId(departmentId)) filter.departmentId = departmentId;
  if (search && search.trim()) {
    const s = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: new RegExp(s, 'i') },
      { code: new RegExp(s, 'i') },
    ];
  }

  const [courses, total] = await Promise.all([
    Course.find(filter).populate('departmentId', 'name code').sort({ createdAt: -1 }).skip(skip).limit(l),
    Course.countDocuments(filter),
  ]);

  return { courses, pagination: buildPagination(p, l, total) };
}

async function getCourseById(id) {
  if (!isValidObjectId(id)) throw new AppError('Invalid course ID format', 400, 'INVALID_ID');
  const course = await Course.findById(id).populate('departmentId', 'name code');
  if (!course) throw new AppError('Course not found', 404, 'COURSE_NOT_FOUND');
  return course;
}

async function createCourse({ name, code, departmentId, duration, totalSemesters }, adminUserId, req) {
  if (!name || !name.trim()) throw new AppError('Course name is required', 400, 'MISSING_NAME');
  if (!code || !code.trim()) throw new AppError('Course code is required', 400, 'MISSING_CODE');
  if (!departmentId || !isValidObjectId(departmentId)) throw new AppError('Valid Department ID is required', 400, 'INVALID_DEPARTMENT_ID');

  const dept = await Department.findById(departmentId);
  if (!dept) throw new AppError('Department does not exist', 404, 'DEPARTMENT_NOT_FOUND');

  const cleanCode = code.trim().toUpperCase();
  const existing = await Course.findOne({ code: cleanCode });
  if (existing) throw new AppError(`Course code ${cleanCode} already exists`, 409, 'DUPLICATE_CODE');

  const course = await Course.create({
    name: name.trim(),
    code: cleanCode,
    departmentId,
    duration: duration || '4 Years',
    totalSemesters: totalSemesters ? parseInt(totalSemesters, 10) : 8,
  });

  await logAudit({
    userId: adminUserId,
    action: 'CREATE_COURSE',
    entity: 'Course',
    entityId: course._id,
    metadata: { name: course.name, code: course.code },
    req,
  });

  return course;
}

async function updateCourse(id, updates, adminUserId, req) {
  const course = await getCourseById(id);

  if (updates.code && updates.code.trim().toUpperCase() !== course.code) {
    const cleanCode = updates.code.trim().toUpperCase();
    const existing = await Course.findOne({ code: cleanCode });
    if (existing) throw new AppError(`Course code ${cleanCode} already exists`, 409, 'DUPLICATE_CODE');
    course.code = cleanCode;
  }

  if (updates.name) course.name = updates.name.trim();
  if (updates.departmentId && isValidObjectId(updates.departmentId)) course.departmentId = updates.departmentId;
  if (updates.duration) course.duration = updates.duration;
  if (updates.totalSemesters) course.totalSemesters = parseInt(updates.totalSemesters, 10);

  await course.save();

  await logAudit({
    userId: adminUserId,
    action: 'UPDATE_COURSE',
    entity: 'Course',
    entityId: course._id,
    metadata: { name: course.name, code: course.code },
    req,
  });

  return course;
}

async function updateCourseStatus(id, status, adminUserId, req) {
  if (!['ACTIVE', 'INACTIVE'].includes(status)) throw new AppError('Status must be ACTIVE or INACTIVE', 400, 'INVALID_STATUS');
  const course = await getCourseById(id);
  course.status = status;
  await course.save();

  await logAudit({
    userId: adminUserId,
    action: 'DEACTIVATE_COURSE',
    entity: 'Course',
    entityId: course._id,
    metadata: { status },
    req,
  });

  return course;
}

async function deleteCourse(id, adminUserId, req) {
  const course = await getCourseById(id);

  const [classesCount, subjectsCount] = await Promise.all([
    Class.countDocuments({ courseId: course._id }),
    Subject.countDocuments({ courseId: course._id }),
  ]);

  if (classesCount > 0 || subjectsCount > 0) {
    throw new AppError(
      'Course cannot be deleted because it has associated classes or subjects.',
      409,
      'COURSE_HAS_DEPENDENCIES'
    );
  }

  await Course.findByIdAndDelete(course._id);

  await logAudit({
    userId: adminUserId,
    action: 'DELETE_COURSE',
    entity: 'Course',
    entityId: course._id,
    metadata: { code: course.code },
    req,
  });

  return { message: 'Course deleted successfully' };
}

// ============================================================================
// 3. CLASSES
// ============================================================================
async function getClasses({ page, limit, search, courseId, semester, section, academicYear, status }) {
  const { page: p, limit: l, skip } = parsePagination(page, limit);
  const filter = {};

  if (status) filter.status = status.toUpperCase();
  if (courseId && isValidObjectId(courseId)) filter.courseId = courseId;
  if (semester) filter.semester = parseInt(semester, 10);
  if (section) filter.section = section.toUpperCase();
  if (academicYear) filter.academicYear = academicYear;

  if (search && search.trim()) {
    const s = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: new RegExp(s, 'i') },
      { section: new RegExp(s, 'i') },
      { academicYear: new RegExp(s, 'i') },
    ];
  }

  const [classes, total] = await Promise.all([
    Class.find(filter)
      .populate('courseId', 'name code')
      .populate('classTutorId', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(l),
    Class.countDocuments(filter),
  ]);

  return { classes, pagination: buildPagination(p, l, total) };
}

async function getClassById(id) {
  if (!isValidObjectId(id)) throw new AppError('Invalid class ID format', 400, 'INVALID_ID');
  const cls = await Class.findById(id).populate('courseId', 'name code').populate('classTutorId', 'name email');
  if (!cls) throw new AppError('Class not found', 404, 'CLASS_NOT_FOUND');
  return cls;
}

async function createClass({ name, courseId, semester, section, academicYear, classTutorId }, adminUserId, req) {
  if (!courseId || !isValidObjectId(courseId)) throw new AppError('Valid Course ID is required', 400, 'INVALID_COURSE_ID');
  if (!semester) throw new AppError('Semester is required', 400, 'MISSING_SEMESTER');
  if (!section || !section.trim()) throw new AppError('Section is required', 400, 'MISSING_SECTION');
  if (!academicYear || !academicYear.trim()) throw new AppError('Academic Year is required', 400, 'MISSING_ACADEMIC_YEAR');

  const course = await Course.findById(courseId);
  if (!course) throw new AppError('Course does not exist', 404, 'COURSE_NOT_FOUND');

  const cleanSection = section.trim().toUpperCase();
  const cleanYear = academicYear.trim();

  // Check unique class identity
  const existing = await Class.findOne({
    courseId,
    semester: parseInt(semester, 10),
    section: cleanSection,
    academicYear: cleanYear,
  });
  if (existing) {
    throw new AppError(
      `Class already exists for this course, semester ${semester}, section ${cleanSection}, and academic year ${cleanYear}`,
      409,
      'DUPLICATE_CLASS'
    );
  }

  const className = name && name.trim() ? name.trim() : `${course.code}-Sem${semester} Sec${cleanSection}`;

  const cls = await Class.create({
    name: className,
    courseId,
    semester: parseInt(semester, 10),
    section: cleanSection,
    academicYear: cleanYear,
    classTutorId: classTutorId && isValidObjectId(classTutorId) ? classTutorId : null,
  });

  await logAudit({
    userId: adminUserId,
    action: 'CREATE_CLASS',
    entity: 'Class',
    entityId: cls._id,
    metadata: { name: cls.name },
    req,
  });

  return cls;
}

async function updateClass(id, updates, adminUserId, req) {
  const cls = await getClassById(id);

  if (updates.name) cls.name = updates.name.trim();
  if (updates.courseId && isValidObjectId(updates.courseId)) cls.courseId = updates.courseId;
  if (updates.semester) cls.semester = parseInt(updates.semester, 10);
  if (updates.section) cls.section = updates.section.trim().toUpperCase();
  if (updates.academicYear) cls.academicYear = updates.academicYear.trim();
  if (updates.classTutorId !== undefined) cls.classTutorId = updates.classTutorId || null;

  await cls.save();

  await logAudit({
    userId: adminUserId,
    action: 'UPDATE_CLASS',
    entity: 'Class',
    entityId: cls._id,
    metadata: { name: cls.name },
    req,
  });

  return cls;
}

async function updateClassStatus(id, status, adminUserId, req) {
  if (!['ACTIVE', 'INACTIVE'].includes(status)) throw new AppError('Status must be ACTIVE or INACTIVE', 400, 'INVALID_STATUS');
  const cls = await getClassById(id);
  cls.status = status;
  await cls.save();

  await logAudit({
    userId: adminUserId,
    action: 'DEACTIVATE_CLASS',
    entity: 'Class',
    entityId: cls._id,
    metadata: { status },
    req,
  });

  return cls;
}

async function deleteClass(id, adminUserId, req) {
  const cls = await getClassById(id);

  const enrollmentsCount = await Enrollment.countDocuments({ classId: cls._id });
  if (enrollmentsCount > 0) {
    throw new AppError('Class cannot be deleted because it has enrolled students.', 409, 'CLASS_HAS_DEPENDENCIES');
  }

  await Class.findByIdAndDelete(cls._id);

  await logAudit({
    userId: adminUserId,
    action: 'DELETE_CLASS',
    entity: 'Class',
    entityId: cls._id,
    metadata: { name: cls.name },
    req,
  });

  return { message: 'Class deleted successfully' };
}

// ============================================================================
// 4. SUBJECTS
// ============================================================================
async function getSubjects({ page, limit, search, courseId, semester, status }) {
  const { page: p, limit: l, skip } = parsePagination(page, limit);
  const filter = {};

  if (status) filter.status = status.toUpperCase();
  if (courseId && isValidObjectId(courseId)) filter.courseId = courseId;
  if (semester) filter.semester = parseInt(semester, 10);

  if (search && search.trim()) {
    const s = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: new RegExp(s, 'i') },
      { code: new RegExp(s, 'i') },
    ];
  }

  const [subjects, total] = await Promise.all([
    Subject.find(filter).populate('courseId', 'name code').sort({ createdAt: -1 }).skip(skip).limit(l),
    Subject.countDocuments(filter),
  ]);

  return { subjects, pagination: buildPagination(p, l, total) };
}

async function getSubjectById(id) {
  if (!isValidObjectId(id)) throw new AppError('Invalid subject ID format', 400, 'INVALID_ID');
  const subj = await Subject.findById(id).populate('courseId', 'name code');
  if (!subj) throw new AppError('Subject not found', 404, 'SUBJECT_NOT_FOUND');
  return subj;
}

async function createSubject({ name, code, courseId, semester, credits, type }, adminUserId, req) {
  if (!name || !name.trim()) throw new AppError('Subject name is required', 400, 'MISSING_NAME');
  if (!code || !code.trim()) throw new AppError('Subject code is required', 400, 'MISSING_CODE');
  if (!courseId || !isValidObjectId(courseId)) throw new AppError('Valid Course ID is required', 400, 'INVALID_COURSE_ID');
  if (!semester) throw new AppError('Semester is required', 400, 'MISSING_SEMESTER');

  const course = await Course.findById(courseId);
  if (!course) throw new AppError('Course does not exist', 404, 'COURSE_NOT_FOUND');

  const cleanCode = code.trim().toUpperCase();
  const existing = await Subject.findOne({ code: cleanCode });
  if (existing) throw new AppError(`Subject code ${cleanCode} already exists`, 409, 'DUPLICATE_CODE');

  const subj = await Subject.create({
    name: name.trim(),
    code: cleanCode,
    courseId,
    semester: parseInt(semester, 10),
    credits: credits ? parseInt(credits, 10) : 3,
    type: type || 'Theory',
  });

  await logAudit({
    userId: adminUserId,
    action: 'CREATE_SUBJECT',
    entity: 'Subject',
    entityId: subj._id,
    metadata: { name: subj.name, code: subj.code },
    req,
  });

  return subj;
}

async function updateSubject(id, updates, adminUserId, req) {
  const subj = await getSubjectById(id);

  if (updates.code && updates.code.trim().toUpperCase() !== subj.code) {
    const cleanCode = updates.code.trim().toUpperCase();
    const existing = await Subject.findOne({ code: cleanCode });
    if (existing) throw new AppError(`Subject code ${cleanCode} already exists`, 409, 'DUPLICATE_CODE');
    subj.code = cleanCode;
  }

  if (updates.name) subj.name = updates.name.trim();
  if (updates.courseId && isValidObjectId(updates.courseId)) subj.courseId = updates.courseId;
  if (updates.semester) subj.semester = parseInt(updates.semester, 10);
  if (updates.credits) subj.credits = parseInt(updates.credits, 10);
  if (updates.type) subj.type = updates.type;

  await subj.save();

  await logAudit({
    userId: adminUserId,
    action: 'UPDATE_SUBJECT',
    entity: 'Subject',
    entityId: subj._id,
    metadata: { code: subj.code },
    req,
  });

  return subj;
}

async function updateSubjectStatus(id, status, adminUserId, req) {
  if (!['ACTIVE', 'INACTIVE'].includes(status)) throw new AppError('Status must be ACTIVE or INACTIVE', 400, 'INVALID_STATUS');
  const subj = await getSubjectById(id);
  subj.status = status;
  await subj.save();

  await logAudit({
    userId: adminUserId,
    action: 'DEACTIVATE_SUBJECT',
    entity: 'Subject',
    entityId: subj._id,
    metadata: { status },
    req,
  });

  return subj;
}

async function deleteSubject(id, adminUserId, req) {
  const subj = await getSubjectById(id);

  const [assignCount, timetableCount] = await Promise.all([
    FacultyAssignment.countDocuments({ subjectId: subj._id }),
    Timetable.countDocuments({ subjectId: subj._id }),
  ]);

  if (assignCount > 0 || timetableCount > 0) {
    throw new AppError('Subject cannot be deleted because it is assigned or scheduled.', 409, 'SUBJECT_HAS_DEPENDENCIES');
  }

  await Subject.findByIdAndDelete(subj._id);

  await logAudit({
    userId: adminUserId,
    action: 'DELETE_SUBJECT',
    entity: 'Subject',
    entityId: subj._id,
    metadata: { code: subj.code },
    req,
  });

  return { message: 'Subject deleted successfully' };
}

// ============================================================================
// 5. ROOMS
// ============================================================================
async function getRooms({ page, limit, search, building, type, status }) {
  const { page: p, limit: l, skip } = parsePagination(page, limit);
  const filter = {};

  if (status) filter.status = status.toUpperCase();
  if (building) filter.building = building;
  if (type) filter.type = type;

  if (search && search.trim()) {
    const s = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: new RegExp(s, 'i') },
      { building: new RegExp(s, 'i') },
    ];
  }

  const [rooms, total] = await Promise.all([
    Room.find(filter).sort({ createdAt: -1 }).skip(skip).limit(l),
    Room.countDocuments(filter),
  ]);

  return { rooms, pagination: buildPagination(p, l, total) };
}

async function getRoomById(id) {
  if (!isValidObjectId(id)) throw new AppError('Invalid room ID format', 400, 'INVALID_ID');
  const room = await Room.findById(id);
  if (!room) throw new AppError('Room not found', 404, 'ROOM_NOT_FOUND');
  return room;
}

async function createRoom({ name, building, type, capacity, latitude, longitude, allowedRadius }, adminUserId, req) {
  if (!name || !name.trim()) throw new AppError('Room name is required', 400, 'MISSING_NAME');
  if (!building || !building.trim()) throw new AppError('Building is required', 400, 'MISSING_BUILDING');
  if (!capacity || capacity <= 0) throw new AppError('Capacity must be greater than 0', 400, 'INVALID_CAPACITY');

  const lat = parseFloat(latitude);
  const lng = parseFloat(longitude);

  if (isNaN(lat) || lat < -90 || lat > 90) throw new AppError('Latitude must be between -90 and 90', 400, 'INVALID_LATITUDE');
  if (isNaN(lng) || lng < -180 || lng > 180) throw new AppError('Longitude must be between -180 and 180', 400, 'INVALID_LONGITUDE');

  const rad = allowedRadius ? parseFloat(allowedRadius) : 100;
  if (isNaN(rad) || rad <= 0) throw new AppError('Allowed radius must be greater than 0', 400, 'INVALID_RADIUS');

  const room = await Room.create({
    name: name.trim(),
    building: building.trim(),
    type: type || 'Lecture Hall',
    capacity: parseInt(capacity, 10),
    latitude: lat,
    longitude: lng,
    allowedRadius: rad,
  });

  await logAudit({
    userId: adminUserId,
    action: 'CREATE_ROOM',
    entity: 'Room',
    entityId: room._id,
    metadata: { name: room.name, building: room.building },
    req,
  });

  return room;
}

async function updateRoom(id, updates, adminUserId, req) {
  const room = await getRoomById(id);

  if (updates.name) room.name = updates.name.trim();
  if (updates.building) room.building = updates.building.trim();
  if (updates.type) room.type = updates.type;
  if (updates.capacity) {
    if (updates.capacity <= 0) throw new AppError('Capacity must be greater than 0', 400, 'INVALID_CAPACITY');
    room.capacity = parseInt(updates.capacity, 10);
  }
  if (updates.latitude !== undefined) {
    const lat = parseFloat(updates.latitude);
    if (isNaN(lat) || lat < -90 || lat > 90) throw new AppError('Latitude must be between -90 and 90', 400, 'INVALID_LATITUDE');
    room.latitude = lat;
  }
  if (updates.longitude !== undefined) {
    const lng = parseFloat(updates.longitude);
    if (isNaN(lng) || lng < -180 || lng > 180) throw new AppError('Longitude must be between -180 and 180', 400, 'INVALID_LONGITUDE');
    room.longitude = lng;
  }
  if (updates.allowedRadius !== undefined) room.allowedRadius = parseFloat(updates.allowedRadius);

  await room.save();

  await logAudit({
    userId: adminUserId,
    action: 'UPDATE_ROOM',
    entity: 'Room',
    entityId: room._id,
    metadata: { name: room.name },
    req,
  });

  return room;
}

async function updateRoomStatus(id, status, adminUserId, req) {
  if (!['ACTIVE', 'INACTIVE'].includes(status)) throw new AppError('Status must be ACTIVE or INACTIVE', 400, 'INVALID_STATUS');
  const room = await getRoomById(id);
  room.status = status;
  await room.save();

  await logAudit({
    userId: adminUserId,
    action: 'DEACTIVATE_ROOM',
    entity: 'Room',
    entityId: room._id,
    metadata: { status },
    req,
  });

  return room;
}

async function deleteRoom(id, adminUserId, req) {
  const room = await getRoomById(id);

  const timetableCount = await Timetable.countDocuments({ roomId: room._id });
  if (timetableCount > 0) {
    throw new AppError('Room cannot be deleted because it is assigned in timetable slots.', 409, 'ROOM_HAS_DEPENDENCIES');
  }

  await Room.findByIdAndDelete(room._id);

  await logAudit({
    userId: adminUserId,
    action: 'DELETE_ROOM',
    entity: 'Room',
    entityId: room._id,
    metadata: { name: room.name },
    req,
  });

  return { message: 'Room deleted successfully' };
}

// ============================================================================
// 6. STUDENTS
// ============================================================================
async function getStudents({ page, limit, search, departmentId, courseId, classId, semester, section, status }) {
  const { page: p, limit: l, skip } = parsePagination(page, limit);

  // User search filter
  const userFilter = { role: 'STUDENT' };
  if (status) userFilter.isActive = (status.toUpperCase() === 'ACTIVE');

  let profileFilter = {};
  if (departmentId && isValidObjectId(departmentId)) profileFilter.departmentId = departmentId;
  if (courseId && isValidObjectId(courseId)) profileFilter.courseId = courseId;
  if (semester) profileFilter.semester = parseInt(semester, 10);
  if (section) profileFilter.section = section.toUpperCase();

  if (search && search.trim()) {
    const s = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(s, 'i');
    userFilter.$or = [{ name: regex }, { email: regex }];
    profileFilter.$or = [{ enrollmentNumber: regex }, { rollNumber: regex }];
  }

  // Fetch student profiles
  const profiles = await StudentProfile.find(profileFilter)
    .populate('userId', '-passwordHash')
    .populate('departmentId', 'name code')
    .populate('courseId', 'name code')
    .sort({ createdAt: -1 });

  // Filter profiles where populated userId matches userFilter
  const matched = profiles.filter(pr => {
    if (!pr.userId) return false;
    if (userFilter.isActive !== undefined && pr.userId.isActive !== userFilter.isActive) return false;
    if (userFilter.$or) {
      const matchNameOrEmail = userFilter.$or.some(cond => {
        if (cond.name && cond.name.test(pr.userId.name)) return true;
        if (cond.email && cond.email.test(pr.userId.email)) return true;
        return false;
      });
      const matchEnrollOrRoll = profileFilter.$or ? profileFilter.$or.some(cond => {
        if (cond.enrollmentNumber && cond.enrollmentNumber.test(pr.enrollmentNumber)) return true;
        if (cond.rollNumber && cond.rollNumber.test(pr.rollNumber)) return true;
        return false;
      }) : false;
      return matchNameOrEmail || matchEnrollOrRoll;
    }
    return true;
  });

  const total = matched.length;
  const paginated = matched.slice(skip, skip + l);

  const studentsData = paginated.map(pr => ({
    id:               pr.userId._id,
    profileId:        pr._id,
    name:             pr.userId.name,
    email:            pr.userId.email,
    phone:            pr.userId.phone,
    role:             pr.userId.role,
    isActive:         pr.userId.isActive,
    enrollmentNumber: pr.enrollmentNumber,
    rollNumber:       pr.rollNumber,
    semester:         pr.semester,
    section:          pr.section,
    faceEnrolled:     pr.faceEnrolled,
    department:       pr.departmentId,
    course:           pr.courseId,
    createdAt:        pr.createdAt,
  }));

  return { students: studentsData, pagination: buildPagination(p, l, total) };
}

async function getStudentById(id) {
  if (!isValidObjectId(id)) throw new AppError('Invalid student ID format', 400, 'INVALID_ID');

  const user = await User.findById(id).select('-passwordHash');
  if (!user || user.role !== 'STUDENT') throw new AppError('Student not found', 404, 'STUDENT_NOT_FOUND');

  const profile = await StudentProfile.findOne({ userId: user._id })
    .populate('departmentId', 'name code')
    .populate('courseId', 'name code');

  return {
    id:               user._id,
    profileId:        profile ? profile._id : null,
    name:             user.name,
    email:            user.email,
    phone:            user.phone,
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

async function createStudent({ name, email, password, enrollmentNumber, rollNumber, departmentId, courseId, semester, section, phone }, adminUserId, req) {
  if (!name || !name.trim()) throw new AppError('Name is required', 400, 'MISSING_NAME');
  if (!email || !email.trim()) throw new AppError('Email is required', 400, 'MISSING_EMAIL');
  if (!password) throw new AppError('Password is required', 400, 'MISSING_PASSWORD');
  if (!enrollmentNumber || !enrollmentNumber.trim()) throw new AppError('Enrollment Number is required', 400, 'MISSING_ENROLLMENT');
  if (!rollNumber || !rollNumber.trim()) throw new AppError('Roll Number is required', 400, 'MISSING_ROLL');

  const cleanEmail = email.trim().toLowerCase();
  const cleanEnroll = enrollmentNumber.trim().toUpperCase();

  const [existingUser, existingProfile] = await Promise.all([
    User.findOne({ email: cleanEmail }),
    StudentProfile.findOne({ enrollmentNumber: cleanEnroll }),
  ]);

  if (existingUser) throw new AppError(`User email ${cleanEmail} already exists`, 409, 'DUPLICATE_EMAIL');
  if (existingProfile) throw new AppError(`Enrollment Number ${cleanEnroll} already exists`, 409, 'DUPLICATE_ENROLLMENT');

  const passwordHash = await hashPassword(password);

  // Two-step creation with automatic rollback on failure (supports standalone MongoDB & replica sets)
  const user = await User.create({
    name: name.trim(),
    email: cleanEmail,
    passwordHash,
    role: 'STUDENT',
    phone: phone ? phone.trim() : '',
    isActive: true,
  });

  try {
    await StudentProfile.create({
      userId: user._id,
      enrollmentNumber: cleanEnroll,
      rollNumber: rollNumber.trim(),
      departmentId: departmentId && isValidObjectId(departmentId) ? departmentId : null,
      courseId: courseId && isValidObjectId(courseId) ? courseId : null,
      semester: semester ? parseInt(semester, 10) : 1,
      section: section ? section.trim().toUpperCase() : 'A',
      faceEnrolled: false,
    });
  } catch (err) {
    // Rollback orphaned user record if profile creation fails
    await User.findByIdAndDelete(user._id);
    throw err;
  }

  await logAudit({
    userId: adminUserId,
    action: 'CREATE_STUDENT',
    entity: 'Student',
    entityId: user._id,
    metadata: { name: user.name, enrollmentNumber: cleanEnroll },
    req,
  });

  return getStudentById(user._id);
}

async function updateStudent(id, updates, adminUserId, req) {
  const student = await getStudentById(id);

  const user = await User.findById(student.id);
  const profile = await StudentProfile.findOne({ userId: student.id });

  if (updates.name) user.name = updates.name.trim();
  if (updates.phone !== undefined) user.phone = updates.phone ? updates.phone.trim() : '';

  if (profile) {
    if (updates.enrollmentNumber && updates.enrollmentNumber.trim().toUpperCase() !== profile.enrollmentNumber) {
      const cleanEnroll = updates.enrollmentNumber.trim().toUpperCase();
      const existing = await StudentProfile.findOne({ enrollmentNumber: cleanEnroll });
      if (existing) throw new AppError(`Enrollment Number ${cleanEnroll} already exists`, 409, 'DUPLICATE_ENROLLMENT');
      profile.enrollmentNumber = cleanEnroll;
    }
    if (updates.rollNumber) profile.rollNumber = updates.rollNumber.trim();
    if (updates.departmentId && isValidObjectId(updates.departmentId)) profile.departmentId = updates.departmentId;
    if (updates.courseId && isValidObjectId(updates.courseId)) profile.courseId = updates.courseId;
    if (updates.semester) profile.semester = parseInt(updates.semester, 10);
    if (updates.section) profile.section = updates.section.trim().toUpperCase();
    await profile.save();
  }

  await user.save();

  await logAudit({
    userId: adminUserId,
    action: 'UPDATE_STUDENT',
    entity: 'Student',
    entityId: user._id,
    metadata: { name: user.name },
    req,
  });

  return getStudentById(user._id);
}

async function updateStudentStatus(id, status, adminUserId, req) {
  const isActive = (status.toUpperCase() === 'ACTIVE');
  const user = await User.findById(id);
  if (!user || user.role !== 'STUDENT') throw new AppError('Student not found', 404, 'STUDENT_NOT_FOUND');

  user.isActive = isActive;
  await user.save();

  await logAudit({
    userId: adminUserId,
    action: 'DEACTIVATE_STUDENT',
    entity: 'Student',
    entityId: user._id,
    metadata: { isActive },
    req,
  });

  return getStudentById(user._id);
}

// ============================================================================
// 7. FACULTY
// ============================================================================
async function getFaculty({ page, limit, search, departmentId, status }) {
  const { page: p, limit: l, skip } = parsePagination(page, limit);

  const userFilter = { role: 'FACULTY' };
  if (status) userFilter.isActive = (status.toUpperCase() === 'ACTIVE');

  let profileFilter = {};
  if (departmentId && isValidObjectId(departmentId)) profileFilter.departmentId = departmentId;

  if (search && search.trim()) {
    const s = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(s, 'i');
    userFilter.$or = [{ name: regex }, { email: regex }];
    profileFilter.$or = [{ employeeId: regex }];
  }

  const profiles = await FacultyProfile.find(profileFilter)
    .populate('userId', '-passwordHash')
    .populate('departmentId', 'name code')
    .sort({ createdAt: -1 });

  const matched = profiles.filter(pr => {
    if (!pr.userId) return false;
    if (userFilter.isActive !== undefined && pr.userId.isActive !== userFilter.isActive) return false;
    if (userFilter.$or) {
      const matchNameOrEmail = userFilter.$or.some(cond => {
        if (cond.name && cond.name.test(pr.userId.name)) return true;
        if (cond.email && cond.email.test(pr.userId.email)) return true;
        return false;
      });
      const matchEmp = profileFilter.$or ? profileFilter.$or.some(cond => {
        if (cond.employeeId && cond.employeeId.test(pr.employeeId)) return true;
        return false;
      }) : false;
      return matchNameOrEmail || matchEmp;
    }
    return true;
  });

  const total = matched.length;
  const paginated = matched.slice(skip, skip + l);

  const facultyData = paginated.map(pr => ({
    id:            pr.userId._id,
    profileId:     pr._id,
    name:          pr.userId.name,
    email:         pr.userId.email,
    phone:         pr.userId.phone,
    role:          pr.userId.role,
    isActive:      pr.userId.isActive,
    employeeId:    pr.employeeId,
    designation:   pr.designation,
    officeRoom:    pr.officeRoom,
    qualification: pr.qualification,
    department:    pr.departmentId,
    createdAt:     pr.createdAt,
  }));

  return { faculty: facultyData, pagination: buildPagination(p, l, total) };
}

async function getFacultyById(id) {
  if (!isValidObjectId(id)) throw new AppError('Invalid faculty ID format', 400, 'INVALID_ID');

  const user = await User.findById(id).select('-passwordHash');
  if (!user || user.role !== 'FACULTY') throw new AppError('Faculty not found', 404, 'FACULTY_NOT_FOUND');

  const profile = await FacultyProfile.findOne({ userId: user._id }).populate('departmentId', 'name code');

  return {
    id:            user._id,
    profileId:     profile ? profile._id : null,
    name:          user.name,
    email:         user.email,
    phone:         user.phone,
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

async function createFaculty({ name, email, password, employeeId, departmentId, designation, officeRoom, qualification, phone }, adminUserId, req) {
  if (!name || !name.trim()) throw new AppError('Name is required', 400, 'MISSING_NAME');
  if (!email || !email.trim()) throw new AppError('Email is required', 400, 'MISSING_EMAIL');
  if (!password) throw new AppError('Password is required', 400, 'MISSING_PASSWORD');
  if (!employeeId || !employeeId.trim()) throw new AppError('Employee ID is required', 400, 'MISSING_EMPLOYEE_ID');

  const cleanEmail = email.trim().toLowerCase();
  const cleanEmpId = employeeId.trim().toUpperCase();

  const [existingUser, existingProfile] = await Promise.all([
    User.findOne({ email: cleanEmail }),
    FacultyProfile.findOne({ employeeId: cleanEmpId }),
  ]);

  if (existingUser) throw new AppError(`User email ${cleanEmail} already exists`, 409, 'DUPLICATE_EMAIL');
  if (existingProfile) throw new AppError(`Employee ID ${cleanEmpId} already exists`, 409, 'DUPLICATE_EMPLOYEE_ID');

  const passwordHash = await hashPassword(password);

  const user = await User.create({
    name: name.trim(),
    email: cleanEmail,
    passwordHash,
    role: 'FACULTY',
    phone: phone ? phone.trim() : '',
    isActive: true,
  });

  try {
    await FacultyProfile.create({
      userId: user._id,
      employeeId: cleanEmpId,
      departmentId: departmentId && isValidObjectId(departmentId) ? departmentId : null,
      designation: designation || 'Assistant Professor',
      officeRoom: officeRoom ? officeRoom.trim() : '',
      qualification: qualification ? qualification.trim() : '',
    });
  } catch (err) {
    await User.findByIdAndDelete(user._id);
    throw err;
  }

  await logAudit({
    userId: adminUserId,
    action: 'CREATE_FACULTY',
    entity: 'Faculty',
    entityId: user._id,
    metadata: { name: user.name, employeeId: cleanEmpId },
    req,
  });

  return getFacultyById(user._id);
}

async function updateFaculty(id, updates, adminUserId, req) {
  const fac = await getFacultyById(id);

  const user = await User.findById(fac.id);
  const profile = await FacultyProfile.findOne({ userId: fac.id });

  if (updates.name) user.name = updates.name.trim();
  if (updates.phone !== undefined) user.phone = updates.phone ? updates.phone.trim() : '';

  if (profile) {
    if (updates.employeeId && updates.employeeId.trim().toUpperCase() !== profile.employeeId) {
      const cleanEmpId = updates.employeeId.trim().toUpperCase();
      const existing = await FacultyProfile.findOne({ employeeId: cleanEmpId });
      if (existing) throw new AppError(`Employee ID ${cleanEmpId} already exists`, 409, 'DUPLICATE_EMPLOYEE_ID');
      profile.employeeId = cleanEmpId;
    }
    if (updates.departmentId && isValidObjectId(updates.departmentId)) profile.departmentId = updates.departmentId;
    if (updates.designation) profile.designation = updates.designation;
    if (updates.officeRoom !== undefined) profile.officeRoom = updates.officeRoom ? updates.officeRoom.trim() : '';
    if (updates.qualification !== undefined) profile.qualification = updates.qualification ? updates.qualification.trim() : '';
    await profile.save();
  }

  await user.save();

  await logAudit({
    userId: adminUserId,
    action: 'UPDATE_FACULTY',
    entity: 'Faculty',
    entityId: user._id,
    metadata: { name: user.name },
    req,
  });

  return getFacultyById(user._id);
}

async function updateFacultyStatus(id, status, adminUserId, req) {
  const isActive = (status.toUpperCase() === 'ACTIVE');
  const user = await User.findById(id);
  if (!user || user.role !== 'FACULTY') throw new AppError('Faculty member not found', 404, 'FACULTY_NOT_FOUND');

  user.isActive = isActive;
  await user.save();

  await logAudit({
    userId: adminUserId,
    action: 'DEACTIVATE_FACULTY',
    entity: 'Faculty',
    entityId: user._id,
    metadata: { isActive },
    req,
  });

  return getFacultyById(user._id);
}

// ============================================================================
// 8. ENROLLMENTS
// ============================================================================
async function getEnrollments({ page, limit, studentId, classId, academicYear, status }) {
  const { page: p, limit: l, skip } = parsePagination(page, limit);
  const filter = {};

  if (status) filter.status = status.toUpperCase();
  if (studentId && isValidObjectId(studentId)) filter.studentId = studentId;
  if (classId && isValidObjectId(classId)) filter.classId = classId;
  if (academicYear) filter.academicYear = academicYear;

  const [enrollments, total] = await Promise.all([
    Enrollment.find(filter)
      .populate('studentId', 'name email')
      .populate({
        path: 'classId',
        select: 'name semester section academicYear',
        populate: { path: 'courseId', select: 'name code' },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(l),
    Enrollment.countDocuments(filter),
  ]);

  return { enrollments, pagination: buildPagination(p, l, total) };
}

async function createEnrollment({ studentId, classId, academicYear }, adminUserId, req) {
  if (!studentId || !isValidObjectId(studentId)) throw new AppError('Valid Student ID is required', 400, 'INVALID_STUDENT_ID');
  if (!classId || !isValidObjectId(classId)) throw new AppError('Valid Class ID is required', 400, 'INVALID_CLASS_ID');
  if (!academicYear || !academicYear.trim()) throw new AppError('Academic Year is required', 400, 'MISSING_ACADEMIC_YEAR');

  const [student, cls] = await Promise.all([
    User.findById(studentId),
    Class.findById(classId),
  ]);

  if (!student || student.role !== 'STUDENT') throw new AppError('Student does not exist', 404, 'STUDENT_NOT_FOUND');
  if (!cls || cls.status !== 'ACTIVE') throw new AppError('Class does not exist or is inactive', 404, 'CLASS_NOT_FOUND');

  const cleanYear = academicYear.trim();

  // Check duplicate enrollment
  const existing = await Enrollment.findOne({
    studentId,
    classId,
    academicYear: cleanYear,
  });

  if (existing) {
    throw new AppError('Student is already enrolled in this class for the specified academic year.', 409, 'DUPLICATE_ENROLLMENT');
  }

  const enrollment = await Enrollment.create({
    studentId,
    classId,
    academicYear: cleanYear,
    status: 'ACTIVE',
  });

  await logAudit({
    userId: adminUserId,
    action: 'CREATE_ENROLLMENT',
    entity: 'Enrollment',
    entityId: enrollment._id,
    metadata: { studentId, classId, academicYear: cleanYear },
    req,
  });

  return Enrollment.findById(enrollment._id)
    .populate('studentId', 'name email')
    .populate('classId', 'name semester section academicYear');
}

async function deleteEnrollment(id, adminUserId, req) {
  if (!isValidObjectId(id)) throw new AppError('Invalid enrollment ID format', 400, 'INVALID_ID');

  const enr = await Enrollment.findById(id);
  if (!enr) throw new AppError('Enrollment not found', 404, 'ENROLLMENT_NOT_FOUND');

  await Enrollment.findByIdAndDelete(id);

  await logAudit({
    userId: adminUserId,
    action: 'REMOVE_ENROLLMENT',
    entity: 'Enrollment',
    entityId: id,
    metadata: { studentId: enr.studentId, classId: enr.classId },
    req,
  });

  return { message: 'Student unenrolled successfully' };
}

// ============================================================================
// 9. FACULTY ASSIGNMENTS
// ============================================================================
async function getAssignments({ page, limit, facultyId, classId, subjectId, academicYear, status }) {
  const { page: p, limit: l, skip } = parsePagination(page, limit);
  const filter = {};

  if (status) filter.status = status.toUpperCase();
  if (facultyId && isValidObjectId(facultyId)) filter.facultyId = facultyId;
  if (classId && isValidObjectId(classId)) filter.classId = classId;
  if (subjectId && isValidObjectId(subjectId)) filter.subjectId = subjectId;
  if (academicYear) filter.academicYear = academicYear;

  const [assignments, total] = await Promise.all([
    FacultyAssignment.find(filter)
      .populate('facultyId', 'name email')
      .populate('classId', 'name semester section academicYear')
      .populate('subjectId', 'name code credits')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(l),
    FacultyAssignment.countDocuments(filter),
  ]);

  return { assignments, pagination: buildPagination(p, l, total) };
}

async function createAssignment({ facultyId, classId, subjectId, academicYear }, adminUserId, req) {
  if (!facultyId || !isValidObjectId(facultyId)) throw new AppError('Valid Faculty ID is required', 400, 'INVALID_FACULTY_ID');
  if (!classId || !isValidObjectId(classId)) throw new AppError('Valid Class ID is required', 400, 'INVALID_CLASS_ID');
  if (!subjectId || !isValidObjectId(subjectId)) throw new AppError('Valid Subject ID is required', 400, 'INVALID_SUBJECT_ID');
  if (!academicYear || !academicYear.trim()) throw new AppError('Academic Year is required', 400, 'MISSING_ACADEMIC_YEAR');

  const [faculty, cls, subject] = await Promise.all([
    User.findById(facultyId),
    Class.findById(classId),
    Subject.findById(subjectId),
  ]);

  if (!faculty || faculty.role !== 'FACULTY') throw new AppError('Faculty member does not exist', 404, 'FACULTY_NOT_FOUND');
  if (!cls) throw new AppError('Class does not exist', 404, 'CLASS_NOT_FOUND');
  if (!subject) throw new AppError('Subject does not exist', 404, 'SUBJECT_NOT_FOUND');

  // Validate that subject belongs to the course associated with the class
  if (cls.courseId.toString() !== subject.courseId.toString()) {
    throw new AppError('Subject does not belong to the course associated with this class.', 400, 'INVALID_ACADEMIC_COMBINATION');
  }

  const cleanYear = academicYear.trim();

  // Check duplicate assignment
  const existing = await FacultyAssignment.findOne({
    facultyId,
    classId,
    subjectId,
    academicYear: cleanYear,
  });

  if (existing) {
    throw new AppError('Faculty member is already assigned to this subject and class for the academic year.', 409, 'DUPLICATE_ASSIGNMENT');
  }

  const assignment = await FacultyAssignment.create({
    facultyId,
    classId,
    subjectId,
    academicYear: cleanYear,
    status: 'ACTIVE',
  });

  await logAudit({
    userId: adminUserId,
    action: 'CREATE_ASSIGNMENT',
    entity: 'FacultyAssignment',
    entityId: assignment._id,
    metadata: { facultyId, classId, subjectId },
    req,
  });

  return FacultyAssignment.findById(assignment._id)
    .populate('facultyId', 'name email')
    .populate('classId', 'name semester section')
    .populate('subjectId', 'name code');
}

async function deleteAssignment(id, adminUserId, req) {
  if (!isValidObjectId(id)) throw new AppError('Invalid assignment ID format', 400, 'INVALID_ID');

  const assign = await FacultyAssignment.findById(id);
  if (!assign) throw new AppError('Faculty assignment not found', 404, 'ASSIGNMENT_NOT_FOUND');

  await FacultyAssignment.findByIdAndDelete(id);

  await logAudit({
    userId: adminUserId,
    action: 'REMOVE_ASSIGNMENT',
    entity: 'FacultyAssignment',
    entityId: id,
    metadata: { facultyId: assign.facultyId, subjectId: assign.subjectId },
    req,
  });

  return { message: 'Faculty assignment removed successfully' };
}

// ============================================================================
// 10. TIMETABLE (WITH CONFLICT DETECTION & OVERLAP LOGIC)
// ============================================================================
async function getTimetable({ page, limit, classId, facultyId, subjectId, dayOfWeek, academicYear }) {
  const { page: p, limit: l, skip } = parsePagination(page, limit);
  const filter = { status: 'ACTIVE' };

  if (classId && isValidObjectId(classId)) filter.classId = classId;
  if (facultyId && isValidObjectId(facultyId)) filter.facultyId = facultyId;
  if (subjectId && isValidObjectId(subjectId)) filter.subjectId = subjectId;
  if (dayOfWeek) filter.dayOfWeek = dayOfWeek.toUpperCase();
  if (academicYear) filter.academicYear = academicYear;

  const [timetable, total] = await Promise.all([
    Timetable.find(filter)
      .populate('classId', 'name semester section academicYear')
      .populate('subjectId', 'name code credits type')
      .populate('facultyId', 'name email')
      .populate('roomId', 'name building capacity type')
      .sort({ dayOfWeek: 1, startTime: 1 })
      .skip(skip)
      .limit(l),
    Timetable.countDocuments(filter),
  ]);

  return { timetable, pagination: buildPagination(p, l, total) };
}

async function getTimetableSlotById(id) {
  if (!isValidObjectId(id)) throw new AppError('Invalid timetable slot ID format', 400, 'INVALID_ID');
  const slot = await Timetable.findById(id)
    .populate('classId', 'name semester section academicYear')
    .populate('subjectId', 'name code credits type')
    .populate('facultyId', 'name email')
    .populate('roomId', 'name building capacity type');
  if (!slot) throw new AppError('Timetable slot not found', 404, 'TIMETABLE_NOT_FOUND');
  return slot;
}

/**
 * Validate Timetable Conflicts:
 * 1. Faculty Conflict: Faculty member cannot teach two classes at the same time.
 * 2. Room Conflict: Room cannot be assigned to two classes at the same time.
 * 3. Class Conflict: Class cannot have two subjects at the same time.
 */
async function checkTimetableConflicts({ classId, facultyId, roomId, dayOfWeek, startTime, endTime, academicYear, excludeSlotId = null }) {
  const existingSlots = await Timetable.find({
    dayOfWeek: dayOfWeek.toUpperCase(),
    academicYear,
    status: 'ACTIVE',
    ...(excludeSlotId ? { _id: { $ne: excludeSlotId } } : {}),
  }).populate('classId subjectId facultyId roomId');

  for (const slot of existingSlots) {
    if (isTimeOverlapping(startTime, endTime, slot.startTime, slot.endTime)) {
      // 1. Faculty conflict
      if (slot.facultyId && slot.facultyId._id.toString() === facultyId.toString()) {
        throw new AppError(
          `Faculty member (${slot.facultyId.name}) has another class (${slot.classId?.name || 'Class'}) scheduled during ${slot.startTime}–${slot.endTime} on ${dayOfWeek}.`,
          409,
          'FACULTY_TIMETABLE_CONFLICT'
        );
      }

      // 2. Room conflict
      if (slot.roomId && slot.roomId._id.toString() === roomId.toString()) {
        throw new AppError(
          `Room (${slot.roomId.name}) is already occupied by ${slot.classId?.name || 'another class'} during ${slot.startTime}–${slot.endTime} on ${dayOfWeek}.`,
          409,
          'ROOM_TIMETABLE_CONFLICT'
        );
      }

      // 3. Class conflict
      if (slot.classId && slot.classId._id.toString() === classId.toString()) {
        throw new AppError(
          `Class already has ${slot.subjectId?.name || 'another subject'} scheduled during ${slot.startTime}–${slot.endTime} on ${dayOfWeek}.`,
          409,
          'CLASS_TIMETABLE_CONFLICT'
        );
      }
    }
  }
}

async function createTimetableSlot({ classId, subjectId, facultyId, roomId, dayOfWeek, startTime, endTime, academicYear }, adminUserId, req) {
  if (!classId || !isValidObjectId(classId)) throw new AppError('Valid Class ID is required', 400, 'INVALID_CLASS_ID');
  if (!subjectId || !isValidObjectId(subjectId)) throw new AppError('Valid Subject ID is required', 400, 'INVALID_SUBJECT_ID');
  if (!facultyId || !isValidObjectId(facultyId)) throw new AppError('Valid Faculty ID is required', 400, 'INVALID_FACULTY_ID');
  if (!roomId || !isValidObjectId(roomId)) throw new AppError('Valid Room ID is required', 400, 'INVALID_ROOM_ID');
  if (!dayOfWeek) throw new AppError('Day of week is required', 400, 'MISSING_DAY');
  if (!startTime || !endTime) throw new AppError('Start time and End time are required', 400, 'MISSING_TIMES');
  if (!academicYear || !academicYear.trim()) throw new AppError('Academic Year is required', 400, 'MISSING_ACADEMIC_YEAR');

  const [cls, subject, faculty, room] = await Promise.all([
    Class.findById(classId),
    Subject.findById(subjectId),
    User.findById(facultyId),
    Room.findById(roomId),
  ]);

  if (!cls) throw new AppError('Class does not exist', 404, 'CLASS_NOT_FOUND');
  if (!subject) throw new AppError('Subject does not exist', 404, 'SUBJECT_NOT_FOUND');
  if (!faculty || faculty.role !== 'FACULTY') throw new AppError('Faculty member does not exist', 404, 'FACULTY_NOT_FOUND');
  if (!room) throw new AppError('Room does not exist', 404, 'ROOM_NOT_FOUND');

  // Verify faculty is assigned to class + subject
  const assignment = await FacultyAssignment.findOne({
    facultyId,
    classId,
    subjectId,
    status: 'ACTIVE',
  });

  if (!assignment) {
    throw new AppError('Faculty member is not assigned to teach this subject for the selected class.', 400, 'FACULTY_NOT_ASSIGNED');
  }

  const cleanDay  = dayOfWeek.trim().toUpperCase();
  const cleanYear = academicYear.trim();

  // Check conflicts (faculty, room, class overlaps)
  await checkTimetableConflicts({
    classId,
    facultyId,
    roomId,
    dayOfWeek: cleanDay,
    startTime,
    endTime,
    academicYear: cleanYear,
  });

  const slot = await Timetable.create({
    classId,
    subjectId,
    facultyId,
    roomId,
    dayOfWeek: cleanDay,
    startTime,
    endTime,
    academicYear: cleanYear,
    status: 'ACTIVE',
  });

  await logAudit({
    userId: adminUserId,
    action: 'CREATE_TIMETABLE',
    entity: 'Timetable',
    entityId: slot._id,
    metadata: { classId, subjectId, dayOfWeek: cleanDay, startTime, endTime },
    req,
  });

  return getTimetableSlotById(slot._id);
}

async function updateTimetableSlot(id, updates, adminUserId, req) {
  const slot = await getTimetableSlotById(id);

  const classId     = updates.classId     || slot.classId._id;
  const subjectId   = updates.subjectId   || slot.subjectId._id;
  const facultyId   = updates.facultyId   || slot.facultyId._id;
  const roomId      = updates.roomId      || slot.roomId._id;
  const dayOfWeek   = updates.dayOfWeek   || slot.dayOfWeek;
  const startTime   = updates.startTime   || slot.startTime;
  const endTime     = updates.endTime     || slot.endTime;
  const academicYear= updates.academicYear|| slot.academicYear;

  // Re-verify conflicts excluding current slot
  await checkTimetableConflicts({
    classId,
    facultyId,
    roomId,
    dayOfWeek,
    startTime,
    endTime,
    academicYear,
    excludeSlotId: slot._id,
  });

  slot.classId     = classId;
  slot.subjectId   = subjectId;
  slot.facultyId   = facultyId;
  slot.roomId      = roomId;
  slot.dayOfWeek   = dayOfWeek.toUpperCase();
  slot.startTime   = startTime;
  slot.endTime     = endTime;
  slot.academicYear= academicYear;

  await slot.save();

  await logAudit({
    userId: adminUserId,
    action: 'UPDATE_TIMETABLE',
    entity: 'Timetable',
    entityId: slot._id,
    metadata: { dayOfWeek, startTime, endTime },
    req,
  });

  return getTimetableSlotById(slot._id);
}

async function deleteTimetableSlot(id, adminUserId, req) {
  if (!isValidObjectId(id)) throw new AppError('Invalid slot ID format', 400, 'INVALID_ID');

  const slot = await Timetable.findById(id);
  if (!slot) throw new AppError('Timetable slot not found', 404, 'TIMETABLE_NOT_FOUND');

  await Timetable.findByIdAndDelete(id);

  await logAudit({
    userId: adminUserId,
    action: 'DELETE_TIMETABLE',
    entity: 'Timetable',
    entityId: id,
    metadata: { dayOfWeek: slot.dayOfWeek, startTime: slot.startTime },
    req,
  });

  return { message: 'Timetable slot deleted successfully' };
}

// ============================================================================
// 11. DASHBOARD & GLOBAL SEARCH
// ============================================================================
async function getDashboardSummary() {
  const [students, faculty, classes, subjects, activeAttendanceSessions] = await Promise.all([
    User.countDocuments({ role: 'STUDENT', isActive: true }),
    User.countDocuments({ role: 'FACULTY', isActive: true }),
    Class.countDocuments({ status: 'ACTIVE' }),
    Subject.countDocuments({ status: 'ACTIVE' }),
    AttendanceSession.countDocuments({ status: 'ACTIVE' }),
  ]);

  return {
    students,
    faculty,
    classes,
    subjects,
    activeAttendanceSessions,
  };
}

async function globalSearch(query) {
  if (!query || !query.trim()) return { students: [], faculty: [], classes: [], subjects: [] };

  const s = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(s, 'i');

  const [students, faculty, classes, subjects] = await Promise.all([
    User.find({ role: 'STUDENT', $or: [{ name: regex }, { email: regex }] }).select('name email').limit(5),
    User.find({ role: 'FACULTY', $or: [{ name: regex }, { email: regex }] }).select('name email').limit(5),
    Class.find({ name: regex }).select('name semester section academicYear').limit(5),
    Subject.find({ $or: [{ name: regex }, { code: regex }] }).select('name code credits').limit(5),
  ]);

  return { students, faculty, classes, subjects };
}

// ============================================================================
// 12. AUDIT LOGS & NOTIFICATIONS
// ============================================================================
async function getAuditLogs({ page, limit, search, action }) {
  const { page: p, limit: l, skip } = parsePagination(page, limit);
  const filter = {};

  if (action) filter.action = action.toUpperCase();
  if (search && search.trim()) {
    const s = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { action: new RegExp(s, 'i') },
      { entity: new RegExp(s, 'i') },
    ];
  }

  const [logs, total] = await Promise.all([
    AuditLog.find(filter).populate('userId', 'name email role').sort({ createdAt: -1 }).skip(skip).limit(l),
    AuditLog.countDocuments(filter),
  ]);

  return { logs, pagination: buildPagination(p, l, total) };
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
