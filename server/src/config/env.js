'use strict';

const dotenv = require('dotenv');
const path   = require('path');

// Load .env from the server root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

/**
 * Centralised environment configuration.
 * All other files should import from here — never process.env directly.
 */
const env = {
  // ── Server ───────────────────────────────────────────────
  PORT:     parseInt(process.env.PORT, 10) || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',

  // ── Database ─────────────────────────────────────────────
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/eduverify',

  // ── JWT ──────────────────────────────────────────────────
  JWT_ACCESS_SECRET:     process.env.JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET:    process.env.JWT_REFRESH_SECRET,
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN  || '15m',
  JWT_REFRESH_EXPIRES_IN:process.env.JWT_REFRESH_EXPIRES_IN || '7d',

  // ── CORS ─────────────────────────────────────────────────
  CLIENT_STUDENT_URL: process.env.CLIENT_STUDENT_URL || 'http://localhost:5173',
  CLIENT_FACULTY_URL: process.env.CLIENT_FACULTY_URL || 'http://localhost:5177',
  CLIENT_ADMIN_URL:   process.env.CLIENT_ADMIN_URL   || 'http://localhost:5179',

  // ── Rate Limiting ────────────────────────────────────────
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
  RATE_LIMIT_MAX:       parseInt(process.env.RATE_LIMIT_MAX, 10)       || 100,

  // ── Attendance Engine Config ──────────────────────────────
  ATTENDANCE_QR_TTL_SECONDS:           parseInt(process.env.ATTENDANCE_QR_TTL_SECONDS, 10)           || 30,
  ATTENDANCE_SESSION_MAX_MINUTES:      parseInt(process.env.ATTENDANCE_SESSION_MAX_MINUTES, 10)      || 60,
  ATTENDANCE_VERIFICATION_TTL_SECONDS: parseInt(process.env.ATTENDANCE_VERIFICATION_TTL_SECONDS, 10) || 120,

  // ── Geofence & GPS Config ────────────────────────────────
  GPS_MAX_ACCEPTED_ACCURACY_METERS:    parseInt(process.env.GPS_MAX_ACCEPTED_ACCURACY_METERS, 10)    || 100,

  // ── Face Recognition & Liveness Config ───────────────────
  FACE_MATCH_THRESHOLD:                parseFloat(process.env.FACE_MATCH_THRESHOLD)                  || 0.50,
  FACE_LIVENESS_TTL_SECONDS:           parseInt(process.env.FACE_LIVENESS_TTL_SECONDS, 10)           || 60,
  FACE_MAX_ATTEMPTS:                   parseInt(process.env.FACE_MAX_ATTEMPTS, 10)                   || 3,

  // ── Helpers ──────────────────────────────────────────────
  get isDevelopment() { return this.NODE_ENV === 'development'; },
  get isProduction()  { return this.NODE_ENV === 'production';  },
};

/**
 * Validate that critical secrets are present in production.
 */
function validateEnv() {
  const requiredInProduction = ['JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET', 'MONGODB_URI'];

  if (env.isProduction) {
    const missing = requiredInProduction.filter(k => !process.env[k]);
    if (missing.length) {
      console.error(`[ENV] Missing required environment variables: ${missing.join(', ')}`);
      process.exit(1);
    }
  }

  // Warn in development if secrets are still the example placeholders
  if (env.isDevelopment) {
    if (!process.env.JWT_ACCESS_SECRET || process.env.JWT_ACCESS_SECRET.includes('change_this')) {
      console.warn('[ENV] WARNING: JWT_ACCESS_SECRET is not set. Using insecure default for development only.');
      env.JWT_ACCESS_SECRET  = 'dev_access_secret_not_for_production_at_all';
      env.JWT_REFRESH_SECRET = 'dev_refresh_secret_not_for_production_at_all';
    }
  }
}

validateEnv();

module.exports = env;
