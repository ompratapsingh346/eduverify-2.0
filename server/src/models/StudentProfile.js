'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const studentProfileSchema = new Schema(
  {
    userId: {
      type:     Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'User reference is required'],
      unique:   true,
    },
    enrollmentNumber: {
      type:     String,
      required: [true, 'Enrollment number is required'],
      unique:   true,
      trim:     true,
      uppercase:true,
    },
    rollNumber: {
      type:     String,
      required: [true, 'Roll number is required'],
      trim:     true,
    },
    departmentId: {
      type: Schema.Types.ObjectId,
      ref:  'Department',
    },
    courseId: {
      type: Schema.Types.ObjectId,
      ref:  'Course',
    },
    semester: {
      type:    Number,
      min:     [1, 'Semester must be at least 1'],
      max:     [8, 'Semester cannot exceed 8'],
    },
    section: {
      type:      String,
      trim:      true,
      uppercase: true,
      maxlength: [3, 'Section cannot exceed 3 characters'],
    },
    // ── Face Recognition — Phase 6 ────────────────────────
    faceEnrolled: {
      type:    Boolean,
      default: false,
    },
    faceEmbedding: {
      type:    Schema.Types.Mixed, // Will store embedding array in Phase 6
      default: null,
      select:  false, // Never return embeddings in queries
    },
  },
  { timestamps: true }
);

// ── Indexes ──────────────────────────────────────────────────
studentProfileSchema.index({ courseId: 1, semester: 1, section: 1 });

const StudentProfile = mongoose.model('StudentProfile', studentProfileSchema);
module.exports = StudentProfile;
