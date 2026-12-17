import { useEffect } from 'react';

const SITE = 'BrahmaVerse';
const setMeta = (attr, key, content) => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute('content', content);
};

// Client-side SEO: title, description, canonical, Open Graph / Twitter tags and optional JSON-LD.
// Note: crawlers that do not execute JavaScript (e.g. many social-preview bots) see only the static tags in index.html.
export default function useSeo({ title, description, path, jsonLd }) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE}` : `${SITE}: Hindu philosophy and cosmic science`;
    document.title = fullTitle;
    const desc = (description || 'Explore Hindu philosophy and modern cosmology, with carefully explained comparisons, sources and reflection tools.').slice(0, 160);
    const siteOrigin = (process.env.REACT_APP_SITE_URL || window.location.origin).replace(/\/$/, '');
    const url = `${siteOrigin}${path ?? window.location.pathname}`;
    setMeta('name', 'description', desc);
    const privateRoute = /^\/(login|register|account|dashboard|admin|reflection|reset-password|verify-email|forgot-password)(\/|$)/.test(window.location.pathname);
    setMeta('name', 'robots', privateRoute ? 'noindex, nofollow' : 'index, follow');
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', desc);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:type', 'article');
    setMeta('name', 'twitter:card', 'summary');
    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link); }
    link.href = url;
    let script = document.getElementById('jsonld');
    if (jsonLd) {
      if (!script) { script = document.createElement('script'); script.id = 'jsonld'; script.type = 'application/ld+json'; document.head.appendChild(script); }
      script.textContent = JSON.stringify(jsonLd);
    } else if (script) script.remove();
    return () => { const s = document.getElementById('jsonld'); if (s) s.remove(); };
  }, [title, description, path, jsonLd]);
}
