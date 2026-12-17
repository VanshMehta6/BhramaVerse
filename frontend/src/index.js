import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './styles/index.css';
import App from './App';

const rootElement = document.getElementById('root');
const application = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// react-snap writes pre-rendered HTML into #root. Hydrate that markup instead
// of replacing it; use createRoot for ordinary client-only development routes.
if (rootElement.hasChildNodes()) {
  hydrateRoot(rootElement, application);
} else {
  createRoot(rootElement).render(application);
}
