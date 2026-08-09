'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const courseSchema = new Schema(
  {
    name: {
      type:     String,
      required: [true, 'Course name is required'],
      trim:     true,
      maxlength:[200, 'Course name cannot exceed 200 characters'],
    },
    code: {
      type:      String,
      required:  [true, 'Course code is required'],
      unique:    true,
      trim:      true,
      uppercase: true,
      maxlength: [20, 'Course code cannot exceed 20 characters'],
    },
    departmentId: {
      type:     Schema.Types.ObjectId,
      ref:      'Department',
      required: [true, 'Department is required'],
    },
    duration: {
      type: String,
      enum: { values: ['1 Year', '2 Years', '3 Years', '4 Years'], message: 'Invalid duration' },
    },
    totalSemesters: {
      type: Number,
      min:  [1, 'Must have at least 1 semester'],
      max:  [12, 'Cannot exceed 12 semesters'],
    },
    status: {
      type:    String,
      enum:    { values: ['ACTIVE', 'INACTIVE'], message: 'Status must be ACTIVE or INACTIVE' },
      default: 'ACTIVE',
    },
  },
  { timestamps: true }
);

courseSchema.index({ departmentId: 1, status: 1 });

const Course = mongoose.model('Course', courseSchema);
module.exports = Course;
