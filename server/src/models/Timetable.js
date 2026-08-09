'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

const timetableSchema = new Schema(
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
    dayOfWeek: {
      type:     String,
      enum:     { values: DAYS, message: 'Invalid day of week' },
      required: [true, 'Day of week is required'],
    },
    startTime: {
      type:     String,
      required: [true, 'Start time is required'],
      trim:     true,
      match:    [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Start time must be HH:MM in 24-hour format'],
    },
    endTime: {
      type:     String,
      required: [true, 'End time is required'],
      trim:     true,
      match:    [/^([01]\d|2[0-3]):([0-5]\d)$/, 'End time must be HH:MM in 24-hour format'],
    },
    academicYear: {
      type:     String,
      required: [true, 'Academic year is required'],
      trim:     true,
    },
    status: {
      type:    String,
      enum:    { values: ['ACTIVE', 'INACTIVE'], message: 'Status must be ACTIVE or INACTIVE' },
      default: 'ACTIVE',
    },
  },
  { timestamps: true }
);

// Validate startTime < endTime
timetableSchema.pre('validate', function (next) {
  if (this.startTime && this.endTime && this.startTime >= this.endTime) {
    this.invalidate('endTime', 'End time must be later than start time');
  }
  next();
});

timetableSchema.index({ classId: 1, dayOfWeek: 1, status: 1 });
timetableSchema.index({ facultyId: 1, dayOfWeek: 1, status: 1 });

const Timetable = mongoose.model('Timetable', timetableSchema);
module.exports = Timetable;
