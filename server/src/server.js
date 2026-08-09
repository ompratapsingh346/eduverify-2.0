'use strict';

const env       = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const app       = require('./app');

// Handle uncaught exceptions before server starts
process.on('uncaughtException', (err) => {
  console.error('[FATAL] Uncaught Exception:', err.message);
  console.error(err.stack);
  process.exit(1);
});

async function startServer() {
  // 1. Connect MongoDB (fails fast if unable to connect)
  await connectDB();

  // 2. Start Express listener
  const server = app.listen(env.PORT, () => {
    console.log(`====================================================`);
    console.log(` 🛡️  EduVerify 2.0 Backend Server Running`);
    console.log(` 🌐 Environment: ${env.NODE_ENV}`);
    console.log(` 🚀 URL: http://localhost:${env.PORT}`);
    console.log(` 🩺 Health Check: http://localhost:${env.PORT}/api/health`);
    console.log(`====================================================`);
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (reason, promise) => {
    console.error('[FATAL] Unhandled Rejection at:', promise, 'reason:', reason);
    server.close(() => {
      disconnectDB().then(() => process.exit(1));
    });
  });

  // Graceful shutdown on SIGINT / SIGTERM
  const gracefulShutdown = (signal) => {
    console.log(`\n[SERVER] ${signal} signal received. Closing server gracefully...`);
    server.close(async () => {
      await disconnectDB();
      console.log('[SERVER] Clean exit complete.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
}

startServer();
