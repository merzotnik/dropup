import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isInStock } from './availability.js';

test('a product is in stock unless it is switched off or has none left', () => {
  assert.equal(isInStock({ available: true, stock: 5 }), true);
  assert.equal(isInStock({ available: true, stock: null }), true);
  assert.equal(isInStock({ available: false, stock: 5 }), false);
  assert.equal(isInStock({ available: true, stock: 0 }), false);
  // A product added only in the demo cabinet has neither field
  assert.equal(isInStock({}), true);
});
