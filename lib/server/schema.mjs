/**
 * Database schema (SQLite / libSQL). Applied automatically on first use, and by
 * scripts/admin.mjs. Every statement is idempotent; add new tables or indexes at
 * the end, and never edit a statement that has already shipped. Changes to
 * existing tables go into `migrations` below.
 */
const schema = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    username TEXT UNIQUE,
    phone TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    email_verified_at INTEGER,
    terms_accepted_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  // Only hashes of session and email tokens are stored, so a leaked database cannot be used to log in.
  `CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id)`,
  `CREATE TABLE IF NOT EXISTS auth_tokens (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    purpose TEXT NOT NULL CHECK (purpose IN ('reset', 'verify')),
    email TEXT NOT NULL,
    expires_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS auth_tokens_user ON auth_tokens(user_id, purpose)`,
  `CREATE TABLE IF NOT EXISTS rate_limits (key TEXT NOT NULL, at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS rate_limits_key ON rate_limits(key, at)`,
  `CREATE TABLE IF NOT EXISTS cart_items (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    slug TEXT NOT NULL,
    finish TEXT NOT NULL DEFAULT '',
    quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 9999),
    added_at INTEGER NOT NULL,
    PRIMARY KEY (user_id, slug, finish)
  )`,
  `CREATE TABLE IF NOT EXISTS favorites (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    slug TEXT NOT NULL,
    added_at INTEGER NOT NULL,
    PRIMARY KEY (user_id, slug)
  )`,
  `CREATE TABLE IF NOT EXISTS addresses (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    line1 TEXT NOT NULL,
    line2 TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL,
    region TEXT NOT NULL DEFAULT '',
    postal_code TEXT NOT NULL DEFAULT '',
    country TEXT NOT NULL,
    is_default INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS addresses_user ON addresses(user_id)`,
  // Address and prices are copied into the order, so later edits never change it.
  `CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    number TEXT NOT NULL UNIQUE,
    attempt TEXT NOT NULL UNIQUE,
    user_id TEXT NOT NULL REFERENCES users(id),
    status TEXT NOT NULL,
    address TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    subtotal_cents INTEGER NOT NULL,
    item_count INTEGER NOT NULL,
    unpriced_count INTEGER NOT NULL,
    carrier TEXT,
    tracking_number TEXT,
    created_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS orders_user ON orders(user_id, created_at)`,
  `CREATE TABLE IF NOT EXISTS order_items (
    order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    slug TEXT NOT NULL,
    name TEXT NOT NULL,
    code TEXT,
    image TEXT,
    finish TEXT NOT NULL DEFAULT '',
    unit_price_cents INTEGER,
    quantity INTEGER NOT NULL,
    PRIMARY KEY (order_id, position)
  )`,
  `CREATE TABLE IF NOT EXISTS order_events (
    order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    status TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS order_events_order ON order_events(order_id, at)`,
  // Shipping prices, entered by the team. See lib/shop/shipping-rates.ts for how they are applied.
  `CREATE TABLE IF NOT EXISTS shipping_rates (
    id TEXT PRIMARY KEY,
    service TEXT NOT NULL CHECK (service IN ('standard', 'expedited')),
    carrier TEXT NOT NULL,
    states TEXT NOT NULL DEFAULT '',
    zip_prefix TEXT NOT NULL DEFAULT '',
    base_cents INTEGER NOT NULL CHECK (base_cents >= 0),
    per_item_cents INTEGER NOT NULL DEFAULT 0 CHECK (per_item_cents >= 0),
    per_lb_cents INTEGER NOT NULL DEFAULT 0 CHECK (per_lb_cents >= 0),
    max_weight_lb REAL,
    max_length_in REAL,
    dim_divisor REAL
  )`,
  // Packed weight and size of one piece.
  `CREATE TABLE IF NOT EXISTS product_shipping (
    slug TEXT PRIMARY KEY,
    weight_lb REAL,
    length_in REAL,
    width_in REAL,
    height_in REAL
  )`,
  `CREATE TABLE IF NOT EXISTS migrations (id TEXT PRIMARY KEY, at INTEGER NOT NULL)`,
];

/** Each one runs once, completely or not at all. Add new ones at the end. */
const migrations = [
  {
    // Orders get separate shipping and pickup progress, charges and payment status. Existing rows are kept.
    id: "2027-01-fulfillment",
    statements: [
      ...["first_name", "last_name", "email", "phone"].map((name) => `ALTER TABLE orders ADD COLUMN customer_${name} TEXT NOT NULL DEFAULT ''`),
      `ALTER TABLE orders ADD COLUMN shipping_status TEXT`,
      `ALTER TABLE orders ADD COLUMN pickup_status TEXT`,
      `ALTER TABLE orders ADD COLUMN shipping_service TEXT`,
      `ALTER TABLE orders ADD COLUMN shipping_cents INTEGER`, // NULL = not confirmed yet
      `ALTER TABLE orders ADD COLUMN tax_cents INTEGER`, // NULL = not confirmed yet
      `ALTER TABLE orders ADD COLUMN discount_cents INTEGER NOT NULL DEFAULT 0`,
      `ALTER TABLE orders ADD COLUMN payment_status TEXT NOT NULL DEFAULT 'unpaid'`,
      `ALTER TABLE order_items ADD COLUMN fulfillment TEXT NOT NULL DEFAULT 'shipping'`,
      `ALTER TABLE order_events ADD COLUMN part TEXT NOT NULL DEFAULT 'shipping'`,
      // Every earlier order was placed for delivery.
      `UPDATE orders SET
         shipping_status = CASE status WHEN 'received' THEN 'pending' WHEN 'confirmed' THEN 'processing' WHEN 'preparing' THEN 'processing' ELSE status END,
         status = CASE status WHEN 'received' THEN 'pending' WHEN 'delivered' THEN 'completed' WHEN 'cancelled' THEN 'cancelled' ELSE 'processing' END,
         customer_first_name = (SELECT first_name FROM users WHERE id = user_id),
         customer_last_name = (SELECT last_name FROM users WHERE id = user_id),
         customer_email = (SELECT email FROM users WHERE id = user_id),
         customer_phone = (SELECT phone FROM users WHERE id = user_id)`,
      `UPDATE order_events SET status = CASE status WHEN 'received' THEN 'pending' WHEN 'confirmed' THEN 'processing' WHEN 'preparing' THEN 'processing' ELSE status END`,
    ],
  },
];

/**
 * Creates missing tables and runs the migrations this database has not had yet.
 * @param {import("@libsql/client").Client} client
 */
export async function applySchema(client) {
  await client.batch(schema, "write");
  const isDone = async (/** @type {string} */ id) =>
    (await client.execute({ sql: "SELECT 1 FROM migrations WHERE id = ?", args: [id] })).rows.length > 0;
  for (const { id, statements } of migrations) {
    if (await isDone(id)) continue;
    try {
      // The id goes first: if two servers start together, the second one stops here.
      await client.batch([{ sql: "INSERT INTO migrations (id, at) VALUES (?, ?)", args: [id, Date.now()] }, ...statements], "write");
    } catch (error) {
      if (!(await isDone(id))) throw error;
    }
  }
}

/** Default database for local development and single-server hosting (git-ignored). */
export const LOCAL_DATABASE_URL = "file:./.data/mq-decor.db";
