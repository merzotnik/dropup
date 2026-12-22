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

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email         TEXT NOT NULL,
  first_name    TEXT NOT NULL,
  last_name     TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'dropshipper'
                CHECK (role IN ('admin', 'manager', 'dropshipper')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- One account per email, whatever the letter case
CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_idx ON users (lower(email));

-- Only a hash of the session token is stored
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
