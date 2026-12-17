// User-owned data: reflections, meditation sessions, favorites, progress. Every query is scoped to req.user._id.
const mongoose = require('mongoose');
const UserReflection = require('../models/UserReflection');
const MeditationSession = require('../models/MeditationSession');
const MeditationTechnique = require('../models/MeditationTechnique');
const Favorite = require('../models/Favorite');
const LearningProgress = require('../models/LearningProgress');
const QuizAttempt = require('../models/QuizAttempt');
const { ITEM_MODELS } = require('../models/Favorite');
const { AppError, asyncHandler, escapeRegex, parsePagination, pageMeta, ok, isObjectId, publicFilter } = require('../utils/helpers');

const pickReflection = (b) => {
  const out = {};
  ['title', 'reflection', 'emotion', 'tags'].forEach((k) => { if (b[k] !== undefined) out[k] = b[k] === '' ? undefined : b[k]; });
  return out;
};

// ---- Reflections ----
exports.listReflections = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 10, 50);
  const filter = { user: req.user._id };
  if (req.query.emotion) filter.emotion = String(req.query.emotion);
  if (req.query.tag) filter.tags = String(req.query.tag).toLowerCase();
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(String(req.query.q).slice(0, 80)), 'i');
    filter.$or = [{ title: rx }, { reflection: rx }, { tags: rx }];
  }
  const [items, total] = await Promise.all([
    UserReflection.find(filter).sort('-createdAt').skip(skip).limit(limit).lean(),
    UserReflection.countDocuments(filter),
  ]);
  ok(res, items, pageMeta(page, limit, total));
});

exports.createReflection = asyncHandler(async (req, res) => {
  const doc = await UserReflection.create({ ...pickReflection(req.body), user: req.user._id });
  ok(res, doc, null, 201);
});

exports.updateReflection = asyncHandler(async (req, res) => {
  const doc = await UserReflection.findOne({ _id: req.params.id, user: req.user._id });
  if (!doc) throw new AppError('Reflection not found', 404);
  doc.set(pickReflection(req.body));
  await doc.save();
  ok(res, doc);
});

exports.deleteReflection = asyncHandler(async (req, res) => {
  const doc = await UserReflection.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!doc) throw new AppError('Reflection not found', 404);
  ok(res, { deleted: true });
});

// ---- Meditation sessions ----
exports.createSession = asyncHandler(async (req, res) => {
  const { techniqueId, durationSeconds, plannedSeconds, completed } = req.body;
  if (techniqueId && !(await MeditationTechnique.exists({ _id: techniqueId }))) throw new AppError('Technique not found', 404);
  const doc = await MeditationSession.create({
    user: req.user._id, technique: techniqueId || undefined, durationSeconds, plannedSeconds, completed: completed !== false,
  });
  ok(res, doc, null, 201);
});

exports.listSessions = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 10, 50);
  const filter = { user: req.user._id };
  const [items, total, totals] = await Promise.all([
    MeditationSession.find(filter).sort('-createdAt').skip(skip).limit(limit).populate('technique', 'name slug').lean(),
    MeditationSession.countDocuments(filter),
    MeditationSession.aggregate([{ $match: { user: req.user._id } }, { $group: { _id: null, seconds: { $sum: '$durationSeconds' }, count: { $sum: 1 } } }]),
  ]);
  ok(res, { sessions: items, totalSeconds: totals[0]?.seconds || 0, totalSessions: totals[0]?.count || 0 }, pageMeta(page, limit, total));
});

exports.deleteSession = asyncHandler(async (req, res) => {
  const doc = await MeditationSession.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!doc) throw new AppError('Session not found', 404);
  ok(res, { deleted: true });
});

// ---- Favorites ----
const requireItem = async (itemType, item) => {
  const modelName = ITEM_MODELS[itemType];
  if (!modelName || !isObjectId(item)) throw new AppError('Invalid item', 400);
  if (!(await mongoose.model(modelName).exists({ _id: item }))) throw new AppError('Item not found', 404);
  return modelName;
};

