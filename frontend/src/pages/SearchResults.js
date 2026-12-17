import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import AsyncState from '../components/Common/AsyncState';
import Pagination from '../components/Common/Pagination';
import { get } from '../services/api';

const CATS = { all: 'All', chakras: 'Chakras', spiritual: 'Spiritual', cosmic: 'Cosmic', comparisons: 'Comparisons', meditation: 'Meditation' };

export default function SearchResults() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);
  useEffect(() => { setPage(1); }, [q, category]);
  const [text, setText] = useState(q);
  const [sugg, setSugg] = useState([]);
  useEffect(() => { setText(q); }, [q]);
  useEffect(() => {
    if (text.trim().length < 2 || text === q) { setSugg([]); return undefined; }
    const t = setTimeout(() => get('/search/suggestions', { q: text }).then(({ data: d }) => setSugg(d)).catch(() => setSugg([])), 250);
    return () => clearTimeout(t);
  }, [text, q]);
  const { data, meta, loading, error, reload } = useFetch('/search', { q, category, page, limit: 10 }, { enabled: q.trim().length >= 2 });

  return (
    <div className="page max-w-4xl">
      <h1 className="page-title">Search</h1>
      <form onSubmit={(e) => { e.preventDefault(); setSugg([]); setParams({ q: text }); }} className="flex gap-2 mb-4 relative" role="search">
        <div className="flex-1 relative">
          <input name="q" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" className="input" aria-label="Search BrahmaVerse" placeholder="Search chakras, concepts, phenomena, techniques…" />
          {sugg.length > 0 && <ul className="absolute z-20 left-0 right-0 mt-1 panel bg-[#120a2a] p-1" role="listbox" aria-label="Suggestions">{sugg.map((x) => <li key={x.type + x.slug} role="option"><button type="button" className="w-full text-left px-3 py-2 text-sm text-gray-100 hover:bg-white/10 rounded" onClick={() => { setText(x.title); setSugg([]); setParams({ q: x.title }); }}>{x.title} <span className="text-xs text-purple-300">{x.type}</span></button></li>)}</ul>}
        </div>
        <button className="btn btn-primary">Search</button>
      </form>
      <div className="flex gap-2 flex-wrap mb-4" role="group" aria-label="Filter by category">
        {Object.entries(CATS).map(([k, v]) => <button key={k} aria-pressed={category === k} onClick={() => setCategory(k)} className={`btn ${category === k ? 'btn-primary' : 'btn-ghost'}`}>{v}{meta?.counts && k !== 'all' ? ` (${meta.counts[k] ?? 0})` : ''}</button>)}
      </div>
      {q.trim().length < 2 ? <div className="panel p-6 text-gray-300">Type at least two characters to search.</div> : (
        <AsyncState loading={loading} error={error} empty={!loading && data?.length === 0} emptyText={`No results for “${q}”. Try a different word or remove the category filter.`} onRetry={reload}>
          <p className="text-sm text-gray-400 mb-2">{meta?.total} result{meta?.total === 1 ? '' : 's'}</p>
          <ul className="space-y-2">{data?.map((r) => <li key={r.type + r.id}><Link to={`${r.path}/${r.slug}`} className="panel p-4 block hover:border-purple-400/60"><span className="text-xs uppercase text-purple-300">{CATS[r.type]}</span><span className="block text-white font-medium">{r.title}</span>{r.subtitle && <span className="block text-sm text-gray-400 line-clamp-2">{r.subtitle}</span>}</Link></li>)}</ul>
          <Pagination meta={meta} onPage={setPage} />
        </AsyncState>
      )}
    </div>
  );
}
