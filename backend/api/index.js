// Vercel serverless entry point.
// Vercel calls this function for every request (see vercel.json).
const app = require('../src/app');
const { connectDB } = require('../src/config/db');

module.exports = async (req, res) => {
  try {
    await connectDB();
  } catch (err) {
    console.error('[vercel] Database connection failed:', err.message);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        success: false,
        message: 'Database is not configured or unreachable. Check the backend environment variables.',
      })
    );
    return;
  }

  return app(req, res);
};
