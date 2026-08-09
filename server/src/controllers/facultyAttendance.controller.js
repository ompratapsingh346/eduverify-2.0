'use strict';

const sessionService = require('../services/attendanceSession.service');
const { sendSuccess } = require('../utils/response');

async function startSession(req, res, next) {
  try {
    const data = await sessionService.startSession(req.body, req.user.id, req);
    return sendSuccess(res, { data, message: 'Attendance session started successfully', status: 201 });
  } catch (err) { next(err); }
}

async function getSessionDetails(req, res, next) {
  try {
    const data = await sessionService.getSessionDetails(req.params.sessionId, req.user.id);
    return sendSuccess(res, { data });
  } catch (err) { next(err); }
}

async function refreshQr(req, res, next) {
  try {
    const data = await sessionService.refreshQrToken(req.params.sessionId, req.user.id, req);
    return sendSuccess(res, { data, message: 'QR token refreshed successfully' });
  } catch (err) { next(err); }
}

async function endSession(req, res, next) {
  try {
    const data = await sessionService.endSession(req.params.sessionId, req.user.id, req);
    return sendSuccess(res, { data, message: 'Attendance session ended successfully' });
  } catch (err) { next(err); }
}

async function cancelSession(req, res, next) {
  try {
    const data = await sessionService.cancelSession(req.params.sessionId, req.user.id, req);
    return sendSuccess(res, { data, message: 'Attendance session cancelled' });
  } catch (err) { next(err); }
}

async function getSessionSummary(req, res, next) {
  try {
    const data = await sessionService.getSessionSummary(req.params.sessionId, req.user.id);
    return sendSuccess(res, { data });
  } catch (err) { next(err); }
}

async function getSessionStudents(req, res, next) {
  try {
    const data = await sessionService.getSessionStudents(req.params.sessionId, req.user.id);
    return sendSuccess(res, { data });
  } catch (err) { next(err); }
}

module.exports = {
  startSession,
  getSessionDetails,
  refreshQr,
  endSession,
  cancelSession,
  getSessionSummary,
  getSessionStudents,
};
