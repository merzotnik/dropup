import { test } from 'node:test';
import assert from 'node:assert/strict';
import { searchProducts } from './searchProducts.js';

const products = [
  { id: 1, name: 'Сейф збройовий', category: 'Сейфи', sku: '0-ЯОУ' },
  { id: 2, name: 'Мангал на 6 шампурів', category: 'Мангали', sku: '1-M6', hit: true },
  { id: 3, name: 'Мангал на 9 шампурів', category: 'Мангали', sku: '1-M9' },
];
const ids = (query) => searchProducts(products, query).map((p) => p.id);

test('finds by name, category or article in any letter case and word order', () => {
  assert.deepEqual(ids('СЕЙФ'), [1]);
  assert.deepEqual(ids('1-m9'), [3]);
  assert.deepEqual(ids('шампурів 9 мангал'), [3]);
});

test('hits come first', () => {
  assert.deepEqual(searchProducts([...products].reverse(), 'мангал').map((p) => p.id), [2, 3]);
});

test('an empty or unknown query finds nothing', () => {
  assert.deepEqual(ids('   '), []);
  assert.deepEqual(ids('літак'), []);
});
