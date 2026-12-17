import React, { useEffect } from 'react';

export default function ConfirmDialog({ open, title = 'Are you sure?', message, confirmText = 'Delete', onConfirm, onCancel }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="panel p-6 max-w-sm w-full">
        <h3 id="confirm-title" className="text-lg font-semibold text-white mb-2">{title}</h3>
        {message && <p className="text-gray-300 mb-6">{message}</p>}
        <div className="flex justify-end gap-3">
          <button className="btn btn-ghost" onClick={onCancel} autoFocus>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm}>{confirmText}</button>
        </div>
      </div>
    </div>
  );
}
