'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const facultyAssignmentSchema = new Schema(
  {
    facultyId: {
      type:     Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Faculty is required'],
    },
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

facultyAssignmentSchema.index({ facultyId: 1, classId: 1, subjectId: 1, academicYear: 1 }, { unique: true });
facultyAssignmentSchema.index({ facultyId: 1, status: 1 });

const FacultyAssignment = mongoose.model('FacultyAssignment', facultyAssignmentSchema);
module.exports = FacultyAssignment;
