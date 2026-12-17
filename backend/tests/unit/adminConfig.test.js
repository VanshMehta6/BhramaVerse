// The admin forms must be able to produce valid documents: every schema-required field must have a form field,
// and every dropdown option must be a valid enum value of its schema.
require('./_setup');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'); const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '../../../frontend/src/components/Admin/adminConfig.js'), 'utf8');
const RESOURCES = new Function(`${src.replace(/export const (\w+)/g, 'const $1')}; return RESOURCES;`)();
const MODEL = { chakras: 'Chakra', spiritual: 'SpiritualConcept', cosmic: 'CosmicPhenomena', comparisons: 'Comparison', meditation: 'MeditationTechnique', 'quiz-questions': 'QuizQuestion', timeline: 'TimelineEvent', sources: 'KnowledgeSource', insights: 'DailyInsight' };
const AUTO = new Set(['slug', 'correctIndex']); // slug is generated server-side; correctIndex is produced by the options field
const AUTO_BY_RESOURCE = { 'quiz-questions': ['key'] }; // contentController generates a unique key

for (const [res, model] of Object.entries(MODEL)) {
  test(`admin form for "${res}" matches ${model}`, () => {
    const obj = require(`../../models/${model}`).schema.obj; const cfg = RESOURCES[res]; const names = new Set(cfg.fields.map((f) => f.name));
    const problems = [];
    cfg.fields.forEach((f) => {
      if (!(f.name in obj)) problems.push(`form field "${f.name}" not in schema`);
      const spec = obj[f.name];
      if (f.type === 'select' && spec && spec.enum) f.options.forEach((o) => { if (!spec.enum.includes(o)) problems.push(`option "${o}" of ${f.name} not in schema enum`); });
      if (f.type === 'select' && spec && spec.enum && f.required) { /* ok */ }
    });
    Object.entries(obj).forEach(([k, spec]) => {
      let req = spec && spec.required; if (Array.isArray(req)) req = req[0];
      if (req && !AUTO.has(k) && !(AUTO_BY_RESOURCE[res] || []).includes(k) && !names.has(k)) problems.push(`schema-required "${k}" has no form field`);
      if (spec && spec.enum && !AUTO.has(k) && !names.has(k) && !/^(status|verification)$/.test(k)) { /* optional enum without form field is acceptable */ }
    });
    assert.deepEqual(problems, []);
  });
}
test('every select option list is non-empty and has no duplicates', () => {
  Object.values(RESOURCES).forEach((cfg) => cfg.fields.filter((f) => f.type === 'select').forEach((f) => { assert.ok(f.options.length > 0); assert.equal(new Set(f.options).size, f.options.length); }));
});
