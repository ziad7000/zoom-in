const app = require('../backend/app');
const { connectDB } = require('../backend/config/db');

/**
 * Vercel Serverless Function bridge for the ZoomIn Express 5 API.
 * Reuses the cached MongoDB connection across warm invocations.
 */
module.exports = async (req, res) => {
  try {
    await connectDB();
  } catch (err) {
    // Allow /health to report DEGRADED database status instead of failing hard
    if (!req.url || !req.url.startsWith('/health')) {
      return res.status(503).json({
        type: 'https://api.zoomin-platform.com/errors/database-unavailable',
        title: 'Service Unavailable',
        status: 503,
        detail: 'Database connection could not be established.',
        code: 'DATABASE_UNAVAILABLE'
      });
    }
  }

  return app(req, res);
};
