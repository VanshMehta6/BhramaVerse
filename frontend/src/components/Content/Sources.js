import React from 'react';

export default function Sources({ sources }) {
  if (!sources || !sources.length) return null;
  return (
    <section className="mt-6" aria-label="Sources">
      <h4 className="text-sm font-semibold text-purple-300 mb-2">Sources and references</h4>
      <ul className="space-y-1 text-sm text-gray-400">
        {sources.map((s) => (
          <li key={s._id}>
            {s.authors && <span>{s.authors}. </span>}
            {s.url ? <a className="underline hover:text-purple-300" href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a> : <em>{s.title}</em>}
            {s.publisher && <span>, {s.publisher}</span>}{s.year && <span> ({s.year})</span>}{s.details && <span>, {s.details}</span>}.<span className="ml-2 text-xs " title="Bibliographic metadata and claim-level editorial review are tracked separately">{s.bibliographicVerification === 'verified' ? '[bibliography checked]' : '[bibliography needs review]'} {s.verification === 'verified' ? '[claims reviewed]' : '[claims need review]'}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
