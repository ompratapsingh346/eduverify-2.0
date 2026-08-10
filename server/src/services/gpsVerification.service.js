'use strict';

const models = require('../models');
const {
  AttendanceVerification, AttendanceSession, Room, Enrollment, User
} = models;

const env                 = require('../config/env');
const AppError            = require('../utils/AppError');
const { isValidObjectId } = require('../utils/objectId');
const { logAudit }        = require('../utils/auditLogger');
const {
  isValidLatitude, isValidLongitude, calculateDistanceMeters
} = require('../utils/geolocation');

/**
 * GPS / GEOFENCE VERIFICATION SERVICE
 */
async function verifyGps({ verificationId, latitude, longitude, accuracy }, studentUserId, req) {
  if (!verificationId || !isValidObjectId(verificationId)) {
    throw new AppError('Valid verification ID is required', 400, 'INVALID_ID');
  }

  if (!isValidLatitude(latitude)) {
    throw new AppError('Latitude must be a valid number between -90 and 90 degrees', 400, 'INVALID_LATITUDE');
  }

  if (!isValidLongitude(longitude)) {
    throw new AppError('Longitude must be a valid number between -180 and 180 degrees', 400, 'INVALID_LONGITUDE');
  }

  if (typeof accuracy !== 'number' || isNaN(accuracy) || !isFinite(accuracy) || accuracy < 0) {
    throw new AppError('Location accuracy must be a valid non-negative number', 400, 'INVALID_ACCURACY');
  }

  // 1. Find Verification Record
  const verification = await AttendanceVerification.findOne({
    _id: verificationId,
    studentId: studentUserId,
  });

  if (!verification) {
    throw new AppError('Verification record not found', 404, 'VERIFICATION_NOT_FOUND');
  }

  // 2. State Machine Transition Check
  if (verification.status !== 'QR_VERIFIED') {
    throw new AppError('QR verification must be completed prior to location verification', 400, 'QR_VERIFICATION_REQUIRED');
  }

  // 3. Expiration Check
  if (new Date() > new Date(verification.expiresAt)) {
    verification.status = 'EXPIRED';
    await verification.save();
    throw new AppError('Verification session has expired. Please scan the QR code again.', 409, 'VERIFICATION_EXPIRED');
  }

  // 4. Find Associated Attendance Session
  const session = await AttendanceSession.findById(verification.sessionId);
  if (!session || session.status !== 'ACTIVE') {
    throw new AppError('Attendance session is no longer active', 409, 'SESSION_NOT_ACTIVE');
  }

  // 5. Verify Student Enrollment
  const enrollment = await Enrollment.findOne({
    studentId: studentUserId,
    classId: session.classId,
    status: 'ACTIVE',
  }).lean();

  if (!enrollment) {
    throw new AppError('Student is not enrolled in this class.', 403, 'STUDENT_NOT_ENROLLED');
  }

  // 6. Target Location Snapshot (from Session, with Room fallback)
  const room = await Room.findById(session.roomId).lean();
  if (!room || room.status !== 'ACTIVE') {
    throw new AppError('Target classroom not found or inactive', 404, 'ROOM_NOT_FOUND');
  }

  const targetLat = (session.latitude !== undefined && session.latitude !== null) ? session.latitude : room.latitude;
  const targetLng = (session.longitude !== undefined && session.longitude !== null) ? session.longitude : room.longitude;
  const allowedRadius = session.allowedRadius || room.allowedRadius || env.GPS_DEFAULT_RADIUS_METERS || 100;

  // 7. GPS Accuracy Threshold Check
  const maxAcceptedAccuracy = env.GPS_MAX_ACCEPTED_ACCURACY_METERS || 100;
  if (accuracy > maxAcceptedAccuracy) {
    await logAudit({
      userId: studentUserId,
      action: 'GPS_ACCURACY_FAILED',
      targetModel: 'AttendanceVerification',
      targetId: verification._id,
      details: `GPS accuracy too low (${accuracy}m > max ${maxAcceptedAccuracy}m)`,
      req,
    });
    return {
      success: false,
      message: 'Your location accuracy is too low. Please try again.',
      code: 'GPS_ACCURACY_TOO_LOW',
    };
  }

  // 8. Server-side Haversine Distance Calculation
  const distanceMeters = calculateDistanceMeters(latitude, longitude, targetLat, targetLng);

  // 9. Geofence Boundary Check (distanceMeters <= allowedRadius)
  if (distanceMeters > allowedRadius) {
    await logAudit({
      userId: studentUserId,
      action: 'GPS_OUTSIDE_GEOFENCE',
      targetModel: 'AttendanceVerification',
      targetId: verification._id,
      details: `Student outside geofence boundary (${distanceMeters}m > allowed ${allowedRadius}m)`,
      req,
    });
    return {
      success: false,
      message: 'You are outside the allowed attendance location.',
      code: 'OUTSIDE_GEOFENCE',
      data: {
        distanceMeters,
        allowedRadius,
      },
    };
  }

  // 10. Update Verification Pipeline State to GPS_VERIFIED
  verification.gpsVerified       = true;
  verification.gpsVerifiedAt     = new Date();
  verification.status            = 'GPS_VERIFIED';
  verification.gpsLatitude       = latitude;
  verification.gpsLongitude      = longitude;
  verification.gpsAccuracy       = accuracy;
  verification.gpsDistanceMeters = distanceMeters;
  await verification.save();

  await logAudit({
    userId: studentUserId,
    action: 'GPS_VERIFICATION_SUCCESS',
    targetModel: 'AttendanceVerification',
    targetId: verification._id,
    details: `Location verified successfully (${distanceMeters}m from ${room.name})`,
    req,
  });

  return {
    success: true,
    code: 'GPS_VERIFIED',
    message: 'Location verified successfully.',
    data: {
      verificationId: verification._id,
      sessionId: session._id,
      status: verification.status,
      verificationStatus: verification.status,
      distanceMeters,
      nextStep: 'FACE',
    },
  };
}

module.exports = {
  verifyGps,
};
