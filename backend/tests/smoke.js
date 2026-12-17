/**
 * End-to-end smoke test against a RUNNING server and seeded DB (Node 18+, no extra deps).
 *   npm run seed && npm start   (terminal 1)
 *   npm run smoke               (terminal 2)       API_URL defaults to http://localhost:5000/api
 * Optional: ADMIN_EMAIL / ADMIN_PASSWORD to also test admin flows.
 */
const API = process.env.API_URL || 'http://localhost:5000/api';
let pass = 0, fail = 0;
const check = (name, cond, extra) => { cond ? pass++ : fail++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${cond ? '' : '  -> ' + (extra || '')}`); };

class Client {
  constructor() { this.cookie = ''; }
  async req(method, path, body) {
    const res = await fetch(API + path, { method, headers: { 'Content-Type': 'application/json', ...(this.cookie && { Cookie: this.cookie }) }, body: body ? JSON.stringify(body) : undefined });
    const sc = res.headers.get('set-cookie');
    if (sc) this.cookie = sc.split(';')[0].startsWith('token=') && sc.split(';')[0] !== 'token=' ? sc.split(';')[0] : '';
    let json = null; try { json = await res.json(); } catch (e) { /* none */ }
    return { status: res.status, json };
  }
}

(async () => {
  let r, r2;
  const stamp = Date.now();
  const a = new Client(), b = new Client(), anon = new Client();
  const pw = 'Smoke-test-1234';

  // Health, sitemap, public cache headers
  r = await anon.req('GET', '/health'); check('health endpoint reports database connected', r.status === 200 && r.json.data.database === 'connected');
  const sm = await fetch(API.replace(/\/api$/, '') + '/sitemap.xml'); const smText = await sm.text(); check('sitemap lists content URLs', sm.status === 200 && smText.includes('/cosmic/black-holes'));

  // Public content
  r = await anon.req('GET', '/chakras'); check('GET /chakras returns 7 chakras', r.status === 200 && r.json.data.length === 7, r.status);
  r = await anon.req('GET', '/cosmic?q=black'); check('cosmic search filter works', r.json.data.some((x) => x.slug === 'black-holes'));
  r = await anon.req('GET', '/comparisons'); check('comparisons come from DB with populated refs', r.json.data.length > 0 && r.json.data[0].spiritualConcept.name);
  r = await anon.req('GET', '/search?q=karma'); check('search finds karma', r.json.data.length > 0);
  r = await anon.req('GET', '/quiz/questions?limit=3'); check('quiz questions hide correctIndex', r.json.data.length === 3 && r.json.data.every((q) => q.correctIndex === undefined));
  const qs = r.json.data;
  r = await anon.req('GET', '/reflections'); check('reflections require auth (401)', r.status === 401);
  r = await anon.req('GET', '/admin/stats'); check('admin stats require auth (401)', r.status === 401);

  // Auth
  r = await a.req('POST', '/auth/register', { name: 'Alice', email: `alice${stamp}@example.com`, password: pw }); check('register user A', r.status === 201 && !JSON.stringify(r.json).includes('password'), JSON.stringify(r.json));
  r = await a.req('POST', '/auth/register', { name: 'Alice', email: `alice${stamp}@example.com`, password: pw }); check('duplicate email rejected (409)', r.status === 409);
  r = await a.req('POST', '/auth/register', { name: 'X', email: 'bad', password: '1' }); check('invalid registration rejected (400)', r.status === 400);
  r = await a.req('GET', '/auth/me'); check('GET /auth/me with cookie', r.status === 200 && r.json.data.user.role === 'user');
  r = await b.req('POST', '/auth/register', { name: 'Bob', email: `bob${stamp}@example.com`, password: pw, role: 'admin' }); check('register user B (role escalation ignored)', r.status === 201 && r.json.data.user.role === 'user');
  r = await b.req('POST', '/auth/login', { email: `bob${stamp}@example.com`, password: 'wrong-password1' }); check('wrong password rejected (401)', r.status === 401);

  // Reflections privacy
  r = await a.req('POST', '/reflections', { reflection: 'A private thought', emotion: 'peaceful', tags: ['test'] }); check('A creates reflection', r.status === 201);
  const rid = r.json.data._id;
  r = await b.req('GET', '/reflections'); check('B cannot see A\'s reflections', r.json.data.length === 0);
  r = await b.req('PUT', `/reflections/${rid}`, { reflection: 'hacked' }); check('B cannot edit A\'s reflection (404)', r.status === 404);
  r = await b.req('DELETE', `/reflections/${rid}`); check('B cannot delete A\'s reflection (404)', r.status === 404);
  r = await a.req('PUT', `/reflections/${rid}`, { reflection: 'Edited thought' }); check('A edits own reflection', r.status === 200 && r.json.data.reflection === 'Edited thought');
  r = await a.req('GET', '/reflections?q=edited'); check('A searches own reflections', r.json.data.length === 1);

  // Quiz
  r = await a.req('POST', '/quiz/submit', { answers: qs.map((q) => ({ questionId: q._id, selectedIndex: 0 })) }); check('quiz graded server-side', r.status === 201 && typeof r.json.data.score === 'number' && r.json.data.results[0].explanation, JSON.stringify(r.json));
  r = await a.req('GET', '/quiz/history'); check('quiz history stored', r.json.data.length === 1);
  r = await b.req('GET', '/quiz/history'); check('B quiz history is separate', r.json.data.length === 0);

  // Favorites / progress / sessions / dashboard
  r = await anon.req('GET', '/chakras/muladhara'); const chakraId = r.json.data._id;
  r = await a.req('POST', '/favorites', { itemType: 'chakra', item: chakraId }); check('add favorite', r.status === 201);
  r = await a.req('POST', '/favorites', { itemType: 'chakra', item: chakraId }); r = await a.req('GET', '/favorites'); check('duplicate favorite not created', r.json.data.length === 1);
  r = await a.req('POST', '/progress/view', { itemType: 'chakra', item: chakraId }); check('track view', r.status === 200);
  r = await a.req('POST', '/meditation/sessions', { durationSeconds: 300 }); check('save meditation session', r.status === 201);
  r = await a.req('GET', '/progress/dashboard'); check('dashboard reflects real data', r.json.data.counts.favorites === 1 && r.json.data.counts.reflections === 1 && r.json.data.meditationSeconds === 300 && r.json.data.counts.quizAttempts === 1, JSON.stringify(r.json));
  r = await b.req('GET', '/progress/dashboard'); check('B dashboard is empty', r.json.data.counts.favorites === 0 && r.json.data.counts.reflections === 0);

  // Learning progress dedupe: two quick views count once
  r = await a.req('POST', '/progress/view', { itemType: 'chakra', item: chakraId }); check('duplicate view within 30 min not double counted', r.json.data.viewCount === 1, JSON.stringify(r.json));
  // Password change invalidates old sessions
  const a2 = new Client(); a2.cookie = a.cookie;
  r = await a.req('PUT', '/auth/password', { currentPassword: pw, newPassword: 'Another-pass-5678' }); check('change password', r.status === 200, JSON.stringify(r.json));
  r = await a2.req('GET', '/auth/me'); check('old session rejected after password change (401)', r.status === 401);
  r = await a.req('GET', '/auth/me'); check('current session stays valid after password change', r.status === 200);

  r = await a.req('PUT', '/auth/me', { interests: ['cosmic'], preferences: { personalization: true } }); check('update interests/preferences', r.status === 200 && r.json.data.user.interests[0] === 'cosmic');
  r = await a.req('GET', '/progress/recommendations'); check('recommendations returned with reasons', r.status === 200 && r.json.data.enabled && r.json.data.items.every((i) => i.reason));
  r = await a.req('PUT', '/auth/me', { preferences: { personalization: false } }); r = await a.req('GET', '/progress/recommendations'); check('personalization off returns no items', r.json.data.enabled === false && r.json.data.items.length === 0);
  r = await a.req('DELETE', '/progress/history'); check('clear reading history', r.status === 200);

  // Authorization on admin
  r = await a.req('GET', '/admin/users'); check('normal user blocked from admin (403)', r.status === 403);
  r = await a.req('POST', '/admin/content/chakras', { slug: 'x' }); check('normal user cannot create content (403)', r.status === 403);
  r = await a.req('POST', '/auth/logout'); r = await a.req('GET', '/auth/me'); check('logout clears session', r.status === 401);
  // Account deletion (user B)
  r = await b.req('DELETE', '/auth/me', { password: 'wrong-password1' }); check('account deletion needs correct password (400)', r.status === 400);
  r = await b.req('POST', '/reflections', { reflection: 'to be deleted' });
  r = await b.req('DELETE', '/auth/me', { password: pw }); check('account deletion succeeds', r.status === 200);
  r = await b.req('POST', '/auth/login', { email: `bob${stamp}@example.com`, password: pw }); check('deleted account cannot log in (401)', r.status === 401);

  // Optional admin flow
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const adm = new Client();
    r = await adm.req('POST', '/auth/login', { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }); check('admin login', r.status === 200 && r.json.data.user.role === 'admin');
    r = await adm.req('GET', '/admin/stats'); check('admin stats', r.status === 200 && r.json.data.users > 0);
    r = await adm.req('POST', '/admin/content/sources', { key: `smoke-${stamp}`, title: 'Smoke source', category: 'institution' }); check('admin creates source', r.status === 201);
    const sid = r.json.data._id;
    r = await adm.req('PUT', `/admin/content/sources/${sid}`, { title: 'Smoke source edited' }); check('admin edits source', r.status === 200);
    r = await adm.req('DELETE', `/admin/content/sources/${sid}`); check('admin deletes source', r.status === 200);
    r = await anon.req('GET', '/spiritual/moksha'); const mokshaId = r.json.data._id;
    r = await adm.req('DELETE', `/admin/content/spiritual/${mokshaId}`); check('cannot delete concept used by a comparison (409)', r.status === 409);
    r = await adm.req('PUT', '/admin/content/chakras/muladhara', { isArchived: true }); r2 = await anon.req('GET', '/chakras'); check('archived chakra hidden from public', r2.json.data.length === 6);
    r = await adm.req('PUT', '/admin/content/chakras/muladhara', { isArchived: false }); r2 = await anon.req('GET', '/chakras'); check('restored chakra visible again', r2.json.data.length === 7);
    r = await adm.req('GET', '/admin/content/quiz-questions?limit=1'); check('admin sees correctIndex', r.json.data[0].correctIndex !== undefined);
  } else console.log('SKIP  admin flow (set ADMIN_EMAIL and ADMIN_PASSWORD to include it)');

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('Smoke test crashed (is the server running?)', e.message); process.exit(1); });
