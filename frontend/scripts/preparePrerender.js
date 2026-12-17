/* Build-time prerender route discovery. Requires a current public sitemap generated from MongoDB. */
const fs = require('fs');
const path = require('path');
const packagePath = path.join(__dirname, '..', 'package.json');
const sitemapPath = path.join(__dirname, '..', 'public', 'sitemap.xml');

function fail(message) {
  console.error(`[prerender] ${message}`);
  process.exit(1);
}

if (!fs.existsSync(sitemapPath)) {
  fail('public/sitemap.xml is missing. Start the backend, then run `cd backend && npm run sitemap` before building the frontend.');
}

const xml = fs.readFileSync(sitemapPath, 'utf8');
const paths = [...xml.matchAll(/<loc>\s*(https?:\/\/[^<]+)\s*<\/loc>/gi)]
  .map((match) => {
    const url = new URL(match[1]);
    return `${url.pathname}${url.search}`;
  })
  .filter((route) => route.startsWith('/') && !/^\/(login|register|account|dashboard|admin|reflection|reset-password|verify-email|forgot-password)(\/|$)/.test(route));

if (!paths.includes('/')) paths.unshift('/');
if (paths.length < 8) fail(`Only ${paths.length} public routes found in sitemap. Refusing to create an incomplete SEO build.`);

const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
pkg.reactSnap = pkg.reactSnap || {};
pkg.reactSnap.include = [...new Set(paths)].sort();
fs.writeFileSync(packagePath, `${JSON.stringify(pkg, null, 2)}\n`);
const robotsPath = path.join(__dirname, '..', 'public', 'robots.txt');
const siteUrl = process.env.REACT_APP_SITE_URL;
if (siteUrl && fs.existsSync(robotsPath)) {
  const robots = fs.readFileSync(robotsPath, 'utf8').replace(/^Sitemap:\s*.*$/m, `Sitemap: ${siteUrl.replace(/\/$/, '')}/sitemap.xml`);
  fs.writeFileSync(robotsPath, robots);
}
console.log(`[prerender] Configured ${pkg.reactSnap.include.length} public routes from sitemap.`);
