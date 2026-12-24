import { Router } from 'express';
import { requireRole } from '../auth/require.js';
import { createOrder } from './create.js';
import { OrderError } from './read.js';
import { changeStatus } from './status.js';

const STAFF = ['manager', 'admin'];
const DATE = (column) => `to_char(${column} AT TIME ZONE 'Europe/Kyiv', 'YYYY-MM-DD')`;

const formatDelivery = ({ city, branch, street, house, flat }) =>
  `Нова Пошта, ${city}, ${branch ?? `${street}, ${house}${flat ? `, кв. ${flat}` : ''}`}`;

export function createOrdersRouter({ pool }) {
  const router = Router();

  router.post('/orders', requireRole(pool, 'dropshipper', 'admin'), async (req, res) => {
    const { id, created } = await createOrder(pool, req.user.id, req.body);
    res.status(created ? 201 : 200).json({ order: { id } });
  });

  router.get('/orders', requireRole(pool, 'dropshipper', ...STAFF), async (req, res) => {
    const all = STAFF.includes(req.user.role);
    const { rows } = await pool.query(
      `SELECT o.id, ${DATE('o.created_at')} AS date, o.customer, o.phone, o.cost::float8,
              o.total::float8, o.profit::float8, o.delivery, o.ttn, o.status, o.payment, o.comment,
              o.user_id AS "ownerId", u.first_name || ' ' || u.last_name AS owner,
              (SELECT json_agg(json_build_object('productId', i.product_id, 'name', i.name, 'quantity', i.quantity, 'sku', i.sku)
                               ORDER BY i.product_id)
               FROM order_items i WHERE i.order_id = o.id) AS items
       FROM orders o JOIN users u ON u.id = o.user_id
       ${all ? '' : 'WHERE o.user_id = $1'}
       ORDER BY o.id DESC`,
      all ? [] : [req.user.id],
    );
    res.json({ orders: rows.map((row) => ({ ...row, delivery: formatDelivery(row.delivery) })) });
  });

  router.patch('/orders/:id', requireRole(pool, ...STAFF), async (req, res) => {
    await changeStatus(pool, req.params.id, req.body?.status);
    res.json({ ok: true });
  });

  router.get('/transactions', requireRole(pool, 'dropshipper', 'admin'), async (req, res) => {
    const all = req.user.role === 'admin';
    const { rows } = await pool.query(
      `SELECT t.id, t.type, ${DATE('t.created_at')} AS date, t.amount::float8, t.order_id AS "orderId",
              t.user_id AS "ownerId", u.first_name || ' ' || u.last_name AS owner
       FROM transactions t JOIN users u ON u.id = t.user_id
       ${all ? '' : 'WHERE t.user_id = $1'}
       ORDER BY t.id DESC`,
      all ? [] : [req.user.id],
    );
    res.json({ transactions: rows });
  });

  router.use((err, req, res, next) => {
    if (!(err instanceof OrderError)) return next(err);
    return res.status(err.status).json({ error: err.message });
  });

  return router;
}
