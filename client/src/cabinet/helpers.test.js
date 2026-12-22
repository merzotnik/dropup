import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paginate, orderStats, chartPoints, financeSummary, visibleTo } from './helpers.js';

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
  const list = [{ owner: 'Я' }, { owner: 'Інший' }];

  assert.deepEqual(visibleTo({ role: 'dropshipper' }, list, 'Я'), [{ owner: 'Я' }]);
  assert.equal(visibleTo({ role: 'admin' }, list, 'Я').length, 2);
  assert.equal(visibleTo({ role: 'manager' }, list, 'Я').length, 2);
  assert.deepEqual(visibleTo(null, list, 'Я'), []);
});
