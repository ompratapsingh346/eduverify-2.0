'use strict';

// Require all models to ensure schemas are registered with Mongoose
const User                   = require('./User');
const StudentProfile         = require('./StudentProfile');
const FacultyProfile         = require('./FacultyProfile');
const Department             = require('./Department');
const Course                 = require('./Course');
const Class                  = require('./Class');
const Subject                = require('./Subject');
const Room                   = require('./Room');
const Enrollment             = require('./Enrollment');
const FacultyAssignment      = require('./FacultyAssignment');
const Timetable              = require('./Timetable');
const AttendanceSession      = require('./AttendanceSession');
const AttendanceRecord       = require('./AttendanceRecord');
const AttendanceVerification = require('./AttendanceVerification');
const Notification           = require('./Notification');
const AuditLog               = require('./AuditLog');
const RefreshToken           = require('./RefreshToken');

module.exports = {
  User,
  StudentProfile,
  FacultyProfile,
  Department,
  Course,
  Class,
  Subject,
  Room,
  Enrollment,
  FacultyAssignment,
  Timetable,
  AttendanceSession,
  AttendanceRecord,
  AttendanceVerification,
  Notification,
  AuditLog,
  RefreshToken,
};
