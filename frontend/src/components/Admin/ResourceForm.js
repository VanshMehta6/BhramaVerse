import React, { useState } from 'react';
import useFetch from '../../hooks/useFetch';
import { RESOURCES } from './adminConfig';
import { toForm, toPayload, validateForm, label } from './adminForm';

const RefSelect = ({ fd, value, onChange, multiple }) => {
  const { data, loading, error } = useFetch(`/admin/content/${fd.ref}`, { limit: 100 });
  const [filter, setFilter] = useState('');
  if (loading) return <p className="text-sm text-gray-400">Loading options…</p>;
  if (error) return <p className="text-sm text-red-300">Could not load options: {error}</p>;
  const items = data || [];
  if (!multiple) {
    return (
      <select id={`f-${fd.name}`} className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Select…</option>{items.map((it) => <option key={it._id} value={it._id}>{label(fd.ref, it)}</option>)}
      </select>
    );
  }
  const shown = items.filter((it) => label(fd.ref, it).toLowerCase().includes(filter.toLowerCase()));
  return (
    <div>
      <input className="input mb-2" placeholder="Filter options" aria-label={`Filter ${fd.label}`} value={filter} onChange={(e) => setFilter(e.target.value)} />
      <div className="max-h-40 overflow-y-auto border border-purple-500/20 rounded-lg p-2 space-y-1">
        {shown.length === 0 && <p className="text-sm text-gray-500">No matches.</p>}
        {shown.map((it) => (
          <label key={it._id} className="flex items-start gap-2 text-sm text-gray-200">
            <input type="checkbox" checked={value.includes(it._id)} onChange={(e) => onChange(e.target.checked ? [...value, it._id] : value.filter((x) => x !== it._id))} />
            <span>{label(fd.ref, it)}</span>
          </label>
        ))}
      </div>
      <p className="text-xs text-gray-500 mt-1">{value.length} selected</p>
    </div>
  );
};

