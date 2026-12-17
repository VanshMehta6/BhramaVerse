import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import useFetch from '../hooks/useFetch';
import { post, errorMessage } from '../services/api';

const TYPES = [['suggestion', 'Suggestion'], ['content-correction', 'Content correction'], ['bug', 'Bug report'], ['question', 'Question'], ['praise', 'Praise'], ['other', 'Other']];

export default function Feedback() {
  const { user } = useAuth();
  const [form, setForm] = useState({ type: 'suggestion', rating: '', message: '', name: '', email: '', page: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const mine = useFetch('/feedback/mine', null, { enabled: !!user });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.message.trim().length < 5) { toast.error('Please write at least 5 characters'); return; }
    setSending(true);
    try {
      const body = { type: form.type, message: form.message, page: form.page || undefined, rating: form.rating ? Number(form.rating) : undefined, ...(user ? {} : { name: form.name || undefined, email: form.email || undefined }) };
      await post('/feedback', body);
      toast.success('Thank you for your feedback'); setSent(true); setForm({ ...form, message: '', rating: '', page: '' }); if (user) mine.reload();
    } catch (err) { toast.error(errorMessage(err)); }
    setSending(false);
  };

  return (
    <div className="page max-w-2xl">
      <h1 className="page-title">Feedback</h1>
      <p className="text-gray-300 mb-6">Found an error in the content or a bug? Tell us. Content corrections are especially welcome.</p>
      <form onSubmit={submit} className="panel p-5 space-y-3">
        <div className="grid sm:grid-cols-2 gap-3">
          <div><label className="label" htmlFor="ft">Type</label><select id="ft" className="input" value={form.type} onChange={set('type')}>{TYPES.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
          <div><label className="label" htmlFor="fr">Rating (optional)</label><select id="fr" className="input" value={form.rating} onChange={set('rating')}><option value="">—</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}</select></div>
        </div>
        {!user && <div className="grid sm:grid-cols-2 gap-3"><div><label className="label" htmlFor="fn">Name (optional)</label><input id="fn" className="input" maxLength={80} value={form.name} onChange={set('name')} /></div><div><label className="label" htmlFor="fe">Email (optional)</label><input id="fe" type="email" className="input" maxLength={120} value={form.email} onChange={set('email')} /></div></div>}
        <div><label className="label" htmlFor="fp">Page or topic (optional)</label><input id="fp" className="input" maxLength={200} value={form.page} onChange={set('page')} /></div>
        <div><label className="label" htmlFor="fm">Message <span className="text-rose-400">*</span></label><textarea id="fm" className="input min-h-[120px]" maxLength={2000} required value={form.message} onChange={set('message')} /><p className="text-xs text-gray-500 text-right">{form.message.length}/2000</p></div>
        <button className="btn btn-primary" disabled={sending}>{sending ? 'Sending…' : 'Send feedback'}</button>
        {sent && <p className="text-emerald-300 text-sm" role="status">Feedback received.</p>}
      </form>
      {user && mine.data?.length > 0 && (
        <section className="mt-8"><h2 className="text-lg text-white font-semibold mb-3">Your previous feedback</h2>
          <ul className="space-y-2">{mine.data.map((f) => <li key={f._id} className="panel p-3 text-sm"><div className="text-xs text-gray-400">{f.type} · {f.status} · {new Date(f.createdAt).toLocaleDateString()}</div><p className="text-gray-100">{f.message}</p>{f.adminResponse && <p className="text-emerald-300 mt-1">Response: {f.adminResponse}</p>}</li>)}</ul></section>
      )}
    </div>
  );
}
