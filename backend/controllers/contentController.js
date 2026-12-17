const { AppError, asyncHandler, escapeRegex, parsePagination, pageMeta, ok, idOrSlug, slugify, publicFilter } = require('../utils/helpers');
const logAdmin = require('../services/adminLog');
const resources = require('../services/resources');

const SYSTEM_FIELDS = ['_id', '__v', 'createdAt', 'updatedAt', 'verification', 'bibliographicVerification', 'bibliographicCheckedAt', 'bibliographicNotes', 'verifiedBy', 'verifiedAt', 'verificationNotes']; // verification is changed only via PATCH /admin/sources/:id/verify
const stripSystem = (body) => {
  const out = { ...body };
  SYSTEM_FIELDS.forEach((f) => delete out[f]);
  return out;
};

const buildFilter = (cfg, query, { admin }) => {
  const filter = {};
  if (!admin) Object.assign(filter, publicFilter(cfg.model.schema));
  else if (query.archived === 'true') filter.isArchived = true;
  else if (query.archived === 'false') filter.isArchived = { $ne: true };
  const paths = cfg.model.schema.paths;
  ['category', 'type', 'difficulty', 'status', 'epistemicStatus', 'verification', 'bibliographicVerification'].forEach((f) => {
    if (query[f] && paths[f]) filter[f] = String(query[f]);
  });
  if (query.q) {
    const rx = new RegExp(escapeRegex(String(query.q).slice(0, 80)), 'i');
    filter.$or = cfg.search.map((f) => ({ [f]: rx }));
  }
  return filter;
};

// Public read handlers (published only).
const publicList = (key) => asyncHandler(async (req, res) => {
  const cfg = resources[key];
  const { page, limit, skip } = parsePagination(req.query, 50, 100);
  const filter = buildFilter(cfg, req.query, { admin: false });
  let q = cfg.model.find(filter).sort(cfg.sort).skip(skip).limit(limit);
  if (cfg.populate) q = q.populate(cfg.populate);
  const [items, total] = await Promise.all([q.lean(), cfg.model.countDocuments(filter)]);
  ok(res, items, pageMeta(page, limit, total));
});

const publicGet = (key) => asyncHandler(async (req, res) => {
  const cfg = resources[key];
  const paths = cfg.model.schema.paths;
  const populate = [...(cfg.populate || [])];
  if (paths.sources) populate.push({ path: 'sources' });
  if (paths.relatedConcepts) populate.push({ path: 'relatedConcepts', select: 'name slug sanskritName' });
  let q = cfg.model.findOne({ ...idOrSlug(req.params.id), ...(paths.isPublished ? { isPublished: { $ne: false } } : {}), ...(paths.isArchived ? { isArchived: { $ne: true } } : {}) });
  if (populate.length) q = q.populate(populate);
  const item = await q.lean();
  if (!item) throw new AppError(`${cfg.label} not found`, 404);
  ok(res, item);
});

// Admin handlers (all resources, including drafts).
const adminList = asyncHandler(async (req, res) => {
  const cfg = req.resource;
  const { page, limit, skip } = parsePagination(req.query, 20, 100);
  const filter = buildFilter(cfg, req.query, { admin: true });
  let q = cfg.model.find(filter).sort(cfg.sort).skip(skip).limit(limit);
  if (cfg.adminSelect) q = q.select(cfg.adminSelect);
  if (cfg.populate) q = q.populate(cfg.populate);
  const [items, total] = await Promise.all([q.lean(), cfg.model.countDocuments(filter)]);
  ok(res, items, pageMeta(page, limit, total));
});

const adminGet = asyncHandler(async (req, res) => {
  const cfg = req.resource;
  let q = cfg.model.findOne(idOrSlug(req.params.id));
  if (cfg.adminSelect) q = q.select(cfg.adminSelect);
  const item = await q.lean();
  if (!item) throw new AppError(`${cfg.label} not found`, 404);
  ok(res, item);
});

const adminCreate = asyncHandler(async (req, res) => {
  const cfg = req.resource;
  const body = stripSystem(req.body);
  if (!cfg.noSlug && !body.slug && body[cfg.slugFrom]) body.slug = slugify(body[cfg.slugFrom]);
  // Records identified by `key` (quiz questions) get a generated unique key when the admin form does not supply one.
  if (cfg.noSlug && cfg.model.schema.paths.key && !body.key) body.key = `${slugify(body.title || body.question || 'item').slice(0, 60)}-${Date.now().toString(36)}`;
  const doc = await cfg.model.create(body);
  await logAdmin(req, 'create', req.params.resource, doc._id, `Created ${cfg.label}`);
  ok(res, doc, null, 201);
});

const adminUpdate = asyncHandler(async (req, res) => {
  const cfg = req.resource;
  const doc = await cfg.model.findOne(idOrSlug(req.params.id)).select(cfg.adminSelect || '');
  if (!doc) throw new AppError(`${cfg.label} not found`, 404);
  const incoming = stripSystem(req.body);
  if (req.params.resource === 'sources') {
    const bibliographicFields = ['title', 'authors', 'category', 'publisher', 'year', 'details', 'url'];
    const bibliographicChanged = bibliographicFields.some((field) => incoming[field] !== undefined && String(incoming[field] ?? '') !== String(doc.get(field) ?? ''));
    if (bibliographicChanged) {
      doc.bibliographicVerification = 'needs-review';
      doc.bibliographicCheckedAt = undefined;
      doc.bibliographicNotes = undefined;
      doc.verification = 'needs-review';
      doc.verifiedBy = undefined;
      doc.verifiedAt = undefined;
      doc.verificationNotes = undefined;
    }
  }
  doc.set(incoming);
  await doc.save(); // runs full validation, including cross-field validators
  await logAdmin(req, 'update', req.params.resource, doc._id, `Updated ${cfg.label}`);
  ok(res, doc);
});

// Prevent dangling references: concepts/phenomena used by comparisons cannot be deleted until those are removed.
const DEPENDENTS = { spiritual: 'spiritualConcept', cosmic: 'cosmicPhenomenon' };

const adminDelete = asyncHandler(async (req, res) => {
  const cfg = req.resource;
  const dep = DEPENDENTS[req.params.resource];
  if (dep) {
    const target = await cfg.model.findOne(idOrSlug(req.params.id)).select('_id');
    if (target && (await resources.comparisons.model.exists({ [dep]: target._id }))) {
      throw new AppError('This record is used by one or more comparisons. Delete or change those comparisons first.', 409);
    }
  }
  const doc = await cfg.model.findOneAndDelete(idOrSlug(req.params.id));
  if (!doc) throw new AppError(`${cfg.label} not found`, 404);
  await logAdmin(req, 'delete', req.params.resource, doc._id, `Deleted ${cfg.label}`);
  ok(res, { deleted: true });
});

const resolveResource = (req, res, next) => {
  const cfg = resources[req.params.resource];
  if (!cfg) return next(new AppError('Unknown resource', 404));
  req.resource = cfg;
  next();
};

module.exports = { publicList, publicGet, adminList, adminGet, adminCreate, adminUpdate, adminDelete, resolveResource };
