# SEO and prerendering

## Implemented
- Per-page title, meta description, canonical URL, Open Graph/Twitter metadata (`hooks/useSeo.js`).
- `Article` JSON-LD on individual cosmic and spiritual entry pages. Other content types do not currently emit structured data.
- Readable individual URLs and internal links.
- Dynamic `GET /sitemap.xml` and `npm run sitemap` static sitemap generation; public sitemap filtering excludes unpublished/archived entries.
- `robots.txt` blocks private account/admin/token pages.
- Sitemap-driven `react-snap` prerendering. The frontend `prebuild` script reads the database-generated public sitemap and configures every listed path, including dynamic content slugs. `src/index.js` uses `hydrateRoot` when prerendered markup exists, and `createRoot` for client-only startup.

## Build-time requirements
1. Start MongoDB and backend API with the production-like public content database seeded.
2. Set frontend `REACT_APP_API_URL` and `REACT_APP_SITE_URL` to the production-like API and canonical frontend origin.
3. Run `npm run sitemap` in `backend/` with the seeded DB available; this writes `frontend/public/sitemap.xml`.
4. Run `npm install` and `npm run build` in `frontend/`. The `prebuild` hook loads all public sitemap paths; CRA builds the bundle; `postbuild` runs `react-snap` for each configured route.
5. Inspect `frontend/build/` for generated route HTML. Verify key deep links and metadata with `curl` before deployment.

The build route list comes from the database-generated sitemap, not from click handlers or crawler discovery. Public list/detail routes are included explicitly. The backend API must be reachable while prerender pages load data; otherwise the generated HTML may contain loading/error states even when the route itself exists.

## Scope and limitation
React Snap's documented caveat: React.lazy/code-split routes can briefly show the Suspense fallback while chunks hydrate; inspect this behavior in a real browser and consider removing code splitting for public routes if the flash is unacceptable. This is **build-time prerendering**, not request-time server-side rendering (SSR). Express remains the API; the deployed frontend serves generated static HTML plus React assets. Unknown/unprerendered client routes still require the hosting provider's SPA fallback to `index.html`. Private routes (login, account, dashboard, admin, reflection, reset/verification pages) are not in the explicit prerender include list and are marked `noindex`. The crawler may encounter some through navigation links; verify generated output does not expose protected data and retains `noindex` metadata.

## Validation status
Configuration and code have been added, but `react-snap` has not been installed or run in this environment. Production prerender output, dynamic route discovery, canonical URLs, structured data and social previews remain unverified until a real build and crawler inspection succeed. Validate JSON-LD with Google Rich Results Test / Schema Markup Validator and check representative URLs using Search Console and social preview debuggers.


## Database-driven prerendering

The frontend `prebuild` script reads `frontend/public/sitemap.xml` and configures `react-snap` with every public path in that sitemap, including dynamic content slugs. Before `npm run build`, start/configure the backend and run `cd backend && npm run sitemap`. The build fails if the sitemap is missing or contains fewer than eight public routes, rather than silently shipping a base-page-only snapshot. `react-snap` then renders the configured public routes into static HTML. Private routes are excluded. This is prerendering, not request-time SSR; content updates require regenerating the sitemap and rebuilding the frontend.

The frontend build also updates the `Sitemap:` line in `public/robots.txt` when `REACT_APP_SITE_URL` is set. Configure this to the exact public origin before building.

`REACT_APP_SITE_URL` is also used by page metadata and JSON-LD while prerendering, so generated canonical and Article URLs use the production origin rather than the temporary local Puppeteer origin.
