const express = require('express');
const rateLimit = require('express-rate-limit');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const c = require('../controllers/authController');

const router = express.Router();
// Authentication and token-bearing workflows must never be cached by browsers or proxies.
router.use((req, res, next) => { res.set('Cache-Control', 'no-store, private'); res.set('Pragma', 'no-cache'); next(); });
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again in 15 minutes.' },
});

const strongPassword = body('password').isLength({ min: 8, max: 128 }).withMessage('Password must be 8–128 characters')
  .matches(/[A-Za-z]/).withMessage('Password must contain a letter').matches(/\d/).withMessage('Password must contain a number');

router.post('/register', authLimiter, [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2–50 characters'),
  body('email').trim().isEmail().withMessage('Please provide a valid email').normalizeEmail({ gmail_remove_dots: false }),
  strongPassword,
], validate, c.register);

router.post('/verify-email', authLimiter, [body('token').isString().isLength({ min: 32, max: 256 })], validate, c.verifyEmail);
router.post('/resend-verification', authLimiter, [body('email').trim().isEmail().normalizeEmail({ gmail_remove_dots: false })], validate, c.resendVerification);
router.post('/forgot-password', authLimiter, [body('email').trim().isEmail().normalizeEmail({ gmail_remove_dots: false })], validate, c.forgotPassword);
router.post('/reset-password', authLimiter, [
  body('token').isString().isLength({ min: 32, max: 256 }),
  body('password').isLength({ min: 8, max: 128 }).withMessage('Password must be 8–128 characters').matches(/[A-Za-z]/).withMessage('Password must contain a letter').matches(/\d/).withMessage('Password must contain a number'),
], validate, c.resetPassword);

router.post('/login', authLimiter, [
  body('email').trim().isEmail().withMessage('Please provide a valid email').normalizeEmail({ gmail_remove_dots: false }),
  body('password').isString().notEmpty().withMessage('Password is required'),
], validate, c.login);

router.post('/logout', c.logout);
router.get('/me', protect, c.me);
router.put('/me', protect, [
  body('name').optional().trim().isLength({ min: 2, max: 50 }),
  body('bio').optional().isLength({ max: 300 }),
  body('interests').optional().isArray({ max: 3 }),
  body('interests.*').optional().isIn(['spiritual', 'cosmic', 'human']),
  body('preferences.theme').optional().isIn(['cosmic', 'light', 'dark']),
  body('preferences.meditationMinutes').optional().isInt({ min: 1, max: 180 }),
  body('preferences.personalization').optional().isBoolean(),
], validate, c.updateMe);
router.delete('/me', protect, authLimiter, [body('password').isString().notEmpty().withMessage('Password is required to delete your account')], validate, c.deleteMe);
router.put('/password', protect, authLimiter, [
  body('currentPassword').isString().notEmpty(),
  body('newPassword').isLength({ min: 8, max: 128 }).withMessage('New password must be 8–128 characters')
    .matches(/[A-Za-z]/).withMessage('Password must contain a letter').matches(/\d/).withMessage('Password must contain a number'),
], validate, c.changePassword);

module.exports = router;
