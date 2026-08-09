'use strict';

const AuditLog = require('../models/AuditLog');

/**
 * Log an administrative mutation in the AuditLog collection.
 * @param {object} opts
 * @param {string} opts.userId     - Admin user ID (from req.user.id)
 * @param {string} opts.action     - Action code (e.g. CREATE_DEPARTMENT)
 * @param {string} [opts.entity]   - Entity name (e.g. Department)
 * @param {string} [opts.entityId] - Entity ObjectId
 * @param {object} [opts.metadata] - Safe metadata object (NO PASSWORDS/SECRETS)
 * @param {object} [opts.req]      - Express request object for IP and User-Agent
 */
async function logAudit({ userId, action, entity, entityId, metadata = {}, req = null }) {
  try {
    const ipAddress = req ? (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || req.ip || '') : '';
    const userAgent = req ? (req.headers['user-agent'] || '') : '';

    // Sanitise metadata — strip sensitive fields if any slipped in
    const safeMetadata = { ...metadata };
    delete safeMetadata.password;
    delete safeMetadata.passwordHash;
    delete safeMetadata.refreshToken;
    delete safeMetadata.tokenHash;

    await AuditLog.create({
      userId:   userId || null,
      action:   action.toUpperCase(),
      entity:   entity || '',
      entityId: entityId || null,
      metadata: safeMetadata,
      ipAddress: typeof ipAddress === 'string' ? ipAddress : String(ipAddress),
      userAgent: typeof userAgent === 'string' ? userAgent : String(userAgent),
    });
  } catch (err) {
    // Non-blocking: audit logging failure should not break primary transactions
    console.error('[AUDIT LOG ERROR]', err.message);
  }
}

module.exports = { logAudit };
