import { OrderError } from './read.js';

const STATUSES = ['new', 'accepted', 'sent', 'done', 'returned', 'cancelled'];
const CANCELLABLE = ['new', 'accepted', 'sent'];

export async function changeStatus(pool, rawId, status) {
  if (!STATUSES.includes(status)) throw new OrderError('Невідомий статус');
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) throw new OrderError('Замовлення не знайдено', 404);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const {
      rows: [order],
    } = await client.query('SELECT user_id, status, payment, cost FROM orders WHERE id = $1 FOR UPDATE', [id]);
    if (!order) throw new OrderError('Замовлення не знайдено', 404);
    // Cancelled is final, otherwise the refund could be paid twice
    if (order.status === 'cancelled') throw new OrderError('Скасоване замовлення не можна змінити', 409);
    if (status === 'cancelled') {
      if (!CANCELLABLE.includes(order.status)) {
        throw new OrderError('Скасувати можна лише замовлення, яке ще не отримали', 409);
      }
      if (order.payment === 'balance') {
        await client.query(
          `INSERT INTO transactions (user_id, order_id, type, amount) VALUES ($1, $2, 'refund', $3)`,
          [order.user_id, id, order.cost],
        );
      }
    }
    await client.query('UPDATE orders SET status = $2 WHERE id = $1', [id, status]);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
