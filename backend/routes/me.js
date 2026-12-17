// Authenticated user data: /api/reflections, /api/favorites, /api/progress, meditation sessions
const express = require('express');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const c = require('../controllers/userDataController');
const { EMOTIONS } = require('../models/UserReflection');
const { ITEM_MODELS } = require('../models/Favorite');

const types = Object.keys(ITEM_MODELS);
const reflections = express.Router();
reflections.use(protect);
const rules = (optional) => [
  optional ? body('reflection').optional().trim().isLength({ min: 1, max: 5000 }) : body('reflection').trim().isLength({ min: 1, max: 5000 }).withMessage('Reflection text is required (max 5000 characters)'),
  body('title').optional({ values: 'falsy' }).trim().isLength({ max: 120 }),
  body('emotion').optional({ values: 'falsy' }).isIn(EMOTIONS).withMessage('Unknown emotion'),
  body('tags').optional().isArray({ max: 10 }).withMessage('Tags must be an array of up to 10 items'),
  body('tags.*').optional().isString().isLength({ max: 30 }),
];
reflections.get('/', c.listReflections);
reflections.post('/', rules(false), validate, c.createReflection);
reflections.put('/:id', param('id').isMongoId(), rules(true), validate, c.updateReflection);
reflections.delete('/:id', param('id').isMongoId(), validate, c.deleteReflection);

const sessions = express.Router();
sessions.use(protect);
sessions.get('/', c.listSessions);
sessions.post('/', [
  body('durationSeconds').isInt({ min: 10, max: 10800 }).withMessage('Duration must be between 10 seconds and 3 hours'),
  body('plannedSeconds').optional().isInt({ min: 10, max: 10800 }),
  body('techniqueId').optional({ values: 'falsy' }).isMongoId(),
], validate, c.createSession);
sessions.delete('/:id', param('id').isMongoId(), validate, c.deleteSession);

const favorites = express.Router();
favorites.use(protect);
favorites.get('/', c.listFavorites);
favorites.post('/', [body('itemType').isIn(types), body('item').isMongoId()], validate, c.addFavorite);
favorites.delete('/:itemType/:item', [param('itemType').isIn(types), param('item').isMongoId()], validate, c.removeFavorite);

const progress = express.Router();
progress.use(protect);
progress.get('/dashboard', c.dashboard);
progress.delete('/history', c.clearHistory);
progress.get('/recommendations', require('../controllers/recommendController').recommendations);
progress.post('/view', [body('itemType').isIn(types), body('item').isMongoId()], validate, c.trackView);

module.exports = { reflections, sessions, favorites, progress };
