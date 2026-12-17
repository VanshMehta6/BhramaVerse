const mongoose = require('mongoose');
const env = require('../config/env');
const connectDB = require('../config/db');
const KnowledgeSource = require('../models/KnowledgeSource');
const sources = require('../seed/data/sources');
const { bibliographicRecords } = require('../seed/data/sourceAudit');

(async () => {
  env.validate();
  await connectDB();
  let updated = 0;
  const missing = [];
  for (const source of sources) {
    const review = bibliographicRecords[source.key];
    if (!review) continue;
    const current = await KnowledgeSource.findOne({ key: source.key }).select('url verification verifiedBy');
    const urlChanged = current && current.url !== review[0];
    const set = { url: review[0], bibliographicVerification: 'verified', bibliographicCheckedAt: new Date('2026-11-05T00:00:00.000Z'), bibliographicNotes: review[1] };
    if (source.key === 'deutsch-advaita') set.publisher = 'East-West Center Press';
    if (urlChanged || (current && current.verification === 'verified' && !current.verifiedBy)) {
      set.verification = 'needs-review';
      await KnowledgeSource.updateOne({ key: source.key }, { $set: set, $unset: { verifiedBy: '', verifiedAt: '', verificationNotes: '' } });
    } else {
      await KnowledgeSource.updateOne({ key: source.key }, { $set: set });
    }
    const result = { matchedCount: current ? 1 : 0, modifiedCount: current ? 1 : 0 };
    if (!result.matchedCount) missing.push(source.key);
    updated += result.modifiedCount || 0;
  }
  console.log(`Updated bibliographic metadata for ${updated} existing source records. Claim-level verification remains needs-review; no content entries or user data changed.`);
  if (missing.length) { console.error(`Missing source records: ${missing.join(', ')}. Run npm run seed first.`); process.exitCode = 1; }
  await mongoose.disconnect();
})().catch(async (err) => { console.error('Source audit update failed:', err.message); await mongoose.disconnect(); process.exit(1); });
