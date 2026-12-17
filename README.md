# BrahmaVerse

An educational, database-driven platform that explores **Hindu philosophy**, **cosmic science** and **human understanding**, and explains symbolic parallels between them together with their limits. It does not claim that spiritual beliefs are scientifically proven.

Stack: React 18 + Tailwind (frontend), Node.js + Express (REST API), MongoDB + Mongoose.

## Architecture
```
Browser (React 18, Tailwind)  --HTTPS/JSON, HttpOnly cookie-->  Express API (routes -> controllers -> services -> Mongoose models)  -->  MongoDB
```
Backend layers: `routes/` (URL + validation + auth rules) → `controllers/` (business logic) → `models/` (schemas, indexes). `services/resources.js` registers the nine admin-managed content types once, so public reads and admin CRUD share one code path.

## Run it (Windows, PowerShell)
1. Install **Node.js 18+** (nodejs.org) and **MongoDB Community Server** (it installs MongoDB Compass too). MongoDB runs as a Windows service on `mongodb://127.0.0.1:27017`.
2. Commands below are the same on Windows PowerShell; use `copy` instead of `cp`, and set variables with `$env:ADMIN_EMAIL="..."` before the command.

Prerequisites: Node.js 18+, MongoDB running locally (or an Atlas URI).

```bash
# 1. Backend
cd backend
cp .env.example .env          # then edit: set a real JWT_SECRET (instructions inside)
npm install
npm run seed                  # inserts missing content only; includes audited source metadata
$env:ADMIN_EMAIL="you@example.com"; $env:ADMIN_PASSWORD="a-long-passphrase"; npm run create-admin
npm run dev                   # http://localhost:5000

# 2. Frontend (new terminal)
cd frontend
cp .env.example .env
npm install
npm start                     # http://localhost:3000
```
Windows shortcut: `start.bat` (after creating the two `.env` files and seeding).

## Verification commands
```bash
cd backend && npm run check          # syntax check of every backend file
cd backend && npm test               # unit tests (helpers, sanitiser, seed data vs schemas, admin forms vs schemas)
cd frontend && npm run test:unit     # admin form logic tests (Node 20+)
cd backend && npm run smoke          # end-to-end API test against a running, seeded server
cd frontend && npm run build         # production build
```
Add `ADMIN_EMAIL`/`ADMIN_PASSWORD` to the smoke command to include admin flows.

## Security notes
- The original ZIP contained `.env` files. Treat any credentials in them as exposed and **rotate** them (MongoDB user password, JWT secret, email app password).
- Auth: bcrypt (cost 12), JWT in an HttpOnly cookie (`SameSite=Lax`, `Secure` in production); Bearer token is also accepted for non-browser API clients; no mobile app is included in this release.
- Helmet, CORS allow-list (`CLIENT_URLS`), rate limiting (stricter on auth), express-validator, NoSQL-operator sanitising, 100 KB body limit, allow-listed writes, admin role enforced server-side on every `/api/admin` route.
- No default admin exists. `npm run reset-dev-db` is development-only and needs `CONFIRM_RESET=<db name>`.

## Environment variables
| File | Variable | Meaning |
|---|---|---|
| backend/.env | `MONGODB_URI` | MongoDB connection string |
| | `JWT_SECRET` | At least 32 characters; use 48+ random bytes in production; signs login tokens |
| | `JWT_EXPIRES_IN`, `COOKIE_MAX_AGE_DAYS` | session lifetime |
| | `CLIENT_URLS` | comma-separated allowed browser origins (CORS) |
| | `PORT`, `NODE_ENV` | server port (5000), environment |
| | `SITE_URL` | public frontend URL used for sitemap and email links |
| | `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE` | transactional email server |
| | `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM` | credentials and sender for verification/reset emails |
| frontend/.env | `REACT_APP_API_URL` | API base URL (`http://localhost:5000/api`) |

## Account email flows
- New registrations create pending accounts and send email verification links. Login is blocked until verification. Verification links expire after 24 hours and can be resent.
- Password reset requests send single-use links expiring after 1 hour. Only SHA-256 token hashes are stored. Password reset increments `tokenVersion`, invalidating previously issued JWT sessions.
- Configure SMTP variables in `backend/.env` before testing registration or password reset. Run `npm run email:check` to verify SMTP connectivity/authentication (it sends no email). Without SMTP, registration remains pending and the UI exposes resend verification; no email can be delivered.
- API routes: `POST /api/auth/verify-email`, `/api/auth/resend-verification`, `/api/auth/forgot-password`, `/api/auth/reset-password`.

## Features
Chakra Explorer · Cosmic Science Explorer · Hindu Knowledge Library · Cosmic–Spiritual Comparison Engine · Universe Timeline · Meditation (timer + session history) · private Reflection journal · Quiz (server-graded) · Search with suggestions · Favorites and learning progress · Dashboard · Account page (profile, preferences, password, account deletion) · Feedback · Admin dashboard (structured forms for all content, users, feedback, audit log).

