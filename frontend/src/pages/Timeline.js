import React, { useState } from 'react';
import useFetch from '../hooks/useFetch';
import AsyncState from '../components/Common/AsyncState';
import Sources from '../components/Content/Sources';
import Badge from '../components/Content/Badge';

export default function Timeline() {
  const { data, loading, error, reload } = useFetch('/timeline', { limit: 50 });
  const [slug, setSlug] = useState(null);
  const { data: ev, loading: l2, error: e2, reload: r2 } = useFetch(slug ? `/timeline/${slug}` : null, null, { enabled: !!slug });

  return (
    <div className="page">
      <h1 className="page-title">Universe Timeline</h1>
      <p className="text-gray-300 max-w-3xl mb-6">Major stages in cosmic history. Dates are current scientific estimates; approximate values are marked with “~”.</p>
      <AsyncState loading={loading} error={error} empty={!loading && data?.length === 0} emptyText="No timeline events found. Run the seed script." onRetry={reload}>
        <div className="grid md:grid-cols-[320px_1fr] gap-6">
          <ol className="relative border-l border-purple-500/40 ml-3 space-y-3" aria-label="Timeline events">
            {data?.map((e) => (
              <li key={e._id} className="ml-5">
                <span className={`absolute -left-[7px] w-3.5 h-3.5 rounded-full mt-2 ${slug === e.slug ? 'bg-purple-400 ring-4 ring-purple-500/30' : 'bg-purple-700'}`} aria-hidden="true" />
                <button onClick={() => setSlug(e.slug)} aria-pressed={slug === e.slug} className={`w-full text-left rounded-lg px-3 py-2 ${slug === e.slug ? 'bg-white/10' : 'hover:bg-white/5'}`}>
                  <span className="block text-white font-medium">{e.title}</span><span className="block text-xs text-gray-400">{e.timeLabel}</span>
                </button>
              </li>
            ))}
          </ol>
          <div>
            {!slug && <div className="panel p-6 text-gray-300">Select an event to read the explanation, the evidence behind it, and references.</div>}
            {slug && <AsyncState loading={l2} error={e2} onRetry={r2}>{ev && (
              <article className="panel p-6" aria-live="polite">
                <h2 className="text-2xl font-bold text-white">{ev.title}</h2>
                <p className="text-purple-300">{ev.timeLabel}</p>
                <div className="my-2"><Badge kind={ev.status} /> {ev.isApproximate && <span className="text-xs text-gray-400 ml-2">approximate estimate</span>}</div>
                <p className="text-gray-200">{ev.description}</p>
                {ev.evidence && <><h3 className="mt-4 font-semibold text-purple-300">Evidence</h3><p className="text-gray-200">{ev.evidence}</p></>}
                <Sources sources={ev.sources} />
              </article>
            )}</AsyncState>}
          </div>
        </div>
      </AsyncState>
    </div>
  );
}
