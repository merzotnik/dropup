// npm run role -- user@example.com admin
// npm run balance -- user@example.com 1000
import { setRole, topUp } from '../account/admin.js';
import { pool } from './pool.js';

const [action, email, value] = process.argv.slice(2);

try {
  if (action === 'role') await setRole(pool, email, value);
  else if (action === 'balance') await topUp(pool, email, Number(value));
  else throw new Error('Невідома команда');
  console.log('Готово');
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
