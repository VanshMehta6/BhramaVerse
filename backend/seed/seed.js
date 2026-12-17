const mongoose = require('mongoose');
const env = require('../config/env');
env.validate();
const connectDB = require('../config/db');
const KnowledgeSource = require('../models/KnowledgeSource');
const SpiritualConcept = require('../models/SpiritualConcept');
const Chakra = require('../models/Chakra');
const CosmicPhenomena = require('../models/CosmicPhenomena');
const Comparison = require('../models/Comparison');
const MeditationTechnique = require('../models/MeditationTechnique');
const TimelineEvent = require('../models/TimelineEvent');
const QuizQuestion = require('../models/QuizQuestion');
const DailyInsight = require('../models/DailyInsight');

const D = (n) => require(`./data/${n}`);

// --- Robust sourceAudit loader -------------------------------------------
function findAuditMap(raw) {
  let a = raw?.default ?? raw;
  if (!a || typeof a !== 'object') return {};
  if (a.verified) return a.verified;
  for (const k of ['bibliographicRecords', 'audit', 'sources', 'verifiedSources', 'data', 'bibliography']) {
    if (a[k] == null) continue;
    if (a[k].verified) return a[k].verified;
    return a[k];
  }
  return {};
}

const rawMap = findAuditMap(require('./data/sourceAudit'));
const verifiedMap = Array.isArray(rawMap)
  ? Object.fromEntries(rawMap.filter((r) => r && r.key).map((r) => [r.key, r]))
  : (rawMap || {});

if (Object.keys(verifiedMap).length === 0) {
  console.warn('[seed] No bibliographic/verified records found; sources will be seeded unverified.');
}

function extractReview(review) {
  if (!review) return null;
  if (Array.isArray(review)) return { url: review[0], note: review[1] };
  if (typeof review === 'string') return { url: review, note: '' };
  if (review.verified === false) return null;
  return {
    url: review.url ?? review.link ?? review.href ?? review.sourceUrl ?? review.source,
    note: review.note ?? review.notes ?? review.citation ?? review.summary ?? review.description ?? '',
  };
}

const reviewedSources = D('sources').map((source) => {
  const r = extractReview(verifiedMap[source.key]);
  if (!r || !r.url) return source;
  return {
    ...source,
    url: r.url,
    verification: 'verified',
    verifiedAt: new Date('2026-11-05T00:00:00.000Z'),
    verificationNotes:
      `Bibliographic identity checked against linked publisher, journal or library catalogue record. ${r.note || ''} This does not verify every content claim that cites this work.`
        .replace(/\s+/g, ' ').trim(),
  };
});
// -------------------------------------------------------------------------

const withDev = process.argv.includes('--with-dev-samples');
const refresh = process.argv.includes('--refresh');
const fresh = new Set(); // keys of records created in this run

async function upsert(Model, filter, doc, stats, label) {
  stats[label] = stats[label] || { created: 0, updated: 0, skipped: 0 };
  const key = `${label}:${Object.values(filter)[0]}`;
  if (refresh) {
    const existing = label === 'sources' ? await Model.exists(filter) : null;
    const refreshDoc = existing && label === 'sources'
      ? Object.fromEntries(Object.entries(doc).filter(([field]) => !['verification', 'verifiedBy', 'verifiedAt', 'verificationNotes'].includes(field)))
      : doc;
    const res = await Model.updateOne(filter, { $set: refreshDoc }, { upsert: true, setDefaultsOnInsert: true });
    if (res.upsertedCount) { stats[label].created++; fresh.add(key); } else stats[label].updated++;
    return;
  }
  if (await Model.exists(filter)) { stats[label].skipped++; return; }
  try { await Model.create(doc); stats[label].created++; fresh.add(key); } catch (e) { if (e.code === 11000) stats[label].skipped++; else throw e; }
}
const isFresh = (label, key) => refresh || fresh.has(`${label}:${key}`);

