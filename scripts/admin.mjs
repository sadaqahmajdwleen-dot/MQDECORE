/**
 * Order desk for the MQ team. Uses the same database as the website.
 *
 *   npm run orders                                     open orders
 *   npm run orders -- all                              every order
 *   npm run orders -- shipping | pickup | mixed        open orders of one kind
 *   npm run orders -- show MQ-270101-ABC234            one order with customer, address and items
 *
 * Progress. Shipping and pickup move separately; `--part` is only needed when a mixed order makes it unclear.
 *   npm run orders -- status MQ-270101-ABC234 shipped --carrier UPS --tracking 1Z999 --note "Left today"
 *   npm run orders -- status MQ-270101-ABC234 ready_for_pickup --note "Ask for the front desk"
 *   npm run orders -- status MQ-270101-ABC234 processing --part pickup        (shipping, pickup or all)
 *   npm run orders -- track MQ-270101-ABC234 --carrier FedEx --tracking 7712  add tracking later
 *     Shipping: pending, processing, ready_for_shipment, shipped, in_transit, delivered, cancelled.
 *     Pickup:   pending, processing, ready_for_pickup, picked_up, cancelled.
 *
 * Money. Amounts are in dollars.
 *   npm run orders -- quote MQ-270101-ABC234 --shipping 45 --tax 12.50 --discount 10 --item 2=149.99
 *   npm run orders -- payment MQ-270101-ABC234 paid                           (unpaid, paid, failed, refunded)
 *
 * Shipping prices. Without rates, checkout says that the team will confirm the price.
 *   npm run orders -- rates
 *   npm run orders -- rate-add standard --carrier UPS --base 12 --per-item 3 --per-lb 0.80
 *       optional: --states AK,HI  --zip 902  --max-weight 150  --max-length 96  --dim-divisor 139
 *   npm run orders -- rate-remove <id>
 *   npm run orders -- size mq-1-half-arch-led-mirror --weight 22 --dimensions 40x26x5      packed, pounds and inches
 *
 *   npm run orders -- reset-link customer@example.com  one-time password link, valid for an hour
 *
 * Customers get an email when items ship, are ready for pickup or are cancelled, when tracking is added and when a
 * payment is recorded. Add --no-email to skip it.
 */
import { createHash, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import { parseArgs } from "node:util";
import { createClient } from "@libsql/client";

for (const file of [".env.local", ".env"]) if (existsSync(file)) process.loadEnvFile(file);

// Loaded after the settings above, which these modules read.
const { applySchema, LOCAL_DATABASE_URL } = await import("../lib/server/schema.mjs");
const { isEmailConfigured, sendEmail } = await import("../lib/server/email-core.mjs");
const { formatMoney, paymentEmail, statusEmail, trackingEmail } = await import("../lib/server/order-emails.mjs");
const { CANCELLED, getOrderKind, getOverallStatus, getParts, getStep, isOpenOrder, KIND_LABELS, PART_LABELS, PAYMENT_LABELS, STEPS } = await import(
  "../lib/shop/order-status.mjs"
);
const { pickupLocation } = await import("../lib/shop/pickup.mjs");
const { getTotal } = await import("../lib/shop/totals.mjs");
const { toStateCode } = await import("../lib/shop/us-states.mjs");

const text = { type: "string" };
const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    ...Object.fromEntries(
      ["carrier", "tracking", "note", "part", "shipping", "tax", "discount", "base", "per-item", "per-lb", "states", "zip", "max-weight", "max-length", "dim-divisor", "weight", "dimensions"].map((name) => [name, text]),
    ),
    item: { type: "string", multiple: true },
    "no-email": { type: "boolean" },
  },
});
const [command = "open", target = "", status = ""] = positionals;

const url = process.env.DATABASE_URL?.trim() || LOCAL_DATABASE_URL;
if (url.startsWith("file:")) mkdirSync(dirname(url.slice(5)), { recursive: true });
const db = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN?.trim() || undefined });
// Wait for the website to finish writing instead of failing.
if (url.startsWith("file:")) await db.execute("PRAGMA busy_timeout = 10000");
await applySchema(db);

