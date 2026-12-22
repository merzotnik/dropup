import express from 'express';

// Builds the app around a database pool, so tests can pass their own
export function createApp({ pool }) {
  const app = express();

  app.use(express.json());

  // Quick check that the backend is alive
  app.get('/api/health', (req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/products', async (req, res) => {
    const { rows } = await pool.query(
      `SELECT id, slug, sku, name, category,
              price::float8, old_price::float8 AS "oldPrice", margin::float8, stock,
              tag, icon, image, images, description, specifications, tone, hit, preorder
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

  // Express 5 passes errors from async routes here
  app.use((err, req, res, next) => {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  });

  return app;
}
