const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { createOpaqueToken, hashOpaqueToken } = require('../utils/opaqueToken');
const { sendAccountEmail } = require('../services/email');
const env = require('../config/env');
const User = require('../models/User');
const UserReflection = require('../models/UserReflection');
const MeditationSession = require('../models/MeditationSession');
const QuizAttempt = require('../models/QuizAttempt');
const Favorite = require('../models/Favorite');
const LearningProgress = require('../models/LearningProgress');
const Feedback = require('../models/Feedback');
const { AppError, asyncHandler, ok } = require('../utils/helpers');

const signToken = (user) => jwt.sign({ id: user._id, ver: user.tokenVersion || 0 }, env.jwtSecret, { expiresIn: env.jwtExpiresIn, algorithm: 'HS256' });
const frontendUrl = (path) => `${(env.siteUrl || env.clientUrls[0]).replace(/\/$/, '')}${path}`;

const cookieOpts = () => ({
  httpOnly: true,
  secure: env.isProd,
  sameSite: env.isProd ? 'none' : 'lax', // 'none' only needed when frontend and API are on different sites (HTTPS required)
  maxAge: env.cookieMaxAgeMs,
  path: '/',
});

const sendAuth = (req, res, user, status = 200) => {
  const token = signToken(user);
  res.cookie('token', token, cookieOpts());
  const data = { user: user.toPublic() };
  // Non-browser clients (e.g. Flutter) opt in to receiving the bearer token in the body.
  if (req.headers['x-client'] === 'mobile') data.token = token;
  return ok(res, data, null, status);
};

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const normalizedEmail = String(email).toLowerCase();
  if (await User.exists({ email: normalizedEmail })) throw new AppError('An account with this email already exists.', 409);
  const rawToken = createOpaqueToken();
  const user = await User.create({ name, email: normalizedEmail, password, emailVerified: false,
    emailVerificationTokenHash: hashOpaqueToken(rawToken), emailVerificationExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) });
  const link = frontendUrl(`/verify-email#token=${encodeURIComponent(rawToken)}`);
  try {
    await sendAccountEmail({ to: user.email, subject: 'Verify your BrahmaVerse email',
      text: `Verify your BrahmaVerse email using this link (valid for 24 hours): ${link}`,
      html: `<p>Verify your BrahmaVerse email address.</p><p><a href="${link}">Verify email</a></p><p>This link expires in 24 hours. If you did not create this account, ignore this email.</p>` });
  } catch (err) {
    // Keep pending account so user can request another verification email after SMTP is configured.
    console.error('Registration verification email delivery failed:', err.code || 'SMTP_ERROR');
    return ok(res, { requiresEmailVerification: true, email: user.email, deliveryPending: true, message: 'Account created. Email delivery is pending; use resend verification after email is configured.' }, null, 201);
  }
  return ok(res, { requiresEmailVerification: true, email: user.email, message: 'Check your email to verify your account.' }, null, 201);
});

exports.verifyEmail = asyncHandler(async (req, res) => {
  const tokenHash = hashOpaqueToken(req.body.token || '');
  // Atomic consume: concurrent requests cannot both redeem the same single-use token.
  const user = await User.findOneAndUpdate(
    { emailVerificationTokenHash: tokenHash, emailVerificationExpiresAt: { $gt: new Date() }, emailVerified: false },
    { $set: { emailVerified: true }, $unset: { emailVerificationTokenHash: '', emailVerificationExpiresAt: '' } },
    { new: true, runValidators: true },
  ).select('_id');
  if (!user) throw new AppError('Verification link is invalid, expired, or already used. Request a new one if needed.', 400);
  ok(res, { verified: true, message: 'Email verified. You can now log in.' });
});