exports.listFavorites = asyncHandler(async (req, res) => {
  const favs = await Favorite.find({ user: req.user._id }).sort('-createdAt').populate('item', 'name slug sanskritName englishName title').lean();
  ok(res, favs.filter((f) => f.item)); // skip favorites whose target was deleted
});

exports.addFavorite = asyncHandler(async (req, res) => {
  const { itemType, item } = req.body;
  const itemModel = await requireItem(itemType, item);
  const fav = await Favorite.findOneAndUpdate(
    { user: req.user._id, itemType, item },
    { $setOnInsert: { user: req.user._id, itemType, item, itemModel } },
    { upsert: true, new: true },
  );
  ok(res, fav, null, 201);
});

exports.removeFavorite = asyncHandler(async (req, res) => {
  const r = await Favorite.deleteOne({ user: req.user._id, itemType: req.params.itemType, item: req.params.item });
  ok(res, { deleted: r.deletedCount > 0 });
});

// ---- Progress ----
exports.trackView = asyncHandler(async (req, res) => {
  const { itemType, item } = req.body;
  const itemModel = await requireItem(itemType, item);
  const filter = { user: req.user._id, itemType, item };
  let doc = await LearningProgress.findOne(filter);
  if (!doc) {
    try { doc = await LearningProgress.create({ ...filter, itemModel }); } catch (e) { if (e.code !== 11000) throw e; doc = await LearningProgress.findOne(filter); }
  } else if (Date.now() - doc.lastViewedAt.getTime() > 30 * 60 * 1000) {
    // Repeated opens within 30 minutes (reloads, double events) are not counted as new views.
    doc.viewCount += 1; doc.lastViewedAt = new Date(); await doc.save();
  }
  ok(res, doc);
});

exports.clearHistory = asyncHandler(async (req, res) => {
  const r = await LearningProgress.deleteMany({ user: req.user._id });
  ok(res, { cleared: r.deletedCount });
});

exports.dashboard = asyncHandler(async (req, res) => {
  const uid = req.user._id;
  const [recent, byType, favorites, reflections, sessions, attempts, quizAgg] = await Promise.all([
    LearningProgress.find({ user: uid }).sort('-lastViewedAt').limit(8).populate('item', 'name slug sanskritName englishName title').lean(),
    LearningProgress.aggregate([{ $match: { user: uid } }, { $group: { _id: '$itemType', explored: { $sum: 1 } } }]),
    Favorite.countDocuments({ user: uid }),
    UserReflection.countDocuments({ user: uid }),
    MeditationSession.aggregate([{ $match: { user: uid } }, { $group: { _id: null, seconds: { $sum: '$durationSeconds' }, count: { $sum: 1 } } }]),
    QuizAttempt.find({ user: uid }).sort('-createdAt').limit(5).select('category difficulty score total percentage createdAt').lean(),
    QuizAttempt.aggregate([{ $match: { user: uid } }, { $group: { _id: null, count: { $sum: 1 }, avg: { $avg: '$percentage' }, best: { $max: '$percentage' } } }]),
  ]);
  // Totals per type so progress is "explored X of Y".
  const totals = {};
  await Promise.all(Object.entries(ITEM_MODELS).map(async ([type, name]) => {
    const M = mongoose.model(name);
    totals[type] = await M.countDocuments(publicFilter(M.schema));
  }));
  const explored = Object.fromEntries(byType.map((b) => [b._id, b.explored]));
  ok(res, {
    progress: Object.keys(ITEM_MODELS).map((t) => ({ type: t, explored: Math.min(explored[t] || 0, totals[t]), total: totals[t] })),
    recent: recent.filter((r) => r.item),
    counts: { favorites, reflections, meditationSessions: sessions[0]?.count || 0, quizAttempts: quizAgg[0]?.count || 0 },
    meditationSeconds: sessions[0]?.seconds || 0,
    quiz: { average: Math.round(quizAgg[0]?.avg || 0), best: Math.round(quizAgg[0]?.best || 0), recent: attempts },
  });
});
