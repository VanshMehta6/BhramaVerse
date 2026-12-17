const env = require('../config/env');
const { asyncHandler } = require('../utils/helpers');
const resources = require('../services/resources');
const { publicFilter } = require('../utils/helpers');

// Dynamic sitemap built from published, non-archived content. Frontend URLs use SITE_URL.
const ROUTES = { chakras: '/chakras', spiritual: '/spiritual', cosmic: '/cosmic', comparisons: '/comparison', meditation: '/meditation' };

const buildSitemap = async () => {
  const base = (env.siteUrl || env.clientUrls[0]).replace(/\/$/, '');
  const urls = [{ loc: '/', pri: '1.0' }, ...['/chakras', '/spiritual', '/cosmic', '/comparison', '/meditation', '/timeline', '/quiz', '/about', '/privacy', '/terms'].map((p) => ({ loc: p, pri: '0.8' }))];
  for (const [key, path] of Object.entries(ROUTES)) {
    const cfg = resources[key];
    const docs = await cfg.model.find(publicFilter(cfg.model.schema)).select('slug updatedAt').lean();
    docs.forEach((d) => urls.push({ loc: `${path}/${d.slug}`, lastmod: d.updatedAt, pri: '0.6' }));
  }
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${esc(base + u.loc)}</loc>${u.lastmod ? `<lastmod>${new Date(u.lastmod).toISOString().slice(0, 10)}</lastmod>` : ''}<priority>${u.pri}</priority></url>`).join('\n')}\n</urlset>`;
  return xml;
};

exports.buildSitemap = buildSitemap;
exports.sitemap = asyncHandler(async (req, res) => {
  res.set('Content-Type', 'application/xml').set('Cache-Control', 'public, max-age=3600').send(await buildSitemap());
});
