// Transparent recommendations. Signals: the user's selected interests, favorites, and what they have already viewed.
// Every suggestion carries a plain-language reason. Nothing is shown if the user turned personalization off.
const mongoose = require('mongoose');
const Favorite = require('../models/Favorite');
const LearningProgress = require('../models/LearningProgress');
const { ITEM_MODELS } = Favorite;
const { asyncHandler, ok, publicFilter } = require('../utils/helpers');

const INTEREST_TYPES = { spiritual: ['spiritual', 'chakra'], cosmic: ['cosmic'], human: ['meditation', 'comparison'] };
const PATH = { chakra: '/chakras', spiritual: '/spiritual', cosmic: '/cosmic', comparison: '/comparison', meditation: '/meditation' };
const NAME = (d) => d.englishName || d.name || d.title;

exports.recommendations = asyncHandler(async (req, res) => {
  const user = req.user;
  if (user.preferences?.personalization === false) return ok(res, { enabled: false, items: [] });
  const [viewed, favs] = await Promise.all([
    LearningProgress.find({ user: user._id }).select('item').lean(),
    Favorite.find({ user: user._id }).select('itemType item').lean(),
  ]);
  const seen = new Set([...viewed.map((v) => String(v.item)), ...favs.map((f) => String(f.item))]);
  const out = []; const used = new Set();
  const push = (type, d, reason) => {
    if (!d || seen.has(String(d._id)) || used.has(String(d._id))) return;
    used.add(String(d._id)); out.push({ type, id: d._id, slug: d.slug, title: NAME(d), path: `${PATH[type]}/${d.slug}`, reason });
  };

  // 1. Related to favorites
  for (const f of favs) {
    if (!['spiritual', 'cosmic', 'chakra'].includes(f.itemType)) continue;
    const M = mongoose.model(ITEM_MODELS[f.itemType]);
    const doc = await M.findById(f.item).select('name englishName relatedConcepts').populate({ path: 'relatedConcepts', select: 'name englishName slug isPublished isArchived' }).lean();
    (doc?.relatedConcepts || []).filter((r) => r.isPublished !== false && !r.isArchived).forEach((r) => push(f.itemType === 'cosmic' ? 'cosmic' : 'spiritual', r, `Related to your favorite “${NAME(doc)}”`));
    if (out.length >= 6) break;
  }
  // 2. Matches selected interests (newest-ordered published items not yet seen)
  for (const interest of user.interests || []) {
    for (const type of INTEREST_TYPES[interest] || []) {
      const M = mongoose.model(ITEM_MODELS[type]);
      const docs = await M.find({ ...publicFilter(M.schema), _id: { $nin: [...seen].filter((x) => mongoose.Types.ObjectId.isValid(x)) } }).sort('order number').limit(3).lean();
      docs.forEach((d) => push(type, d, `Matches your interest: ${interest}`));
    }
  }
  ok(res, { enabled: true, items: out.slice(0, 6) });
});
