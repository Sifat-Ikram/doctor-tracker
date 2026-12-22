const app = require('./src/app');
const env = require('./src/config/env');
const { connectDB } = require('./src/config/db');

const server = app.listen(env.port, () => {
  console.log(`[server] Doctor Tracker API is running on http://localhost:${env.port}`);
  console.log(`[server] Allowed frontend origin(s): ${env.clientOrigins.join(', ')}`);
});

connectDB()
  .then(() => console.log('[db] MongoDB connected'))
  .catch((err) => {
    console.warn(`[db] Not connected: ${err.message}`);
    console.warn('[db] Set MONGODB_URI in backend/.env, then restart the server.');
  });

function shutdown(signal) {
  console.log(`\n[server] ${signal} received. Closing server...`);
  server.close(() => process.exit(0));
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
