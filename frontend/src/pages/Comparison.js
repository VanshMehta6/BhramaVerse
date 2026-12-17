import React, { useState, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useFetch from '../hooks/useFetch';
import useSeo from '../hooks/useSeo';
import useTrackView from '../hooks/useTrackView';
import AsyncState from '../components/Common/AsyncState';
import Sources from '../components/Content/Sources';
import Badge from '../components/Content/Badge';
import FavoriteButton from '../components/Content/FavoriteButton';

const Result = ({ slug, list }) => {
  const navigate = useNavigate();
  const { data: c, loading, error, reload } = useFetch(`/comparisons/${slug}`);
  useTrackView('comparison', c?._id);
  useSeo({ title: c?.title, description: c ? `${c.title}: a symbolic comparison of ${c.spiritualConcept?.name} and ${c.cosmicPhenomenon?.name}, with its limits and sources.` : undefined, path: `/comparison/${slug}` });
  const related = c ? list.filter((x) => x._id !== c._id && (x.spiritualConcept._id === c.spiritualConcept?._id || x.cosmicPhenomenon._id === c.cosmicPhenomenon?._id)) : [];
  const copy = async () => { try { await navigator.clipboard.writeText(`${window.location.origin}/comparison/${slug}`); toast.success('Link copied'); } catch (e) { toast.error('Could not copy the link'); } };

  return (
    <AsyncState loading={loading} error={error} onRetry={reload}>
      {c && (
        <article className="panel p-6 mt-6">
          <div className="flex justify-between gap-3 flex-wrap"><h2 className="text-2xl font-bold text-white">{c.title}</h2><div className="flex gap-2"><button className="btn btn-ghost" onClick={copy}>Copy link</button><FavoriteButton itemType="comparison" itemId={c._id} /></div></div>
          <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 mt-3">This is a symbolic or philosophical analogy. It does not mean that science supports a spiritual claim, or that the two are physically equivalent.</p>
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <section className="bg-black/20 rounded-lg p-4"><h3 className="font-semibold text-amber-300">Philosophical tradition: {c.spiritualConcept?.name}</h3><p className="text-gray-200 mt-1">{c.spiritualSummary}</p><Link className="text-sm text-purple-300 underline" to={`/spiritual/${c.spiritualConcept?.slug}`}>Read the full entry</Link></section>
            <section className="bg-black/20 rounded-lg p-4"><h3 className="font-semibold text-sky-300">Scientific knowledge: {c.cosmicPhenomenon?.name}</h3><p className="text-gray-200 mt-1">{c.scientificSummary}</p><Link className="text-sm text-purple-300 underline" to={`/cosmic/${c.cosmicPhenomenon?.slug}`}>Read the full entry</Link></section>
          </div>
          <h3 className="mt-5 font-semibold text-purple-300">Symbolic analogy: possible similarities</h3>
          <ul className="list-disc pl-5 text-gray-200 space-y-1">{c.symbolicSimilarities.map((s, i) => <li key={i}>{s}</li>)}</ul>
          <h3 className="mt-4 font-semibold text-purple-300">Important differences</h3>
          <ul className="list-disc pl-5 text-gray-200 space-y-1">{c.importantDifferences.map((s, i) => <li key={i}>{s}</li>)}</ul>
          <h3 className="mt-4 font-semibold text-rose-300">Limitations: where the comparison stops being valid</h3>
          <p className="text-gray-200">{c.validityLimits}</p>
          {c.claims?.length > 0 && <><h3 className="mt-4 font-semibold text-purple-300">What kind of claim is each statement?</h3>
            <ul className="space-y-2">{c.claims.map((cl, i) => <li key={i} className="flex gap-2 items-start text-gray-200"><span className="shrink-0 mt-0.5"><Badge kind={cl.type} /></span><span>{cl.statement}</span></li>)}</ul></>}
          <Sources sources={c.sources} />
          {related.length > 0 && <section className="mt-6"><h3 className="font-semibold text-purple-300 mb-2">Related comparisons</h3><div className="flex gap-2 flex-wrap">{related.map((r) => <button key={r._id} className="btn btn-ghost" onClick={() => { navigate(`/comparison/${r.slug}`); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{r.title}</button>)}</div></section>}
        </article>
      )}
    </AsyncState>
  );
};

export default function Comparison() {
  const { slug } = useParams();
  const navigate = useNavigate();
  useSeo({ title: slug ? undefined : 'Cosmic–Spiritual Comparison Engine', description: 'Compare Hindu philosophical concepts with cosmic phenomena as symbolic analogies, with explicit limits and sources.' });
  const { data: raw, loading, error, reload } = useFetch('/comparisons', { limit: 100 });
  const list = useMemo(() => (raw || []).filter((c) => c.spiritualConcept && c.cosmicPhenomenon), [raw]); // skip records whose references were removed
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [sp, setSp] = useState('');
  const [co, setCo] = useState('');
  const cats = useMemo(() => [...new Set(list.map((c) => c.cosmicPhenomenon.category))].sort(), [list]);
  const filtered = list.filter((c) => (!cat || c.cosmicPhenomenon.category === cat) && (!q || `${c.title} ${c.spiritualConcept.name} ${c.cosmicPhenomenon.name}`.toLowerCase().includes(q.toLowerCase())));
  const spiritual = [...new Map(filtered.map((c) => [c.spiritualConcept._id, c.spiritualConcept])).values()];
  const cosmic = [...new Map(filtered.map((c) => [c.cosmicPhenomenon._id, c.cosmicPhenomenon])).values()];
  const pairMatch = list.find((c) => c.spiritualConcept._id === sp && c.cosmicPhenomenon._id === co);

  const pick = (nextSp, nextCo) => {
    setSp(nextSp); setCo(nextCo);
    const m = list.find((c) => c.spiritualConcept._id === nextSp && c.cosmicPhenomenon._id === nextCo);
    if (m) navigate(`/comparison/${m.slug}`);
  };

  return (
    <div className="page">
      <h1 className="page-title">Cosmic–Spiritual Comparison</h1>
      <p className="text-gray-300 max-w-3xl mb-6">Choose a philosophical concept and a scientific phenomenon. Each comparison separates what science supports, what the tradition teaches, what the analogy is, and where it stops working.</p>
      <AsyncState loading={loading} error={error} empty={!loading && list.length === 0} emptyText="No comparisons have been published yet." onRetry={reload}>
        <div className="grid sm:grid-cols-4 gap-3">
          <div><label className="label" htmlFor="cq">Search</label><input id="cq" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. karma" /></div>
          <div><label className="label" htmlFor="ccat">Science category</label><select id="ccat" className="input" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All</option>{cats.map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
          <div><label className="label" htmlFor="sp">Spiritual concept</label><select id="sp" className="input" value={sp} onChange={(e) => pick(e.target.value, co)}><option value="">Select…</option>{spiritual.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}</select></div>
          <div><label className="label" htmlFor="co">Cosmic phenomenon</label><select id="co" className="input" value={co} onChange={(e) => pick(sp, e.target.value)}><option value="">Select…</option>{cosmic.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}</select></div>
        </div>
        {sp && co && !pairMatch && <div className="panel p-5 mt-5 text-gray-300">There is no curated comparison for this pair. Not every pairing has a defensible analogy; choose one from the list below.</div>}
        {slug && <Result key={slug} slug={slug} list={list} />}
        {!slug && (
          <section className="mt-8"><h2 className="text-lg font-semibold text-white mb-3">Available comparisons ({filtered.length})</h2>
            {filtered.length === 0 ? <div className="panel p-5 text-gray-300">No comparisons match your search or filter.</div> : <div className="grid sm:grid-cols-2 gap-3">{filtered.map((c) => <Link key={c._id} to={`/comparison/${c.slug}`} className="panel p-4 hover:border-purple-400/60"><span className="text-white">{c.title}</span><span className="block text-xs text-gray-400 mt-1">{c.spiritualConcept.name} ↔ {c.cosmicPhenomenon.name}</span></Link>)}</div>}
          </section>
        )}
        {slug && <p className="mt-6"><Link className="text-purple-300 underline" to="/comparison">← All comparisons</Link></p>}
      </AsyncState>
    </div>
  );
}
