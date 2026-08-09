'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const classSchema = new Schema(
  {
    name: {
      type:  String,
      trim:  true,
      maxlength:[100, 'Class name cannot exceed 100 characters'],
    },
    courseId: {
      type:     Schema.Types.ObjectId,
      ref:      'Course',
      required: [true, 'Course is required'],
    },
    semester: {
      type:     Number,
      required: [true, 'Semester is required'],
      min:      [1, 'Semester must be at least 1'],
      max:      [12, 'Semester cannot exceed 12'],
    },
    section: {
      type:      String,
      required:  [true, 'Section is required'],
      trim:      true,
      uppercase: true,
      maxlength: [5, 'Section cannot exceed 5 characters'],
    },
    academicYear: {
      type:     String,
      required: [true, 'Academic year is required'],
      trim:     true,
      match:    [/^\d{4}-\d{2,4}$/, 'Academic year must be in format YYYY-YY or YYYY-YYYY'],
    },
    classTutorId: {
      type:    Schema.Types.ObjectId,
      ref:     'User',
      default: null,
    },
    status: {
      type:    String,
      enum:    { values: ['ACTIVE', 'INACTIVE'], message: 'Status must be ACTIVE or INACTIVE' },
      default: 'ACTIVE',
    },
  },
  { timestamps: true }
);

// Common query: find all active classes for a course+semester
classSchema.index({ courseId: 1, semester: 1, section: 1, academicYear: 1 });
classSchema.index({ academicYear: 1, status: 1 });

const Class = mongoose.model('Class', classSchema);
module.exports = Class;
