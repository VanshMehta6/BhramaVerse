import React, { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import useSeo from '../hooks/useSeo';
import useFetch from '../hooks/useFetch';
import useTrackView from '../hooks/useTrackView';
import AsyncState from '../components/Common/AsyncState';
import Pagination from '../components/Common/Pagination';
import FavoriteButton from '../components/Content/FavoriteButton';
import Sources from '../components/Content/Sources';
import Badge from '../components/Content/Badge';

const CATEGORIES = ['', 'cosmology', 'spacetime', 'compact-objects', 'stellar', 'structure', 'dark-universe', 'speculative'];
const List = ({ title, items }) => items?.length > 0 && (<><h3 className="mt-4 font-semibold text-purple-300">{title}</h3><ul className="list-disc pl-5 text-gray-200 space-y-1">{items.map((x, i) => <li key={i}>{x}</li>)}</ul></>);

const Detail = ({ slug, onClose }) => {
  const { data: p, loading, error, reload } = useFetch(`/cosmic/${slug}`);
  useTrackView('cosmic', p?._id);
  useSeo({ title: p?.name, description: p?.overview, path: `/cosmic/${slug}`, jsonLd: p ? { '@context': 'https://schema.org', '@type': 'Article', headline: p.name, description: p.overview, url: `${(process.env.REACT_APP_SITE_URL || window.location.origin).replace(/\/$/, '')}/cosmic/${slug}`, dateModified: p.updatedAt, about: 'Astronomy and cosmology' } : undefined });
  return (
    <AsyncState loading={loading} error={error} onRetry={reload}>
      {p && (
        <article className="panel p-6 mb-6">
          <div className="flex justify-between gap-3 flex-wrap">
            <div><h2 className="text-2xl font-bold text-white">{p.name}</h2><div className="mt-1"><Badge kind={p.epistemicStatus} /></div></div>
            <div className="flex gap-2"><FavoriteButton itemType="cosmic" itemId={p._id} /><button className="btn btn-ghost" onClick={onClose}>Close</button></div>
          </div>
          <h3 className="mt-4 font-semibold text-purple-300">Overview</h3><p className="text-gray-200">{p.overview}</p>
          {p.scientificExplanation && <><h3 className="mt-4 font-semibold text-purple-300">Scientific explanation</h3><p className="text-gray-200">{p.scientificExplanation}</p></>}
          {p.howItWorks && <><h3 className="mt-4 font-semibold text-purple-300">How it works</h3><p className="text-gray-200">{p.howItWorks}</p></>}
          {p.discoveries?.length > 0 && <><h3 className="mt-4 font-semibold text-purple-300">Important discoveries</h3><ul className="text-gray-200 space-y-1">{p.discoveries.map((d, i) => <li key={i}><strong>{d.year}:</strong> {d.title}. {d.detail}</li>)}</ul></>}
          <List title="Supporting observations and evidence" items={p.evidence} />
          {p.currentUnderstanding && <><h3 className="mt-4 font-semibold text-purple-300">Current scientific understanding</h3><p className="text-gray-200">{p.currentUnderstanding}</p></>}
          <List title="Unanswered questions" items={p.unansweredQuestions} />
          {p.relatedConcepts?.length > 0 && <p className="mt-4 text-sm text-gray-300">Related: {p.relatedConcepts.map((r, i) => <span key={r._id}>{i > 0 && ', '}<Link className="text-purple-300 underline" to={`/cosmic/${r.slug}`} onClick={() => window.scrollTo(0, 0)}>{r.name}</Link></span>)}</p>}
          <p className="mt-3 text-sm"><Link className="text-purple-300 underline" to="/comparison">Explore spiritual comparisons →</Link></p>
          <Sources sources={p.sources} />
        </article>
      )}
    </AsyncState>
  );
};

export default function Cosmic() {
  const { slug: open } = useParams();
  const navigate = useNavigate();
  useSeo({ title: open ? undefined : 'Cosmic Science Explorer', description: 'Black holes, space-time, dark energy and more, each labelled as established, theoretical or speculative.' });
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const { data, meta, loading, error, reload } = useFetch('/cosmic', { q: q || undefined, category: category || undefined, epistemicStatus: status || undefined, page, limit: 12 });

  return (
    <div className="page">
      <h1 className="page-title">Cosmic Science Explorer</h1>
      <p className="text-gray-300 max-w-3xl mb-6">Each topic is labelled by how well established it is: <Badge kind="established" />, <Badge kind="theoretical" /> or <Badge kind="speculative" />.</p>
      <div className="grid sm:grid-cols-3 gap-3 mb-6">
        <div><label className="label" htmlFor="cq">Search</label><input id="cq" className="input" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="e.g. black hole" /></div>
        <div><label className="label" htmlFor="cc">Category</label><select id="cc" className="input" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>{CATEGORIES.map((c) => <option key={c} value={c}>{c || 'All categories'}</option>)}</select></div>
        <div><label className="label" htmlFor="cs">Status</label><select id="cs" className="input" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All</option><option value="established">Established</option><option value="theoretical">Theoretical</option><option value="speculative">Speculative</option></select></div>
      </div>
      {open && <Detail slug={open} onClose={() => navigate('/cosmic')} />}
      <AsyncState loading={loading} error={error} empty={!loading && data?.length === 0} emptyText="No topics match your filters." onRetry={reload}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.map((p) => (
            <button key={p._id} onClick={() => { navigate(`/cosmic/${p.slug}`); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="panel p-5 text-left hover:border-purple-400/60 transition">
              <h3 className="text-lg font-semibold text-white">{p.name}</h3>
              <div className="my-2"><Badge kind={p.epistemicStatus} /></div>
              <p className="text-sm text-gray-300 line-clamp-3">{p.overview}</p>
            </button>
          ))}
        </div>
        <Pagination meta={meta} onPage={setPage} />
      </AsyncState>
    </div>
  );
}