const money = (cents, missing = "price on request") => (cents === null ? missing : formatMoney(cents));
const date = (at) => new Date(at).toISOString().slice(0, 16).replace("T", " ");
const fail = (message) => {
  console.error(message);
  process.exit(1);
};
/** "12.50" → 1250. `undefined` when the option was not given. */
const dollars = (value, name) => {
  if (value === undefined) return undefined;
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(value)) fail(`--${name} needs an amount in dollars, for example 12.50.`);
  return Math.round(Number(value) * 100);
};
const positive = (value, name) => {
  if (value === undefined) return null;
  if (!(Number(value) > 0)) fail(`--${name} needs a number above zero.`);
  return Number(value);
};

const columns = `o.id, o.number, o.address, o.notes, o.carrier, o.tracking_number AS trackingNumber, o.created_at AS createdAt,
  o.item_count AS itemCount, o.subtotal_cents AS subtotalCents, o.unpriced_count AS unpricedCount, o.discount_cents AS discountCents,
  o.shipping_cents AS shippingCents, o.tax_cents AS taxCents, o.shipping_service AS shippingService, o.payment_status AS paymentStatus,
  o.shipping_status AS shippingStatus, o.pickup_status AS pickupStatus,
  o.customer_first_name AS firstName, o.customer_last_name AS lastName, o.customer_email AS email, o.customer_phone AS phone`;

async function findOrder() {
  const { rows } = await db.execute({ sql: `SELECT ${columns} FROM orders o WHERE o.number = ?`, args: [target.toUpperCase()] });
  return rows[0] ? { ...rows[0] } : fail(`No order with number "${target}".`);
}
async function findItems(order) {
  const { rows } = await db.execute({
    sql: `SELECT position, name, code, finish, quantity, unit_price_cents AS unitCents, fulfillment FROM order_items WHERE order_id = ? ORDER BY position`,
    args: [order.id],
  });
  return rows;
}
/** Sends an email and reports honestly what happened. */
async function notify(email) {
  if (!email || options["no-email"]) return;
  if (!isEmailConfigured()) return console.log("No email was sent: RESEND_API_KEY and EMAIL_FROM are not set.");
  console.log((await sendEmail(email)) ? `Email sent: "${email.subject}".` : "The email could NOT be sent. Please contact the customer yourself.");
}
const describeParts = (order) => getParts(order).map(({ part, status: s }) => `${PART_LABELS[part]}: ${getStep(part, s).label}`).join(", ");
const event = (order, part, name, note = "") => ({
  sql: "INSERT INTO order_events (order_id, part, status, note, at) VALUES (?, ?, ?, ?, ?)",
  args: [order.id, part, name, note, Date.now()],
});

const lists = { open: isOpenOrder, all: () => true };
for (const kind of ["shipping", "pickup", "mixed"]) lists[kind] = (order) => isOpenOrder(order) && getOrderKind(order) === kind;

