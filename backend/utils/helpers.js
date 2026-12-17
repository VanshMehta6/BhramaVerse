const mongoose = require('mongoose');

class AppError extends Error {
  constructor(message, status = 400, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
    this.isOperational = true;
  }
}

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const escapeRegex = (s = '') => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isObjectId = (v) => mongoose.Types.ObjectId.isValid(v) && String(new mongoose.Types.ObjectId(v)) === String(v);

const parsePagination = (query, defLimit = 12, maxLimit = 50) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || defLimit, 1), maxLimit);
  return { page, limit, skip: (page - 1) * limit };
};

const pageMeta = (page, limit, total) => ({ page, limit, total, pages: Math.max(Math.ceil(total / limit), 1) });

const ok = (res, data, meta, status = 200) => {
  const body = { success: true, data };
  if (meta) body.meta = meta;
  return res.status(status).json(body);
};

// Consistent filter for "id or slug" lookups.
const idOrSlug = (value) => (isObjectId(value) ? { _id: value } : { slug: String(value).toLowerCase() });

const slugify = (s) =>
  String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// Filter fragment for public reads: published and not archived (only on schemas that have those fields).
const publicFilter = (schema) => {
  const f = {};
  if (schema.paths.isPublished) f.isPublished = true;
  if (schema.paths.isArchived) f.isArchived = { $ne: true };
  return f;
};

module.exports = { publicFilter, AppError, asyncHandler, escapeRegex, isObjectId, parsePagination, pageMeta, ok, idOrSlug, slugify };
