import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkoutTotals, emptyCheckout, newRequestKey, orderPayload, validateCheckout } from './checkout.js';

const items = [
  { product: { id: 1, price: 500 }, quantity: 2 },
  { product: { id: 2, price: 100 }, quantity: 1 },
];
const filled = {
  ...emptyCheckout,
  prices: { 1: '700', 2: '150' },
  city: 'Київ',
  branch: 'Відділення №1',
  customer: 'Петренко Іван',
  phone: '+38 (067) 123-45-67',
};

test('cash on delivery: the client pays our price and the difference is earned', () => {
  assert.deepEqual(checkoutTotals(items, filled.prices, 'cod'), {
    cost: 1100, clientTotal: 1550, cashOnDelivery: 1550, earning: 450,
  });
});

test('paying from balance has no cash on delivery; no price means no earning', () => {
  assert.equal(checkoutTotals(items, filled.prices, 'balance').cashOnDelivery, 0);
  assert.equal(checkoutTotals(items, { 1: '700' }, 'cod').earning, 0);
});

test('a complete order has no errors', () => {
  assert.deepEqual(validateCheckout(filled, items, 0), {});
});

test('missing recipient and delivery fields are reported', () => {
  const errors = validateCheckout({ ...emptyCheckout, prices: filled.prices }, items, 0);

  assert.deepEqual(Object.keys(errors).sort(), ['branch', 'city', 'customer', 'phone']);
});

test('cash on delivery needs a price not below the drop price', () => {
  assert.ok(validateCheckout({ ...filled, prices: { 1: '499', 2: '150' } }, items, 0).prices);
  assert.ok(validateCheckout({ ...filled, prices: {} }, items, 0).prices);
  assert.equal(validateCheckout({ ...filled, prices: {}, payment: 'balance' }, items, 5000).prices, undefined);
});

test('balance payment needs enough money', () => {
  assert.ok(validateCheckout({ ...filled, payment: 'balance' }, items, 1099).payment);
  assert.equal(validateCheckout({ ...filled, payment: 'balance' }, items, 1100).payment, undefined);
});

test('own waybill and address delivery have their own required fields', () => {
  const own = validateCheckout({ ...filled, ttnBy: 'own', ttn: '123' }, items, 0);
  const address = validateCheckout({ ...filled, delivery: 'address', street: '' }, items, 0);

  assert.ok(own.ttn);
  assert.equal(validateCheckout({ ...filled, ttnBy: 'own', ttn: '2045 0000 0000 01' }, items, 0).ttn, undefined);
  assert.deepEqual(Object.keys(address).sort(), ['house', 'street']);
});

test('the request carries ids, quantities and sale prices, no drop prices; the shown cost is only for comparison', () => {
  const body = orderPayload({ ...filled, prices: { 1: '700', 2: '' } }, items);

  assert.deepEqual(body.items, [
    { productId: 1, quantity: 2, salePrice: 700 },
    { productId: 2, quantity: 1, salePrice: null },
  ]);
  assert.deepEqual(body.recipient, { name: 'Петренко Іван', phone: '+38 (067) 123-45-67' });
  assert.equal(body.delivery.type, 'branch');
  assert.equal(body.expectedCost, 1100);
  assert.equal(JSON.stringify(body.items).includes('500'), false);
});

test('request keys are unique UUIDs', () => {
  assert.match(newRequestKey(), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.notEqual(newRequestKey(), newRequestKey());
});
