const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const { AppError, asyncHandler } = require('../utils/helpers');

// Web: HttpOnly cookie "token". Mobile/API clients: "Authorization: Bearer <token>".
const extractToken = (req) => {
  if (req.cookies && req.cookies.token) return req.cookies.token;
  const h = req.headers.authorization;
  if (h && h.startsWith('Bearer ')) return h.slice(7).trim();
  return null;
};

const resolveUser = async (token) => {
  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch (e) {
    throw new AppError('Session expired or invalid. Please log in again.', 401);
  }
  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) throw new AppError('Account not found or disabled.', 401);
  if ((decoded.ver ?? 0) !== (user.tokenVersion || 0)) throw new AppError('Session was revoked. Please log in again.', 401);
  if (user.passwordChangedAt && decoded.iat < Math.floor(user.passwordChangedAt.getTime() / 1000)) {
    throw new AppError('Password was changed. Please log in again.', 401);
  }
  return user;
};

const protect = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) throw new AppError('Authentication required.', 401);
  req.user = await resolveUser(token);
  next();
});

// Attaches req.user when a valid token is present; never rejects.
const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (token) {
    try { req.user = await resolveUser(token); } catch (e) { /* anonymous */ }
  }
  next();
});

const authorize = (...roles) => (req, res, next) => {
  if (!req.user) return next(new AppError('Authentication required.', 401));
  if (!roles.includes(req.user.role)) return next(new AppError('You do not have permission to perform this action.', 403));
  next();
};

module.exports = { protect, optionalAuth, authorize };
