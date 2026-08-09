'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const refreshTokenSchema = new Schema(
  {
    userId: {
      type:     Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'User ID is required'],
    },
    tokenHash: {
      type:     String,
      required: [true, 'Token hash is required'],
      unique:   true,
    },
    expiresAt: {
      type:     Date,
      required: [true, 'Expiration date is required'],
    },
    revokedAt: {
      type:    Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Indexes
refreshTokenSchema.index({ userId: 1 });
// TTL index to automatically remove expired refresh token documents from DB
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const RefreshToken = mongoose.model('RefreshToken', refreshTokenSchema);
module.exports = RefreshToken;
