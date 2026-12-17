// Validates seed data against the real model definitions (required fields, enums, lengths, unknown fields,
// unique keys and cross-references). This is a static check; it does not replace running the seed against MongoDB.
require('./_setup');
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const D = (n) => require(path.join('../../seed/data', n));
const M = (n) => require(path.join('../../models', n)).schema.obj;

const typeName = (def) => { const t = Array.isArray(def) ? Array : (def && def.type) || def; return Array.isArray(t) ? 'Array' : t && t.name ? t.name : String(t); };

function validate(label, obj, def, extraAllowed = []) {
  const errors = [];
  for (const k of Object.keys(obj)) if (!(k in def) && !extraAllowed.includes(k)) errors.push(`${label}: unknown field "${k}" (would be silently dropped)`);
  for (const [k, d] of Object.entries(def)) {
    const v = obj[k]; const spec = d && d.type !== undefined ? d : {};
    let req = spec.required; if (Array.isArray(req)) req = req[0];
    if (req && (v === undefined || v === '' || v === null)) errors.push(`${label}: missing required "${k}"`);
    if (v === undefined) continue;
    if (spec.enum && !spec.enum.includes(v)) errors.push(`${label}: "${k}"="${v}" not in enum [${spec.enum}]`);
    const ml = Array.isArray(spec.maxlength) ? spec.maxlength[0] : spec.maxlength;
    if (ml && typeof v === 'string' && v.length > ml) errors.push(`${label}: "${k}" longer than ${ml} (${v.length})`);
    if (spec.match && typeof v === 'string' && !(Array.isArray(spec.match) ? spec.match[0] : spec.match).test(v)) errors.push(`${label}: "${k}" fails pattern`);
    if (typeof v === 'number') { if (spec.min !== undefined && v < spec.min) errors.push(`${label}: "${k}" below min`); if (spec.max !== undefined && v > spec.max) errors.push(`${label}: "${k}" above max`); }
    const tn = typeName(d);
    if (tn === 'String' && typeof v !== 'string') errors.push(`${label}: "${k}" should be a string`);
    if (tn === 'Number' && typeof v !== 'number') errors.push(`${label}: "${k}" should be a number`);
    if (tn === 'Array' && !Array.isArray(v)) errors.push(`${label}: "${k}" should be an array`);
  }
  return errors;
}
const unique = (items, key, label) => { const seen = new Set(); return items.filter((i) => { const v = i[key]; if (seen.has(v)) return true; seen.add(v); return false; }).map((i) => `${label}: duplicate ${key} "${i[key]}"`); };

const sources = D('sources'); const srcKeys = new Set(sources.map((s) => s.key));
const refErrors = (label, items) => items.flatMap((i) => (i.sources || []).filter((k) => !srcKeys.has(k)).map((k) => `${label} ${i.slug || i.key}: unknown source "${k}"`));

const datasets = [
  ['sources', sources, 'KnowledgeSource', [], 'key'],
  ['spiritual', D('spiritual'), 'SpiritualConcept', ['related', 'sources'], 'slug'],
  ['chakras', D('chakras'), 'Chakra', ['related', 'sources'], 'slug'],
  ['cosmic', D('cosmic'), 'CosmicPhenomena', ['related', 'sources'], 'slug'],
  ['meditation', D('meditation'), 'MeditationTechnique', ['sources'], 'slug'],
  ['timeline', D('timeline'), 'TimelineEvent', ['related', 'sources'], 'slug'],
  ['quiz', D('quiz'), 'QuizQuestion', ['sources'], 'key'],
  ['insights', D('insights'), 'DailyInsight', ['sources'], 'key'],
];

for (const [label, items, model, extra, uniqKey] of datasets) {
  test(`seed data "${label}" matches the ${model} schema`, () => {
    const def = M(model); const errors = [];
    items.forEach((it, i) => errors.push(...validate(`${label}[${it[uniqKey] || i}]`, it, def, extra)));
    errors.push(...unique(items, uniqKey, label), ...refErrors(label, items));
    assert.deepEqual(errors, []);
  });
}

test('comparisons: schema, unique pairs and resolvable references', () => {
  const sp = new Set(D('spiritual').map((s) => s.slug)); const cs = new Set(D('cosmic').map((s) => s.slug));
  const items = D('comparisons'); const errors = [];
  const pairs = new Set();
  items.forEach((c) => {
    const { spiritual, cosmic, sources: _s, ...rest } = c;
    errors.push(...validate(`comparison[${c.slug}]`, { ...rest, spiritualConcept: 'x', cosmicPhenomenon: 'y' }, M('Comparison')));
    if (!sp.has(spiritual)) errors.push(`${c.slug}: unknown spiritual "${spiritual}"`);
    if (!cs.has(cosmic)) errors.push(`${c.slug}: unknown cosmic "${cosmic}"`);
    const key = `${spiritual}|${cosmic}`; if (pairs.has(key)) errors.push(`duplicate pair ${key}`); pairs.add(key);
    (c.claims || []).forEach((cl) => { if (!['established-science', 'traditional-interpretation', 'symbolic-comparison', 'speculative'].includes(cl.type)) errors.push(`${c.slug}: bad claim type ${cl.type}`); });
  });
  errors.push(...unique(items, 'slug', 'comparisons'), ...refErrors('comparisons', items));
  assert.deepEqual(errors, []);
});

test('related links resolve (spiritual, chakras, cosmic, timeline)', () => {
  const sp = new Set(D('spiritual').map((s) => s.slug)); const cs = new Set(D('cosmic').map((s) => s.slug));
  const bad = [];
  D('spiritual').forEach((x) => x.related.forEach((r) => !sp.has(r) && bad.push(`spiritual ${x.slug} -> ${r}`)));
  D('chakras').forEach((x) => x.related.forEach((r) => !sp.has(r) && bad.push(`chakra ${x.slug} -> ${r}`)));
  D('cosmic').forEach((x) => x.related.forEach((r) => !cs.has(r) && bad.push(`cosmic ${x.slug} -> ${r}`)));
  D('timeline').forEach((x) => x.related.forEach((r) => !cs.has(r) && bad.push(`timeline ${x.slug} -> ${r}`)));
  assert.deepEqual(bad, []);
});

test('quiz: correctIndex points to an option and options are distinct', () => {
  const bad = [];
  D('quiz').forEach((q) => { if (!(q.correctIndex >= 0 && q.correctIndex < q.options.length)) bad.push(q.key); if (new Set(q.options).size !== q.options.length) bad.push(`${q.key} duplicate options`); });
  assert.deepEqual(bad, []);
});

test('chakras cover positions 1-7 exactly once', () => {
  assert.deepEqual(D('chakras').map((c) => c.number).sort(), [1, 2, 3, 4, 5, 6, 7]);
});

test('bibliographic audit covers every source without marking claim-level content verified', () => {
  const { bibliographicRecords } = D('sourceAudit');
  const sources = D('sources');
  assert.equal(Object.keys(bibliographicRecords).length, sources.length);
  assert.ok(sources.every((s) => s.verification === undefined));
  assert.ok(Object.keys(bibliographicRecords).every((key) => sources.some((s) => s.key === key)));
  assert.ok(['nasa', 'esa', 'nasa-stars', 'esa-herschel-star-formation'].every((key) => /^https:\/\//.test(bibliographicRecords[key][0])));
  assert.ok(bibliographicRecords.nasa[0].includes('/universe/overview/'));
  assert.ok(bibliographicRecords.esa[0].includes('/Cosmic_eras'));
});
