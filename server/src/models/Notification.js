'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const TYPES = ['ATTENDANCE', 'ACADEMIC', 'SYSTEM', 'WARNING'];

const notificationSchema = new Schema(
  {
    userId: {
      type:     Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'User is required'],
    },
    title: {
      type:     String,
      required: [true, 'Title is required'],
      trim:     true,
      maxlength:[200, 'Title cannot exceed 200 characters'],
    },
    message: {
      type:     String,
      required: [true, 'Message is required'],
      trim:     true,
      maxlength:[1000, 'Message cannot exceed 1000 characters'],
    },
    type: {
      type:    String,
      enum:    { values: TYPES, message: 'Invalid notification type' },
      default: 'SYSTEM',
    },
    isRead: {
      type:    Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);
module.exports = Notification;
