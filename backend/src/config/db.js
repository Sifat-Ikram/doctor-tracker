const mongoose = require('mongoose');
const env = require('./env');

let connectionPromise = global.__doctorTrackerDbPromise || null;

async function ensureAdminAccount() {
  const User = require('../models/User');

  if (!env.adminEmail || !env.adminPassword) return;

  const existing = await User.findOne({ email: env.adminEmail }).select('_id').lean();
  if (existing) return;

  const anyUser = await User.exists({});
  if (anyUser) return;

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
      try {
        await Promise.all([User_init(), Doctor_init(), Patient_init()]);
      } catch (err) {
        console.warn(`[db] Index sync skipped: ${err.message}`);
      }
      await ensureAdminAccount();
      return mongoose.connection;
    })
    .catch((err) => {
      connectionPromise = null;
      global.__doctorTrackerDbPromise = null;
      throw err;
    });

  global.__doctorTrackerDbPromise = connectionPromise;
  return connectionPromise;
}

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
