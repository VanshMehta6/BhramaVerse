const mongoose = require('mongoose');
const QuizQuestion = require('../models/QuizQuestion');
const QuizAttempt = require('../models/QuizAttempt');
const { AppError, asyncHandler, parsePagination, pageMeta, ok } = require('../utils/helpers');

// Questions are served WITHOUT correctIndex; grading happens only on the server.
exports.getQuestions = asyncHandler(async (req, res) => {
  const match = { isPublished: true, isArchived: { $ne: true } };
  if (['spiritual', 'cosmic', 'comparison'].includes(req.query.category)) match.category = req.query.category;
  if (['easy', 'medium', 'hard'].includes(req.query.difficulty)) match.difficulty = req.query.difficulty;
  const size = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 30);
  const items = await QuizQuestion.aggregate([
    { $match: match }, { $sample: { size } },
    { $project: { question: 1, options: 1, category: 1, difficulty: 1 } },
  ]);
  ok(res, items);
});

exports.categories = asyncHandler(async (req, res) => {
  const rows = await QuizQuestion.aggregate([
    { $match: { isPublished: true, isArchived: { $ne: true } } },
    { $group: { _id: { category: '$category', difficulty: '$difficulty' }, count: { $sum: 1 } } },
  ]);
  ok(res, rows.map((r) => ({ category: r._id.category, difficulty: r._id.difficulty, count: r.count })));
});

exports.submit = asyncHandler(async (req, res) => {
  const { answers } = req.body; // [{ questionId, selectedIndex }]
  const ids = answers.map((a) => a.questionId);
  if (new Set(ids).size !== ids.length) throw new AppError('Duplicate questions in submission', 400);
  const questions = await QuizQuestion.find({ _id: { $in: ids }, isPublished: true, isArchived: { $ne: true } }).select('+correctIndex').lean();
  const byId = new Map(questions.map((q) => [String(q._id), q]));
  if (byId.size !== ids.length) throw new AppError('One or more questions no longer exist', 400);

  const graded = answers.map((a) => {
    const q = byId.get(String(a.questionId));
    if (a.selectedIndex >= q.options.length) throw new AppError('Invalid option selected', 400);
    return { question: q._id, selectedIndex: a.selectedIndex, correct: a.selectedIndex === q.correctIndex, q };
  });
  const score = graded.filter((g) => g.correct).length;
  const total = graded.length;
  const cats = new Set(questions.map((q) => q.category));
  const diffs = new Set(questions.map((q) => q.difficulty));
  const attempt = await QuizAttempt.create({
    user: req.user._id,
    category: cats.size === 1 ? [...cats][0] : 'mixed',
    difficulty: diffs.size === 1 ? [...diffs][0] : 'mixed',
    answers: graded.map(({ question, selectedIndex, correct }) => ({ question, selectedIndex, correct })),
    score, total, percentage: Math.round((score / total) * 100),
  });
  ok(res, {
    attemptId: attempt._id, score, total, percentage: attempt.percentage,
    results: graded.map((g) => ({
      questionId: g.question, selectedIndex: g.selectedIndex, correct: g.correct,
      correctIndex: g.q.correctIndex, explanation: g.q.explanation,
    })),
  }, null, 201);
});

exports.history = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 10, 50);
  const filter = { user: req.user._id };
  const [items, total] = await Promise.all([
    QuizAttempt.find(filter).sort('-createdAt').skip(skip).limit(limit).select('-answers').lean(),
    QuizAttempt.countDocuments(filter),
  ]);
  ok(res, items, pageMeta(page, limit, total));
});
