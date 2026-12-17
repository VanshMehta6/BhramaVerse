/**
 * Creates (or promotes) an admin using credentials YOU supply at run time. Nothing is hardcoded.
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a-long-passphrase' ADMIN_NAME='Your Name' npm run create-admin
 */
const mongoose = require('mongoose');
const env = require('../config/env');
env.validate();
const connectDB = require('../config/db');
const User = require('../models/User');

(async () => {
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password, ADMIN_NAME: name = 'Administrator' } = process.env;
  if (!email || !password) { console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD environment variables.'); process.exit(1); }
  if (password.length < 12) { console.error('Admin password must be at least 12 characters.'); process.exit(1); }
  await connectDB();
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    existing.role = 'admin'; existing.isActive = true; existing.password = password; await existing.save();
    console.log(`Existing user ${email} promoted to admin and password updated.`);
  } else {
    await User.create({ name, email, password, role: 'admin' });
    console.log(`Admin ${email} created.`);
  }
  await mongoose.disconnect();
})().catch((e) => { console.error(e.message); process.exit(1); });
