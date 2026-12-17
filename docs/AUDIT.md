# Phase 1 audit: issues found in the original project

Audit method: every backend file and every frontend page was read. Nothing could be executed in the audit environment (no network, so no `npm install`, and no MongoDB), so findings come from code reading.

## Critical
| # | Issue | Fix |
|---|---|---|
| C1 | Backend and frontend both used port 3000; frontend `proxy` pointed at itself; API URL hardcoded to `localhost:3000` | Backend on 5000, `REACT_APP_API_URL`, proxy removed |
| C2 | `seedData.js` ran `deleteMany` on all collections **including users** and created an admin with a hardcoded password (`admin123`); the password was also double-hashed (hashed in seed and again by the model hook), so that admin could not log in | Upsert-only seed; admins created by `npm run create-admin` with credentials supplied at run time |
| C3 | Frontend removed the `Authorization` header while the backend expected one; cookie was `sameSite: strict` | Single strategy: HttpOnly cookie (+ Bearer accepted for mobile) |
| C4 | `protect` did not handle a deleted user (`req.user` null → crash in `authorize`) | Rewritten; inactive/deleted users get 401 |
| C5 | Every request logged **all headers** (including cookies/tokens) | Removed |
| C6 | `.env` files with credentials shipped inside the ZIP | Removed; `.env.example` added. **Rotate those secrets** (see README) |
| C7 | Open mail relay: unauthenticated comparison route sent email to an arbitrary address with unescaped HTML | Route and `nodemailer` removed |
| C8 | Quiz route returned correct answers to the browser and trusted client-computed scores | Server-side grading, `correctIndex` never sent in questions |
| C9 | Mass assignment: admin/reflection routes saved `req.body` directly (could overwrite `user`, `role`, ids) | Allow-listed fields; system fields stripped; role never taken from registration |

## High
- Comparison feature was a hardcoded personality questionnaire posting to a non-existent path (`/api/comparison/generate`); there was no comparisons list endpoint. Replaced by a DB-backed engine.
- Quiz, timeline, meditation, chakra, cosmic and spiritual pages used **hardcoded frontend arrays**; search sent `?search=` which the backend ignored.
- `feedback` route read `req.user` without any auth middleware, so feedback was always anonymous and unvalidated.
- Meditation model existed but had no route; no favorites, progress or search endpoints existed.
- Daily insight was a hardcoded fake object.
- Rate limit of 100 req / 10 min applied globally and none specifically on login.

## Medium
- Models referenced non-existent models (`Topic`, `Favorite`); embedded unbounded arrays (quiz attempts inside the quiz document).
- No pagination anywhere; no indexes beyond `email`.
- Email regex rejected TLDs longer than 3 characters. Pre-save hook called `next()` without `return`.
- Validation errors returned 500. JSON body limit 10 MB.
- Fake UI: a permanent red "notification" dot on the bell, placeholder `href="#"` social links, "personalized insights" and "ambient soundscape" claims with no implementation.
- Unsupported content in the old seed: e.g. mapping karma to Newton's third law, dark energy = Maya, a misattributed quote.

## Low
- Unused dependencies (`react-query` provider, `@react-three/*`), unused `Emotion` model, empty controllers folder, unused constants/theme context.
- `start.bat` printed the wrong backend URL.
