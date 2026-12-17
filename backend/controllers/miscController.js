const User = require('../models/User');
const Feedback = require('../models/Feedback');
const DailyInsight = require('../models/DailyInsight');
const QuizAttempt = require('../models/QuizAttempt');
const QuizQuestion = require('../models/QuizQuestion');
const MeditationSession = require('../models/MeditationSession');
const UserReflection = require('../models/UserReflection');
const AdminLog = require('../models/AdminLog');
const resources = require('../services/resources');
const logAdmin = require('../services/adminLog');
const { AppError, asyncHandler, escapeRegex, parsePagination, pageMeta, ok, publicFilter } = require('../utils/helpers');

// ---- Search across content collections ----
const SEARCHABLE = {
  chakras: { key: 'chakras', title: 'englishName', sub: 'sanskritName', path: '/chakras' },
  spiritual: { key: 'spiritual', title: 'name', sub: 'sanskritName', path: '/spiritual' },
  cosmic: { key: 'cosmic', title: 'name', sub: 'category', path: '/cosmic' },
  comparisons: { key: 'comparisons', title: 'title', sub: 'validityLimits', path: '/comparison' },
  meditation: { key: 'meditation', title: 'name', sub: 'type', path: '/meditation' },
};

exports.search = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 80);
  if (q.length < 2) throw new AppError('Search query must be at least 2 characters', 400);
  const { page, limit, skip } = parsePagination(req.query, 10, 30);
  const rx = new RegExp(escapeRegex(q), 'i');
  const wanted = Object.keys(SEARCHABLE).filter((k) => !req.query.category || req.query.category === 'all' || req.query.category === k);

  const perType = await Promise.all(wanted.map(async (k) => {
    const cfg = resources[k];
    const filter = { ...publicFilter(cfg.model.schema), $or: cfg.search.map((f) => ({ [f]: rx })) };
    const [docs, count] = await Promise.all([
      cfg.model.find(filter).limit(skip + limit).lean(), cfg.model.countDocuments(filter),
    ]);
    return { k, count, docs };
  }));

  // Rank: exact/prefix title matches first, then others.
  const all = perType.flatMap(({ k, docs }) => docs.map((d) => {
    const s = SEARCHABLE[k];
    const title = d[s.title] || '';
    const rank = title.toLowerCase() === q.toLowerCase() ? 0 : title.toLowerCase().startsWith(q.toLowerCase()) ? 1 : rx.test(title) ? 2 : 3;
    return { type: k, id: d._id, slug: d.slug, title, subtitle: String(d[s.sub] || '').slice(0, 140), path: s.path, rank };
  })).sort((a, b) => a.rank - b.rank || a.title.localeCompare(b.title));

  const total = perType.reduce((n, t) => n + t.count, 0);
  ok(res, all.slice(skip, skip + limit).map(({ rank, ...r }) => r), { ...pageMeta(page, limit, total), counts: Object.fromEntries(perType.map((t) => [t.k, t.count])) });
});

exports.suggestions = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 40);
  if (q.length < 2) return ok(res, []);
  const rx = new RegExp('^' + escapeRegex(q), 'i');
  const rows = await Promise.all(Object.keys(SEARCHABLE).map(async (k) => {
    const s = SEARCHABLE[k];
    const docs = await resources[k].model.find({ ...publicFilter(resources[k].model.schema), [s.title]: rx }).select(`${s.title} slug`).limit(4).lean();
    return docs.map((d) => ({ type: k, title: d[s.title], slug: d.slug, path: s.path }));
  }));
  ok(res, rows.flat().slice(0, 8));
});

// ---- Daily insight: deterministic rotation through active insights, one per UTC day ----
exports.todayInsight = asyncHandler(async (req, res) => {
  const list = await DailyInsight.find({ isActive: true }).sort('key').populate('sources').lean();
  if (!list.length) return ok(res, null);
  const day = Math.floor(Date.now() / 86400000);
  ok(res, list[day % list.length]);
});

// ---- Feedback ----
exports.submitFeedback = asyncHandler(async (req, res) => {
  const { type, rating, message, page, name, email } = req.body;
  const doc = await Feedback.create({
    type, rating, message, page,
    user: req.user ? req.user._id : undefined,
    name: req.user ? req.user.name : name,
    email: req.user ? req.user.email : email,
  });
  ok(res, { id: doc._id }, null, 201);
});

exports.myFeedback = asyncHandler(async (req, res) => {
  ok(res, await Feedback.find({ user: req.user._id }).sort('-createdAt').limit(50).lean());
});

