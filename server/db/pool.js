import pg from 'pg';

// Hosting usually gives one DATABASE_URL; locally pg reads PGHOST, PGUSER, PGPASSWORD etc.
export const pool = new pg.Pool(
  process.env.DATABASE_URL ? { connectionString: process.env.DATABASE_URL } : {},
);
