'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const enrollmentSchema = new Schema(
  {
    studentId: {
      type:     Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Student is required'],
    },
    classId: {
      type:     Schema.Types.ObjectId,
      ref:      'Class',
      required: [true, 'Class is required'],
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
    enrolledAt: {
      type:    Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Prevent duplicate active enrollments for same student + class + academicYear
enrollmentSchema.index({ studentId: 1, classId: 1, academicYear: 1 }, { unique: true });
enrollmentSchema.index({ classId: 1, status: 1 });

const Enrollment = mongoose.model('Enrollment', enrollmentSchema);
module.exports = Enrollment;
