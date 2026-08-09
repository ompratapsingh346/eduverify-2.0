'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const auditLogSchema = new Schema(
  {
    userId: {
      type:    Schema.Types.ObjectId,
      ref:     'User',
      default: null,
    },
    action: {
      type:     String,
      required: [true, 'Action is required'],
      trim:     true,
      uppercase:true,
    },
    entity: {
      type:  String,
      trim:  true,
    },
    entityId: {
      type:    Schema.Types.ObjectId,
      default: null,
    },
    metadata: {
      type:    Schema.Types.Mixed, // Object for context — NEVER store passwords/secrets
      default: {},
    },
    ipAddress: {
      type: String,
      trim: true,
    },
    userAgent: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

auditLogSchema.index({ userId: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);
module.exports = AuditLog;
