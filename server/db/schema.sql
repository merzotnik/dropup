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

-- Item names and prices are copied, so an order never changes with the catalog
CREATE TABLE IF NOT EXISTS orders (
  id          INTEGER GENERATED ALWAYS AS IDENTITY (START WITH 1001) PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users (id),
  request_key UUID NOT NULL,
  status      TEXT NOT NULL DEFAULT 'new'
              CHECK (status IN ('new', 'accepted', 'sent', 'done', 'returned', 'cancelled')),
  ttn         TEXT NOT NULL,
  delivery    JSONB NOT NULL,
  customer    TEXT NOT NULL,
  phone       TEXT NOT NULL,
  payment     TEXT NOT NULL CHECK (payment IN ('cod', 'balance')),
  comment     TEXT NOT NULL,
  cost        NUMERIC(12, 2) NOT NULL,
  total       NUMERIC(12, 2) NOT NULL,
  profit      NUMERIC(12, 2) NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, request_key)
);

CREATE TABLE IF NOT EXISTS order_items (
  order_id   INTEGER NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL,
  name       TEXT NOT NULL,
  sku        TEXT,
  price      NUMERIC(12, 2) NOT NULL,
  sale_price NUMERIC(12, 2),
  quantity   INTEGER NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (order_id, product_id)
);

-- The balance is never stored: it is the sum of these rows
CREATE TABLE IF NOT EXISTS transactions (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users (id),
  order_id   INTEGER REFERENCES orders (id),
  type       TEXT NOT NULL
             CHECK (type IN ('topup', 'payment', 'refund', 'earning', 'payout', 'writeoff')),
  amount     NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- "Out of stock" set by staff; the quantity in stock is kept
ALTER TABLE products ADD COLUMN IF NOT EXISTS available BOOLEAN NOT NULL DEFAULT TRUE;
