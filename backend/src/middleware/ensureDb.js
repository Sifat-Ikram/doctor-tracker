const env = require('../config/env');
const { connectDB } = require('../config/db');
const ApiError = require('../utils/ApiError');

let warned = false;

// Makes sure MongoDB is connected before any API route runs.
async function ensureDb(_req, _res, next) {
  try {
    await connectDB();
    return next();
  } catch (err) {
    if (!warned) {
      warned = true;
      console.error(`[db] Connection failed: ${err.message}`);
    }
    const message = env.mongoUri
      ? 'Cannot reach the database right now. Please try again shortly.'
      : 'Database is not configured. Set MONGODB_URI in backend/.env and restart the server.';
    return next(new ApiError(503, message));
  }
}

module.exports = ensureDb;