export default function ResourceForm({ resource, item, saving, serverErrors = [], onSubmit, onCancel }) {
  const cfg = RESOURCES[resource];
  const [form, setForm] = useState(() => toForm(cfg, item));
  const [errs, setErrs] = useState({});
  const [preview, setPreview] = useState(false);
  const set = (name, v) => setForm((f) => ({ ...f, [name]: v }));
  const serverFor = (n) => serverErrors.filter((e) => e.field === n || e.field?.startsWith(`${n}.`)).map((e) => e.message).join(' ');

  const submit = (e) => {
    e.preventDefault();
    const v = validateForm(cfg, form);
    setErrs(v);
    if (Object.keys(v).length) { const first = document.getElementById(`f-${Object.keys(v)[0]}`); if (first) first.focus(); return; }
    onSubmit(toPayload(cfg, form));
  };

  const input = (fd) => {
    const v = form[fd.name];
    const id = `f-${fd.name}`;
    switch (fd.type) {
      case 'textarea': return <textarea id={id} className="input min-h-[90px]" value={v} onChange={(e) => set(fd.name, e.target.value)} />;
      case 'lines': return <textarea id={id} className="input min-h-[90px]" value={v} onChange={(e) => set(fd.name, e.target.value)} />;
      case 'number': return <input id={id} type="number" className="input" value={v} min={fd.min} max={fd.max} onChange={(e) => set(fd.name, e.target.value)} />;
      case 'color': return <div className="flex gap-2"><input id={id} type="color" aria-label="Pick colour" className="h-10 w-14 bg-transparent" value={/^#[0-9a-f]{6}$/i.test(v) ? v : '#ffffff'} onChange={(e) => set(fd.name, e.target.value.toUpperCase())} /><input className="input" aria-label="Colour hex code" value={v} onChange={(e) => set(fd.name, e.target.value)} placeholder="#RRGGBB" /></div>;
      case 'select': return <select id={id} className="input" value={v} onChange={(e) => set(fd.name, e.target.value)}>{!fd.required && <option value="">—</option>}{fd.options.map((o) => <option key={o} value={o}>{o}</option>)}</select>;
      case 'bool': return <label className="flex items-center gap-2 text-gray-200"><input id={id} type="checkbox" checked={v} onChange={(e) => set(fd.name, e.target.checked)} />{fd.label}</label>;
      case 'ref': return <RefSelect fd={fd} value={v} onChange={(x) => set(fd.name, x)} />;
      case 'refs': return <RefSelect fd={fd} value={v} multiple onChange={(x) => set(fd.name, x)} />;
      case 'options': return (
        <div id={id} tabIndex={-1} className="space-y-2">
          {v.map((o, i) => (
            <div key={i} className="flex items-center gap-2">
              <input type="radio" name="correct" aria-label={`Option ${i + 1} is correct`} checked={Number(form.correctIndex) === i} onChange={() => set('correctIndex', i)} />
              <input className="input" aria-label={`Option ${i + 1}`} value={o} onChange={(e) => set('options', v.map((x, j) => (j === i ? e.target.value : x)))} />
              {v.length > 2 && <button type="button" className="btn btn-ghost" aria-label={`Remove option ${i + 1}`} onClick={() => { set('options', v.filter((_, j) => j !== i)); set('correctIndex', Math.min(Number(form.correctIndex), v.length - 2)); }}>✕</button>}
            </div>
          ))}
          {v.length < 6 && <button type="button" className="btn btn-ghost" onClick={() => set('options', [...v, ''])}>Add option</button>}
        </div>);
      case 'objlist': return (
        <div className="space-y-3">
          {v.map((row, i) => (
            <div key={i} className="border border-purple-500/20 rounded-lg p-3 space-y-2">
              {fd.fields.map((sf) => (sf.select
                ? <select key={sf.name} aria-label={sf.label} className="input" value={row[sf.name] || ''} onChange={(e) => set(fd.name, v.map((r, j) => (j === i ? { ...r, [sf.name]: e.target.value } : r)))}><option value="">{sf.label}…</option>{sf.select.map((o) => <option key={o}>{o}</option>)}</select>
                : sf.area
                  ? <textarea key={sf.name} aria-label={sf.label} placeholder={sf.label} className="input" value={row[sf.name] || ''} onChange={(e) => set(fd.name, v.map((r, j) => (j === i ? { ...r, [sf.name]: e.target.value } : r)))} />
                  : <input key={sf.name} aria-label={sf.label} placeholder={sf.label} type={sf.number ? 'number' : 'text'} className="input" value={row[sf.name] ?? ''} onChange={(e) => set(fd.name, v.map((r, j) => (j === i ? { ...r, [sf.name]: e.target.value } : r)))} />))}
              <button type="button" className="btn btn-ghost text-red-300" onClick={() => set(fd.name, v.filter((_, j) => j !== i))}>Remove row</button>
            </div>
          ))}
          <button type="button" className="btn btn-ghost" onClick={() => set(fd.name, [...v, {}])}>Add row</button>
        </div>);
      default: return <input id={id} className="input" value={v} onChange={(e) => set(fd.name, e.target.value)} />;
    }
  };

  return (
    <form onSubmit={submit} noValidate className="panel p-5 mb-5 space-y-4">
      <h3 className="text-white font-semibold">{item ? `Edit ${cfg.singular}` : `New ${cfg.singular}`} <span className="text-xs text-gray-400 font-normal">(* required)</span></h3>
      {cfg.fields.map((fd) => {
        const e = errs[fd.name] || serverFor(fd.name);
        return (
          <div key={fd.name}>
            {fd.type !== 'bool' && <label className="label" htmlFor={`f-${fd.name}`}>{fd.label}{fd.required && <span className="text-rose-400"> *</span>}</label>}
            {input(fd)}
            {e && <p className="text-sm text-red-300 mt-1" role="alert">{e}</p>}
          </div>
        );
      })}
      {serverErrors.length > 0 && !serverErrors.some((s) => cfg.fields.some((f) => f.name === s.field || s.field?.startsWith(`${f.name}.`))) && (
        <ul className="text-sm text-red-300" role="alert">{serverErrors.map((s, i) => <li key={i}>{s.field}: {s.message}</li>)}</ul>
      )}
      {preview && (
        <div className="bg-black/30 border border-purple-500/30 rounded-lg p-4 space-y-2" aria-label="Preview">
          <p className="text-xs text-gray-400">Preview of what will be stored. Public visibility depends on the Published and Archived settings.</p>
          {cfg.fields.filter((fd) => !['bool', 'refs', 'ref'].includes(fd.type)).map((fd) => { const p = toPayload(cfg, form)[fd.name]; const empty = p === undefined || p === '' || (Array.isArray(p) && !p.length); return empty ? null : <div key={fd.name}><div className="text-xs text-purple-300">{fd.label}</div><div className="text-sm text-gray-100 whitespace-pre-wrap">{Array.isArray(p) ? p.map((x) => (typeof x === 'string' ? `• ${x}` : `• ${Object.values(x).filter(Boolean).join(' — ')}`)).join('\n') : String(p)}</div></div>; })}
          <p className="text-xs text-gray-400">Published: {String(form.isPublished ?? form.isActive ?? 'n/a')} · Archived: {String(form.isArchived ?? false)}</p>
        </div>
      )}
      <div className="flex gap-2 flex-wrap">
        <button type="button" className="btn btn-ghost" onClick={() => setPreview((p) => !p)}>{preview ? 'Hide preview' : 'Preview'}</button>
        <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        <button type="button" className="btn btn-ghost" onClick={() => { setForm(toForm(cfg, item)); setErrs({}); }}>Reset</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
