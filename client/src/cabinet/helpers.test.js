import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paginate, orderStats, chartPoints, financeSummary, visibleTo, productTotals, todayIso } from './helpers.js';

test('paginate keeps the page inside the range', () => {
  assert.deepEqual(paginate([1, 2, 3], 9, 2), { items: [3], page: 2, pages: 2, from: 3, to: 3, total: 3 });
  assert.deepEqual(paginate([], 1, 10), { items: [], page: 1, pages: 1, from: 0, to: 0, total: 0 });
});

test('order stats count statuses and only completed money', () => {
  const stats = orderStats([
    { status: 'done', total: 1000, profit: 200 },
    { status: 'new', total: 500, profit: 100 },
    { status: 'returned', total: 300, profit: 50 },
  ]);

  assert.equal(stats.created, 3);
  assert.equal(stats.done, 1);
  assert.equal(stats.inWork, 1);
  assert.equal(stats.profit, 200);
  assert.equal(stats.average, 1000);
  assert.equal(stats.doneRate, 33);
  assert.equal(orderStats([]).doneRate, 0);
});

test('a chart of zeros is a flat line at the bottom', () => {
  assert.equal(chartPoints([0, 0, 0], 100, 50), '0,50 50,50 100,50');
  assert.equal(chartPoints([0, 2], 100, 50), '0,50 100,0');
  assert.equal(chartPoints([], 100, 50), '');
});

test('finance summary: balance is earnings minus payouts and write-offs', () => {
  const summary = financeSummary(
    [{ type: 'earning', amount: 100 }, { type: 'payout', amount: 30 }, { type: 'writeoff', amount: 10 }],
    [{ status: 'sent', profit: 7 }, { status: 'done', profit: 100 }],
  );

  assert.deepEqual(summary, { balance: 60, paid: 30, writtenOff: 10, inTransit: 7 });
});

test('a dropshipper sees only own records, staff see everything', () => {
  const list = [{ ownerId: 1 }, { ownerId: 2 }];

  assert.deepEqual(visibleTo({ id: 1, role: 'dropshipper' }, list), [{ ownerId: 1 }]);
  assert.equal(visibleTo({ id: 1, role: 'admin' }, list).length, 2);
  assert.equal(visibleTo({ id: 1, role: 'manager' }, list).length, 2);
  assert.deepEqual(visibleTo(null, list), []);
});

test('a payment lowers the balance and a refund returns it', () => {
  const summary = financeSummary(
    [{ type: 'topup', amount: 500 }, { type: 'payment', amount: 200 }, { type: 'refund', amount: 50 }],
    [],
  );

  assert.equal(summary.balance, 350);
});

test('top products count quantities only in the chosen statuses, biggest first', () => {
  const item = (productId, quantity) => ({ productId, name: `p${productId}`, quantity });
  const orders = [
    { status: 'done', items: [item(1, 1), item(2, 3)] },
    { status: 'done', items: [item(1, 1)] },
    { status: 'new', items: [item(3, 9)] },
  ];

  assert.deepEqual(productTotals(orders, ['done']), [item(2, 3), item(1, 2)]);
});

test('today is the Kyiv date, also just after midnight', () => {
  assert.equal(todayIso(new Date('2026-12-24T22:30:00Z')), '2026-12-25');
});
