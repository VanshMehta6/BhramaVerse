const dotenv = require('dotenv');
dotenv.config();

const list = (v) => (v || '').split(',').map((s) => s.trim()).filter(Boolean);
const nodeEnv = process.env.NODE_ENV || 'development';

const env = {
  nodeEnv,
  isProd: nodeEnv === 'production',
  port: parseInt(process.env.PORT, 10) || 5000,
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || process.env.JWT_EXPIRE || '7d',
  cookieMaxAgeMs: (parseInt(process.env.COOKIE_MAX_AGE_DAYS, 10) || 7) * 24 * 60 * 60 * 1000,
  siteUrl: process.env.SITE_URL, // public URL of the frontend (used in the sitemap)
  smtpHost: process.env.SMTP_HOST,
  smtpPort: parseInt(process.env.SMTP_PORT, 10) || 587,
  smtpSecure: String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true',
  smtpUser: process.env.SMTP_USER,
  smtpPassword: process.env.SMTP_PASSWORD,
  mailFrom: process.env.MAIL_FROM,
  clientUrls: list(process.env.CLIENT_URLS || process.env.FRONTEND_URL || 'http://localhost:3000'),
};

const problems = [];
if (!env.mongoUri) problems.push('MONGODB_URI is not set');
if (!env.jwtSecret || env.jwtSecret.length < 32) {
  problems.push(`JWT_SECRET must be set and at least 32 characters (generate: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))")`);
}
if (env.isProd) {
  if (!env.siteUrl || !/^https:\/\//i.test(env.siteUrl)) problems.push('SITE_URL must be a public HTTPS URL in production');
  if (!env.clientUrls.length || env.clientUrls.some((url) => !/^https:\/\//i.test(url) || /localhost|127\.0\.0\.1/i.test(url))) problems.push('CLIENT_URLS must contain only public HTTPS frontend origins in production');
  if (!env.smtpHost || !env.smtpUser || !env.smtpPassword || !env.mailFrom) problems.push('SMTP_HOST, SMTP_USER, SMTP_PASSWORD and MAIL_FROM are required in production for verification and password-reset emails');
}
env.validate = () => {
  if (problems.length) {
    console.error('Invalid environment configuration:\n - ' + problems.join('\n - '));
    process.exit(1);
  }
};

module.exports = env;
