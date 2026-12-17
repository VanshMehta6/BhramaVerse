const { verifyEmailTransport } = require('../services/email');

(async () => {
  try {
    await verifyEmailTransport();
    console.log('SMTP connection and authentication verified. This command does not send an email.');
  } catch (err) {
    console.error('SMTP check failed:', err.code || err.message);
    process.exitCode = 1;
  }
})();
