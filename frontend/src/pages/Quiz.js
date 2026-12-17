import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import useFetch from '../hooks/useFetch';
import AsyncState from '../components/Common/AsyncState';
import Pagination from '../components/Common/Pagination';
import { useAuth } from '../context/AuthContext';
import { get, post, errorMessage } from '../services/api';

export default function Quiz() {
  const { user } = useAuth();
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [questions, setQuestions] = useState(null);
  const [answers, setAnswers] = useState({});
  const [idx, setIdx] = useState(0);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [hPage, setHPage] = useState(1);
  const hist = useFetch('/quiz/history', { page: hPage, limit: 5 }, { enabled: !!user });

  const start = async () => {
    setBusy(true);
    try {
      const { data } = await get('/quiz/questions', { category: category || undefined, difficulty: difficulty || undefined, limit: 10 });
      if (!data.length) { toast.error('No questions match these options'); setBusy(false); return; }
      setQuestions(data); setAnswers({}); setIdx(0); setResult(null);
    } catch (e) { toast.error(errorMessage(e)); }
    setBusy(false);
  };

  const submit = async () => {
    setBusy(true);
    try {
      const data = await post('/quiz/submit', { answers: questions.map((q) => ({ questionId: q._id, selectedIndex: answers[q._id] })) });
      setResult(data); hist.reload();
    } catch (e) { toast.error(errorMessage(e)); }
    setBusy(false);
  };

  const q = questions?.[idx];
  const allAnswered = questions && questions.every((x) => answers[x._id] !== undefined);

  return (
    <div className="page max-w-3xl">
      <h1 className="page-title">Quiz</h1>
      <p className="text-gray-300 mb-6">Questions come from the database and are graded on the server.</p>
      {!user && <div className="panel p-6 text-gray-200">Please <Link className="text-purple-300 underline" to="/login" state={{ from: '/quiz' }}>log in</Link> to take quizzes and track your progress.</div>}
      {user && !questions && (
        <div className="panel p-5 grid sm:grid-cols-3 gap-3 items-end">
          <div><label className="label" htmlFor="qc">Category</label><select id="qc" className="input" value={category} onChange={(e) => setCategory(e.target.value)}><option value="">Mixed</option><option value="spiritual">Spiritual knowledge</option><option value="cosmic">Cosmic science</option><option value="comparison">Comparisons</option></select></div>
          <div><label className="label" htmlFor="qd">Difficulty</label><select id="qd" className="input" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}><option value="">Any</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></div>
          <button className="btn btn-primary" onClick={start} disabled={busy}>{busy ? 'Loading…' : 'Start quiz'}</button>
        </div>
      )}
      {user && q && !result && (
        <div className="panel p-6">
          <p className="text-sm text-gray-400 mb-2">Question {idx + 1} of {questions.length} · {q.category} · {q.difficulty}</p>
          <h2 className="text-xl text-white mb-4">{q.question}</h2>
          <div className="space-y-2" role="radiogroup" aria-label="Answer options">
            {q.options.map((o, i) => <button key={i} role="radio" aria-checked={answers[q._id] === i} onClick={() => setAnswers({ ...answers, [q._id]: i })} className={`w-full text-left px-4 py-3 rounded-lg border ${answers[q._id] === i ? 'border-purple-400 bg-purple-500/20' : 'border-purple-500/20 hover:bg-white/5'} text-gray-100`}>{o}</button>)}
          </div>
          <div className="flex justify-between mt-5">
            <button className="btn btn-ghost" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>Previous</button>
            {idx < questions.length - 1 ? <button className="btn btn-primary" onClick={() => setIdx(idx + 1)}>Next</button> : <button className="btn btn-primary" disabled={!allAnswered || busy} onClick={submit}>{busy ? 'Submitting…' : 'Submit'}</button>}
          </div>
          {idx === questions.length - 1 && !allAnswered && <p className="text-xs text-amber-300 mt-2">Answer every question to submit.</p>}
        </div>
      )}
      {result && (
        <div className="panel p-6" aria-live="polite">
          <h2 className="text-2xl font-bold text-white">Score: {result.score}/{result.total} ({result.percentage}%)</h2>
          <ol className="mt-4 space-y-4">{questions.map((qq, i) => { const r = result.results.find((x) => x.questionId === qq._id); return (
            <li key={qq._id} className="bg-black/20 rounded-lg p-4"><p className="text-white">{i + 1}. {qq.question}</p>
              <p className={r.correct ? 'text-emerald-300' : 'text-red-300'}>{r.correct ? 'Correct' : `Incorrect. You chose: ${qq.options[r.selectedIndex]}`}</p>
              {!r.correct && <p className="text-gray-200">Correct answer: {qq.options[r.correctIndex]}</p>}
              <p className="text-sm text-gray-400 mt-1">{r.explanation}</p></li>); })}</ol>
          <button className="btn btn-primary mt-5" onClick={() => { setQuestions(null); setResult(null); }}>New quiz</button>
        </div>
      )}
      {user && (
        <section className="mt-8"><h2 className="text-lg font-semibold text-white mb-3">Your quiz history</h2>
          <AsyncState loading={hist.loading} error={hist.error} empty={!hist.loading && hist.data?.length === 0} emptyText="No attempts yet." onRetry={hist.reload}>
            <ul className="space-y-2">{hist.data?.map((a) => <li key={a._id} className="panel p-3 text-sm text-gray-200 flex justify-between"><span>{new Date(a.createdAt).toLocaleString()} · {a.category} · {a.difficulty}</span><span>{a.score}/{a.total} ({a.percentage}%)</span></li>)}</ul>
            <Pagination meta={hist.meta} onPage={setHPage} />
          </AsyncState></section>
      )}
    </div>
  );
}
