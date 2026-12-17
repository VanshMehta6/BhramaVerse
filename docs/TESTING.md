# Manual test plan

Prepare: seeded database, an admin account, two normal accounts (A, B), Chrome desktop plus a real phone. Automated aids: `npm run check`, `npm run smoke` (backend), `npm run build` (frontend).

1. **Registration/auth**: register with weak/invalid data (expect messages); register a new address (pending, not signed in); verify email; login; refresh (stay signed in); logout; login with wrong password; duplicate email; unverified accounts are blocked; protected pages redirect to login.
2. **Account**: edit name/bio/interests/preferences (saved after reload); change password (old sessions in another browser are signed out; current stays); try deleting with wrong password; delete a throwaway account and confirm login fails.
3. **Knowledge**: open each chakra, cosmic, spiritual and meditation entry from list and by direct URL (`/cosmic/black-holes`); refresh on a deep URL; check sources and "[needs review]" labels; related links work.
4. **Search**: suggestions appear after 2 letters; category filter and counts; pagination; no-result message; result links go to the right entry.
5. **Comparison**: pick pairs via selectors; filter by category and search; unavailable pair message; open `/comparison/<slug>` directly; Copy link; related comparisons; favorite toggle.
6. **Favorites/reflections**: create/edit/delete reflection (confirm dialog); search/filter; as B confirm A's data is not visible.
7. **Meditation/quiz**: run the timer to completion and end early (history updates); take a quiz in each category/difficulty; answers shown only after submit; attempt appears in history and dashboard.
8. **Dashboard**: counts match what you did; empty account shows empty states; suggestions show reasons; turning personalization off hides them; clear history works.
9. **Admin**: for each of the nine content types create/edit/preview/publish/unpublish/archive/restore/delete; required-field errors; comparison pickers; deleting a concept used by a comparison is refused; users (role/disable/delete); feedback status/response; activity log. As a normal user, request `/api/admin/stats` (expect 403).
10. **Seed safety**: edit a chakra in admin, run `npm run seed`, confirm the edit remains; run `npm run content:refresh` only if you intend to overwrite.
11. **Mobile**: navigation menu, forms, comparison and admin pages at 375 px and tablet width; keyboard-only navigation; colour contrast.
12. **Production**: HTTPS, cookie `Secure`, CORS from your domain only, `/api/health`, sitemap and robots, deep-link refresh on the static host, backup restore.

13. **Email verification**: configure working SMTP credentials in backend `.env`; run `npm run email:check`; register a new address; confirm no session is created; open the email link within 24 hours; confirm login now succeeds; try the same link again (expect invalid/expired); request resend and verify the new link works; confirm unverified login is rejected.
14. **Password recovery**: request reset for a real test account; confirm response does not reveal whether an address exists; use email link within 1 hour; set a new password; confirm link cannot be reused; confirm old password fails, new password succeeds, and sessions in other browsers are revoked.
15. **Prerender/SEO**: build with backend + seeded DB reachable; inspect generated `build/` HTML for homepage, category pages and linked detail pages; check title, description, canonical and Article JSON-LD in raw HTML; check auth/reset/verify pages are noindex; run social preview and structured-data validators.
16. **Citation audit**: run `npm run sources:audit`; confirm 32 source records have URLs and bibliographic verification notes; confirm NASA and ESA broad homepage records remain needs-review; inspect every published content claim against the actual cited passage before launch.
