import React, { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import useSeo from '../hooks/useSeo';
import useFetch from '../hooks/useFetch';
import useTrackView from '../hooks/useTrackView';
import AsyncState from '../components/Common/AsyncState';
import Pagination from '../components/Common/Pagination';
import FavoriteButton from '../components/Content/FavoriteButton';
import Sources from '../components/Content/Sources';

const CATS = { '': 'All', scripture: 'Scriptures', 'core-concept': 'Core concepts', philosophy: 'Philosophy', practice: 'Practice' };

const Detail = ({ slug, onClose, onOpen }) => {
  const { data: c, loading, error, reload } = useFetch(`/spiritual/${slug}`);
  useTrackView('spiritual', c?._id);
  useSeo({ title: c ? `${c.name}${c.sanskritName ? ` (${c.sanskritName})` : ''}` : undefined, description: c?.simpleExplanation, path: `/spiritual/${slug}`, jsonLd: c ? { '@context': 'https://schema.org', '@type': 'Article', headline: c.name, description: c.simpleExplanation, url: `${(process.env.REACT_APP_SITE_URL || window.location.origin).replace(/\/$/, '')}/spiritual/${slug}`, dateModified: c.updatedAt, about: 'Hindu philosophy' } : undefined });
  return (
    <AsyncState loading={loading} error={error} onRetry={reload}>
      {c && (
        <article className="panel p-6 mb-6">
          <div className="flex justify-between gap-3 flex-wrap">
            <div><h2 className="text-2xl font-bold text-white">{c.name}</h2><p className="text-purple-300">{c.sanskritName} {c.devanagari && <span lang="sa">· {c.devanagari}</span>}</p></div>
            <div className="flex gap-2"><FavoriteButton itemType="spiritual" itemId={c._id} /><button className="btn btn-ghost" onClick={onClose}>Close</button></div>
          </div>
          <p className="mt-4 text-gray-100 font-medium">{c.simpleExplanation}</p>
          <h3 className="mt-4 font-semibold text-purple-300">Detailed explanation</h3><p className="text-gray-200">{c.detailedExplanation}</p>
          {c.interpretations?.length > 0 && <><h3 className="mt-4 font-semibold text-purple-300">Different interpretations</h3><ul className="space-y-1 text-gray-200">{c.interpretations.map((i) => <li key={i.school}><strong>{i.school}:</strong> {i.summary}</li>)}</ul></>}
          {c.textualReferences?.length > 0 && <><h3 className="mt-4 font-semibold text-purple-300">Textual references <span className="text-xs text-gray-400 font-normal">(locators with paraphrased notes, not quotations)</span></h3><ul className="space-y-1 text-gray-200">{c.textualReferences.map((r, i) => <li key={i}><strong>{r.work} {r.locator}.</strong> {r.note}</li>)}</ul></>}
          {c.relatedConcepts?.length > 0 && <p className="mt-4 text-sm text-gray-300">Related: {c.relatedConcepts.map((r, i) => <span key={r._id}>{i > 0 && ', '}<button className="text-purple-300 underline" onClick={() => onOpen(r.slug)}>{r.name}</button></span>)}</p>}
          <p className="mt-3 text-sm"><Link className="text-purple-300 underline" to="/comparison">Explore cosmic comparisons →</Link></p>
          <Sources sources={c.sources} />
        </article>
      )}
    </AsyncState>
  );
};

export default function Spiritual() {
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const { slug: open } = useParams();
  const navigate = useNavigate();
  useSeo({ title: open ? undefined : 'Hindu Knowledge Library', description: 'Vedas, Upanishads, the Gītā and core concepts such as Ātman, Brahman, Karma and Dharma, with different schools of interpretation.' });
  const { data, meta, loading, error, reload } = useFetch('/spiritual', { q: q || undefined, category: category || undefined, page, limit: 12 });
  const show = (s) => { navigate(`/spiritual/${s}`); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  return (
    <div className="page">
      <h1 className="page-title">Hindu Knowledge Library</h1>
      <p className="text-gray-300 max-w-3xl mb-6">Scriptures and concepts, with the main interpretations of different schools shown side by side rather than as one agreed view.</p>
      <div className="flex flex-wrap gap-3 items-end mb-4">
        <div className="flex-1 min-w-[200px]"><label className="label" htmlFor="sq">Search</label><input id="sq" className="input" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="e.g. karma, Atman" /></div>
        <div className="flex gap-2 flex-wrap" role="group" aria-label="Category">
          {Object.entries(CATS).map(([k, v]) => <button key={k} aria-pressed={category === k} onClick={() => { setCategory(k); setPage(1); }} className={`btn ${category === k ? 'btn-primary' : 'btn-ghost'}`}>{v}</button>)}
        </div>
      </div>
      {open && <Detail slug={open} onClose={() => navigate('/spiritual')} onOpen={show} />}
      <AsyncState loading={loading} error={error} empty={!loading && data?.length === 0} emptyText="No entries match your search." onRetry={reload}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.map((c) => (
            <button key={c._id} onClick={() => show(c.slug)} className="panel p-5 text-left hover:border-purple-400/60 transition">
              <h3 className="text-lg font-semibold text-white">{c.name}</h3>
              <p className="text-sm text-purple-300">{c.sanskritName}</p>
              <p className="mt-2 text-sm text-gray-300 line-clamp-3">{c.simpleExplanation}</p>
            </button>
          ))}
        </div>
        <Pagination meta={meta} onPage={setPage} />
      </AsyncState>
    </div>
  );
}
