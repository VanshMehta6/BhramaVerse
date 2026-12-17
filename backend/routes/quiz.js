const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const c = require('../controllers/quizController');

const router = express.Router();
router.get('/questions', c.getQuestions);
router.get('/categories', c.categories);
router.post('/submit', protect, [
  body('answers').isArray({ min: 1, max: 30 }).withMessage('Provide 1–30 answers'),
  body('answers.*.questionId').isMongoId(),
  body('answers.*.selectedIndex').isInt({ min: 0, max: 5 }),
], validate, c.submit);
router.get('/history', protect, c.history);
module.exports = router;
