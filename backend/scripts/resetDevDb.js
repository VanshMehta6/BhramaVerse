/**
 * DEV-ONLY destructive reset: drops the entire database. Refuses in production and needs explicit confirmation.
 *   CONFIRM_RESET=<database name> npm run reset-dev-db
 */
const mongoose = require('mongoose');
const env = require('../config/env');
env.validate();
const connectDB = require('../config/db');

(async () => {
  if (env.isProd) { console.error('Refusing to reset a production database.'); process.exit(1); }
  const conn = await connectDB();
  const dbName = conn.connection.name;
  if (process.env.CONFIRM_RESET !== dbName) {
    console.error(`This DROPS database "${dbName}". Re-run with CONFIRM_RESET=${dbName} to proceed.`);
    await mongoose.disconnect(); process.exit(1);
  }
  await conn.connection.dropDatabase();
  console.log(`Database "${dbName}" dropped. Run "npm run seed" to restore content.`);
  await mongoose.disconnect();
})().catch((e) => { console.error(e.message); process.exit(1); });
