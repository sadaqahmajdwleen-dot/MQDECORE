import "server-only";
import { randomInt, randomUUID } from "node:crypto";
import type { InStatement } from "@libsql/client";
import type { AddressFields } from "@/lib/account-validation";
import { coverImage, type CartDetail } from "@/lib/shop/pricing";
import { all, one, transaction } from "./db";

export type OrderSummary = {
  id: string;
  number: string;
  status: string;
  subtotalCents: number;
  itemCount: number;
  unpricedCount: number;
  carrier: string | null;
  trackingNumber: string | null;
  createdAt: number;
};
export type OrderItem = {
  slug: string;
  name: string;
  code: string | null;
  image: string | null;
  finish: string;
  unitCents: number | null;
  quantity: number;
};
export type OrderEvent = { status: string; note: string; at: number };
export type Order = OrderSummary & { address: AddressFields; notes: string; items: OrderItem[]; events: OrderEvent[] };

const summaryColumns = `id, number, status, subtotal_cents AS subtotalCents, item_count AS itemCount,
  unpriced_count AS unpricedCount, carrier, tracking_number AS trackingNumber, created_at AS createdAt`;

/** Every query is limited to the customer's own orders. */
export const listOrders = (userId: string) =>
  all<OrderSummary>(`SELECT ${summaryColumns} FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 200`, [userId]);

export const listEvents = (orderId: string) =>
  all<OrderEvent>("SELECT status, note, at FROM order_events WHERE order_id = ? ORDER BY at, rowid", [orderId]);

export async function getOrder(userId: string, number: string): Promise<Order | null> {
  const row = await one<OrderSummary & { address: string; notes: string }>(
    `SELECT ${summaryColumns}, address, notes FROM orders WHERE user_id = ? AND number = ?`,
    [userId, number],
  );
  if (!row) return null;
  const [items, events] = await Promise.all([
    all<OrderItem>(
      `SELECT slug, name, code, image, finish, unit_price_cents AS unitCents, quantity
       FROM order_items WHERE order_id = ? ORDER BY position`,
      [row.id],
    ),
    listEvents(row.id),
  ]);
  return { ...row, address: JSON.parse(row.address) as AddressFields, items, events };
}

/** Finds the order an earlier click on “Place Order” already created. */
export const findAttempt = (userId: string, attempt: string) =>
  one<{ number: string }>("SELECT number FROM orders WHERE user_id = ? AND attempt = ?", [userId, attempt]);

// No 0/O or 1/I, so numbers are easy to read out on the phone.
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const createNumber = () => {
  const day = new Date().toISOString().slice(2, 10).replaceAll("-", "");
  return `MQ-${day}-${Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;
};

type NewOrder = {
  userId: string;
  attempt: string;
  address: AddressFields;
  notes: string;
  lines: CartDetail[];
  subtotalCents: number;
  itemCount: number;
  unpricedCount: number;
  /** Extra writes that must succeed together with the order. */
  also?: InStatement[];
};

/** Saves the order and empties the cart in one step. */
export async function createOrder(order: NewOrder) {
  const id = randomUUID();
  const number = createNumber();
  const now = Date.now();
  await transaction([
    {
      sql: `INSERT INTO orders (id, number, attempt, user_id, status, address, notes, subtotal_cents, item_count, unpriced_count, created_at)
            VALUES (?, ?, ?, ?, 'received', ?, ?, ?, ?, ?, ?)`,
      args: [
        id,
        number,
        order.attempt,
        order.userId,
        JSON.stringify(order.address),
        order.notes,
        order.subtotalCents,
        order.itemCount,
        order.unpricedCount,
        now,
      ],
    },
    ...order.lines.map((line, position) => ({
      sql: `INSERT INTO order_items (order_id, position, slug, name, code, image, finish, unit_price_cents, quantity)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        id,
        position,
        line.slug,
        line.product.name,
        line.product.code ?? null,
        coverImage(line.product),
        line.finish,
        line.unitCents,
        line.quantity,
      ],
    })),
    { sql: "INSERT INTO order_events (order_id, status, at) VALUES (?, 'received', ?)", args: [id, now] },
    { sql: "DELETE FROM cart_items WHERE user_id = ?", args: [order.userId] },
    ...(order.also ?? []),
  ]);
  return number;
}
