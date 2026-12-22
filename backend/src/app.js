const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const env = require('./config/env');
const ApiError = require('./utils/ApiError');
const ensureDb = require('./middleware/ensureDb');
const { notFound, errorHandler } = require('./middleware/error');
const { requireAuth } = require('./middleware/auth');

const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const patientRoutes = require('./routes/patientRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

app.use(
  cors({
    origin(origin, callback) {
      // Requests without an Origin header (curl, same-origin proxy) are allowed.
      if (!origin) return callback(null, true);
      if (env.clientOrigins.includes('*') || env.clientOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new ApiError(403, 'This origin is not allowed to call the API'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

// Health check (does not need the database).
app.get('/api/health', (_req, res) => {
  const states = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
  res.json({
    success: true,
    data: {
      status: 'ok',
      database: states[mongoose.connection.readyState] || 'unknown',
      uptimeSeconds: Math.round(process.uptime()),
    },
  });
});

// Every other API route needs a database connection.
app.use('/api', ensureDb);

// Public: login. The rest of /api/auth is protected inside its router.
app.use('/api/auth', authRoutes);

// Protected routes
app.use('/api/doctors', requireAuth, doctorRoutes);
app.use('/api/patients', requireAuth, patientRoutes);
app.use('/api/dashboard', requireAuth, dashboardRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
