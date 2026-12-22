import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestApp } from './helpers.js';

async function start(t, limits) {
  const app = await startTestApp({ limits });
  t.after(() => app.close());
  return (path, payload) =>
    fetch(app.url + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
}

const login = (email) => ({ email, password: 'wrong-password' });
const newUser = (email) => ({ firstName: 'A', lastName: 'B', email, password: 'password123' });

test('failed logins are limited per email, whatever its case', async (t) => {
  const post = await start(t, { loginPerEmail: 2 });
  const statuses = [];
  for (const email of ['ivan@example.com', 'ivan@example.com', 'IVAN@example.com']) {
    statuses.push((await post('/api/auth/login', login(email))).status);
  }

  assert.deepEqual(statuses, [401, 401, 429]);
  assert.equal((await post('/api/auth/login', login('other@example.com'))).status, 401);
});

test('failed logins are limited per address', async (t) => {
  const post = await start(t, { loginPerIp: 2 });
  await post('/api/auth/login', login('a@example.com'));
  await post('/api/auth/login', login('b@example.com'));

  const res = await post('/api/auth/login', login('c@example.com'));

  assert.equal(res.status, 429);
  assert.deepEqual(await res.json(), { error: 'Забагато спроб. Спробуйте пізніше' });
});

test('registrations are limited per address', async (t) => {
  const post = await start(t, { registerPerIp: 2 });
  await post('/api/auth/register', newUser('a@example.com'));
  await post('/api/auth/register', newUser('b@example.com'));

  const res = await post('/api/auth/register', newUser('c@example.com'));

  assert.equal(res.status, 429);
});