(async () => {
  if (withDev && env.isProd) { console.error('Refusing to load dev samples when NODE_ENV=production.'); process.exit(1); }
  await connectDB();
  
  // 🔥 CLEANUP: Delete any broken records from previous crashed runs (now includes date: null)
  console.log('Cleaning up orphaned/broken records...');
  for (const M of [KnowledgeSource, SpiritualConcept, Chakra, CosmicPhenomena, Comparison, MeditationTechnique, TimelineEvent, QuizQuestion, DailyInsight]) {
    await M.deleteMany({ $or: [
      { slug: null }, { slug: '' }, { slug: { $exists: false } }, 
      { key: null }, { key: '' }, { key: { $exists: false } },
      { date: null }
    ] });
  }
  
  const stats = {};

  // 1. Sources
  for (const s of reviewedSources) await upsert(KnowledgeSource, { key: s.key }, s, stats, 'sources');
  const srcId = Object.fromEntries((await KnowledgeSource.find().select('key')).map((s) => [s.key, s._id]));
  const srcs = (keys = []) => keys.map((k) => { if (!srcId[k]) throw new Error(`Unknown source key: ${k}`); return srcId[k]; });

  // 2. Spiritual concepts
  const spiritual = D('spiritual');
  for (const { related, sources, ...c } of spiritual) await upsert(SpiritualConcept, { slug: c.slug }, { ...c, sources: srcs(sources) }, stats, 'spiritual');
  
  const spId = Object.fromEntries((await SpiritualConcept.find().select('slug')).map((s) => [s.slug?.trim().toLowerCase(), s._id]));
  
  for (const c of spiritual.filter((x) => isFresh('spiritual', x.slug))) {
    await SpiritualConcept.updateOne({ slug: c.slug }, { $set: { relatedConcepts: c.related.map((r) => spId[r.trim().toLowerCase()]).filter(Boolean) } });
  }

  // 3. Chakras
  for (const { related, sources, ...c } of D('chakras')) {
    const chakraData = { ...c, sources: srcs(sources), relatedConcepts: related.map((r) => spId[r.trim().toLowerCase()]).filter(Boolean) };
    if (!chakraData.name) chakraData.name = chakraData.englishName || chakraData.sanskritName || chakraData.slug;
    await upsert(Chakra, { slug: c.slug }, chakraData, stats, 'chakras');
  }

  // 4. Cosmic phenomena
  const cosmic = D('cosmic');
  for (const { related, sources, ...c } of cosmic) await upsert(CosmicPhenomena, { slug: c.slug }, { ...c, sources: srcs(sources) }, stats, 'cosmic');
  
  const csId = Object.fromEntries((await CosmicPhenomena.find().select('slug')).map((s) => [s.slug?.trim().toLowerCase(), s._id]));
  
  for (const c of cosmic.filter((x) => isFresh('cosmic', x.slug))) {
    await CosmicPhenomena.updateOne({ slug: c.slug }, { $set: { relatedConcepts: c.related.map((r) => csId[r.trim().toLowerCase()]).filter(Boolean) } });
  }

  // 5. Comparisons
  for (const { spiritual: sp, cosmic: cs, sources, ...c } of D('comparisons')) {
    const spKey = sp?.trim().toLowerCase();
    const csKey = cs?.trim().toLowerCase();
    
    if (!spId[spKey] || !csId[csKey]) {
      console.warn(`\n⚠️ [SKIPPED] Comparison "${c.slug}"`);
      continue; 
    }
    await upsert(Comparison, { slug: c.slug }, { ...c, spiritualConcept: spId[spKey], cosmicPhenomenon: csId[csKey], sources: srcs(sources) }, stats, 'comparisons');
  }

  // 6. Meditation, timeline, quiz, insights
  for (const { sources, ...m } of D('meditation')) await upsert(MeditationTechnique, { slug: m.slug }, { ...m, sources: srcs(sources) }, stats, 'meditation');
  for (const { related, sources, ...t } of D('timeline')) {
    await upsert(TimelineEvent, { slug: t.slug }, { ...t, relatedPhenomena: related.map((r) => csId[r.trim().toLowerCase()]).filter(Boolean), sources: srcs(sources) }, stats, 'timeline');
  }
  
  const quiz = [...D('quiz'), ...(withDev ? require('./data/devSamples').quiz : [])];
  for (const { sources = [], ...q } of quiz) await upsert(QuizQuestion, { key: q.key }, { ...q, sources: srcs(sources) }, stats, 'quiz');
  
  // 🔥 FIX: Automatically generate a unique date for insights if missing
  let dayOffset = 0;
  for (const { sources, ...i } of D('insights')) {
    const insightData = { ...i, sources: srcs(sources) };
    if (!insightData.date) {
      const d = new Date();
      d.setDate(d.getDate() - dayOffset++);
      insightData.date = d;
    }
    await upsert(DailyInsight, { key: i.key }, insightData, stats, 'insights');
  }

  console.table(stats);
  console.log('Done (' + (refresh ? 'refresh' : 'insert-only') + ' mode). No users or user-generated data were touched.');
  await mongoose.disconnect();
})().catch(async (e) => { console.error('Seed failed:', e.message); await mongoose.disconnect(); process.exit(1); });