import React from 'react';

export default function Pagination({ meta, onPage }) {
  if (!meta || meta.pages <= 1) return null;
  return (
    <nav className="flex items-center justify-center gap-3 mt-6" aria-label="Pagination">
      <button className="btn btn-ghost" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>Previous</button>
      <span className="text-sm text-gray-300">Page {meta.page} of {meta.pages}</span>
      <button className="btn btn-ghost" disabled={meta.page >= meta.pages} onClick={() => onPage(meta.page + 1)}>Next</button>
    </nav>
  );
}
