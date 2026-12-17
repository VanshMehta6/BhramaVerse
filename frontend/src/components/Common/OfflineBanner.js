import React, { useState, useEffect } from 'react';

// Shown when the browser reports it is offline; pages already show retry buttons for failed requests.
export default function OfflineBanner() {
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true); const off = () => setOnline(false);
    window.addEventListener('online', on); window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  if (online) return null;
  return <div role="alert" className="fixed top-16 inset-x-0 z-[60] bg-amber-600 text-white text-center text-sm py-2">You appear to be offline. Some content may not load until your connection returns.</div>;
}
