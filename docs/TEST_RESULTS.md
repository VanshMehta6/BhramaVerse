# Test record (what was actually run)

Environment for independent rerun: Node v22.16.0, npm 10.9.2, Linux. No MongoDB, no Docker, no browser, **no network**. Earlier authoring-environment checks are listed separately below and were not independently reproduced here.

## Checks reported by original authoring pass (not independently reproduced)
| Command | Result |
|---|---|
| `cd backend && node scripts/checkSyntax.js` | All backend files pass syntax check |
| `cd backend && node --test "tests/unit/*.test.js"` (uses a schema-recording stand-in for mongoose because it is not installed) | 31 tests, 31 pass, 0 fail |
| `cd frontend && node --experimental-default-type=module --test "tests/*.test.mjs"` | 9 tests, 9 pass, 0 fail |
| esbuild bundle of `frontend/src/index.js` (JSX, local imports; third-party packages external) | 0 errors, 0 warnings |
| react-icons name check (33 imported icons) | 0 missing |
| unused-import scan | 0 unused |
| TypeScript `checkJs` pass over backend and frontend | no undefined names or misuse of local modules; remaining diagnostics are typing noise from untyped JS and missing type packages |
| `node tests/offline/render-smoke.mjs` (needs esbuild + react + react-dom; libraries stubbed) | Original report: 40/40 pages/forms rendered without error (first render only; data fetching and effects not exercised). Not independently reproduced in this environment. |

Defects found by these checks and fixed: a syntax error in `ResourceForm.js` (stray `);`), the admin quiz form lacking the schema-required `key` (now generated server-side), an unused icon import, `ObjectId.isValid` passed unbound, a 500 instead of 403 for disallowed CORS origins, seed re-runs bumping `updatedAt` on existing records, a variable used before declaration in the smoke test.

## Independently rerun checks in this environment
| Command | Result |
|---|---|
| `cd backend && npm test` | 33 tests, 33 pass, 0 fail (after citation-status test update) |
| `cd backend && npm run check` | All backend files pass syntax check |
| `cd backend && npm run citations:check` | 36 source records, 36 referenced keys, 36 bibliographic URL records; claim accuracy explicitly not certified |
| TypeScript `transpileModule` JSX parse over `frontend/src/**/*.js` | 44 files parsed, 0 syntax diagnostics; this is not a React production build |
| `cd frontend && npm run test:unit` | 9 tests, 9 pass, 0 fail |

## BLOCKERS (commands that could not run)
| Command | Result |
|---|---|
| `cd backend && npm install --package-lock-only --ignore-scripts --offline --no-audit --no-fund` | Failed: `ENOTCACHED` for `https://registry.npmjs.org/bcryptjs`; no cached registry metadata. The stale backend and frontend lockfiles were removed instead of shipping inconsistent lockfiles. |
| `curl -I https://registry.npmjs.org/express` | `curl: (6) Could not resolve host: registry.npmjs.org` |
| `pip3 download mongomock` | `No matching distribution found` |
| `which mongod mongosh docker` | not found |
| Backend start, `npm run smoke`, `react-scripts build` + `react-snap`, SMTP delivery, browser journeys | not run: they need npm packages, MongoDB, SMTP and a browser |

## What you must run (in order)
1. `cd backend && npm install && npm run check && npm test`
2. `npm run seed`, then create an admin, then `npm run dev`; in another terminal `npm run smoke` (with `ADMIN_EMAIL` / `ADMIN_PASSWORD` to include admin flows)
3. `cd frontend && npm install && npm run test:unit && npm run build` (the build runs ESLint; fix any warnings if your CI treats them as errors)
4. Generate fresh lockfiles online by running `npm install` separately in `backend/` and `frontend/`; inspect and commit both generated `package-lock.json` files.
5. Run `npm ci` in both directories from a clean checkout to verify reproducibility.
6. Configure SMTP variables from `.env.example`; test registration, verification, resend, forgot-password and reset-password with a real test mailbox.
7. Run `npm run citations:check` to validate seed reference-key coverage. Run `npm run sources:audit` after `npm run seed` to apply the 36 bibliographic URL/metadata records to MongoDB. This does not mark content claims reviewed; all claim-level statuses remain needs-review until an editor checks exact passages and locators.
8. With backend and seeded DB available, run `npm run sitemap` in backend, then configure `REACT_APP_SITE_URL` and run `npm run build` in frontend. The prebuild step derives all public content slugs from the sitemap; inspect `frontend/build/` for every expected route's prerendered HTML.
9. Complete manual journeys in `docs/TESTING.md`


## Additional release-hardening changes in this archive

- Password-reset redemption and email-verification redemption use atomic `findOneAndUpdate` compare-and-consume operations; concurrent submissions cannot redeem the same token twice. Tokens are carried in URL fragments, not HTTP query strings, and verification requires an explicit user click so email scanners cannot consume tokens automatically. Password reset hashes with bcrypt before atomic update and increments `tokenVersion`.
- Auth routes set `Cache-Control: no-store, private` and `Pragma: no-cache`.
- Production config requires SMTP credentials and HTTPS `SITE_URL`; `npm run email:check` verifies SMTP transport/authentication but does not send a message.
- Frontend `prebuild` requires a current DB-generated `public/sitemap.xml`, derives all public dynamic routes for `react-snap`, excludes private routes and updates `robots.txt` when `REACT_APP_SITE_URL` is configured.
- Canonical and Article JSON-LD URLs use `REACT_APP_SITE_URL` during prerendering.
- Citation tracking separates bibliographic metadata checks from claim-level editorial verification. `npm run citations:check` validates source-key coverage; it does not certify claim accuracy.

These additions passed static syntax/reference-integrity checks in the current environment. SMTP delivery, MongoDB atomicity under concurrency, Puppeteer prerender output, and browser behavior remain unverified because required services/packages are unavailable here.


The current independent rerun after release-hardening changes also executed the prerender route-preparation script against a temporary 9-entry sitemap fixture: it configured 8 public routes and excluded `/dashboard`. This verifies route-list preparation only; it does not run Puppeteer or prove HTML snapshots.
