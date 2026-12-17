import React, { useState } from 'react';
import toast from 'react-hot-toast';
import useFetch from '../hooks/useFetch';
import AsyncState from '../components/Common/AsyncState';
import Pagination from '../components/Common/Pagination';
import ConfirmDialog from '../components/Common/ConfirmDialog';
import { post, put, del, errorMessage } from '../services/api';

const EMOTIONS = ['peaceful', 'anxious', 'energetic', 'tired', 'confused', 'inspired', 'grateful', 'sad', 'angry', 'fearful', 'joyful', 'loving', 'curious'];
const EMPTY = { title: '', reflection: '', emotion: '', tags: '' };

export default function Reflection() {
  const [q, setQ] = useState('');
  const [emotion, setEmotion] = useState('');
  const [page, setPage] = useState(1);
  const { data, meta, loading, error, reload } = useFetch('/reflections', { q: q || undefined, emotion: emotion || undefined, page, limit: 8 });
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.reflection.trim()) { toast.error('Please write something first'); return; }
    const body = { title: form.title, reflection: form.reflection, emotion: form.emotion || '', tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean) };
    setSaving(true);
    try {
      if (editing) await put(`/reflections/${editing}`, body); else await post('/reflections', body);
      toast.success(editing ? 'Reflection updated' : 'Reflection saved');
      setForm(EMPTY); setEditing(null); reload();
    } catch (err) { toast.error(errorMessage(err)); }
    setSaving(false);
  };

  const edit = (r) => { setEditing(r._id); setForm({ title: r.title || '', reflection: r.reflection, emotion: r.emotion || '', tags: (r.tags || []).join(', ') }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const confirmDelete = async () => {
    try { await del(`/reflections/${toDelete}`); toast.success('Reflection deleted'); reload(); } catch (err) { toast.error(errorMessage(err)); }
    setToDelete(null);
  };

  return (
    <div className="page">
      <h1 className="page-title">Self-Reflection</h1>
      <p className="text-gray-300 max-w-3xl mb-6">A private journal. Only you can see your entries. This is a reflective tool, not a diagnostic or therapeutic one.</p>
      <form onSubmit={submit} className="panel p-5 mb-8 space-y-3">
        <h2 className="font-semibold text-white">{editing ? 'Edit reflection' : 'New reflection'}</h2>
        <div><label className="label" htmlFor="rt">Title (optional)</label><input id="rt" className="input" maxLength={120} value={form.title} onChange={set('title')} /></div>
        <div><label className="label" htmlFor="rb">What is on your mind?</label><textarea id="rb" className="input min-h-[120px]" maxLength={5000} value={form.reflection} onChange={set('reflection')} required /><p className="text-xs text-gray-500 text-right">{form.reflection.length}/5000</p></div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div><label className="label" htmlFor="re">Emotion (optional)</label><select id="re" className="input" value={form.emotion} onChange={set('emotion')}><option value="">None</option>{EMOTIONS.map((x) => <option key={x}>{x}</option>)}</select></div>
          <div><label className="label" htmlFor="rg">Tags (comma-separated)</label><input id="rg" className="input" value={form.tags} onChange={set('tags')} /></div>
        </div>
        <div className="flex gap-2"><button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : editing ? 'Update' : 'Save reflection'}</button>{editing && <button type="button" className="btn btn-ghost" onClick={() => { setEditing(null); setForm(EMPTY); }}>Cancel</button>}</div>
      </form>

      <div className="flex flex-wrap gap-3 mb-4">
        <input aria-label="Search reflections" className="input max-w-xs" placeholder="Search your entries" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        <select aria-label="Filter by emotion" className="input max-w-[180px]" value={emotion} onChange={(e) => { setEmotion(e.target.value); setPage(1); }}><option value="">All emotions</option>{EMOTIONS.map((x) => <option key={x}>{x}</option>)}</select>
      </div>
      <AsyncState loading={loading} error={error} empty={!loading && data?.length === 0} emptyText={q || emotion ? 'No entries match your filters.' : 'No reflections yet. Write your first one above.'} onRetry={reload}>
        <ul className="space-y-3">
          {data?.map((r) => (
            <li key={r._id} className="panel p-4">
              <div className="flex justify-between gap-3 flex-wrap"><div><h3 className="text-white font-medium">{r.title || 'Untitled'}</h3><p className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleString()} {r.emotion && `· ${r.emotion}`}</p></div>
                <div className="flex gap-2"><button className="btn btn-ghost" onClick={() => edit(r)}>Edit</button><button className="btn btn-ghost text-red-300" onClick={() => setToDelete(r._id)}>Delete</button></div></div>
              <p className="mt-2 text-gray-200 whitespace-pre-wrap">{r.reflection}</p>
              {r.tags?.length > 0 && <p className="mt-2 text-xs text-purple-300">{r.tags.map((t) => `#${t}`).join(' ')}</p>}
            </li>
          ))}
        </ul>
        <Pagination meta={meta} onPage={setPage} />
      </AsyncState>
      <ConfirmDialog open={!!toDelete} message="This reflection will be permanently deleted." onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </div>
  );
}
