# Requirements checklist: actual status

Status key: **Verified-static** = checked by tooling that does not run the app (compile, unit tests on pure logic, schema/seed consistency). **Unverified** = implemented, never executed against a real server/database/browser. **Blocked** = cannot be verified here; see BLOCKERS in `TEST_RESULTS.md`.

Nothing below is marked "complete and verified" in the runtime sense, because MongoDB, the npm registry and a browser were unavailable.

| # | Requirement | Status |
|---|---|---|
| 1 | Register / login / logout / current user | Unverified (code reviewed; `npm run smoke` covers it) |
| 2 | Password hashing, token handling, cookies, token invalidation after password change | Unverified |
| 3 | Account page: profile, interests, preferences, password, deletion with re-auth | Unverified |
| 4 | User data isolation (reflections, sessions, attempts, favorites, progress) | Unverified (smoke test covers cross-user access) |
| 5 | Quiz graded server-side; answers hidden | Unverified |
| 6 | Chakra / cosmic / spiritual explorers with individual URLs | Page render: Verified-static (first render only); data flow Unverified |
| 7 | Comparison engine from MongoDB with search, filter, related, share link | Unverified |
| 8 | Search, suggestions, pagination | Unverified |
| 9 | Favorites, reading history (deduped, clearable), progress | Unverified |
| 10 | Recommendations with reasons and an opt-out | Unverified |
| 11 | Meditation timer + session history; reflections CRUD | Unverified |
| 12 | Dashboard from DB aggregates | Unverified |
| 13 | Admin: structured forms for 9 content types, publish/archive/restore, preview, logs | Form logic: Verified-static (10 unit tests + render of all 9 forms); server CRUD Unverified |
| 14 | Source review workflow | Bibliographic metadata and claim-level editorial review are separate. Bibliographic audit migration records page/record metadata; admin claim review requires substantive notes and exact locators. Runtime DB/admin test unverified. |
| 15 | Public cannot see unpublished/archived content | Unverified (smoke test covers archive) |
| 16 | Seed is insert-only; refresh is explicit | Logic reviewed; Unverified against MongoDB |
| 17 | Seed data matches schemas, unique keys, cross-references | **Verified-static** (unit tests) |
| 18 | Admin form fields match schemas (required fields, enums) | **Verified-static** (unit tests; found and fixed the quiz `key` gap) |
| 19 | Frontend compiles (all local JSX/imports) | **Verified-static** (esbuild bundle, 0 errors; npm packages treated as external) |
| 20 | Imported icon names exist in react-icons | **Verified-static** |
| 21 | Every page and admin form renders without throwing (stubbed libraries, first render only) | **Verified-static** (40/40) |
| 22 | SEO: titles, canonical, OG, JSON-LD (Article) on entries, sitemap, robots and dynamic prerender routes | Implemented; Unverified. Sitemap-driven prebuild config, production-origin metadata and Article JSON-LD; crawler output not yet tested |
| 23 | Security middleware (Helmet, CORS, rate limits, validation, sanitising) | Unverified |
| 24 | DB failure handling (503, health, reconnect logging) | Unverified |
| 25 | Offline banner, loading, empty, error and retry states | Implemented; Unverified in a browser |
| 26 | Login/Register in the shared design system | Implemented; render Verified-static; visual check Blocked |
| 27 | Responsive layouts, contrast, keyboard use, no console errors | **Blocked** (no browser) |
| 28 | Production build (`react-scripts build`) | **Blocked** (dependencies unavailable; no npm registry) |
| 29 | Backend starts; smoke test against a database | **Blocked** (no MongoDB, no npm registry) |
| 30 | Password reset | Implemented: hashed single-use token, atomic single-use redemption, 1-hour expiry, SMTP email, bcrypt password update and JWT token-version revocation; runtime SMTP/DB test unverified |
| 31 | Email verification | Implemented: pending registration, hashed atomic single-use 24-hour token, resend flow, login blocked until verified; runtime SMTP/DB test unverified |
| 32 | Public-page prerendering | Implemented sitemap-driven dynamic route list via frontend `prebuild` + `react-snap`; canonical/JSON-LD use configured production origin; output still requires real production build/browser verification; this is prerendering, not request-time SSR |
| 33 | Citation integrity and bibliographic mapping | 36/36 source keys have bibliographic URL mappings; `npm run citations:check` checks source-key coverage. Claim-level editorial accuracy remains needs-review for every source until exact claim locators are reviewed; see `CITATION_AUDIT.md` |
| 34 | Dependency lockfiles | **Not included**: archive contained stale lockfiles inconsistent with package manifests; removed rather than shipping invalid lockfiles. Regenerate online with `npm install`, review and commit, then verify using `npm ci`. |
