'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const STATUSES = ['ACTIVE', 'COMPLETED', 'CANCELLED'];

const attendanceSessionSchema = new Schema(
  {
    classId: {
      type:     Schema.Types.ObjectId,
      ref:      'Class',
      required: [true, 'Class is required'],
    },
    subjectId: {
      type:     Schema.Types.ObjectId,
      ref:      'Subject',
      required: [true, 'Subject is required'],
    },
    facultyId: {
      type:     Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Faculty is required'],
    },
    roomId: {
      type:     Schema.Types.ObjectId,
      ref:      'Room',
      required: [true, 'Room is required'],
    },
    // Location snapshot at session start to ensure active session geofence is immutable
    latitude: {
      type:    Number,
      default: null,
    },
    longitude: {
      type:    Number,
      default: null,
    },
    allowedRadius: {
      type:    Number,
      default: 100,
    },
    status: {
      type:    String,
      enum:    { values: STATUSES, message: 'Status must be ACTIVE, COMPLETED, or CANCELLED' },
      default: 'ACTIVE',
    },
    currentQrTokenHash: {
      type:    String,
      default: null,
      select:  false, // Exclude from query results by default for security
    },
    qrExpiresAt: {
      type:    Date,
      default: null,
    },
    startedAt: {
      type:    Date,
      default: Date.now,
    },
    endedAt: {
      type:    Date,
      default: null,
    },
  },
  { timestamps: true }
);

attendanceSessionSchema.index({ classId: 1, status: 1 });
attendanceSessionSchema.index({ facultyId: 1, status: 1 });
attendanceSessionSchema.index({ startedAt: -1 });

const AttendanceSession = mongoose.model('AttendanceSession', attendanceSessionSchema);
module.exports = AttendanceSession;
