import app from './app.js';
import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';

let server;

const start = async () => {
  await connectDB();
  server = app.listen(env.port, () => {
    console.log(`Campus Cart API running in ${env.nodeEnv} mode on port ${env.port}`);
  });
};

// Graceful shutdown so in-flight requests finish when Render restarts the service
const shutdown = (signal) => {
  console.log(`${signal} received, shutting down`);
  const done = () => disconnectDB().finally(() => process.exit(0));
  server ? server.close(done) : done();
  setTimeout(() => process.exit(1), 10_000).unref();
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
  shutdown('unhandledRejection');
});

start().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
