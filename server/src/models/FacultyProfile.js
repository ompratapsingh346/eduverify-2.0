'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const DESIGNATIONS = [
  'Assistant Professor',
  'Associate Professor',
  'Professor',
  'Senior Lecturer',
  'Lab Instructor',
];

const facultyProfileSchema = new Schema(
  {
    userId: {
      type:     Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'User reference is required'],
      unique:   true,
    },
    employeeId: {
      type:      String,
      required:  [true, 'Employee ID is required'],
      unique:    true,
      trim:      true,
      uppercase: true,
    },
    departmentId: {
      type: Schema.Types.ObjectId,
      ref:  'Department',
    },
    designation: {
      type: String,
      enum: { values: DESIGNATIONS, message: 'Invalid designation' },
      trim: true,
    },
    officeRoom: {
      type: String,
      trim: true,
    },
    qualification: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

// ── Indexes ──────────────────────────────────────────────────
facultyProfileSchema.index({ departmentId: 1 });

const FacultyProfile = mongoose.model('FacultyProfile', facultyProfileSchema);
module.exports = FacultyProfile;
