const env = require('./config/env');
env.validate();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const app = require('./app');

(async () => {
  try {
    await connectDB();
    const server = app.listen(env.port, () => console.log(`BrahmaVerse API listening on port ${env.port} (${env.nodeEnv})`));

    const shutdown = (signal) => {
      console.log(`${signal} received, shutting down`);
      server.close(async () => { await mongoose.disconnect(); process.exit(0); });
      setTimeout(() => process.exit(1), 10000).unref();
    };
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('unhandledRejection', (err) => { console.error('Unhandled rejection:', err && err.message); server.close(() => process.exit(1)); });
    mongoose.connection.on('disconnected', () => console.error('MongoDB disconnected; API will return 503 until it reconnects'));
    mongoose.connection.on('reconnected', () => console.log('MongoDB reconnected'));
  } catch (err) {
    console.error('Startup failed:', err.message);
    process.exit(1);
  }
})();
