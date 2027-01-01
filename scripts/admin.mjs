/**
 * Order desk for the MQ team. Uses the same database as the website.
 *
 *   npm run orders                                     open orders
 *   npm run orders -- all                              every order
 *   npm run orders -- show MQ-270101-ABC234            one order with customer, address and items
 *   npm run orders -- status MQ-270101-ABC234 shipped --carrier DHL --tracking 123 --note "Left today"
 *   npm run orders -- reset-link customer@example.com  one-time password link, valid for an hour
 *
 * Statuses: received, confirmed, preparing, shipped, delivered, cancelled.
 */
import { createHash, randomBytes } from "node:crypto";
import { existsSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { parseArgs } from "node:util";
import { createClient } from "@libsql/client";
import { LOCAL_DATABASE_URL, schema } from "../lib/server/schema.mjs";
import { CANCELLED, getOrderStep, ORDER_STEPS } from "../lib/shop/order-status.mjs";

for (const file of [".env.local", ".env"]) if (existsSync(file)) process.loadEnvFile(file);

const url = process.env.DATABASE_URL?.trim() || LOCAL_DATABASE_URL;
if (url.startsWith("file:")) mkdirSync(dirname(url.slice(5)), { recursive: true });
const db = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN?.trim() || undefined });
await db.batch(schema, "write");

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: { carrier: { type: "string" }, tracking: { type: "string" }, note: { type: "string" } },
});
const [command = "open", target = "", status = ""] = positionals;

const money = (cents) => (cents === null ? "price on request" : `$${(cents / 100).toFixed(2)}`);
const date = (at) => new Date(at).toISOString().slice(0, 16).replace("T", " ");
const fail = (message) => {
  console.error(message);
  process.exit(1);
};

async function findOrder() {
  const { rows } = await db.execute({
    sql: `SELECT o.*, u.first_name, u.last_name, u.email, u.phone FROM orders o JOIN users u ON u.id = o.user_id WHERE o.number = ?`,
    args: [target.toUpperCase()],
  });
  return rows[0] ?? fail(`No order with number "${target}".`);
}

if (command === "open" || command === "all") {
  const { rows } = await db.execute(
    `SELECT o.number, o.status, o.created_at, o.item_count, o.subtotal_cents, o.unpriced_count, u.first_name, u.last_name
     FROM orders o JOIN users u ON u.id = o.user_id
     ${command === "open" ? "WHERE o.status NOT IN ('delivered', 'cancelled')" : ""} ORDER BY o.created_at DESC`,
  );
  if (rows.length === 0) console.log(command === "open" ? "No open orders." : "No orders yet.");
  for (const o of rows) {
    const extra = o.unpriced_count ? ` + ${o.unpriced_count} to price` : "";
    console.log(`${o.number}  ${String(o.status).padEnd(9)}  ${date(o.created_at)}  ${o.first_name} ${o.last_name}  ${o.item_count} items  ${money(o.subtotal_cents)}${extra}`);
  }
} else if (command === "show") {
  const order = await findOrder();
  const { rows: items } = await db.execute({ sql: "SELECT * FROM order_items WHERE order_id = ? ORDER BY position", args: [order.id] });
  console.log(`${order.number}  ${getOrderStep(order.status).label}  ${date(order.created_at)}`);
  console.log(`Customer: ${order.first_name} ${order.last_name}, ${order.email}, ${order.phone}`);
  console.log(`Deliver to: ${Object.values(JSON.parse(order.address)).filter(Boolean).join(", ")}`);
  if (order.notes) console.log(`Notes: ${order.notes}`);
  for (const i of items) console.log(`  ${i.quantity} x ${i.name}${i.code ? ` [${i.code}]` : ""}${i.finish ? `, ${i.finish}` : ""}  ${money(i.unit_price_cents)}`);
  console.log(`Subtotal of priced items: ${money(order.subtotal_cents)}`);
} else if (command === "status") {
  const allowed = [...ORDER_STEPS, CANCELLED].map((step) => step.status);
  if (!allowed.includes(status)) fail(`Choose one of: ${allowed.join(", ")}.`);
  const order = await findOrder();
  await db.batch(
    [
      {
        sql: "UPDATE orders SET status = ?, carrier = COALESCE(?, carrier), tracking_number = COALESCE(?, tracking_number) WHERE id = ?",
        args: [status, options.carrier ?? null, options.tracking ?? null, order.id],
      },
      { sql: "INSERT INTO order_events (order_id, status, note, at) VALUES (?, ?, ?, ?)", args: [order.id, status, options.note ?? "", Date.now()] },
    ],
    "write",
  );
  console.log(`${order.number} is now "${getOrderStep(status).label}". The customer sees this in their account.`);
} else if (command === "reset-link") {
  const { rows } = await db.execute({ sql: "SELECT id, email FROM users WHERE email = ?", args: [target.toLowerCase()] });
  if (!rows[0]) fail(`No account with email "${target}".`);
  const token = randomBytes(32).toString("base64url");
  await db.batch(
    [
      { sql: "DELETE FROM auth_tokens WHERE user_id = ? AND purpose = 'reset'", args: [rows[0].id] },
      {
        sql: "INSERT INTO auth_tokens (token_hash, user_id, purpose, email, expires_at) VALUES (?, ?, 'reset', ?, ?)",
        args: [createHash("sha256").update(token).digest("hex"), rows[0].id, rows[0].email, Date.now() + 60 * 60 * 1000],
      },
    ],
    "write",
  );
  console.log("Make sure you are talking to the account owner before you share this link. It works once, for an hour:");
  console.log(new URL(`/reset-password?token=${token}`, process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").toString());
} else {
  fail("Unknown command. Use: open, all, show <number>, status <number> <status>, reset-link <email>.");
}
db.close();
