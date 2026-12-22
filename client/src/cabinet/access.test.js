import { test } from 'node:test';
import assert from 'node:assert/strict';
import { can, sectionsFor } from './access.js';

const keys = (user) => sectionsFor(user).map((section) => section.key);

test('each role sees its own sections', () => {
  assert.deepEqual(keys({ role: 'dropshipper' }),
    ['dashboard', 'orders', 'catalog', 'statistics', 'finance', 'partners']);
  assert.deepEqual(keys({ role: 'manager' }),
    ['dashboard', 'orders', 'products', 'categories', 'banners']);
  assert.deepEqual(keys({ role: 'admin' }), ['dashboard', 'orders', 'catalog', 'products',
    'categories', 'banners', 'statistics', 'finance', 'users', 'partners']);
});

test('guests and unknown roles see nothing', () => {
  assert.deepEqual(keys(null), []);
  assert.deepEqual(keys({ role: 'root' }), []);
  assert.equal(can(null, 'dashboard'), false);
});

test('a manager gets only the granted rights, never users', () => {
  const manager = { role: 'manager', permissions: ['banners', 'users'] };

  assert.deepEqual(keys(manager), ['dashboard', 'banners']);
  assert.equal(can(manager, 'users'), false);
});
