'use strict';

const verificationService     = require('../services/attendanceVerification.service');
const gpsVerificationService  = require('../services/gpsVerification.service');
const faceVerificationService = require('../services/faceVerification.service');
const finalAttendanceService  = require('../services/finalAttendance.service');
const { sendSuccess }          = require('../utils/response');

async function scanQr(req, res, next) {
  try {
    const data = await verificationService.scanQr(req.body, req.user.id, req);
    return sendSuccess(res, { data, message: 'QR verification successful' });
  } catch (err) { next(err); }
}

async function verifyGps(req, res, next) {
  try {
    const result = await gpsVerificationService.verifyGps(req.body, req.user.id, req);
    if (result.success === false) {
      return res.status(200).json(result);
    }
    return sendSuccess(res, { data: result.data, message: result.message });
  } catch (err) { next(err); }
}

async function issueFaceChallenge(req, res, next) {
  try {
    const data = await faceVerificationService.issueLivenessChallenge(req.body, req.user.id, req);
    return sendSuccess(res, { data, message: 'Liveness challenge issued' });
  } catch (err) { next(err); }
}

async function verifyFace(req, res, next) {
  try {
    const data = await faceVerificationService.verifyFace(req.body, req.user.id, req);
    return sendSuccess(res, { data, message: 'Face verification successful' });
  } catch (err) { next(err); }
}

async function confirmAttendance(req, res, next) {
  try {
    const data = await finalAttendanceService.confirmAttendance(req.body, req.user.id, req);
    return sendSuccess(res, { data, message: 'Attendance marked successfully', status: 201 });
  } catch (err) { next(err); }
}

module.exports = {
  scanQr,
  verifyGps,
  issueFaceChallenge,
  verifyFace,
  confirmAttendance,
};
