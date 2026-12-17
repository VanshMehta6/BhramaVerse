import React from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import useSeo from '../hooks/useSeo';
import useFetch from '../hooks/useFetch';
import useTrackView from '../hooks/useTrackView';
import AsyncState from '../components/Common/AsyncState';
import FavoriteButton from '../components/Content/FavoriteButton';
import Sources from '../components/Content/Sources';

const Detail = ({ slug }) => {
  const { data: c, loading, error, reload } = useFetch(`/chakras/${slug}`);
  useTrackView('chakra', c?._id);
  useSeo({ title: c ? `${c.englishName} (${c.sanskritName})` : 'Chakras', description: c?.description, path: `/chakras/${slug}` });

  if (error) return <AsyncState error={error} onRetry={reload} />;
  if (!c && loading) return <div className="min-h-[600px] flex items-center justify-center"><AsyncState loading={true} /></div>;

  return (
    // The transition classes here handle the smooth fade
    <article className={`panel p-6 transition-all duration-300 ease-in-out ${loading ? 'opacity-40 scale-[0.99]' : 'opacity-100 scale-100'}`} aria-live="polite">
      {c && (
        <>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-white">{c.englishName} <span className="text-purple-300 font-normal">· {c.sanskritName}</span></h2>
              <p className="text-sm text-gray-400">Chakra {c.number} of 7</p>
            </div>
            <FavoriteButton itemType="chakra" itemId={c._id} />
          </div>
          <p className="mt-4 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">{c.disclaimer}</p>
          <dl className="grid sm:grid-cols-2 gap-3 mt-4 text-sm">
            {[['Element', c.element], ['Traditional location', c.location], ['Seed mantra', c.mantra], ['Modern colour', c.color]].map(([k, v]) => v && (
              <div key={k} className="bg-black/20 rounded-lg p-3"><dt className="text-gray-400">{k}</dt><dd className="text-white">{v}</dd></div>
            ))}
          </dl>
          {c.colorNote && <p className="text-xs text-gray-400 mt-2">{c.colorNote}</p>}
          <h3 className="mt-5 font-semibold text-purple-300">Description</h3><p className="text-gray-200">{c.description}</p>
          {c.symbolism && <><h3 className="mt-4 font-semibold text-purple-300">Traditional symbolism</h3><p className="text-gray-200">{c.symbolism}</p></>}
          {c.interpretation && <><h3 className="mt-4 font-semibold text-purple-300">Interpretation</h3><p className="text-gray-200">{c.interpretation}</p></>}
          {c.practices?.length > 0 && <><h3 className="mt-4 font-semibold text-purple-300">Traditional practice</h3>{c.practices.map((p) => <p key={p.title} className="text-gray-200"><strong>{p.title}.</strong> {p.description}</p>)}</>}
          {c.relatedConcepts?.length > 0 && (
            <p className="mt-4 text-sm text-gray-300">Related concepts: {c.relatedConcepts.map((r, i) => <span key={r._id}>{i > 0 && ', '}<Link className="text-purple-300 underline" to={`/spiritual/${r.slug}`}>{r.name}</Link></span>)}</p>
          )}
          <Sources sources={c.sources} />
        </>
      )}
    </article>
  );
};

export default function Chakras() {
  const { data, loading, error, reload } = useFetch('/chakras');
  const { slug: param } = useParams();
  const navigate = useNavigate();
  const slug = param || data?.[0]?.slug;
  useSeo({ title: param ? undefined : 'Chakra Explorer', description: 'The seven chakras as described in Haṭha-yoga and Tantric traditions, presented as symbolic maps with sources.' });
  
  const ordered = Array.isArray(data) ? [...data].sort((a, b) => b.number - a.number) : []; 

  return (
    <div className="page">
      <h1 className="page-title">Chakra Explorer</h1>
      <p className="text-gray-300 max-w-3xl mb-6">The seven chakras as described in Haṭha-yoga and Tantric traditions. These are symbolic, meditative maps, not medically established anatomy.</p>
      
      <AsyncState loading={loading} error={error} empty={!loading && ordered.length === 0} emptyText="No chakra content found." onRetry={reload}>
        <div className="grid md:grid-cols-[220px_1fr] gap-6">
          <nav aria-label="Select a chakra" className="flex md:flex-col items-center gap-3 justify-center">
            {ordered.map((c) => (
              <button key={c._id} onClick={() => navigate(`/chakras/${c.slug}`)} aria-pressed={slug === c.slug} aria-label={`${c.englishName}, ${c.sanskritName}`}
                className={`flex items-center gap-3 md:w-full rounded-full md:rounded-xl p-2 transition ${slug === c.slug ? 'bg-white/10 ring-2 ring-purple-400' : 'hover:bg-white/5'}`}>
                <span className="w-9 h-9 rounded-full shrink-0" style={{ background: c.colorCode, boxShadow: slug === c.slug ? `0 0 18px ${c.colorCode}` : 'none' }} />
                <span className="hidden md:block text-left text-sm text-gray-200">{c.number}. {c.sanskritName}</span>
              </button>
            ))}
          </nav>
          {slug && <Detail slug={slug} />}
        </div>
      </AsyncState>
    </div>
  );
}