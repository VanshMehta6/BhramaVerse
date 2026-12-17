import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useSeo from '../hooks/useSeo';
import toast from 'react-hot-toast';
import useFetch from '../hooks/useFetch';
import useTrackView from '../hooks/useTrackView';
import AsyncState from '../components/Common/AsyncState';
import FavoriteButton from '../components/Content/FavoriteButton';
import Sources from '../components/Content/Sources';
import { useAuth } from '../context/AuthContext';
import { post, errorMessage } from '../services/api';

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

const Timer = ({ technique }) => {
  const { user } = useAuth();
  const [minutes, setMinutes] = useState(technique?.recommendedMinutes || 10);
  const [left, setLeft] = useState(null); // null = idle
  const [running, setRunning] = useState(false);
  const started = useRef(0);
  const planned = useRef(0);

  useEffect(() => { setMinutes(technique?.recommendedMinutes || 10); }, [technique]);

  const save = async (elapsed, completed) => {
    if (!user) { toast('Log in to track your sessions'); return; }
    if (elapsed < 10) return;
    try {
      await post('/meditation/sessions', { techniqueId: technique?._id, durationSeconds: Math.min(elapsed, 10800), plannedSeconds: planned.current, completed });
      toast.success('Session saved');
    } catch (e) { toast.error(errorMessage(e)); }
  };

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      const elapsed = Math.floor((Date.now() - started.current) / 1000);
      const remaining = planned.current - elapsed;
      if (remaining <= 0) { clearInterval(id); setRunning(false); setLeft(0); save(planned.current, true); } else setLeft(remaining);
    }, 500);
    return () => clearInterval(id);
  }, [running]);

  const start = () => { planned.current = minutes * 60; started.current = Date.now(); setLeft(planned.current); setRunning(true); };
  const stop = () => { const elapsed = Math.floor((Date.now() - started.current) / 1000); setRunning(false); setLeft(null); save(elapsed, false); };

  return (
    <div className="panel p-5 mt-6" role="timer" aria-live="off">
      <h3 className="font-semibold text-white mb-3">Meditation timer</h3>
      {!running ? (
        <div className="flex items-end gap-3 flex-wrap">
          <div><label className="label" htmlFor="mins">Minutes</label><input id="mins" type="number" min="1" max="120" className="input w-28" value={minutes} onChange={(e) => setMinutes(Math.min(120, Math.max(1, parseInt(e.target.value, 10) || 1)))} /></div>
          <button className="btn btn-primary" onClick={start}>Start</button>
          {left === 0 && <span className="text-emerald-300">Session complete.</span>}
        </div>
      ) : (
        <div className="flex items-center gap-4"><span className="text-4xl font-mono text-white" aria-label={`${fmt(left)} remaining`}>{fmt(left)}</span><button className="btn btn-ghost" onClick={stop}>End early</button></div>
      )}
      {!user && <p className="text-xs text-gray-400 mt-3">Log in to save completed sessions to your history.</p>}
    </div>
  );
};

const Detail = ({ slug }) => {
  const { data: t, loading, error, reload } = useFetch(`/meditation/${slug}`);
  useTrackView('meditation', t?._id);
  useSeo({ title: t?.name, description: t?.description, path: `/meditation/${slug}` });
  return (
    <AsyncState loading={loading} error={error} onRetry={reload}>
      {t && (
        <article className="panel p-6">
          <div className="flex justify-between gap-3 flex-wrap"><div><h2 className="text-2xl font-bold text-white">{t.name}</h2><p className="text-sm text-gray-400">{t.type} · {t.difficulty} · about {t.recommendedMinutes} min</p></div><FavoriteButton itemType="meditation" itemId={t._id} /></div>
          <p className="mt-3 text-gray-200">{t.description}</p>
          <h3 className="mt-4 font-semibold text-purple-300">Traditional background</h3><p className="text-gray-200">{t.traditionalBackground}</p>
          <h3 className="mt-4 font-semibold text-purple-300">Steps</h3><ol className="list-decimal pl-5 text-gray-200 space-y-1">{t.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
          {t.precautions?.length > 0 && <div className="mt-4 text-sm text-amber-200 bg-amber-500/10 border border-amber-500/30 rounded-lg p-3"><strong>Precautions:</strong> {t.precautions.join(' ')}</div>}
          <p className="text-xs text-gray-400 mt-3">Meditation is a contemplative practice, not medical or psychological treatment.</p>
          <Sources sources={t.sources} />
          <Timer technique={t} />
        </article>
      )}
    </AsyncState>
  );
};

export default function Meditation() {
  const { data, loading, error, reload } = useFetch('/meditation');
  const { slug } = useParams();
  const navigate = useNavigate();
  useSeo({ title: slug ? undefined : 'Meditation', description: 'Meditation techniques with traditional background, step-by-step instructions and a practice timer.' });
  const { user } = useAuth();
  const { data: hist, reload: reloadHist } = useFetch('/meditation/sessions', { limit: 5 }, { enabled: !!user });

  return (
    <div className="page">
      <h1 className="page-title">Meditation</h1>
      <p className="text-gray-300 max-w-3xl mb-6">Techniques with their traditional background and step-by-step instructions. Use the timer to practise and track your sessions.</p>
      <AsyncState loading={loading} error={error} empty={!loading && data?.length === 0} emptyText="No techniques found. Run the seed script." onRetry={reload}>
        <div className="grid md:grid-cols-[260px_1fr] gap-6">
          <div className="space-y-2" role="list">
            {data?.map((t) => <button key={t._id} role="listitem" onClick={() => { navigate(`/meditation/${t.slug}`); reloadHist(); }} aria-pressed={slug === t.slug} className={`w-full text-left panel p-3 ${slug === t.slug ? 'ring-2 ring-purple-400' : ''}`}><span className="block text-white">{t.name}</span><span className="text-xs text-gray-400">{t.difficulty} · {t.recommendedMinutes} min</span></button>)}
          </div>
          <div>
            {slug ? <Detail slug={slug} /> : <><div className="panel p-6 text-gray-300">Select a technique to begin.</div><Timer technique={null} /></>}
            {user && hist && (
              <div className="panel p-5 mt-6"><h3 className="font-semibold text-white mb-2">Your recent sessions</h3>
                <p className="text-sm text-gray-300 mb-2">{hist.totalSessions} sessions · {Math.round(hist.totalSeconds / 60)} minutes total</p>
                {hist.sessions.length === 0 ? <p className="text-gray-400 text-sm">No sessions yet.</p> : <ul className="text-sm text-gray-300 space-y-1">{hist.sessions.map((s) => <li key={s._id}>{new Date(s.createdAt).toLocaleString()} · {Math.round(s.durationSeconds / 60)} min {s.technique ? `· ${s.technique.name}` : ''} {!s.completed && '(ended early)'}</li>)}</ul>}
              </div>
            )}
          </div>
        </div>
      </AsyncState>
    </div>
  );
}
