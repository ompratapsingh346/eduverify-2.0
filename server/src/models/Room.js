'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const roomSchema = new Schema(
  {
    name: {
      type:     String,
      required: [true, 'Room name is required'],
      trim:     true,
      maxlength:[100, 'Room name cannot exceed 100 characters'],
    },
    building: {
      type:     String,
      required: [true, 'Building is required'],
      trim:     true,
      maxlength:[100, 'Building name cannot exceed 100 characters'],
    },
    type: {
      type:    String,
      enum:    { values: ['Lecture Hall', 'Lab', 'Seminar Hall', 'Auditorium'], message: 'Invalid room type' },
      default: 'Lecture Hall',
    },
    capacity: {
      type:     Number,
      required: [true, 'Capacity is required'],
      min:      [1, 'Capacity must be at least 1'],
      max:      [1000, 'Capacity cannot exceed 1000'],
    },
    latitude: {
      type:     Number,
      required: [true, 'Latitude is required'],
      min:      [-90, 'Latitude must be between -90 and 90'],
      max:      [90, 'Latitude must be between -90 and 90'],
    },
    longitude: {
      type:     Number,
      required: [true, 'Longitude is required'],
      min:      [-180, 'Longitude must be between -180 and 180'],
      max:      [180, 'Longitude must be between -180 and 180'],
    },
    allowedRadius: {
      type:    Number,
      default: 100, // meters for geofence verification
      min:     [5, 'Radius must be at least 5 meters'],
      max:     [500, 'Radius cannot exceed 500 meters'],
    },
    status: {
      type:    String,
      enum:    { values: ['ACTIVE', 'INACTIVE'], message: 'Status must be ACTIVE or INACTIVE' },
      default: 'ACTIVE',
    },
  },
  { timestamps: true }
);

roomSchema.index({ building: 1, name: 1 });
roomSchema.index({ status: 1 });

const Room = mongoose.model('Room', roomSchema);
module.exports = Room;
