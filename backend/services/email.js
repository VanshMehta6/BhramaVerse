const nodemailer = require('nodemailer');
const env = require('../config/env');

let transporter;
function getTransporter() {
  if (!env.smtpHost || !env.smtpUser || !env.smtpPassword || !env.mailFrom) {
    const err = new Error('Email delivery is not configured. Set SMTP_HOST, SMTP_USER, SMTP_PASSWORD and MAIL_FROM.');
    err.code = 'EMAIL_NOT_CONFIGURED';
    throw err;
  }
  if (!transporter) transporter = nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpSecure,
    requireTLS: !env.smtpSecure,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
    auth: { user: env.smtpUser, pass: env.smtpPassword },
  });
  return transporter;
}

exports.verifyEmailTransport = async () => getTransporter().verify();

exports.sendAccountEmail = async ({ to, subject, text, html }) => {
  const tx = getTransporter();
  await tx.sendMail({ from: env.mailFrom, to, subject, text, html });
};
