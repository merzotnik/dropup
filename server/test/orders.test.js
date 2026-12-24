import { describe, before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { startTestApp } from './helpers.js';
import { setRole, topUp } from '../account/admin.js';

const DROP = 900001;
const LIMITED = 900002;

describe('orders', () => {
  let app;
  let users = 0;

  const call = async (cookie, path, method = 'GET', body) => {
    const res = await fetch(app.url + path, {
      method,
      headers: { ...(cookie && { cookie }), ...(body && { 'content-type': 'application/json' }) },
      body: body && JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  };
  const signUp = async (role) => {
    const email = `user${++users}@example.com`;
    const res = await fetch(`${app.url}/api/auth/register`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ firstName: 'Тест', lastName: `Номер${users}`, email, password: 'password123' }),
    });
    if (role) await setRole(app.pool, email, role);
    return { email, cookie: res.headers.get('set-cookie').split(';')[0] };
  };
  const order = (changes = {}) => ({
    requestKey: randomUUID(),
    items: [{ productId: DROP, quantity: 2, salePrice: 150.5 }],
    ttnBy: 'shop',
    delivery: { type: 'branch', city: 'Львів', branch: 'Відділення №2' },
    recipient: { name: 'Коваль Олена', phone: '067 123 45 67' },
    payment: 'cod',
    comment: '',
    expectedCost: 200.2,
    ...changes,
  });
  const place = (user, changes) => call(user.cookie, '/api/orders', 'POST', order(changes));
  const orders = async (user) => (await call(user.cookie, '/api/orders')).body.orders;
  const ledger = async (user) => (await call(user.cookie, '/api/transactions')).body.transactions;
  const setStatus = (user, id, status) => call(user.cookie, `/api/orders/${id}`, 'PATCH', { status });
  const count = async (user) => (await orders(user)).length;

  before(async () => {
    app = await startTestApp({ limits: { registerPerIp: 1000 } });
    await app.pool.query(
      `INSERT INTO categories (name, position) VALUES ('Тестова категорія', 999) ON CONFLICT DO NOTHING`,
    );
    for (const [id, stock] of [[DROP, null], [LIMITED, 1]]) {
      await app.pool.query(
        `INSERT INTO products (id, slug, sku, name, category, price, stock)
         VALUES ($1, $2, $2, $2, 'Тестова категорія', 100.10, $3)
         ON CONFLICT (id) DO UPDATE SET price = 100.10, stock = $3`,
        [id, `test-${id}`, stock],
      );
    }
  });
  after(() => app.close());

  test('guests get 401', async () => {
    assert.equal((await call(null, '/api/orders')).status, 401);
    assert.equal((await call(null, '/api/orders', 'POST', order())).status, 401);
    assert.equal((await call(null, '/api/transactions')).status, 401);
  });

  test('the server computes money from its own prices', async () => {
    const user = await signUp();
    const res = await place(user, {
      items: [{ productId: DROP, quantity: 2, salePrice: 150.5, price: 0.01 }],
      cost: 1, total: 1, profit: 9999,
    });

    assert.equal(res.status, 201);
    const [saved] = await orders(user);
    assert.equal(saved.id, res.body.order.id);
    assert.equal(saved.cost, 200.2);
    assert.equal(saved.total, 301);
    assert.equal(saved.profit, 100.8);
    assert.equal(saved.status, 'new');
    assert.equal(saved.delivery, 'Нова Пошта, Львів, Відділення №2');
    assert.match(saved.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.deepEqual(saved.items, [{ productId: DROP, name: `test-${DROP}`, quantity: 2, sku: `test-${DROP}` }]);
  });

  test('a price that differs from the one shown is not charged', async () => {
    const user = await signUp();
    await topUp(app.pool, user.email, 1000);
    const res = await place(user, { payment: 'balance', expectedCost: 150 });

    assert.equal(res.status, 409);
    assert.match(res.body.error, /Ціни товарів змінилися/);
    assert.equal(await count(user), 0);
    assert.equal((await ledger(user)).length, 1);
  });

  test('bad orders are refused and nothing is saved', async () => {
    const user = await signUp();
    const item = (changes) => ({ items: [{ productId: DROP, quantity: 1, salePrice: 200, ...changes }], expectedCost: 100.1 });
    const bad = [
      item({ salePrice: 100 }),
      item({ salePrice: 200.123 }),
      item({ salePrice: 1e12 }),
      item({ salePrice: undefined }),
      item({ quantity: 0 }),
      item({ quantity: 1.5 }),
      item({ quantity: 1e9 }),
      item({ productId: 123456789 }),
      item({ productId: LIMITED, quantity: 2 }),
      { items: [] },
      { items: [item().items[0], item().items[0]] },
      { recipient: { name: 'Олена', phone: '0671234567' } },
      { recipient: { name: 'Коваль Олена', phone: '123' } },
      { delivery: { type: 'branch', city: '', branch: '' } },
      { delivery: { type: 'address', city: 'Львів', street: '', house: '' } },
      { ttnBy: 'own', ttn: '123' },
      { payment: 'card' },
      { requestKey: 'x' },
      { comment: 'я'.repeat(501) },
    ];

    for (const changes of bad) {
      const res = await place(user, changes);
      assert.equal(res.status, 400, JSON.stringify(changes));
      assert.ok(res.body.error);
    }
    assert.equal((await call(user.cookie, '/api/orders', 'POST')).status, 400);
    assert.equal(await count(user), 0);
  });

  test('the same request key creates one order, even in parallel', async () => {
    const user = await signUp();
    const body = order();
    const send = () => call(user.cookie, '/api/orders', 'POST', body);
    const results = await Promise.all([send(), send(), send()]);

    assert.equal(new Set(results.map((res) => res.body.order.id)).size, 1);
    assert.equal(await count(user), 1);
  });

  test('balance pays once: parallel orders cannot spend the same money', async () => {
    const user = await signUp();
    await topUp(app.pool, user.email, 250);
    const results = await Promise.all([
      place(user, { payment: 'balance' }),
      place(user, { payment: 'balance' }),
    ]);

    assert.deepEqual(results.map((res) => res.status).sort(), [201, 409]);
    assert.equal(await count(user), 1);
    assert.deepEqual((await ledger(user)).map((t) => [t.type, t.amount]).sort(), [['payment', 200.2], ['topup', 250]]);
  });

  test('a dropshipper sees only own records and cannot change status', async () => {
    const first = await signUp();
    const second = await signUp();
    const { body } = await place(first);

    assert.equal(await count(second), 0);
    assert.equal((await setStatus(first, body.order.id, 'done')).status, 403);
  });

  test('manager sees every order and changes status, but no finance', async () => {
    const user = await signUp();
    const manager = await signUp('manager');
    const { body } = await place(user);

    assert.ok((await orders(manager)).some((o) => o.id === body.order.id && o.owner.startsWith('Тест')));
    assert.equal((await setStatus(manager, body.order.id, 'done')).status, 200);
    assert.equal((await orders(user))[0].status, 'done');
    assert.equal((await call(manager.cookie, '/api/transactions')).status, 403);
    assert.equal((await place(manager)).status, 403);
    assert.equal((await setStatus(manager, body.order.id, 'cancelled')).status, 409);
    assert.equal((await setStatus(manager, body.order.id, 'paid')).status, 400);
    assert.equal((await setStatus(manager, 999999, 'done')).status, 404);
  });

  test('cancelling refunds a balance payment exactly once', async () => {
    const user = await signUp();
    const admin = await signUp('admin');
    await topUp(app.pool, user.email, 300);
    const { body } = await place(user, { payment: 'balance' });

    assert.equal((await setStatus(admin, body.order.id, 'cancelled')).status, 200);
    assert.equal((await setStatus(admin, body.order.id, 'new')).status, 409);
    assert.equal((await setStatus(admin, body.order.id, 'cancelled')).status, 409);
    assert.deepEqual((await ledger(user)).filter((t) => t.type === 'refund').map((t) => t.amount), [200.2]);
    assert.ok((await ledger(admin)).length >= 3);
  });

  test('admin commands refuse unknown accounts and bad amounts', async () => {
    await assert.rejects(topUp(app.pool, 'nobody@example.com', 10));
    await assert.rejects(setRole(app.pool, 'nobody@example.com', 'admin'));
    const user = await signUp();
    await assert.rejects(topUp(app.pool, user.email, -5));
    await assert.rejects(setRole(app.pool, user.email, 'root'));
  });
});
