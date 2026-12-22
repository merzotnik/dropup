import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword } from '../auth/password.js';

test('hash is salted and verifies only the exact password', async () => {
  const password = ' Пароль-123 ';

  const first = await hashPassword(password);
  const second = await hashPassword(password);

  assert.match(first, /^scrypt\$32768\$8\$3\$/);
  assert.notEqual(first, second);
  assert.ok(!first.includes('Пароль'));
  assert.equal(await verifyPassword(password, first), true);
  assert.equal(await verifyPassword(password.trim(), first), false);
});
