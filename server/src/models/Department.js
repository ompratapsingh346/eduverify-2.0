'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const departmentSchema = new Schema(
  {
    name: {
      type:     String,
      required: [true, 'Department name is required'],
      trim:     true,
      maxlength:[150, 'Name cannot exceed 150 characters'],
    },
    code: {
      type:      String,
      required:  [true, 'Department code is required'],
      unique:    true,
      trim:      true,
      uppercase: true,
      maxlength: [10, 'Code cannot exceed 10 characters'],
    },
    description: {
      type:  String,
      trim:  true,
      maxlength:[500, 'Description cannot exceed 500 characters'],
    },
    hodUserId: {
      type: Schema.Types.ObjectId,
      ref:  'User',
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

departmentSchema.index({ status: 1 });

const Department = mongoose.model('Department', departmentSchema);
module.exports = Department;
