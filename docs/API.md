# REST API (base: `http://localhost:5000/api`)

Response format: `{ "success": true, "data": ..., "meta": { page, limit, total, pages } }`  
Error format: `{ "success": false, "message": "...", "errors": [{ "field", "message" }] }`  
Auth: web uses an HttpOnly `token` cookie; other clients may send `Authorization: Bearer <token>` (send header `X-Client: mobile` on login/register to receive the token in the body).  
Pagination: `?page=1&limit=12`.

| Method & path | Auth | Description |
|---|---|---|
| GET `/api/health` | – | 200 when the database is connected, 503 otherwise (not under `/api/health` caching) |
| GET `/sitemap.xml` (server root, not `/api`) | – | sitemap from published content |
| POST `/auth/register` | – (rate-limited) | create pending account and send email verification; no session until verified |
| POST `/auth/login` | – (rate-limited) | create session; rejects unverified email |
| POST `/auth/verify-email` `{token}` · POST `/auth/resend-verification` `{email}` | – | verify address (24h token) / resend |
| POST `/auth/forgot-password` `{email}` · POST `/auth/reset-password` `{token,password}` | – | send single-use reset link (1h) / reset password |
| POST `/auth/logout` | – | clear cookie |
| GET `/auth/me` · PUT `/auth/me` (name, bio, interests, preferences) · PUT `/auth/password` | user | profile; password change increments JWT token version and invalidates prior sessions |
| DELETE `/auth/me` `{password}` | user | delete own account and data (see retention policy) |
| GET `/chakras`, `/chakras/:slugOrId` | – | chakras |
| GET `/spiritual`, `/spiritual/:slugOrId` | – | filters: `q`, `category` |
| GET `/cosmic`, `/cosmic/:slugOrId` | – | filters: `q`, `category`, `epistemicStatus` |
| GET `/comparisons`, `/comparisons/:slugOrId` | – | populated concept + phenomenon + sources |
| GET `/timeline`, `/timeline/:id` · GET `/sources` | – | |
| GET `/meditation`, `/meditation/:id` | – | techniques |
| GET/POST `/meditation/sessions`, DELETE `/meditation/sessions/:id` | user | own sessions |
| GET `/quiz/questions?category&difficulty&limit` | – | answer key excluded |
| POST `/quiz/submit` `{answers:[{questionId,selectedIndex}]}` | user | graded server-side |
| GET `/quiz/history` | user | own attempts |
| GET/POST/PUT/DELETE `/reflections` (`?q&emotion&tag`) | user | own reflections |
| GET/POST `/favorites`, DELETE `/favorites/:itemType/:id` | user | |
| POST `/progress/view` · GET `/progress/dashboard` · DELETE `/progress/history` | user | views closer than 30 min are not re-counted; history can be cleared |
| GET `/progress/recommendations` | user | `{enabled, items:[{type,title,path,reason}]}`; empty if personalization is off |
| GET `/search?q&category` · `/search/suggestions?q` | – | |
| GET `/insights/today` | – | |
| POST `/feedback` (optional auth) · GET `/feedback/mine` | – / user | |
| GET `/admin/stats` · `/admin/users` · PATCH/DELETE `/admin/users/:id` | admin | |
| PATCH `/admin/sources/:id/verify` `{verified, notes}` | admin | editorial verification of a citation (records verifier, time, notes); generic content endpoints cannot change verification |
| GET `/admin/feedback` · PATCH `/admin/feedback/:id` · GET `/admin/logs` | admin | |
| GET/POST `/admin/content/:resource`, GET/PUT/DELETE `/admin/content/:resource/:id` | admin | `resource`: chakras, spiritual, cosmic, comparisons, meditation, timeline, quiz-questions, sources, insights |

Status codes: 200/201 success, 400 validation, 401 unauthenticated, 403 forbidden, 404 not found, 409 duplicate, 429 rate-limited.

Notes: `DELETE /admin/content/spiritual|cosmic/:id` returns 409 if a comparison uses the record. Admin PUT accepts partial bodies (e.g. `{isPublished:false}`).

Admin content responses include `isArchived`; admin list accepts `archived=true|false`. Archived or unpublished items are never returned by public endpoints. Public GET responses carry `Cache-Control` (short) for anonymous callers and `no-store` for authenticated ones.