if (Object.hasOwn(lists, command)) {
  const { rows } = await db.execute(`SELECT ${columns} FROM orders o ORDER BY o.created_at DESC`);
  const found = rows.filter(lists[command]);
  if (found.length === 0) console.log(command === "all" ? "No orders yet." : `No open orders${command === "open" ? "" : ` of the kind "${command}"`}.`);
  for (const o of found) {
    const extra = o.unpricedCount ? ` + ${o.unpricedCount} to price` : "";
    console.log(
      `${o.number}  ${KIND_LABELS[getOrderKind(o)].padEnd(17)}  ${date(o.createdAt)}  ${o.firstName} ${o.lastName}  ${o.itemCount} items  ${money(getTotal(o).cents)}${extra}  ${PAYMENT_LABELS[o.paymentStatus]}  ${describeParts(o)}`,
    );
  }
} else if (command === "show") {
  const order = await findOrder();
  const items = await findItems(order);
  const total = getTotal(order);
  console.log(`${order.number}  ${KIND_LABELS[getOrderKind(order)]}  ${date(order.createdAt)}`);
  console.log(`${describeParts(order)}  |  ${PAYMENT_LABELS[order.paymentStatus]}`);
  console.log(`Customer: ${order.firstName} ${order.lastName}, ${order.email}, ${order.phone}`);
  if (order.address) console.log(`Ship to: ${Object.values(JSON.parse(order.address)).filter(Boolean).join(", ")}`);
  if (order.trackingNumber) console.log(`Tracking: ${order.trackingNumber}${order.carrier ? ` (${order.carrier})` : ""}`);
  if (order.notes) console.log(`Notes: ${order.notes}`);
  for (const [part, title] of [["shipping", "SHIPPING"], ["pickup", "LOCAL PICKUP, do not ship"]]) {
    const own = items.filter((item) => item.fulfillment === part);
    if (own.length > 0) console.log(title);
    for (const i of own) console.log(`  #${i.position + 1}  ${i.quantity} x ${i.name}${i.code ? ` [${i.code}]` : ""}${i.finish ? `, ${i.finish}` : ""}  ${money(i.unitCents)}`);
  }
  console.log(`Items: ${money(order.subtotalCents)}${order.unpricedCount ? ` + ${order.unpricedCount} to price` : ""}`);
  if (order.discountCents) console.log(`Discount: -${money(order.discountCents)}`);
  console.log(`Shipping: ${money(order.shippingCents, "to be confirmed")}${order.shippingService ? ` (${order.shippingService})` : ""}`);
  console.log(`Taxes: ${money(order.taxCents, "to be confirmed")}`);
  console.log(`${total.isFinal ? "Total" : "Total so far (not final)"}: ${money(total.cents)}`);
} else if (command === "status") {
  const order = await findOrder();
  const names = (part) => [...STEPS[part], CANCELLED].map((step) => step.status);
  if (!names("shipping").includes(status) && !names("pickup").includes(status)) {
    fail(`Choose one of: ${[...new Set([...names("shipping"), ...names("pickup")])].join(", ")}.`);
  }
  if (options.part && !["shipping", "pickup", "all"].includes(options.part)) fail("--part must be shipping, pickup or all.");
  // Pickup-only items can never get a shipping status, and the other way round.
  const parts = getParts(order).filter(({ part }) => names(part).includes(status) && (!options.part || options.part === "all" || options.part === part));
  if (parts.length === 0) fail(`${order.number} is ${KIND_LABELS[getOrderKind(order)]}: "${status}"${options.part ? ` for ${options.part}` : ""} does not apply to it.`);
  if (parts.length > 1 && options.part !== "all") fail(`${order.number} is MIXED FULFILLMENT. Add --part shipping, --part pickup or --part all.`);
  const shipsNow = parts.some(({ part }) => part === "shipping");
  if ((options.carrier || options.tracking) && !shipsNow) fail("Tracking belongs to shipped items. Local pickup items are never shipped.");
  const changed = parts.filter((part) => part.status !== status);
  if (changed.length === 0) fail(`${order.number} already has this status.${options.tracking ? " Use the track command to add a tracking number." : ""}`);
  if (order.paymentStatus === "failed" && !["pending", "cancelled"].includes(status)) {
    fail("The last payment for this order failed. Record a new payment first, or set it to unpaid.");
  }
  if (status === "ready_for_pickup" && !pickupLocation && !options.note) {
    fail('Tell the customer where to collect: add --note "…", or fill in lib/shop/pickup.mjs.');
  }
  order.carrier = options.carrier ?? order.carrier;
  order.trackingNumber = options.tracking ?? order.trackingNumber;
  for (const { part } of changed) order[`${part}Status`] = status;
  await db.batch(
    [
      {
        sql: "UPDATE orders SET status = ?, shipping_status = ?, pickup_status = ?, carrier = ?, tracking_number = ? WHERE id = ?",
        args: [getOverallStatus(order), order.shippingStatus, order.pickupStatus, order.carrier, order.trackingNumber, order.id],
      },
      ...changed.map(({ part }) => event(order, part, status, options.note)),
    ],
    "write",
  );
  console.log(`${order.number} is now ${describeParts(order)}. The customer sees this in their account.`);
  const items = await findItems(order);
  for (const { part } of changed) await notify(statusEmail(order, items, part, status, options.note ?? ""));
} else if (command === "track") {
  const order = await findOrder();
  if (!order.shippingStatus) fail(`${order.number} is LOCAL PICKUP: it is never shipped and has no tracking.`);
  if (!options.tracking) fail("Add --tracking <number> and --carrier <name>.");
  order.carrier = options.carrier ?? order.carrier;
  order.trackingNumber = options.tracking;
  await db.execute({ sql: "UPDATE orders SET carrier = ?, tracking_number = ? WHERE id = ?", args: [order.carrier, order.trackingNumber, order.id] });
  console.log(`Tracking number saved for ${order.number}.`);
  await notify(trackingEmail(order, await findItems(order)));
} else if (command === "quote") {
  const order = await findOrder();
  if (order.paymentStatus === "paid") fail("This order is already paid, so its prices can't change.");
  const shipping = dollars(options.shipping, "shipping");
  if (shipping && !order.shippingStatus) fail("Local pickup orders never have a shipping charge.");
  const items = (await findItems(order)).map((item) => ({ ...item }));
  const prices = (options.item ?? []).map((value) => {
    const [position, amount = ""] = value.split("=");
    const item = items.find((i) => String(i.position + 1) === position) ?? fail(`There is no item #${position}. Use "show" to see the numbers.`);
    item.unitCents = dollars(amount, "item");
    return { sql: "UPDATE order_items SET unit_price_cents = ? WHERE order_id = ? AND position = ?", args: [item.unitCents, order.id, item.position] };
  });
  order.subtotalCents = items.reduce((sum, item) => sum + (item.unitCents ?? 0) * item.quantity, 0);
  order.unpricedCount = items.reduce((sum, item) => sum + (item.unitCents === null ? item.quantity : 0), 0);
  order.shippingCents = shipping ?? order.shippingCents;
  order.taxCents = dollars(options.tax, "tax") ?? order.taxCents;
  order.discountCents = dollars(options.discount, "discount") ?? order.discountCents;
  if (order.discountCents > order.subtotalCents) fail("The discount is higher than the price of the items.");
  await db.batch(
    [
      ...prices,
      {
        sql: "UPDATE orders SET subtotal_cents = ?, unpriced_count = ?, shipping_cents = ?, tax_cents = ?, discount_cents = ? WHERE id = ?",
        args: [order.subtotalCents, order.unpricedCount, order.shippingCents, order.taxCents, order.discountCents, order.id],
      },
    ],
    "write",
  );
  const total = getTotal(order);
  console.log(`${order.number}: ${total.isFinal ? "the final total is" : "total so far, still missing a price, shipping or tax:"} ${money(total.cents)}`);
} else if (command === "payment") {
  const order = await findOrder();
  if (!Object.hasOwn(PAYMENT_LABELS, status)) fail(`Choose one of: ${Object.keys(PAYMENT_LABELS).join(", ")}.`);
  if (order.paymentStatus === status) fail(`The payment of ${order.number} is already "${PAYMENT_LABELS[status]}".`);
  if (status === "paid") {
    if (getParts(order).every((part) => part.status === "cancelled")) fail("This order is cancelled.");
    if (!getTotal(order).isFinal) fail('The total is not final yet. Use "quote" to confirm item prices, --shipping and --tax first (0 is allowed).');
    // A paid order moves on. A part that is further along, or cancelled, stays where it is.
    for (const { part, status: current } of getParts(order)) if (current === "pending") order[`${part}Status`] = "processing";
  }
  const before = await findOrder();
  const moved = getParts(order).filter(({ part, status: s }) => before[`${part}Status`] !== s);
  await db.batch(
    [
      {
        sql: "UPDATE orders SET payment_status = ?, status = ?, shipping_status = ?, pickup_status = ? WHERE id = ?",
        args: [status, getOverallStatus(order), order.shippingStatus, order.pickupStatus, order.id],
      },
      event(order, "payment", status, options.note),
      ...moved.map(({ part, status: s }) => event(order, part, s)),
    ],
    "write",
  );
  console.log(`${order.number}: ${PAYMENT_LABELS[status]}. ${describeParts(order)}.`);
  if (status === "paid") await notify(paymentEmail(order));
} else if (command === "rates") {
  const { rows } = await db.execute("SELECT * FROM shipping_rates ORDER BY service DESC, states, zip_prefix, base_cents");
  if (rows.length === 0) console.log("No shipping rates yet. Checkout tells customers that the team will confirm the shipping price.");
  for (const r of rows) {
    const limits = [r.max_weight_lb && `up to ${r.max_weight_lb} lb`, r.max_length_in && `up to ${r.max_length_in} in`, r.dim_divisor && `size ÷ ${r.dim_divisor}`];
    const where = [r.states || "all 50 states", r.zip_prefix && `ZIP ${r.zip_prefix}…`];
    const price = [money(r.base_cents), r.per_item_cents && `${money(r.per_item_cents)} per piece`, r.per_lb_cents && `${money(r.per_lb_cents)} per lb`];
    console.log(`${r.id}  ${r.service}  ${r.carrier}  ${where.filter(Boolean).join(", ")}:  ${price.filter(Boolean).join(" + ")}  ${limits.filter(Boolean).join(", ")}`);
  }
} else if (command === "rate-add") {
  if (!["standard", "expedited"].includes(target)) fail("Choose the service: rate-add standard … or rate-add expedited …");
  if (!options.carrier || options.base === undefined) fail("A rate needs --carrier and --base.");
  const states = (options.states ?? "").split(",").filter(Boolean).map((value) => toStateCode(value) || fail(`"${value}" is not one of the 50 states.`));
  if (options.zip && !/^\d{1,5}$/.test(options.zip)) fail("--zip needs the first 1 to 5 digits of the ZIP code.");
  const id = randomBytes(4).toString("hex");
  await db.execute({
    sql: `INSERT INTO shipping_rates (id, service, carrier, states, zip_prefix, base_cents, per_item_cents, per_lb_cents, max_weight_lb, max_length_in, dim_divisor)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      id, target, options.carrier, states.join(","), options.zip ?? "",
      dollars(options.base, "base"), dollars(options["per-item"], "per-item") ?? 0, dollars(options["per-lb"], "per-lb") ?? 0,
      positive(options["max-weight"], "max-weight"), positive(options["max-length"], "max-length"), positive(options["dim-divisor"], "dim-divisor"),
    ],
  });
  console.log(`Rate ${id} saved. Checkout uses it from now on.`);
  if (options["per-lb"] || options["max-weight"] || options["max-length"] || options["dim-divisor"]) {
    console.log('It only applies to products with a saved packed weight and size (use "size").');
  }
} else if (command === "rate-remove") {
  const { rowsAffected } = await db.execute({ sql: "DELETE FROM shipping_rates WHERE id = ?", args: [target] });
  console.log(rowsAffected ? `Rate ${target} removed.` : `There is no rate "${target}".`);
} else if (command === "size") {
  const catalog = readdirSync("lib").filter((name) => /^catalog.*\.ts$/.test(name)).map((name) => readFileSync(`lib/${name}`, "utf8")).join("\n");
  if (!target || ![`slug: "${target}"`, `"slug": "${target}"`].some((entry) => catalog.includes(entry))) fail(`There is no product "${target}". Use the last part of its page address.`);
  const size = options.dimensions?.match(/^(\d+(?:\.\d+)?)x(\d+(?:\.\d+)?)x(\d+(?:\.\d+)?)$/i)?.slice(1).map(Number);
  if (options.dimensions && !size) fail("--dimensions needs length x width x height in inches, for example 40x26x5.");
  if (!options.weight && !size) fail("Add --weight, --dimensions or both.");
  await db.execute({
    sql: `INSERT INTO product_shipping (slug, weight_lb, length_in, width_in, height_in) VALUES (?, ?, ?, ?, ?)
          ON CONFLICT (slug) DO UPDATE SET weight_lb = COALESCE(excluded.weight_lb, weight_lb), length_in = COALESCE(excluded.length_in, length_in),
            width_in = COALESCE(excluded.width_in, width_in), height_in = COALESCE(excluded.height_in, height_in)`,
    args: [target, positive(options.weight, "weight"), ...(size ?? [null, null, null])],
  });
  console.log(`Packed size of ${target} saved.`);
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
  fail("Unknown command. The list of commands is at the top of scripts/admin.mjs.");
}
db.close();
