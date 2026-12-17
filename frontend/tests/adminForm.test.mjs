import test from 'node:test';
import assert from 'node:assert/strict';
import { RESOURCES } from '../src/components/Admin/adminConfig.js';
import { toForm, toPayload, validateForm, idOf } from '../src/components/Admin/adminForm.js';

test('idOf accepts populated objects and plain ids', () => {
  assert.equal(idOf({ _id: 'a1' }), 'a1'); assert.equal(idOf('b2'), 'b2'); assert.equal(idOf(null), null);
});

test('new comparison form: required refs and texts are reported', () => {
  const cfg = RESOURCES.comparisons;
  const errs = validateForm(cfg, toForm(cfg, null));
  for (const k of ['title', 'spiritualConcept', 'cosmicPhenomenon', 'spiritualSummary', 'scientificSummary', 'validityLimits']) assert.ok(errs[k], `expected error for ${k}`);
  assert.equal(errs.symbolicSimilarities, undefined);
});

test('editing a populated comparison keeps only ids for references', () => {
  const cfg = RESOURCES.comparisons;
  const form = toForm(cfg, { title: 'T', spiritualConcept: { _id: 's1', name: 'Karma' }, cosmicPhenomenon: { _id: 'c1', name: 'X' }, sources: ['k1', { _id: 'k2' }], symbolicSimilarities: ['a', 'b'] });
  assert.equal(form.spiritualConcept, 's1'); assert.deepEqual(form.sources, ['k1', 'k2']);
  const payload = toPayload(cfg, form);
  assert.equal(payload.cosmicPhenomenon, 'c1'); assert.deepEqual(payload.symbolicSimilarities, ['a', 'b']);
});

test('lines fields become trimmed arrays without blanks', () => {
  const cfg = RESOURCES.meditation;
  const form = toForm(cfg, null); form.steps = ' one \n\n two\n   \n';
  assert.deepEqual(toPayload(cfg, form).steps, ['one', 'two']);
});

test('object lists drop empty rows and cast numbers', () => {
  const cfg = RESOURCES.cosmic;
  const form = toForm(cfg, null); form.discoveries = [{ year: '1929', title: 'Hubble', detail: '' }, {}, { year: '', title: '', detail: '' }];
  assert.deepEqual(toPayload(cfg, form).discoveries, [{ year: 1929, title: 'Hubble', detail: '' }]);
});

test('quiz options: needs two filled options and a non-empty correct answer', () => {
  const cfg = RESOURCES['quiz-questions'];
  const form = toForm(cfg, null); form.question = 'Q?'; form.explanation = 'E'; form.category = 'cosmic';
  assert.ok(validateForm(cfg, form).options);
  form.options = ['A', 'B', '']; form.correctIndex = 2;
  assert.ok(validateForm(cfg, form).options);
  form.correctIndex = 1;
  assert.equal(validateForm(cfg, form).options, undefined);
  const p = toPayload(cfg, form);
  assert.deepEqual(p.options, ['A', 'B']); assert.equal(p.correctIndex, 1);
});

test('number range and url validation', () => {
  const c = RESOURCES.chakras; const f = toForm(c, null); f.number = 9;
  assert.ok(validateForm(c, f).number);
  const s = RESOURCES.sources; const sf = toForm(s, null); sf.url = 'ftp://x';
  assert.ok(validateForm(s, sf).url);
  sf.url = 'https://example.org'; assert.equal(validateForm(s, sf).url, undefined);
});

test('clearing an optional text field sends an empty string so it can be cleared', () => {
  const c = RESOURCES.chakras; const f = toForm(c, { symbolism: 'old' }); f.symbolism = '';
  assert.equal(toPayload(c, f).symbolism, '');
});

test('every resource: a blank form never throws and payload is serialisable', () => {
  for (const [k, cfg] of Object.entries(RESOURCES)) { const f = toForm(cfg, null); validateForm(cfg, f); JSON.stringify(toPayload(cfg, f)); assert.ok(k); }
});
