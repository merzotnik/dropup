// Creates missing tables without touching existing data.
import { readFile } from 'node:fs/promises';
import { pool } from './pool.js';

try {
  await pool.query(await readFile(new URL('./schema.sql', import.meta.url), 'utf8'));
  console.log('Schema is up to date');
} catch (err) {
  console.error('Migration failed:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
