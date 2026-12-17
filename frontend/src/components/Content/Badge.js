import React from 'react';

const STYLES = {
  'established-science': 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  established: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  'traditional-interpretation': 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  'symbolic-comparison': 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  theoretical: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  'well-supported-model': 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  inferred: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  speculative: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};
const LABELS = {
  'established-science': 'Established science', established: 'Established', 'traditional-interpretation': 'Traditional interpretation',
  'symbolic-comparison': 'Symbolic comparison', theoretical: 'Theoretical model', 'well-supported-model': 'Well-supported model',
  inferred: 'Inferred', speculative: 'Speculative',
};

export default function Badge({ kind, children }) {
  return <span className={`inline-block text-xs px-2 py-0.5 rounded-full border ${STYLES[kind] || 'bg-gray-500/15 text-gray-300 border-gray-500/30'}`}>{children || LABELS[kind] || kind}</span>;
}
