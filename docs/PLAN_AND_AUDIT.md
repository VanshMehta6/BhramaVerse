# Product audit and prioritised plan (this revision)

Method: code reading only. The environment had no network or MongoDB, so no feature was executed.

## Findings and what was done
| Priority | Finding | Action |
|---|---|---|
| High | Content pages used `?open=` query URLs: not shareable/indexable per topic | Real routes: `/cosmic/:slug`, `/spiritual/:slug`, `/chakras/:slug`, `/meditation/:slug`, `/comparison/:slug`; sitemap lists them |
| High | `npm run seed` would overwrite admin-edited content on re-run | Seed is **insert-only**; overwriting needs the explicit `npm run content:refresh` migration |
| High | No archive state; no preview; no change timestamps in admin | `isArchived` (hidden but restorable), preview panel, "Updated" timestamps |
| High | Comparison page: dropdown-only, no filter, no shareable URL, no related items | Search + category filter, shareable URL, copy link, related comparisons, favorites |
| Medium | No privacy policy, terms or about page; static sitemap used an invented domain | Draft pages based on real behaviour; dynamic sitemap + generator script |
| Medium | Recommendations absent; no way to clear history | Transparent recommendations with stated reasons, personalization switch, "clear history" |
| Medium | API had no health check reflecting DB state, no 503 on DB loss, no compression, no cache headers, no request logging | Added (no headers/cookies/bodies/queries logged) |
| Medium | `index.html` used relative asset paths (break on nested URLs) | `%PUBLIC_URL%` |
| Low | Navbar active state failed on nested URLs | Prefix matching |

## Not done on purpose (with reasons)
- **Server-side rendering:** assessed, not migrated (see SEO.md).
- **Category management UI:** categories are fixed enums; a categories collection would add complexity with no current need.
- **Password reset / email verification:** implemented with SMTP transport, expiring hashed tokens and login gating; SMTP credentials and runtime delivery tests remain deployment tasks.
- **Image optimisation / illustrations:** the site has almost no raster images; nothing to optimise yet.
- **Visual redesign of every page:** pages share one design system (`panel`, `btn`, `input`) but Login/Register keep the older styling; visual polish needs a browser to verify.
