// Actions that have no screen yet: run through db/admin.js on the server
const ROLES = ['admin', 'manager', 'dropshipper'];

export async function setRole(pool, email, role) {
  if (!ROLES.includes(role)) throw new Error(`Роль має бути однією з: ${ROLES.join(', ')}`);
  const { rowCount } = await pool.query('UPDATE users SET role = $2 WHERE lower(email) = lower($1)', [email, role]);
  if (!rowCount) throw new Error('Користувача з такою поштою немає');
}

export async function topUp(pool, email, amount) {
  if (!(amount > 0 && amount <= 1_000_000)) throw new Error('Сума має бути від 0.01 до 1 000 000');
  const { rowCount } = await pool.query(
    `INSERT INTO transactions (user_id, type, amount)
     SELECT id, 'topup', $2::numeric FROM users WHERE lower(email) = lower($1)`,
    [email, amount],
  );
  if (!rowCount) throw new Error('Користувача з такою поштою немає');
}
