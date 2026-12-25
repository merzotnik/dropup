import { describe, before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { startTestApp } from './helpers.js';
import { setRole } from '../account/admin.js';

const ID = 900010;

describe('product availability', () => {
  let app;
  const cookies = {};

  const call = async (who, path, method = 'GET', body) => {
    const res = await fetch(app.url + path, {
      method,
      headers: { ...(who && { cookie: cookies[who] }), ...(body && { 'content-type': 'application/json' }) },
      body: body && JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  };
  const change = (who, body, id = ID) => call(who, `/api/products/${id}/availability`, 'PATCH', body);
  const product = async () => (await call(null, '/api/products')).body.find((p) => p.id === ID);
  const order = () =>
    call('dropshipper', '/api/orders', 'POST', {
      requestKey: randomUUID(),
      expectedCost: 100,
      items: [{ productId: ID, quantity: 1, salePrice: 150 }],
      ttnBy: 'shop',
      delivery: { type: 'branch', city: 'Львів', branch: 'Відділення №2' },
      recipient: { name: 'Коваль Олена', phone: '0671234567' },
      payment: 'cod',
      comment: '',
    });

  before(async () => {
    app = await startTestApp({ limits: { registerPerIp: 1000 } });
    for (const role of ['dropshipper', 'manager', 'admin']) {
      const email = `${role}@example.com`;
      const res = await fetch(`${app.url}/api/auth/register`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ firstName: 'Тест', lastName: 'Тест', email, password: 'password123' }),
      });
      cookies[role] = res.headers.get('set-cookie').split(';')[0];
      await setRole(app.pool, email, role);
    }
    await app.pool.query(
      `INSERT INTO categories (name, position) VALUES ('Тестова категорія', 999) ON CONFLICT DO NOTHING`,
    );
    await app.pool.query(
      `INSERT INTO products (id, slug, sku, name, category, price, stock)
       VALUES ($1, 'test-availability', 'ta', 'ta', 'Тестова категорія', 100, 5)
       ON CONFLICT (id) DO UPDATE SET price = 100, stock = 5, available = TRUE`,
      [ID],
    );
  });
  after(() => app.close());

  test('only a manager or an admin may change it', async () => {
    assert.equal((await change(null, { available: false, stock: 5 })).status, 401);
    assert.equal((await change('dropshipper', { available: false, stock: 5 })).status, 403);
    assert.equal((await product()).available, true);
  });

  test('a product marked out of stock cannot be ordered and keeps its quantity', async () => {
    assert.equal((await change('manager', { available: false, stock: 5 })).status, 200);
    assert.deepEqual([(await product()).available, (await product()).stock], [false, 5]);
    const res = await order();
    assert.equal(res.status, 400);
    assert.match(res.body.error, /немає в наявності/);
  });

  test('the quantity can be changed or left unknown', async () => {
    assert.equal((await change('admin', { available: true, stock: 7 })).status, 200);
    assert.equal((await product()).stock, 7);
    assert.equal((await order()).status, 201);
    assert.equal((await change('admin', { available: true, stock: null })).status, 200);
    assert.equal((await product()).stock, null);
  });

  test('bad values are refused', async () => {
    for (const body of [
      {},
      { available: 'yes', stock: 1 },
      { available: true },
      { available: true, stock: -1 },
      { available: true, stock: 1.5 },
      { available: true, stock: 1e9 },
      { available: true, stock: 0 },
    ]) {
      assert.equal((await change('admin', body)).status, 400, JSON.stringify(body));
    }
    assert.equal((await change('admin', { available: true, stock: 1 }, 123456789)).status, 404);
    assert.equal((await change('admin', { available: true, stock: 1 }, 'abc')).status, 404);
  });
});
