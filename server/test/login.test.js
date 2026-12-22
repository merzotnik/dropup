import { describe, before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestApp } from './helpers.js';

const account = { email: 'ivan@example.com', password: 'password123' };

describe('login and logout', () => {
  let app;
  let firstCookie;

  const post = (path, payload, cookie) =>
    fetch(app.url + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(cookie && { cookie }) },
      body: payload && JSON.stringify(payload),
    });
  const cookieOf = (res) => res.headers.get('set-cookie')?.split(';')[0];
  const userFor = async (cookie) =>
    (await (await fetch(`${app.url}/api/auth/me`, { headers: { cookie } })).json()).user;

  before(async () => {
    app = await startTestApp({ limits: { registerPerIp: 1000, loginPerIp: 1000, loginPerEmail: 1000 } });
    const res = await post('/api/auth/register', { firstName: 'Іван', lastName: 'Франко', ...account });
    firstCookie = cookieOf(res);
  });
  after(() => app.close());

  test('login works with capitals and spaces in email', async () => {
    const res = await post('/api/auth/login', { ...account, email: '  IVAN@Example.com ' });

    assert.equal(res.status, 200);
    assert.equal((await res.json()).user.email, account.email);
    assert.notEqual(cookieOf(res), firstCookie);
  });

  test('wrong password and unknown email look identical', async () => {
    const wrong = await post('/api/auth/login', { ...account, password: 'password124' });
    const unknown = await post('/api/auth/login', { ...account, email: 'none@example.com' });

    assert.deepEqual([wrong.status, unknown.status], [401, 401]);
    assert.deepEqual(await wrong.json(), { error: 'Невірна пошта або пароль' });
    assert.deepEqual(await unknown.json(), { error: 'Невірна пошта або пароль' });
    assert.equal(cookieOf(wrong), undefined);
    assert.equal(cookieOf(unknown), undefined);
  });

  test('non-string or oversized fields are 400', async () => {
    for (const payload of [{ ...account, password: 1 }, { ...account, password: 'a'.repeat(129) }, {}]) {
      assert.equal((await post('/api/auth/login', payload)).status, 400);
    }
  });

  test('login replaces the previous session of this browser', async () => {
    const old = cookieOf(await post('/api/auth/login', account));
    const next = cookieOf(await post('/api/auth/login', account, old));

    assert.equal(await userFor(old), null);
    assert.equal((await userFor(next)).email, account.email);
  });

  test('logout kills the session', async () => {
    const cookie = cookieOf(await post('/api/auth/login', account));

    const res = await post('/api/auth/logout', undefined, cookie);

    assert.equal(res.status, 204);
    assert.match(res.headers.get('set-cookie'), /^dropup_session=;.*Expires=Thu, 01 Jan 1970/);
    assert.equal(await userFor(cookie), null);
    assert.equal((await post('/api/auth/logout')).status, 204);
  });
});