exports.resendVerification = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').toLowerCase();
  const user = await User.findOne({ email }).select('+emailVerificationTokenHash +emailVerificationExpiresAt');
  // Same response for unknown, already-verified and pending addresses to prevent enumeration.
  if (user && !user.emailVerified) {
    const rawToken = createOpaqueToken();
    user.emailVerificationTokenHash = hashOpaqueToken(rawToken);
    user.emailVerificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();
    const link = frontendUrl(`/verify-email#token=${encodeURIComponent(rawToken)}`);
    try { await sendAccountEmail({ to: user.email, subject: 'Verify your BrahmaVerse email', text: `Verify your email (valid for 24 hours): ${link}`, html: `<p><a href="${link}">Verify your BrahmaVerse email</a></p><p>This link expires in 24 hours.</p>` }); } catch (err) { console.error('Verification email delivery failed:', err.code || 'SMTP_ERROR'); }
  }
  ok(res, { message: 'If this address has a pending account, a verification email has been requested. If no email arrives, contact support or try again later.' });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').toLowerCase();
  const user = await User.findOne({ email }).select('+passwordResetTokenHash +passwordResetExpiresAt');
  if (user && user.isActive) {
    const rawToken = createOpaqueToken();
    user.passwordResetTokenHash = hashOpaqueToken(rawToken);
    user.passwordResetExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();
    const link = frontendUrl(`/reset-password#token=${encodeURIComponent(rawToken)}`);
    try { await sendAccountEmail({ to: user.email, subject: 'Reset your BrahmaVerse password', text: `Reset your password using this link (valid for 1 hour): ${link}`, html: `<p>A password reset was requested for your BrahmaVerse account.</p><p><a href="${link}">Reset password</a></p><p>This link expires in one hour. If you did not request this, ignore this email.</p>` }); } catch (err) { console.error('Password reset email delivery failed:', err.code || 'SMTP_ERROR'); }
  }
  ok(res, { message: 'If an account exists for this address, password reset instructions have been requested. If no email arrives, contact support or try again later.' });
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const tokenHash = hashOpaqueToken(req.body.token || '');
  // Hash before the atomic compare-and-consume. findOneAndUpdate bypasses save hooks,
  // so bcrypt is applied explicitly. Only one concurrent request can match the token.
  const passwordHash = await bcrypt.hash(req.body.password, 12);
  const user = await User.findOneAndUpdate(
    { passwordResetTokenHash: tokenHash, passwordResetExpiresAt: { $gt: new Date() }, isActive: true },
    { $set: { password: passwordHash, passwordChangedAt: new Date() }, $inc: { tokenVersion: 1 }, $unset: { passwordResetTokenHash: '', passwordResetExpiresAt: '' } },
    { new: true, runValidators: true },
  ).select('_id');
  if (!user) throw new AppError('Password reset link is invalid, expired, or already used. Request a new one.', 400);
  ok(res, { reset: true, message: 'Password reset. Log in with your new password.' });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
  if (!user || !user.isActive || !(await user.matchPassword(password))) throw new AppError('Invalid email or password.', 401);
  if (!user.emailVerified) throw new AppError('Please verify your email before logging in. Use the resend verification option if needed.', 403);
  user.lastLoginAt = new Date();
  await User.updateOne({ _id: user._id }, { lastLoginAt: user.lastLoginAt });
  sendAuth(req, res, user);
});

exports.logout = (req, res) => {
  res.clearCookie('token', { ...cookieOpts(), maxAge: undefined });
  ok(res, { message: 'Logged out' });
};

exports.me = (req, res) => ok(res, { user: req.user.toPublic() });

exports.updateMe = asyncHandler(async (req, res) => {
  const allowed = ['name', 'bio', 'interests', 'preferences'];
  allowed.forEach((k) => {
    if (req.body[k] === undefined) return;
    if (k === 'preferences') Object.entries(req.body.preferences).forEach(([pk, pv]) => req.user.set(`preferences.${pk}`, pv)); // merge, don't replace
    else req.user.set(k, req.body[k]);
  });
  await req.user.save();
  ok(res, { user: req.user.toPublic() });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(req.body.currentPassword))) throw new AppError('Current password is incorrect.', 400);
  user.password = req.body.newPassword;
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpiresAt = undefined;
  await user.save();
  sendAuth(req, res, user); // other sessions issued earlier are now invalid; keep this one signed in
});

// Account deletion: re-authenticates with the password, then removes the user's own data.
// Retention policy: reflections, sessions, quiz attempts, favorites, progress are deleted.
// Feedback is anonymised (message kept, identity removed). Admin audit logs are never deleted.
exports.deleteMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(req.body.password))) throw new AppError('Password is incorrect.', 400);
  if (user.role === 'admin' && (await User.countDocuments({ role: 'admin', isActive: true })) <= 1) {
    throw new AppError('You are the only administrator. Promote another admin before deleting this account.', 400);
  }
  const uid = user._id;
  await Promise.all([
    UserReflection.deleteMany({ user: uid }), MeditationSession.deleteMany({ user: uid }), QuizAttempt.deleteMany({ user: uid }),
    Favorite.deleteMany({ user: uid }), LearningProgress.deleteMany({ user: uid }),
    Feedback.updateMany({ user: uid }, { $unset: { user: '', name: '', email: '' } }),
  ]);
  await User.deleteOne({ _id: uid });
  res.clearCookie('token', { ...cookieOpts(), maxAge: undefined });
  ok(res, { deleted: true });
});
