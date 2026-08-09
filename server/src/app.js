'use strict';

const express        = require('express');
const cors           = require('cors');
const helmet         = require('helmet');
const morgan         = require('morgan');
const env            = require('./config/env');
const { generalLimiter } = require('./middleware/rateLimiter');
const notFound       = require('./middleware/notFound');
const errorHandler   = require('./middleware/errorHandler');

// Route modules
const healthRoutes  = require('./routes/health.routes');
const authRoutes    = require('./routes/auth.routes');
const studentRoutes = require('./routes/student.routes');
const facultyRoutes = require('./routes/faculty.routes');
const adminRoutes   = require('./routes/admin.routes');
const testRoutes    = require('./routes/test.routes');

const app = express();

// ── Security Headers (Helmet) ────────────────────────────────
app.use(helmet());

// ── CORS Configuration ───────────────────────────────────────
const allowedOrigins = [
  env.CLIENT_STUDENT_URL,
  env.CLIENT_FACULTY_URL,
  env.CLIENT_ADMIN_URL,
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or server-to-server) in dev
      if (!origin || allowedOrigins.includes(origin) || env.isDevelopment) {
        callback(null, true);
      } else {
        callback(new Error(`CORS policy does not allow access from ${origin}`));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);

// ── Request Logging (Morgan) ─────────────────────────────────
if (env.isDevelopment) {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ── Body Parsing with payload limits ─────────────────────────
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// ── Rate Limiting ────────────────────────────────────────────
app.use('/api', generalLimiter);

// ── API Routes ───────────────────────────────────────────────
app.use('/api/health',  healthRoutes);
app.use('/api/auth',    authRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/faculty', facultyRoutes);
app.use('/api/admin',   adminRoutes);
app.use('/api/test',    testRoutes);

// ── 404 Handler ──────────────────────────────────────────────
app.use(notFound);

// ── Global Error Handler ─────────────────────────────────────
app.use(errorHandler);

module.exports = app;
