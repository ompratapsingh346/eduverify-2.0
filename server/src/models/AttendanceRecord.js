'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const attendanceRecordSchema = new Schema(
  {
    sessionId: {
      type:     Schema.Types.ObjectId,
      ref:      'AttendanceSession',
      required: [true, 'Attendance session is required'],
    },
    studentId: {
      type:     Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Student is required'],
    },
    status: {
      type:    String,
      enum:    { values: ['PRESENT', 'ABSENT'], message: 'Status must be PRESENT or ABSENT' },
      default: 'PRESENT',
    },
    markedAt: {
      type:    Date,
      default: Date.now,
    },
    verificationMethod: {
      type:    String,
      enum:    { values: ['QR', 'QR_GPS', 'QR_GPS_FACE', 'MANUAL'], message: 'Invalid verification method' },
      default: 'QR',
    },
  },
  { timestamps: true }
);

// CRITICAL COMPOUND UNIQUE INDEX: prevent duplicate attendance records for same student in same session
attendanceRecordSchema.index({ sessionId: 1, studentId: 1 }, { unique: true });
attendanceRecordSchema.index({ studentId: 1, status: 1 });
attendanceRecordSchema.index({ markedAt: -1 });

const AttendanceRecord = mongoose.model('AttendanceRecord', attendanceRecordSchema);
module.exports = AttendanceRecord;
