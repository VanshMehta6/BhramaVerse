// Offline render smoke test: server-renders every page and every admin form with stubbed third-party libraries.
// It only proves that first render does not throw; effects/fetching are NOT exercised. Requires: esbuild, react, react-dom.
// Usage: node tests/offline/render-smoke.mjs   (set NODE_PATH to a directory containing react and react-dom if not installed locally)
import path from 'path'; import { fileURLToPath } from 'url'; import fs from 'fs'; import { createRequire } from 'module';
const req = createRequire(import.meta.url);
const { build } = (() => { try { return req('esbuild'); } catch (e) { return req(`${process.env.ESBUILD_DIR}/lib/main.js`); } })(); // ESBUILD_DIR: folder of an esbuild install
const here = path.dirname(fileURLToPath(import.meta.url)); const src = path.resolve(here, '../../src');
const entry = path.join(here, '_entry.jsx');
const pages = ['Home', 'Chakras', 'Cosmic', 'Spiritual', 'Comparison', 'Timeline', 'Meditation', 'Reflection', 'Quiz', 'SearchResults', 'Dashboard', 'Account', 'Admin', 'Feedback'];
fs.writeFileSync(entry, `
import React from 'react';
import { renderToString } from 'react-dom/server';
${pages.map((p) => `import ${p} from '${src}/pages/${p}';`).join('\n')}
import { About, Privacy, Terms } from '${src}/pages/Policy';
import Login from '${src}/components/Auth/Login';
import Register from '${src}/components/Auth/Register';
import Navbar from '${src}/components/Layout/Navbar';
import Footer from '${src}/components/Layout/Footer';
import NotFoundBoundary from '${src}/components/Common/ErrorBoundary';
import ResourceForm from '${src}/components/Admin/ResourceForm';
import { RESOURCES } from '${src}/components/Admin/adminConfig';
const results = [];
const tryRender = (name, el) => { try { const html = renderToString(el); results.push([name, true, html.length]); } catch (e) { results.push([name, false, e.message]); } };
${pages.map((p) => `tryRender('${p}', React.createElement(${p}));`).join('\n')}
tryRender('About', React.createElement(About)); tryRender('Privacy', React.createElement(Privacy)); tryRender('Terms', React.createElement(Terms));
tryRender('Login', React.createElement(Login)); tryRender('Register', React.createElement(Register));
tryRender('Navbar', React.createElement(Navbar)); tryRender('Footer', React.createElement(Footer));
for (const k of Object.keys(RESOURCES)) {
  tryRender('ResourceForm:' + k + ':new', React.createElement(ResourceForm, { resource: k, item: null, onSubmit() {}, onCancel() {} }));
  tryRender('ResourceForm:' + k + ':edit', React.createElement(ResourceForm, { resource: k, item: { _id: 'x', isPublished: false, steps: ['a'], options: ['a', 'b'], correctIndex: 1, sources: [{ _id: 's' }], spiritualConcept: { _id: 'p' } }, serverErrors: [{ field: 'title', message: 'bad' }], onSubmit() {}, onCancel() {} }));
}
globalThis.__user = null;
tryRender('Navbar(logged out)', React.createElement(Navbar));
console.log(JSON.stringify(results));
`);
const out = path.join(here, '_out.cjs');
await build({
  entryPoints: [entry], bundle: true, platform: 'node', format: 'cjs', outfile: out, jsx: 'automatic', loader: { '.js': 'jsx', '.css': 'empty' }, logLevel: 'error',
  alias: { 'react-router-dom': path.join(here, 'stubs/router.js'), axios: path.join(here, 'stubs/axios.js'), 'framer-motion': path.join(here, 'stubs/framer.js'), 'react-hot-toast': path.join(here, 'stubs/toast.js'), three: path.join(here, 'stubs/three.js') },
  plugins: [{ name: 'auth-stub', setup(b) { b.onResolve({ filter: /context\/AuthContext$/ }, () => ({ path: path.join(here, 'stubs/auth.js') })); } }],
  external: ['react', 'react-dom', 'react-dom/server', 'react-icons/*', 'react/jsx-runtime'],
});
const { execFileSync } = await import('child_process');
const stdout = execFileSync(process.execPath, [out], { encoding: 'utf8', env: process.env });
const results = JSON.parse(stdout.trim().split('\n').pop());
let bad = 0;
for (const [name, ok, info] of results) { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  -> ' + info}`); if (!ok) bad++; }
console.log(`\n${results.length - bad}/${results.length} rendered without error`);
fs.rmSync(entry); fs.rmSync(out);
process.exit(bad ? 1 : 0);
