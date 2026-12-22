import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestApp } from './helpers.js';

test('new user defaults to dropshipper and email is unique ignoring case', async (t) => {
  const { pool, close } = await startTestApp();
  t.after(close);
  const sql = `INSERT INTO users (email, first_name, last_name, password_hash)
               VALUES ($1, 'A', 'B', 'x') RETURNING role`;

  const { rows } = await pool.query(sql, ['a@b.co']);

  assert.equal(rows[0].role, 'dropshipper');
  await assert.rejects(pool.query(sql, ['A@B.co']), { code: '23505' });
  await assert.rejects(pool.query(`UPDATE users SET role = 'root'`), { code: '23514' });
});
