const jwt = require('jsonwebtoken');
const User = require('../models/User');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

function expiryToMs(expiresIn) {
  const text = String(expiresIn);
  if (/^\d+$/.test(text)) return Number(text) * 1000;
  const match = /^(\d+)([smhd])$/.exec(text);
  if (!match) return 7 * 24 * 60 * 60 * 1000;
  const unit = { s: 1000, m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 }[match[2]];
  return Number(match[1]) * unit;
}

// Locally the cookie is sent to http://localhost:5000 and works with SameSite=Lax.
// On Vercel the frontend proxies /api/* to the backend, so the cookie stays first-party.
const cookieOptions = {
  httpOnly: true,
  secure: env.isProd,
  sameSite: 'lax',
  path: '/',
};

const login = asyncHandler(async (req, res) => {
  if (!env.jwtSecret) {
    throw new ApiError(500, 'Server auth is not configured. Set JWT_SECRET in the backend environment.');
  }

  const email = String(req.body.email).trim().toLowerCase();
  const { password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  const passwordMatches = user ? await user.comparePassword(password) : false;

  if (!user || !passwordMatches) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = jwt.sign(
    { sub: user._id.toString(), email: user.email, role: user.role, name: user.name },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  res.cookie(env.cookieName, token, { ...cookieOptions, maxAge: expiryToMs(env.jwtExpiresIn) });

  res.json({
    success: true,
    message: 'Logged in successfully',
    data: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(env.cookieName, cookieOptions);
  res.json({ success: true, message: 'Logged out successfully' });
});

const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});

module.exports = { login, logout, me };
