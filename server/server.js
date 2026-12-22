import express from 'express';
import { categories, products } from './data/products.js';

const app = express();
const PORT = 3000;

app.use(express.json());

// Quick check that the backend is alive
app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

// Catalog data: a file for now, a database later
app.get('/api/products', (req, res) => {
  res.json(products);
});

app.get('/api/categories', (req, res) => {
  res.json(categories);
});

app.listen(PORT, () => {
  console.log(`Server: http://localhost:${PORT}`);
});
