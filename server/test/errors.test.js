import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import pg from 'pg';
import { createApp } from '../app.js';

test('a database outage is reported in Ukrainian', async (t) => {
  // Nothing listens on port 1, so every query fails
  const pool = new pg.Pool({ host: '127.0.0.1', port: 1, database: 'dropup_test' });
  const server = createApp({ pool }).listen(0);
  await once(server, 'listening');
  t.after(async () => {
    server.closeAllConnections();
    server.close();
    await pool.end();
  });
  t.mock.method(console, 'error', () => {});

  const res = await fetch(`http://localhost:${server.address().port}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'ivan@example.com', password: 'password123' }),
  });

  assert.equal(res.status, 500);
  assert.deepEqual(await res.json(), { error: 'Помилка сервера. Спробуйте пізніше' });
});