## How each collection is used
- **users**: login identity, role (`user`/`admin`), profile and preferences. Passwords are bcrypt hashes and never returned.
- **knowledgesources**: citations. Content documents *reference* them by ObjectId (many-to-many), so one source can support many entries. Each has a verification flag; 32 of the 34 seeded bibliographic records have linked metadata checks, while the broad NASA/ESA portal records remain `needs-review`. Editors must still verify each claim-to-source relationship.
- **spiritualconcepts / chakras / cosmicphenomenas**: the educational content. They reference each other and sources (`relatedConcepts`, `sources`).
- **comparisons**: a record linking one spiritual concept and one cosmic phenomenon (two references) with similarities, differences, limits and labelled claims. A compound unique index prevents duplicate pairs.
- **meditationtechniques / meditationsessions**: techniques are content; sessions are a user's timer results (user → many sessions).
- **userreflections**: private journal (user → many reflections); every query filters by the logged-in user's id.
- **quizquestions / quizattempts**: question bank with a hidden answer key; each submission is graded on the server and stored as an attempt.
- **favorites / learningprogresses**: per-user saved items and viewed items; polymorphic reference (`itemType` + `refPath`) so one collection serves five content types; compound unique indexes stop duplicates.
- **dailyinsights**: rotating daily insight chosen by day number. **timelineevents**: universe timeline. **feedbacks**: user feedback with admin responses. **adminlogs**: audit trail of admin changes.

## Data retention (account deletion)
Deleting an account removes the user, reflections, meditation sessions, quiz attempts, favorites and learning progress. Feedback is kept with the author's identity removed. Admin audit logs are kept. The last remaining administrator cannot delete their account.

## Documentation
`docs/REQUIREMENTS_CHECKLIST.md` · `docs/TEST_RESULTS.md` · `docs/CITATION_AUDIT.md` · `docs/BACKUP_AND_RECOVERY.md` · `docs/PLAN_AND_AUDIT.md` · `docs/ARCHITECTURE.md` · `docs/DATABASE.md` (collections, ER diagram) · `docs/API.md` · `docs/DEPLOYMENT.md` · `docs/SEO.md` · `docs/SECURITY_AND_PERFORMANCE.md` · `docs/TESTING.md` (manual test plan) · `docs/ROADMAP.md` · `docs/AUDIT.md` (first audit) · `docs/FUTURE.md`

The Privacy Policy and Terms pages in the app are **drafts** with bracketed placeholders; have them reviewed before launch.

## Dependency lockfiles
The supplied archive contained stale lockfiles that did not match `package.json`. They have been removed rather than edited into a misleading or non-reproducible state. After network access is available, run `npm install` separately in `backend/` and `frontend/`, review the generated lockfiles, commit them, then verify clean installs with `npm ci`.

## Status: release candidate, runtime-unverified
The authoring environment had no network and no MongoDB, so the server, database operations and browser behaviour have never been executed. What was verified by static checks and unit tests, and what remains blocked, are recorded in `docs/TEST_RESULTS.md`; every requirement's status is in `docs/REQUIREMENTS_CHECKLIST.md`. **Do not treat it as production-ready** until the steps in `docs/TEST_RESULTS.md` ("What you must run") and the release checklist in `docs/DEPLOYMENT.md` pass.

## Known limitations
- React Snap prerendering is configured as a CRA postbuild step. The build must run with the API and seeded public DB available so the crawler can discover content detail links. It is prerendering, not request-time SSR; dynamic pages missed by the crawler still rely on SPA fallback.
- Password reset and email verification are implemented but require real SMTP credentials and runtime testing before launch.
- Bibliographic audit: 32 of 34 source records have publisher/journal/catalogue records cross-checked and linked. NASA and ESA entries remain needs-review because generic institutional homepages are not page-level citations. This audit verifies bibliographic identity, not every content claim. See `docs/CITATION_AUDIT.md`. Unverified sources remain visibly labelled.
- `npm run seed` only inserts missing records. `npm run content:refresh` is the explicit migration that overwrites seeded fields of existing records (publish/archive flags and source verification are preserved). `npm run sources:audit` updates only bibliographic URLs/review metadata for existing source records; it does not alter content entries or user data.
- Admin related-item pickers load up to 100 options per list.
- Notably: the content library is a solid starting set (12 cosmic topics, 12 Hindu entries, 7 chakras, 8 comparisons, 6 meditation techniques, 26 quiz questions) that should be reviewed and extended by you.


### SEO build order

For a production frontend build, configure and start the backend with the production database, run `cd backend && npm run sitemap`, then run `cd frontend && npm run build`. The frontend prebuild step uses the database-backed sitemap to prerender every public content URL. Do not skip sitemap generation.


### Citation integrity

Run `cd backend && npm run citations:check` to validate that all content source keys resolve to catalog records and all 36 catalog records have a bibliographic record URL mapping. This is not claim-level fact-checking. Run `npm run sources:audit` after seeding to apply bibliography metadata; all educational claims remain `needs-review` until an editor records exact supporting passages and locators.
