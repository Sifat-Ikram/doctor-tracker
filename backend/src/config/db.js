const mongoose = require('mongoose');
const env = require('./env');

// One cached connection promise. On Vercel (serverless) this lets warm
// function instances reuse the same database connection.
let connectionPromise = global.__doctorTrackerDbPromise || null;

async function ensureAdminAccount() {
  // Required lazily to avoid a circular import at module load time.
  const User = require('../models/User');

  if (!env.adminEmail || !env.adminPassword) return;

  const existing = await User.findOne({ email: env.adminEmail }).select('_id').lean();
  if (existing) return;

  const anyUser = await User.exists({});
  if (anyUser) return; // An admin already exists. Never overwrite it.

  if (env.adminPassword.length < 8) {
    console.warn('[db] ADMIN_PASSWORD must be at least 8 characters. Admin account not created.');
    return;
  }

  await User.create({
    name: env.adminName,
    email: env.adminEmail,
    password: env.adminPassword,
    role: 'admin',
  });
  console.log(`[db] Admin account created for ${env.adminEmail}`);
}

async function connectDB() {
  if (connectionPromise) return connectionPromise;

  if (!env.mongoUri) {
    throw new Error('MONGODB_URI is not set');
  }

  connectionPromise = mongoose
    .connect(env.mongoUri, { serverSelectionTimeoutMS: 8000 })
    .then(async () => {
      // Make sure indexes exist (safe to call many times).
      try {
        await Promise.all([User_init(), Doctor_init(), Patient_init()]);
      } catch (err) {
        console.warn(`[db] Index sync skipped: ${err.message}`);
      }
      await ensureAdminAccount();
      return mongoose.connection;
    })
    .catch((err) => {
      // Clear the cache so the next request can retry.
      connectionPromise = null;
      global.__doctorTrackerDbPromise = null;
      throw err;
    });

  global.__doctorTrackerDbPromise = connectionPromise;
  return connectionPromise;
}

// Small helpers so model files are loaded only when needed.
async function User_init() {
  return require('../models/User').init();
}
async function Doctor_init() {
  return require('../models/Doctor').init();
}
async function Patient_init() {
  return require('../models/Patient').init();
}

module.exports = { connectDB };
