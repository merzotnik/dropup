CREATE TABLE IF NOT EXISTS categories (
  name        TEXT PRIMARY KEY,
  icon        TEXT,
  count_label TEXT,
  position    INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id             INTEGER PRIMARY KEY,
  slug           TEXT NOT NULL UNIQUE,
  sku            TEXT,
  name           TEXT NOT NULL,
  category       TEXT NOT NULL REFERENCES categories (name) ON UPDATE CASCADE,
  price          NUMERIC(12, 2) NOT NULL,
  old_price      NUMERIC(12, 2),
  margin         NUMERIC(12, 2),
  stock          INTEGER,
  tag            TEXT,
  icon           TEXT,
  image          TEXT,
  images         JSONB NOT NULL DEFAULT '[]',
  description    TEXT,
  specifications JSONB NOT NULL DEFAULT '[]',
  tone           TEXT,
  hit            BOOLEAN NOT NULL DEFAULT FALSE,
  preorder       BOOLEAN NOT NULL DEFAULT FALSE
);
