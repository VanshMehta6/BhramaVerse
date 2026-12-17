const express = require('express');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, optionalAuth, authorize } = require('../middleware/auth');
const c = require('../controllers/miscController');
const content = require('../controllers/contentController');

const search = express.Router();
search.get('/', c.search);
search.get('/suggestions', c.suggestions);

const insights = express.Router();
insights.get('/today', c.todayInsight);

const feedback = express.Router();
feedback.post('/', optionalAuth, [
  body('type').isIn(['suggestion', 'bug', 'content-correction', 'praise', 'question', 'other']),
  body('message').trim().isLength({ min: 5, max: 2000 }).withMessage('Message must be 5–2000 characters'),
  body('rating').optional({ values: 'falsy' }).isInt({ min: 1, max: 5 }),
  body('email').optional({ values: 'falsy' }).isEmail(),
  body('name').optional().isLength({ max: 80 }),
  body('page').optional().isLength({ max: 200 }),
], validate, c.submitFeedback);
feedback.get('/mine', protect, c.myFeedback);

// All admin routes: authenticated + admin role, enforced server-side.
const admin = express.Router();
admin.use(protect, authorize('admin'));
admin.get('/stats', c.stats);
admin.get('/users', c.listUsers);
admin.patch('/users/:id', [param('id').isMongoId(), body('role').optional().isIn(['user', 'admin']), body('isActive').optional().isBoolean()], validate, c.updateUser);
admin.delete('/users/:id', param('id').isMongoId(), validate, c.deleteUser);
admin.get('/feedback', c.listFeedback);
admin.patch('/feedback/:id', [param('id').isMongoId(), body('status').optional().isIn(['open', 'in-review', 'resolved']), body('adminResponse').optional().isLength({ max: 2000 })], validate, c.updateFeedback);
admin.get('/logs', c.listLogs);
admin.patch('/sources/:id/verify', [param('id').isMongoId(), body('verified').isBoolean(), body('notes').optional().isLength({ max: 500 })], validate, c.verifySource);
// Generic content CRUD: /api/admin/content/:resource
admin.get('/content/:resource', content.resolveResource, content.adminList);
admin.post('/content/:resource', content.resolveResource, content.adminCreate);
admin.get('/content/:resource/:id', content.resolveResource, content.adminGet);
admin.put('/content/:resource/:id', content.resolveResource, content.adminUpdate);
admin.delete('/content/:resource/:id', content.resolveResource, content.adminDelete);

module.exports = { search, insights, feedback, admin };
