const express = require('express');
const { rateLimit } = require('express-rate-limit');
const env = require('../config/env');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { loginValidators } = require('../validators/authValidators');
const { login, logout, me } = require('../controllers/authController');

const router = express.Router();

// Brute-force protection on login.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.isProd ? 10 : 200,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again in a few minutes.',
  },
});

router.post('/login', loginLimiter, loginValidators, validate, login);
router.post('/logout', logout);
router.get('/me', requireAuth, me);

module.exports = router;
