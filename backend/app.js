const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const compression = require('compression');
const mongoose = require('mongoose');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const env = require('./config/env');
const { sanitize } = require('./middleware/security');
const { requestLogger, requireDb, publicCache, noStore } = require('./middleware/ops');
const { notFound, errorHandler } = require('./middleware/error');
const { make } = require('./routes/content');
const me = require('./routes/me');
const misc = require('./routes/misc');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(compression());
app.use(requestLogger);
app.use(helmet());
app.use(cors({
  origin(origin, cb) {
    if (!origin || env.clientUrls.includes(origin)) return cb(null, true); // no Origin = curl/mobile
    const err = new Error('Origin not allowed by CORS'); err.status = 403; cb(err);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Client'],
}));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use(sanitize);
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, max: 600, standardHeaders: true, legacyHeaders: false, message: { success: false, message: 'Too many requests, slow down.' } }));

app.get('/api/health', (req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res.status(dbUp ? 200 : 503).json({ success: dbUp, data: { status: dbUp ? 'ok' : 'degraded', database: dbUp ? 'connected' : 'disconnected', uptimeSeconds: Math.round(process.uptime()), time: new Date().toISOString() } });
});
app.use('/api', requireDb);
app.get('/sitemap.xml', require('./controllers/seoController').sitemap);
app.use('/api/auth', noStore, require('./routes/auth'));
app.use('/api/chakras', publicCache(60), make('chakras'));
app.use('/api/spiritual', publicCache(60), make('spiritual'));
app.use('/api/cosmic', publicCache(60), make('cosmic'));
app.use('/api/comparisons', publicCache(60), make('comparisons'));
app.use('/api/timeline', publicCache(300), make('timeline'));
app.use('/api/sources', publicCache(300), make('sources'));
app.use('/api/meditation', publicCache(60), require('./routes/meditation'));
app.use('/api/quiz', noStore, require('./routes/quiz'));
app.use('/api/reflections', noStore, me.reflections);
app.use('/api/favorites', noStore, me.favorites);
app.use('/api/progress', noStore, me.progress);
app.use('/api/search', publicCache(30), misc.search);
app.use('/api/insights', publicCache(300), misc.insights);
app.use('/api/feedback', noStore, misc.feedback);
app.use('/api/admin', noStore, misc.admin);

app.use(notFound);
app.use(errorHandler);
module.exports = app;
