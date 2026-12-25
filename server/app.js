import express from 'express';
import { createAuthRouter } from './auth/routes.js';
import { createOrdersRouter } from './orders/routes.js';
import { createProductsRouter } from './products/routes.js';

// Builds the app around a database pool, so tests can pass their own
export function createApp({ pool, limits }) {
  const app = express();

  // Behind a hosting proxy the client address comes from X-Forwarded-For
  if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY));

  app.use(express.json());

  // Quick check that the backend is alive
  app.get('/api/health', (req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/products', async (req, res) => {
    const { rows } = await pool.query(
      `SELECT id, slug, sku, name, category,
              price::float8, old_price::float8 AS "oldPrice", margin::float8, stock,
              tag, icon, image, images, description, specifications, tone, hit, preorder, available
       FROM products
       ORDER BY id`,
    );
    res.json(rows);
  });

  app.get('/api/categories', async (req, res) => {
    const { rows } = await pool.query(
      'SELECT name, icon, count_label AS count FROM categories ORDER BY position',
    );
    res.json(rows);
  });

  app.use('/api/auth', createAuthRouter({ pool, limits }));
  app.use('/api', createProductsRouter({ pool }));
  app.use('/api', createOrdersRouter({ pool }));

  // Express 5 passes errors from async routes here
  app.use((err, req, res, next) => {
    // Client mistakes such as broken JSON keep their 4xx status
    if (err.status >= 400 && err.status < 500) {
      return res.status(err.status).json({ error: 'Некоректний запит' });
    }
    console.error(err.message);
    res.status(500).json({ error: 'Помилка сервера. Спробуйте пізніше' });
  });

  return app;
}
