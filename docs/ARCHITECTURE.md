# Architecture

```
React SPA (pages, hooks, components)  ->  services/api.js (axios, cookie auth)
        |                                         |
        v                                         v
   Express app.js: compression, logger, helmet, CORS, parsers, sanitize, rate limit, DB guard
        -> routes (validation + auth) -> controllers (logic) -> Mongoose models -> MongoDB
```
- `services/resources.js`: registry of nine content types shared by public reads, admin CRUD, search and sitemap.
- `controllers/recommendController.js`: explainable recommendations from interests, favorites and viewed items.
- `seed/`: content data (`seed/data`), insert-only runner; `scripts/`: create-admin, reset-dev-db, sitemap, syntax check.
- API is client-independent JSON; Bearer tokens supported for future clients.

## Account email and public rendering additions
- Registration creates an unverified account and stores only a SHA-256 digest of a random verification token. Email delivery is handled by `services/email.js` through SMTP; login rejects unverified accounts.
- Password reset uses a separate single-use digest with a one-hour expiry. `tokenVersion` revokes existing JWTs after password changes/resets.
- CRA `postbuild` invokes `react-snap` for build-time prerendering. Express remains API-only; this is not request-time SSR.
