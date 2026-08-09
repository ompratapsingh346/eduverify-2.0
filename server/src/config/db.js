'use strict';

const mongoose = require('mongoose');
const env      = require('./env');

/**
 * Connect to MongoDB.
 * The application will NOT start accepting requests
 * until this resolves successfully.
 */
async function connectDB() {
  try {
    const conn = await mongoose.connect(env.MONGODB_URI, {
      // Mongoose 8 uses these by default — listed for clarity
      // autoIndex is true in development, false in production
      autoIndex: env.isDevelopment,
    });

    console.log(`[DB] MongoDB connected: ${conn.connection.host}`);
    console.log(`[DB] Database: ${conn.connection.name}`);

    // ── Connection event listeners ────────────────────────
    mongoose.connection.on('disconnected', () => {
      console.warn('[DB] MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('[DB] MongoDB reconnected');
    });

    mongoose.connection.on('error', (err) => {
      console.error('[DB] MongoDB connection error:', err.message);
    });

  } catch (err) {
    console.error('[DB] MongoDB connection FAILED:', err.message);
    // Exit immediately — do not start server without database
    process.exit(1);
  }
}

/**
 * Gracefully close the database connection.
 * Called during server shutdown.
 */
async function disconnectDB() {
  try {
    await mongoose.connection.close();
    console.log('[DB] MongoDB connection closed gracefully.');
  } catch (err) {
    console.error('[DB] Error closing MongoDB connection:', err.message);
  }
}

module.exports = { connectDB, disconnectDB };
