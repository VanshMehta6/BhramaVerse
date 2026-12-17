const mongoose = require('mongoose');

// One log line per request: method, path (no query string, which may hold search terms), status, duration.
// Headers, cookies, bodies and tokens are never logged.
const requestLogger = (req, res, next) => {
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    if (req.path === '/api/health' && res.statusCode === 200) return;
    console.log(JSON.stringify({ t: new Date().toISOString(), method: req.method, path: req.baseUrl + req.path, status: res.statusCode, ms: Math.round(ms) }));
  });
  next();
};

// Fail fast with 503 (instead of hanging) when the database is not connected.
const requireDb = (req, res, next) => {
  if (mongoose.connection.readyState === 1 || req.path === '/health') return next();
  res.status(503).json({ success: false, message: 'The service is temporarily unavailable. Please try again shortly.' });
};

// Public, user-independent content may be cached briefly by browsers/CDNs.
const publicCache = (seconds = 60) => (req, res, next) => {
  if (req.method === 'GET' && !req.headers.authorization && !(req.cookies && req.cookies.token)) {
    res.set('Cache-Control', `public, max-age=${seconds}, stale-while-revalidate=${seconds * 5}`);
  } else {
    res.set('Cache-Control', 'private, no-store');
  }
  res.vary('Cookie');
  next();
};

const noStore = (req, res, next) => { res.set('Cache-Control', 'private, no-store'); next(); };

module.exports = { requestLogger, requireDb, publicCache, noStore };
