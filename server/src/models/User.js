'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const ROLES = ['STUDENT', 'FACULTY', 'ADMIN'];

const userSchema = new Schema(
  {
    name: {
      type:     String,
      required: [true, 'Name is required'],
      trim:     true,
      maxlength:[100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type:      String,
      required:  [true, 'Email is required'],
      unique:    true,
      lowercase: true,
      trim:      true,
      match:     [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    passwordHash: {
      type:     String,
      required: [true, 'Password is required'],
      select:   false, // Never returned in queries by default
    },
    role: {
      type:     String,
      enum:     { values: ROLES, message: 'Role must be STUDENT, FACULTY, or ADMIN' },
      required: [true, 'Role is required'],
    },
    phone: {
      type:  String,
      trim:  true,
      match: [/^\+?[0-9\s\-]{7,15}$/, 'Please enter a valid phone number'],
    },
    profileImage: {
      type:    String,
      default: null,
    },
    isActive: {
      type:    Boolean,
      default: true,
    },
  },
  {
    timestamps: true,  // Adds createdAt + updatedAt automatically
    toJSON: {
      transform(doc, ret) {
        delete ret.passwordHash; // Extra guard — never expose hash in JSON
        return ret;
      },
    },
  }
);

// ── Indexes ──────────────────────────────────────────────────
userSchema.index({ role: 1, isActive: 1 });

const User = mongoose.model('User', userSchema);
module.exports = User;
