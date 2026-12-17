import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import useFetch from '../hooks/useFetch';
import AsyncState from '../components/Common/AsyncState';
import ConfirmDialog from '../components/Common/ConfirmDialog';
import { useAuth } from '../context/AuthContext';
import { del, errorMessage } from '../services/api';

const LABEL = { chakra: 'Chakras', spiritual: 'Spiritual concepts', cosmic: 'Cosmic topics', comparison: 'Comparisons', meditation: 'Meditations' };
const ROUTE = { chakra: '/chakras', spiritual: '/spiritual', cosmic: '/cosmic', comparison: '/comparison', meditation: '/meditation' };
const name = (i) => i?.englishName || i?.name || i?.title || 'Item';

export default function Dashboard() {
  const { user } = useAuth();
  const dash = useFetch('/progress/dashboard');
  const favs = useFetch('/favorites');
  const sess = useFetch('/meditation/sessions', { limit: 8 });
  const recs = useFetch('/progress/recommendations');
  const [clearOpen, setClearOpen] = useState(false);
  const clearHistory = async () => { try { await del('/progress/history'); toast.success('Reading history cleared'); dash.reload(); recs.reload(); } catch (err) { toast.error(errorMessage(err)); } setClearOpen(false); };
  const d = dash.data;

  const removeSession = async (id) => { try { await del(`/meditation/sessions/${id}`); toast.success('Session deleted'); sess.reload(); dash.reload(); } catch (err) { toast.error(errorMessage(err)); } };
  const unfav = async (f) => { try { await del(`/favorites/${f.itemType}/${f.item._id}`); toast.success('Removed'); favs.reload(); dash.reload(); } catch (err) { toast.error(errorMessage(err)); } };

  return (
    <div className="page">
      <h1 className="page-title">Welcome, {user.name}</h1>
      <p className="text-gray-400 mb-6">{user.email} · member since {new Date(user.createdAt).toLocaleDateString()} · <Link className="text-purple-300 underline" to="/account">Account settings</Link></p>
      <AsyncState loading={dash.loading} error={dash.error} onRetry={dash.reload}>
        {d && (<>
          <section className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6" aria-label="Summary">
            {[['Favorites', d.counts.favorites], ['Reflections', d.counts.reflections], ['Meditation (min)', Math.round(d.meditationSeconds / 60)], ['Quizzes taken', d.counts.quizAttempts]].map(([k, v]) => <div key={k} className="panel p-4 text-center"><div className="text-3xl font-bold text-white">{v}</div><div className="text-sm text-gray-400">{k}</div></div>)}
          </section>
          {recs.data?.enabled && recs.data.items.length > 0 && <section className="panel p-5 mb-6"><h2 className="font-semibold text-white mb-1">Suggested for you</h2><p className="text-xs text-gray-400 mb-3">Based only on your interests, favorites and viewed topics. Change this on the Account page.</p><ul className="grid sm:grid-cols-2 gap-2">{recs.data.items.map((r) => <li key={r.id}><Link to={r.path} className="block bg-black/20 rounded-lg px-3 py-2 hover:bg-white/10"><span className="text-purple-300">{r.title}</span><span className="block text-xs text-gray-400">{r.reason}</span></Link></li>)}</ul></section>}
          <section className="panel p-5 mb-6"><h2 className="font-semibold text-white mb-3">Learning progress</h2>
            <div className="space-y-3">{d.progress.map((p) => <div key={p.type}><div className="flex justify-between text-sm text-gray-300"><span>{LABEL[p.type]}</span><span>{p.explored} of {p.total} explored</span></div><div className="h-2 bg-black/30 rounded-full" role="progressbar" aria-valuenow={p.explored} aria-valuemin={0} aria-valuemax={p.total}><div className="h-2 rounded-full bg-gradient-to-r from-purple-500 to-blue-500" style={{ width: `${p.total ? (p.explored / p.total) * 100 : 0}%` }} /></div></div>)}</div></section>
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <section className="panel p-5"><div className="flex justify-between items-center mb-3"><h2 className="font-semibold text-white">Recently explored</h2>{d.recent.length > 0 && <button className="text-xs text-red-300 hover:underline" onClick={() => setClearOpen(true)}>Clear history</button>}</div>
              {d.recent.length === 0 ? <p className="text-gray-400 text-sm">Nothing yet. Open a topic to see it here.</p> : <ul className="space-y-1 text-sm">{d.recent.map((r) => <li key={r._id}><Link className="text-purple-300 underline" to={`${ROUTE[r.itemType]}/${r.item.slug}`}>{name(r.item)}</Link> <span className="text-gray-500">· {new Date(r.lastViewedAt).toLocaleDateString()}</span></li>)}</ul>}</section>
            <section className="panel p-5"><h2 className="font-semibold text-white mb-3">Quiz results</h2>
              {d.quiz.recent.length === 0 ? <p className="text-gray-400 text-sm">No quizzes yet. <Link className="text-purple-300 underline" to="/quiz">Take one</Link>.</p> : <><p className="text-sm text-gray-300 mb-2">Average {d.quiz.average}% · best {d.quiz.best}%</p><ul className="text-sm text-gray-300 space-y-1">{d.quiz.recent.map((a) => <li key={a._id}>{new Date(a.createdAt).toLocaleDateString()} · {a.category} · {a.score}/{a.total}</li>)}</ul></>}</section>
          </div>
        </>)}
      </AsyncState>
      <section className="panel p-5 mb-6"><h2 className="font-semibold text-white mb-3">Saved topics</h2>
        <AsyncState loading={favs.loading} error={favs.error} empty={!favs.loading && favs.data?.length === 0} emptyText="No favorites yet. Use the Save button on any topic." onRetry={favs.reload}>
          <ul className="grid sm:grid-cols-2 gap-2">{favs.data?.map((f) => <li key={f._id} className="flex justify-between items-center bg-black/20 rounded-lg px-3 py-2 text-sm"><Link className="text-purple-300 underline" to={`${ROUTE[f.itemType]}/${f.item.slug}`}>{name(f.item)}</Link><button className="text-red-300 hover:underline" onClick={() => unfav(f)} aria-label={`Remove ${name(f.item)} from favorites`}>Remove</button></li>)}</ul>
        </AsyncState></section>
      <section className="panel p-5 mb-6"><h2 className="font-semibold text-white mb-3">Meditation history</h2>
        <AsyncState loading={sess.loading} error={sess.error} empty={!sess.loading && sess.data?.sessions.length === 0} emptyText="No meditation sessions yet. Use the timer on the Meditation page." onRetry={sess.reload}>
          {sess.data && <p className="text-sm text-gray-300 mb-2">{sess.data.totalSessions} sessions · {Math.round(sess.data.totalSeconds / 60)} minutes in total</p>}
          <ul className="text-sm text-gray-300 space-y-1">{sess.data?.sessions.map((m) => <li key={m._id} className="flex justify-between gap-2"><span>{new Date(m.createdAt).toLocaleString()} · {Math.max(1, Math.round(m.durationSeconds / 60))} min{m.technique ? ` · ${m.technique.name}` : ''}{!m.completed ? ' (ended early)' : ''}</span><button className="text-red-300 hover:underline" onClick={() => removeSession(m._id)}>Delete</button></li>)}</ul>
        </AsyncState></section>
      <ConfirmDialog open={clearOpen} title="Clear reading history?" message="Your viewed topics and progress will be removed. Favorites, reflections and quiz results are not affected." confirmText="Clear history" onConfirm={clearHistory} onCancel={() => setClearOpen(false)} />
      <p className="text-sm text-gray-400 mt-6">Your reflections are on the <Link className="text-purple-300 underline" to="/reflection">Reflection</Link> page and your meditation history is on the <Link className="text-purple-300 underline" to="/meditation">Meditation</Link> page.</p>
    </div>
  );
}
