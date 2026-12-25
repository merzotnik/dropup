import { OrderError, readOrder, toKopecks } from './read.js';

export const BALANCE_SQL = `SELECT COALESCE(SUM(
    CASE WHEN type IN ('topup', 'refund', 'earning') THEN amount ELSE -amount END
  ), 0)::float8 AS balance FROM transactions WHERE user_id = $1`;

// Takes drop prices from the catalog and computes the money of the order
async function price(client, order) {
  const { rows } = await client.query(
    'SELECT id, name, sku, price::float8, stock, available FROM products WHERE id = ANY($1)',
    [order.items.map((item) => item.productId)],
  );
  const lines = order.items.map((item) => {
    const product = rows.find((row) => row.id === item.productId);
    if (!product) throw new OrderError('Одного з товарів більше немає в каталозі. Оновіть кошик');
    if (!product.available || product.stock === 0) {
      throw new OrderError(`Товару «${product.name}» немає в наявності`);
    }
    if (product.stock !== null && item.quantity > product.stock) {
      throw new OrderError(`Товару «${product.name}» є лише ${product.stock} шт`);
    }
    const drop = toKopecks(product.price);
    if (order.payment === 'cod' && !(item.salePrice >= drop)) {
      throw new OrderError('Вкажіть вашу ціну не нижчу за ціну дропу');
    }
    return { ...item, name: product.name, sku: product.sku, price: drop };
  });

  const sum = (priceOf) => lines.reduce((total, line) => total + priceOf(line) * line.quantity, 0);
  const cost = sum((line) => line.price);
  const clientTotal = sum((line) => line.salePrice ?? 0);
  const priced = lines.every((line) => line.salePrice !== null);
  return {
    lines,
    cost,
    total: order.payment === 'cod' ? clientTotal : cost,
    profit: priced ? clientTotal - cost : 0,
  };
}

async function insert(client, userId, order) {
  const { lines, cost, total, profit } = await price(client, order);
  // Only a comparison: nobody is charged a sum other than the one on their screen
  if (cost !== order.expectedCost) {
    throw new OrderError('Ціни товарів змінилися. Оновіть сторінку та додайте товари знову', 409);
  }

  if (order.payment === 'balance') {
    const { rows } = await client.query(BALANCE_SQL, [userId]);
    if (toKopecks(rows[0].balance) < cost) throw new OrderError('На балансі недостатньо коштів', 409);
  }

  const {
    rows: [{ id }],
  } = await client.query(
    `INSERT INTO orders (user_id, request_key, ttn, delivery, customer, phone, payment, comment, cost, total, profit)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id`,
    [userId, order.requestKey, order.ttn, order.delivery, order.customer, order.phone, order.payment,
      order.comment, cost / 100, total / 100, profit / 100],
  );
  for (const line of lines) {
    await client.query(
      `INSERT INTO order_items (order_id, product_id, name, sku, price, sale_price, quantity)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [id, line.productId, line.name, line.sku, line.price / 100,
        line.salePrice === null ? null : line.salePrice / 100, line.quantity],
    );
  }
  if (order.payment === 'balance') {
    await client.query(
      `INSERT INTO transactions (user_id, order_id, type, amount) VALUES ($1, $2, 'payment', $3)`,
      [userId, id, cost / 100],
    );
  }
  return id;
}

export async function createOrder(pool, userId, body) {
  const order = readOrder(body);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // One order at a time per user: the balance check and the repeat check cannot race
    await client.query('SELECT 1 FROM users WHERE id = $1 FOR UPDATE', [userId]);
    const { rows } = await client.query('SELECT id FROM orders WHERE user_id = $1 AND request_key = $2', [
      userId,
      order.requestKey,
    ]);
    const result = rows.length
      ? { id: rows[0].id, created: false }
      : { id: await insert(client, userId, order), created: true };
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
