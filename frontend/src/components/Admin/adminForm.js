import { RESOURCES } from './adminConfig.js';

// Pure helpers for the admin content forms (no React), unit-tested in tests/adminForm.test.mjs
export const idOf = (v) => (v && typeof v === 'object' ? v._id : v);
export const label = (res, it) => it[RESOURCES[res].title] || it.name || it.title || it._id;

// Build the initial form state from an existing record (or defaults for a new one).
export const toForm = (cfg, item) => {
  const f = {};
  cfg.fields.forEach((fd) => {
    const v = item?.[fd.name];
    if (fd.type === 'bool') f[fd.name] = v === undefined ? fd.default ?? false : !!v;
    else if (fd.type === 'lines') f[fd.name] = (v || []).join('\n');
    else if (fd.type === 'objlist') f[fd.name] = (v || []).map((r) => ({ ...r }));
    else if (fd.type === 'refs') f[fd.name] = (v || []).map(idOf);
    else if (fd.type === 'ref') f[fd.name] = idOf(v) || '';
    else if (fd.type === 'options') f[fd.name] = v?.length ? [...v] : ['', ''];
    else f[fd.name] = v ?? fd.default ?? '';
  });
  if (cfg.fields.some((x) => x.type === 'options')) f.correctIndex = item?.correctIndex ?? 0;
  return f;
};

// Convert form state back to an API payload.
export const toPayload = (cfg, f) => {
  const out = {};
  cfg.fields.forEach((fd) => {
    const v = f[fd.name];
    if (fd.type === 'number') { if (v !== '' && v !== null) out[fd.name] = Number(v); }
    else if (fd.type === 'lines') out[fd.name] = v.split('\n').map((s) => s.trim()).filter(Boolean);
    else if (fd.type === 'objlist') {
      const nums = fd.fields.filter((x) => x.number).map((x) => x.name);
      out[fd.name] = v.filter((r) => Object.values(r).some((x) => String(x ?? '').trim())).map((r) => { const c = { ...r }; nums.forEach((n) => { if (c[n] !== '' && c[n] != null) c[n] = Number(c[n]); else delete c[n]; }); return c; });
    } else if (fd.type === 'options') { out[fd.name] = v.map((s) => s.trim()).filter(Boolean); out.correctIndex = Number(f.correctIndex); }
    else if (fd.type === 'ref') out[fd.name] = v;
    else if (fd.type === 'select') { if (v !== '') out[fd.name] = v; }
    else if (fd.type === 'text' || fd.type === 'textarea') out[fd.name] = v; // '' lets an admin clear an optional field
    else out[fd.name] = v;
  });
  return out;
};

export const validateForm = (cfg, f) => {
  const errs = {};
  cfg.fields.forEach((fd) => {
    const v = f[fd.name];
    const empty = fd.type === 'lines' ? !v.trim() : fd.type === 'options' ? v.filter((s) => s.trim()).length < 2 : fd.type === 'refs' ? !v.length : v === '' || v == null;
    if (fd.required && empty) errs[fd.name] = fd.type === 'options' ? 'Provide at least two options' : 'This field is required';
    if (fd.max && typeof v === 'string' && v.length > fd.max) errs[fd.name] = `Maximum ${fd.max} characters`;
    if ((fd.min != null || fd.max != null) && fd.type === 'number' && v !== '') { const n = Number(v); if (n < (fd.min ?? -Infinity) || n > (fd.max ?? Infinity)) errs[fd.name] = `Must be between ${fd.min} and ${fd.max}`; }
    if (fd.name === 'url' && v && !/^https?:\/\//i.test(v)) errs.url = 'URL must start with http:// or https://';
  });
  if (cfg.fields.some((x) => x.type === 'options')) {
    const filled = f.options.map((s) => s.trim());
    if (!filled[Number(f.correctIndex)]) errs.options = errs.options || 'The selected correct answer must not be empty';
  }
  return errs;
};

