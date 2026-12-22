import { describe, before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestApp } from './helpers.js';

const valid = {
  firstName: 'Іван',
  lastName: 'Франко',
  email: 'ivan@example.com',
  password: 'password123',
};

describe('registration', () => {
  let app;
  let response;
  let body;
  let cookie;

  const post = (path, payload, type = 'application/json') =>
    fetch(app.url + path, {
      method: 'POST',
      headers: { 'content-type': type },
      body: typeof payload === 'string' ? payload : JSON.stringify(payload),
    });
  const me = async (sent) => {
    const res = await fetch(`${app.url}/api/auth/me`, { headers: sent ? { cookie: sent } : {} });
    return { status: res.status, cache: res.headers.get('cache-control'), body: await res.json() };
  };

  before(async () => {
    app = await startTestApp({ limits: { registerPerIp: 1000 } });
    response = await post('/api/auth/register', { ...valid, role: 'admin' });
    body = await response.json();
    cookie = response.headers.get('set-cookie')?.split(';')[0];
  });
  after(() => app.close());

  test('register creates a dropshipper and ignores role', () => {
    assert.equal(response.status, 201);
    assert.equal(body.user.role, 'dropshipper');
    assert.equal(body.user.name, 'Іван Франко');
    assert.deepEqual(Object.keys(body.user).sort(), ['email', 'id', 'name', 'role']);
    const header = response.headers.get('set-cookie');
    for (const part of [/dropup_session=/, /HttpOnly/, /SameSite=Lax/, /Path=\//]) {
      assert.match(header, part);
    }
  });

  test('database holds only hashes', async () => {
    const users = await app.pool.query('SELECT password_hash FROM users');
    const sessions = await app.pool.query('SELECT token_hash FROM sessions');

    assert.ok(!users.rows[0].password_hash.includes(valid.password));
    assert.notEqual(sessions.rows[0].token_hash, cookie.split('=')[1]);
  });

  test('me returns the user for the cookie, null without it', async () => {
    const signedIn = await me(cookie);
    const guest = await me();

    assert.equal(signedIn.body.user.email, valid.email);
    assert.equal(signedIn.cache, 'no-store');
    assert.deepEqual(guest.body, { user: null });
  });

  test('duplicate email in another case is 409', async () => {
    const res = await post('/api/auth/register', { ...valid, email: 'IVAN@example.com' });

    assert.equal(res.status, 409);
    assert.deepEqual(await res.json(), { error: 'Користувач з такою поштою вже є' });
  });

  test('bad input is 400', async () => {
    const fresh = { ...valid, email: 'other@example.com' };
    const cases = {
      'short password': { ...fresh, password: '1234567' },
      'long password': { ...fresh, password: 'a'.repeat(129) },
      'bad email': { ...fresh, email: 'ivan' },
      'blank name': { ...fresh, firstName: '  ' },
      'number password': { ...fresh, password: 12345678 },
      'broken JSON': '{',
      'no body': '',
    };
    for (const [name, payload] of Object.entries(cases)) {
      const res = await post('/api/auth/register', payload);
      assert.equal(res.status, 400, name);
      assert.equal(typeof (await res.json()).error, 'string', name);
    }
    const form = await post(
      '/api/auth/register',
      new URLSearchParams(fresh).toString(),
      'application/x-www-form-urlencoded',
    );
    assert.equal(form.status, 400);
  });

  test('garbled and expired cookies are a guest', async () => {
    for (const bad of ['dropup_session=%E0%A4%A', 'dropup_session=abc']) {
      const result = await me(bad);
      assert.equal(result.status, 200);
      assert.deepEqual(result.body, { user: null });
    }
    await app.pool.query(`UPDATE sessions SET expires_at = now() - interval '1 second'`);
    assert.deepEqual((await me(cookie)).body, { user: null });
  });
});
