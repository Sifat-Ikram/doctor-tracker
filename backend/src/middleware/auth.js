const jwt = require('jsonwebtoken');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');

// Protects routes. Accepts the httpOnly cookie (normal flow) or a Bearer token.
function requireAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  const bearer = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
  const token = req.cookies?.[env.cookieName] || bearer;

  if (!token) {
    return next(new ApiError(401, 'Authentication required. Please log in.'));
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.user = {
      id: payload.sub,
      name: payload.name,
      email: payload.email,
      role: payload.role,
    };
    return next();
  } catch {
    return next(new ApiError(401, 'Your session is invalid or has expired. Please log in again.'));
  }
}

module.exports = { requireAuth };
