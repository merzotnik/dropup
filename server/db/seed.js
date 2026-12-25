// Creates the tables and copies the catalog from data/products.js into the database.
// Safe to run again: existing rows are updated.
import { readFile } from 'node:fs/promises';
import { pool } from './pool.js';
import { categories, products } from '../data/products.js';

const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
const client = await pool.connect();

try {
  await client.query('BEGIN');
  await client.query(schema);

  for (const [position, c] of categories.entries()) {
    await client.query(
      `INSERT INTO categories (name, icon, count_label, position)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (name) DO UPDATE SET icon = $2, count_label = $3, position = $4`,
      [c.name, c.icon, c.count, position],
    );
  }

  const columns = [
    'id', 'slug', 'sku', 'name', 'category', 'price', 'old_price', 'margin', 'stock',
    'tag', 'icon', 'image', 'images', 'description', 'specifications', 'tone', 'hit', 'preorder',
  ];
  const placeholders = columns.map((_, i) => `$${i + 1}`).join(', ');
  const updates = columns.slice(1).filter((c) => c !== 'stock').map((c) => `${c} = EXCLUDED.${c}`).join(', ');

  for (const p of products) {
    await client.query(
      `INSERT INTO products (${columns.join(', ')}) VALUES (${placeholders})
       ON CONFLICT (id) DO UPDATE SET ${updates}`,
      [
        p.id, p.slug, p.sku, p.name, p.category, p.price, p.oldPrice, p.margin, p.stock,
        p.tag ?? null, p.icon, p.image, JSON.stringify(p.images ?? []), p.description,
        JSON.stringify(p.specifications ?? []), p.tone, p.hit ?? false, p.preorder ?? false,
      ],
    );
  }

  await client.query('COMMIT');
  console.log(`Done: ${categories.length} categories, ${products.length} products`);
} catch (err) {
  await client.query('ROLLBACK');
  console.error('Seed failed:', err.message);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
