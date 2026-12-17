/** Writes frontend/public/sitemap.xml from published content (run before building the frontend for static hosting).
 *  Requires SITE_URL (public frontend URL) in backend/.env.   npm run sitemap */
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const env = require('../config/env');
env.validate();
if (!env.siteUrl) { console.error('Set SITE_URL in backend/.env (e.g. https://brahmaverse.example)'); process.exit(1); }
const connectDB = require('../config/db');
const { buildSitemap } = require('../controllers/seoController');

(async () => {
  await connectDB();
  const xml = await buildSitemap();
  const out = path.join(__dirname, '..', '..', 'frontend', 'public', 'sitemap.xml');
  fs.writeFileSync(out, xml);
  console.log('Wrote', out);
  await mongoose.disconnect();
})().catch((e) => { console.error(e.message); process.exit(1); });
