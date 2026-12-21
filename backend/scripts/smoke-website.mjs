import assert from 'node:assert/strict';
import { Pool } from 'pg';

const origin = new URL(process.env.SMOKE_BASE_URL ?? 'http://127.0.0.1:3000');
const database = new URL(process.env.DATABASE_URL ?? 'postgresql://invalid/unspecified');
assert.ok(['127.0.0.1', 'localhost'].includes(origin.hostname), 'Use a local API');
assert.ok(['127.0.0.1', 'localhost'].includes(database.hostname) && database.pathname.endsWith('_test'), 'Use an isolated test database');
assert.ok(process.env.SMOKE_PASSWORD, 'Set the isolated test administrator password');
const pool = new Pool({ connectionString: database.toString() });
const endpoint = '/api/website';
const page = endpoint + '/home';
const publicPage = endpoint + '/public/home';
const titleField = 'hero.together-for-better-gi-surgery-in-nepal';
const marker = 'NASG pages smoke ' + Date.now();
const draft = { fields: { [titleField]: marker }, hidden: ['conference'], sections: [] };
let created = false;
let token;
let editorId;

async function request(path, method = 'GET', body, expected = 200, authorized = true) {
  const response = await fetch(new URL(path, origin), {
    method,
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(token && authorized && { Authorization: 'Bearer ' + token }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const envelope = await response.json();
  assert.equal(response.status, expected, method + ' ' + path + ': ' + envelope.message);
  return envelope.data;
}

try {
  assert.equal((await pool.query('SELECT count(*)::int AS count FROM "WebsitePage" WHERE "Key"=$1', ['home'])).rows[0].count, 0);
  await request(page, 'GET', undefined, 401, false);
  await request(page, 'PUT', { revision: 0, content: draft }, 401, false);
  for (const path of ['/api/news', '/api/events', '/api/blogs', '/api/announcements', '/api/conferences', '/api/gallery/albums', '/api/membership/members']) {
    await request(path, 'GET', undefined, 401, false);
  }
  await request('/api/news', 'POST', {}, 401, false);
  token = (await request('/api/auth/login', 'POST', { username: 'admin', password: process.env.SMOKE_PASSWORD }, 200, false)).token;
  const adminToken = token;
  const editorEmail = 'nasg-editor-' + Date.now() + '@example.test';
  const editor = await request('/api/users', 'POST', {
    fullName: marker, email: editorEmail, role: 'Editor', password: process.env.SMOKE_PASSWORD,
  }, 201);
  editorId = editor.id;
  const editorToken = (await request('/api/auth/login', 'POST', { username: editorEmail, password: process.env.SMOKE_PASSWORD }, 200, false)).token;
  const pages = await request(endpoint);
  assert.equal(pages.length, 11);
  assert.equal((await request(page)).revision, 0);
  token = editorToken;
  assert.equal((await request(page, 'PUT', { revision: 0, content: draft })).revision, 1);
  created = true;
  assert.deepEqual(await request(publicPage, 'GET', undefined, 200, false), {});
  assert.equal((await request(page)).draft.fields[titleField], marker);
  await request(page + '/publish', 'POST', { revision: 1 }, 403);
  token = adminToken;
  await request(page + '/publish', 'POST', { revision: 1 }, 201);
  assert.deepEqual((await request(publicPage, 'GET', undefined, 200, false)).home, draft);

  const concurrent = await Promise.all(['First editor', 'Second editor'].map((title) => fetch(new URL(page, origin), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body: JSON.stringify({ revision: 1, content: { ...draft, fields: { [titleField]: title } } }),
  })));
  assert.deepEqual(concurrent.map((response) => response.status).sort(), [200, 409]);
  await request(page, 'PUT', { revision: 1, content: draft }, 409);
  await request(page + '/publish', 'POST', { revision: 1 }, 409);
  assert.equal((await request(publicPage, 'GET', undefined, 200, false)).home.fields[titleField], marker);
  await request(page + '/restore', 'POST', { revision: 2, fromRevision: 1 }, 201);
  assert.equal((await request(page)).draft.fields[titleField], marker);
  await request(page + '/publish', 'POST', { revision: 3 }, 201);
  assert.equal((await request(page)).publishedRevision, 3);
  await request('/api/users/' + editorId, 'PUT', { fullName: marker, email: editorEmail, role: 'Viewer' });
  token = editorToken;
  await request(page, 'GET', undefined, 403);
  await request('/api/news');
  await request('/api/news', 'POST', {}, 403);
  await request('/api/membership/members', 'GET', undefined, 403);
  await request('/api/upload', 'POST', undefined, 403);
  console.log('Verified NASG page catalog, authenticated editing, private drafts, publishing, conflicts, restore and public rendering data.');
} finally {
  if (created) await pool.query('DELETE FROM "WebsitePage" WHERE "Key"=$1', ['home']);
  if (editorId) await pool.query('DELETE FROM "AspNetUsers" WHERE "Id"=$1', [editorId]);
  await pool.end();
}
