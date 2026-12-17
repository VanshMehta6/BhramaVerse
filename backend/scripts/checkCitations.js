const sources = require('../seed/data/sources');
const { bibliographicRecords } = require('../seed/data/sourceAudit');
const contentSets = [
  ['chakras', require('../seed/data/chakras')],
  ['cosmic', require('../seed/data/cosmic')],
  ['spiritual', require('../seed/data/spiritual')],
  ['comparisons', require('../seed/data/comparisons')],
  ['meditation', require('../seed/data/meditation')],
  ['timeline', require('../seed/data/timeline')],
];
const sourceKeys = new Set(sources.map((s) => s.key));
const referenced = new Set();
const errors = [];
for (const [group, records] of contentSets) {
  for (const record of records) {
    for (const key of record.sources || []) {
      referenced.add(key);
      if (!sourceKeys.has(key)) errors.push(`${group}/${record.slug || record.name || record.title}: missing source key ${key}`);
    }
  }
}
for (const source of sources) {
  if (!bibliographicRecords[source.key]) errors.push(`No bibliographic record/URL mapping for ${source.key}`);
  if (!referenced.has(source.key)) errors.push(`Unused source record: ${source.key}`);
}
for (const key of Object.keys(bibliographicRecords)) {
  if (!sourceKeys.has(key)) errors.push(`Bibliographic audit references unknown source ${key}`);
}
if (errors.length) {
  console.error(`Citation integrity failed (${errors.length} issue(s)):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`Citation integrity passed: ${sources.length} source records, ${referenced.size} referenced source keys, ${Object.keys(bibliographicRecords).length} bibliographic URL records.`);
console.log('This validates reference-key coverage only. It does NOT certify that cited pages support every content claim; claim-level status remains needs-review until an editor records exact locators and notes.');