// ---- Admin: stats, users, feedback, logs ----
exports.stats = asyncHandler(async (req, res) => {
  const counts = {};
  await Promise.all([
    ...Object.entries(resources).map(async ([k, cfg]) => { counts[k] = await cfg.model.countDocuments(); }),
    User.countDocuments().then((n) => { counts.users = n; }),
    Feedback.countDocuments({ status: { $ne: 'resolved' } }).then((n) => { counts.openFeedback = n; }),
    require('../models/KnowledgeSource').countDocuments({ verification: { $ne: 'verified' } }).then((n) => { counts.sourcesNeedingReview = n; }),
    QuizAttempt.countDocuments().then((n) => { counts.quizAttempts = n; }),
    User.countDocuments({ createdAt: { $gte: new Date(Date.now() - 7 * 864e5) } }).then((n) => { counts.newUsersLast7Days = n; }),
    QuizAttempt.countDocuments({ createdAt: { $gte: new Date(Date.now() - 7 * 864e5) } }).then((n) => { counts.quizAttemptsLast7Days = n; }),
    MeditationSession.countDocuments().then((n) => { counts.meditationSessions = n; }),
    UserReflection.countDocuments().then((n) => { counts.reflections = n; }), // count only; admin never reads reflection text
  ]);
  ok(res, counts);
});

exports.listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 20, 100);
  const filter = {};
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(String(req.query.q).slice(0, 60)), 'i');
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const [items, total] = await Promise.all([User.find(filter).sort('-createdAt').skip(skip).limit(limit).lean(), User.countDocuments(filter)]);
  ok(res, items.map(({ password, ...u }) => u), pageMeta(page, limit, total));
});

const guardLastAdmin = async (target) => {
  if (target.role === 'admin' && (await User.countDocuments({ role: 'admin', isActive: true })) <= 1) {
    throw new AppError('Cannot remove or demote the only active admin', 400);
  }
};

exports.updateUser = asyncHandler(async (req, res) => {
  const target = await User.findById(req.params.id);
  if (!target) throw new AppError('User not found', 404);
  if (String(target._id) === String(req.user._id)) throw new AppError('You cannot change your own role or status', 400);
  const { role, isActive } = req.body;
  if ((role && role !== 'admin') || isActive === false) await guardLastAdmin(target);
  if (role) { target.role = role; await logAdmin(req, 'role-change', 'users', target._id, `Role -> ${role}`); }
  if (typeof isActive === 'boolean') { target.isActive = isActive; await logAdmin(req, 'status-change', 'users', target._id, `Active -> ${isActive}`); }
  await target.save();
  ok(res, target.toPublic());
});

exports.deleteUser = asyncHandler(async (req, res) => {
  const target = await User.findById(req.params.id);
  if (!target) throw new AppError('User not found', 404);
  if (String(target._id) === String(req.user._id)) throw new AppError('You cannot delete your own account here', 400);
  await guardLastAdmin(target);
  const uid = target._id;
  const Favorite = require('../models/Favorite');
  const LearningProgress = require('../models/LearningProgress');
  await Promise.all([
    User.deleteOne({ _id: uid }), UserReflection.deleteMany({ user: uid }), MeditationSession.deleteMany({ user: uid }),
    QuizAttempt.deleteMany({ user: uid }), Favorite.deleteMany({ user: uid }), LearningProgress.deleteMany({ user: uid }),
  ]);
  await logAdmin(req, 'delete', 'users', uid, `Deleted user ${target.email} and owned data`);
  ok(res, { deleted: true });
});

exports.listFeedback = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 20, 100);
  const filter = req.query.status ? { status: String(req.query.status) } : {};
  const [items, total] = await Promise.all([
    Feedback.find(filter).sort('-createdAt').skip(skip).limit(limit).lean(), Feedback.countDocuments(filter),
  ]);
  ok(res, items, pageMeta(page, limit, total));
});

exports.updateFeedback = asyncHandler(async (req, res) => {
  const { status, adminResponse } = req.body;
  const doc = await Feedback.findById(req.params.id);
  if (!doc) throw new AppError('Feedback not found', 404);
  if (status) doc.status = status;
  if (adminResponse !== undefined) { doc.adminResponse = adminResponse; doc.respondedBy = req.user._id; doc.respondedAt = new Date(); }
  await doc.save();
  await logAdmin(req, 'respond', 'feedback', doc._id, `Feedback -> ${doc.status}`);
  ok(res, doc);
});

// Editorial verification of a citation: an administrator records that they checked it (or withdraws that).
exports.verifySource = asyncHandler(async (req, res) => {
  const KnowledgeSource = require('../models/KnowledgeSource');
  const src = await KnowledgeSource.findById(req.params.id);
  if (!src) throw new AppError('Source not found', 404);
  const verified = req.body.verified === true;
  const notes = String(req.body.notes || '').trim();
  if (verified && notes.length < 30) throw new AppError('Claim-level verification requires at least 30 characters describing the checked claims and exact source locators.', 400);
  src.verification = verified ? 'verified' : 'needs-review';
  src.verifiedBy = verified ? req.user._id : undefined;
  src.verifiedAt = verified ? new Date() : undefined;
  src.verificationNotes = verified ? notes : '';
  await src.save();
  await logAdmin(req, 'status-change', 'sources', src._id, `Source ${verified ? 'verified' : 'marked needs-review'}: ${src.key}`);
  ok(res, src);
});

exports.listLogs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 25, 100);
  const [items, total] = await Promise.all([
    AdminLog.find().sort('-createdAt').skip(skip).limit(limit).populate('admin', 'name email').lean(), AdminLog.countDocuments(),
  ]);
  ok(res, items, pageMeta(page, limit, total));
});
