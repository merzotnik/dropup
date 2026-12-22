import { readFile } from 'node:fs/promises';
import { once } from 'node:events';
import pg from 'pg';
import { createApp } from '../app.js';

const TEST_DB = 'dropup_test';
const schemaUrl = new URL('../db/schema.sql', import.meta.url);

// Connection settings come from PG* variables; DATABASE_URL is deliberately ignored
async function createTestDatabase() {
  const client = new pg.Client({ database: 'postgres' });
  await client.connect();
  try {
    const { rowCount } = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [TEST_DB]);
    if (!rowCount) await client.query(`CREATE DATABASE ${TEST_DB}`);
  } finally {
    await client.end();
  }
}

// Starts the app on a random port against an empty test database
export async function startTestApp({ limits } = {}) {
  await createTestDatabase();
  const pool = new pg.Pool({ database: TEST_DB });

  const { rows } = await pool.query('SELECT current_database() AS name');
  if (rows[0].name !== TEST_DB) throw new Error(`Refusing to truncate database ${rows[0].name}`);

  await pool.query(await readFile(schemaUrl, 'utf8'));
  await pool.query('TRUNCATE sessions, users RESTART IDENTITY CASCADE');

  const server = createApp({ pool, limits }).listen(0);
  await once(server, 'listening');

  return {
    url: `http://localhost:${server.address().port}`,
    pool,
    async close() {
      server.closeAllConnections();
      server.close();
      await pool.end();
    },
  };
}
