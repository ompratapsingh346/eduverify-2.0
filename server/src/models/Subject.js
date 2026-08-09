'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const subjectSchema = new Schema(
  {
    name: {
      type:     String,
      required: [true, 'Subject name is required'],
      trim:     true,
      maxlength:[200, 'Subject name cannot exceed 200 characters'],
    },
    code: {
      type:      String,
      required:  [true, 'Subject code is required'],
      unique:    true,
      trim:      true,
      uppercase: true,
      maxlength: [20, 'Subject code cannot exceed 20 characters'],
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
    credits: {
      type: Number,
      min:  [1, 'Credits must be at least 1'],
      max:  [6, 'Credits cannot exceed 6'],
    },
    type: {
      type:    String,
      enum:    { values: ['Theory', 'Practical', 'Theory+Practical'], message: 'Invalid subject type' },
      default: 'Theory',
    },
    status: {
      type:    String,
      enum:    { values: ['ACTIVE', 'INACTIVE'], message: 'Status must be ACTIVE or INACTIVE' },
      default: 'ACTIVE',
    },
  },
  { timestamps: true }
);

subjectSchema.index({ courseId: 1, semester: 1 });

const Subject = mongoose.model('Subject', subjectSchema);
module.exports = Subject;
