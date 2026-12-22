require('dotenv').config();

const splitList = (value, fallback) =>
  (value || fallback)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT) || 5000,
  mongoUri: (process.env.MONGODB_URI || '').trim(),
  jwtSecret: (process.env.JWT_SECRET || '').trim(),
  jwtExpiresIn: (process.env.JWT_EXPIRES_IN || '7d').trim(),
  clientOrigins: splitList(process.env.CLIENT_ORIGIN, 'https://doctor-tracker-bay-eight.vercel.app'),
  adminName: (process.env.ADMIN_NAME || 'Admin').trim(),
  adminEmail: (process.env.ADMIN_EMAIL || 'admin@doctortracker.com').trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin@12345',
  cookieName: 'token',
};

module.exports = env;
