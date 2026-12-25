import { Router } from 'express';
import { requireRole } from '../auth/require.js';

const MAX_STOCK = 1_000_000;

export function createProductsRouter({ pool }) {
  const router = Router();

  router.patch('/products/:id/availability', requireRole(pool, 'manager', 'admin'), async (req, res) => {
    const { available, stock } = req.body ?? {};
    // null means the quantity is not tracked
    const validStock = stock === null || (Number.isInteger(stock) && stock >= 0 && stock <= MAX_STOCK);
    if (typeof available !== 'boolean' || !validStock) {
      return res.status(400).json({ error: 'Кількість має бути цілим числом від 0 або порожньою' });
    }
    if (available && stock === 0) {
      return res.status(400).json({ error: 'Щоб товар був у наявності, вкажіть кількість більше нуля' });
    }

    const id = Number(req.params.id);
    const { rowCount } =
      Number.isInteger(id) && id > 0 && id <= 2147483647
        ? await pool.query('UPDATE products SET available = $2, stock = $3 WHERE id = $1', [id, available, stock])
        : { rowCount: 0 };
    if (!rowCount) return res.status(404).json({ error: 'Товар не знайдено' });
    return res.json({ ok: true });
  });

  return router;
}
