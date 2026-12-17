require('./_setup');
const test = require('node:test');
const assert = require('node:assert/strict');
const h = require('../../utils/helpers');
const { sanitize } = require('../../middleware/security');

test('escapeRegex escapes regex metacharacters', () => {
  assert.equal(h.escapeRegex('a.b*c(d)'), 'a\\.b\\*c\\(d\\)');
  assert.ok(new RegExp(h.escapeRegex('x+y')).test('x+y'));
});
test('parsePagination clamps page and limit', () => {
  assert.deepEqual(h.parsePagination({}, 12, 50), { page: 1, limit: 12, skip: 0 });
  assert.deepEqual(h.parsePagination({ page: '3', limit: '10' }), { page: 3, limit: 10, skip: 20 });
  assert.equal(h.parsePagination({ limit: '9999' }, 12, 50).limit, 50);
  assert.equal(h.parsePagination({ page: '-4', limit: '0' }, 12, 50).page, 1);
  assert.equal(h.parsePagination({ limit: 'abc' }, 12, 50).limit, 12);
});
test('pageMeta computes page count (minimum 1)', () => {
  assert.deepEqual(h.pageMeta(1, 10, 25), { page: 1, limit: 10, total: 25, pages: 3 });
  assert.equal(h.pageMeta(1, 10, 0).pages, 1);
});
test('slugify produces url-safe slugs', () => {
  assert.equal(h.slugify('Black Holes & Wormholes!'), 'black-holes-wormholes');
  assert.equal(h.slugify('Mūlādhāra'), 'muladhara');
});
test('idOrSlug picks the right filter', () => {
  assert.deepEqual(h.idOrSlug('Black-Holes'), { slug: 'black-holes' });
  assert.deepEqual(h.idOrSlug('507f1f77bcf86cd799439011'), { _id: '507f1f77bcf86cd799439011' });
});
test('publicFilter only uses fields the schema has', () => {
  assert.deepEqual(h.publicFilter({ paths: { isPublished: {}, isArchived: {} } }), { isPublished: true, isArchived: { $ne: true } });
  assert.deepEqual(h.publicFilter({ paths: {} }), {});
});
test('sanitize strips $-operators and dotted keys from body/query/params', () => {
  const req = { body: { email: { $gt: '' }, ok: 1, nested: { 'a.b': 1, $where: 'x', fine: 2 } }, query: { q: 'x', $ne: 1 }, params: {} };
  sanitize(req, {}, () => {});
  assert.deepEqual(req.body.email, {});
  assert.deepEqual(req.body.nested, { fine: 2 });
  assert.deepEqual(req.query, { q: 'x' });
});
test('AppError carries status and errors', () => {
  const e = new h.AppError('bad', 418, [{ field: 'x' }]);
  assert.equal(e.status, 418); assert.equal(e.errors.length, 1);
});
