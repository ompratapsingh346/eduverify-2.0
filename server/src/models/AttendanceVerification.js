'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const STATUSES = ['QR_VERIFIED', 'GPS_VERIFIED', 'FACE_VERIFIED', 'COMPLETED', 'FAILED', 'EXPIRED'];
const CHALLENGES = ['BLINK', 'TURN_LEFT', 'TURN_RIGHT', 'SMILE'];

const attendanceVerificationSchema = new Schema(
  {
    sessionId: {
      type:     Schema.Types.ObjectId,
      ref:      'AttendanceSession',
      required: [true, 'Attendance session ID is required'],
    },
    studentId: {
      type:     Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Student ID is required'],
    },
    qrVerified: {
      type:    Boolean,
      default: false,
    },
    qrVerifiedAt: {
      type:    Date,
      default: null,
    },
    gpsVerified: {
      type:    Boolean,
      default: false,
    },
    gpsVerifiedAt: {
      type:    Date,
      default: null,
    },
    gpsLatitude: {
      type:    Number,
      default: null,
    },
    gpsLongitude: {
      type:    Number,
      default: null,
    },
    gpsAccuracy: {
      type:    Number,
      default: null,
    },
    gpsDistanceMeters: {
      type:    Number,
      default: null,
    },
    faceVerified: {
      type:    Boolean,
      default: false,
    },
    faceVerifiedAt: {
      type:    Date,
      default: null,
    },
    livenessChallenge: {
      type:    String,
      enum:    { values: CHALLENGES, message: 'Invalid liveness challenge' },
      default: null,
    },
    livenessChallengeIssuedAt: {
      type:    Date,
      default: null,
    },
    livenessChallengeExpiresAt: {
      type:    Date,
      default: null,
    },
    livenessVerified: {
      type:    Boolean,
      default: false,
    },
    livenessVerifiedAt: {
      type:    Date,
      default: null,
    },
    faceAttempts: {
      type:    Number,
      default: 0,
    },
    status: {
      type:    String,
      enum:    { values: STATUSES, message: 'Invalid verification status' },
      default: 'QR_VERIFIED',
    },
    expiresAt: {
      type:     Date,
      required: [true, 'Verification expiration date is required'],
    },
  },
  { timestamps: true }
);

// Prevent duplicate verification records for the same session & student
attendanceVerificationSchema.index({ sessionId: 1, studentId: 1 }, { unique: true });
attendanceVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const AttendanceVerification = mongoose.model('AttendanceVerification', attendanceVerificationSchema);
module.exports = AttendanceVerification;
