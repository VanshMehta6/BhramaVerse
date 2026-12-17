# Deployment guide

**Status: not verified.** Nothing here has been executed. Treat it as a checklist to follow and verify, not evidence that the site is production-ready.

## Suggested architecture
```
Users -> CDN/static host (React build)  ->  API host (Node/Express, HTTPS)  ->  MongoDB Atlas (managed, backups on)
```
Frontend and backend deploy independently. Use a custom domain with HTTPS on both, preferably as subdomains of one site (e.g. `www.example.com` and `api.example.com`), because the login cookie is `SameSite=Lax` in development and `SameSite=None; Secure` in production (cross-site cookies are increasingly restricted by browsers; same-site subdomains are the safest). A single domain with `/api` proxied to the backend is simplest of all.

## Backend
1. Provision MongoDB (Atlas recommended): create a database user with access to one database only, restrict network access, enable automated backups and test a restore.
2. Environment (never commit): `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET` (48+ random bytes), `CLIENT_URLS=https://www.example.com`, `SITE_URL=https://www.example.com`, `PORT` as required by the host, plus `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, and `MAIL_FROM` for account emails. Use a transactional email provider, verify the sender domain (SPF/DKIM/DMARC), and keep credentials in the host secret manager.
3. Before deployment, generate and commit valid lockfiles by running `npm install` in `backend/` and `frontend/` on a network-enabled machine; then verify clean installs with `npm ci`. Until those lockfiles are committed and verified, reproducible `npm ci` deployment is blocked. Once verified: `npm ci --omit=dev && npm start`. The process handles SIGTERM gracefully.
4. Run once: `npm run seed`, then `npm run sources:audit` to update existing source bibliographic links/statuses, then `npm run create-admin` (credentials via environment variables).
5. Health check URL for the host/uptime monitor: `GET /api/health` (200 when the database is connected, 503 otherwise).
6. Behind a proxy/load balancer, `trust proxy` is set to 1 so rate limiting sees the real client IP; adjust if you have more proxy hops.

## Frontend
1. `REACT_APP_API_URL=https://api.example.com/api` (build-time variable).
2. Set `REACT_APP_API_URL` and `REACT_APP_SITE_URL` in frontend build environment.
3. Start backend against seeded staging DB and make it reachable from the build browser. Run `npm run sitemap` in backend; it writes `frontend/public/sitemap.xml`.
4. After committing a verified frontend lockfile, run `npm ci && npm run build`; `prebuild` derives every public route from the sitemap and `postbuild` runs `react-snap` for those routes. The build fails if sitemap is missing/incomplete. Inspect generated HTML and detail pages. Serve `build/` from a static host with a **fallback to `index.html`** for routes not prerendered (needed for URLs like `/cosmic/black-holes`).
5. Cache `static/` assets long-term; do not cache `index.html`.

## Monitoring and errors
- The API logs one JSON line per request and per server error (message and, outside production, stack). Ship stdout to your host's log service.
- No error-reporting service (e.g. Sentry) is integrated; adding one is a future step (account, cost and privacy review needed).
- Set up an uptime monitor on `/api/health`.

## Release checklist
- [ ] Fresh lockfiles committed; clean `npm ci` succeeds in both packages
- [ ] `npm run check`, `npm test`, `npm run smoke` (against a staging database), `npm run test:unit`, `npm run build` all pass
- [ ] Secrets rotated; no `.env` in git history
- [ ] Atlas backup restore tested
- [ ] HTTPS on both hosts; cookie set with `Secure` (verify in browser dev tools)
- [ ] `npm run email:check` passes; SMTP sender domain verified; registration verification and password reset emails delivered in staging
- [ ] Privacy Policy / Terms placeholders filled and reviewed by a qualified person
- [ ] All content claims checked against their cited source; 36 bibliographic records have page/record URL mappings; all claim-level content remains needs-review until exact supporting passages and locators are checked
- [ ] Manual test plan (docs/TESTING.md) completed on a real phone


## Account email delivery is mandatory in production

Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, and `MAIL_FROM` before starting with `NODE_ENV=production`. Production config validation refuses to start if SMTP credentials or an HTTPS `SITE_URL` are missing. Run `npm run email:check` from `backend` to verify SMTP connectivity/authentication before opening registration. This check does not send a message; test registration, resend verification, forgot-password and reset-password using a controlled mailbox before launch.
