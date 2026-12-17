import React from 'react';
import LoadingSpinner from './LoadingSpinner';

// Renders loading / error (with retry) / empty states, otherwise children.
export default function AsyncState({ loading, error, empty, emptyText = 'Nothing here yet.', onRetry, children }) {
  if (loading) return <div className="py-16 flex justify-center" role="status" aria-live="polite"><LoadingSpinner /></div>;
  if (error) {
    return (
      <div className="panel p-8 text-center" role="alert">
        <p className="text-red-300 mb-4">{error}</p>
        {onRetry && <button className="btn btn-primary" onClick={onRetry}>Try again</button>}
      </div>
    );
  }
  if (empty) return <div className="panel p-8 text-center text-gray-400">{emptyText}</div>;
  return <>{children}</>;
}
