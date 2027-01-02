import "server-only";
import { randomInt, randomUUID } from "node:crypto";
import type { InStatement } from "@libsql/client";
import type { AddressFields, CustomerFields } from "@/lib/account-validation";
import type { Fulfillment } from "@/lib/shop/fulfillment";
import { coverImage, type CartDetail } from "@/lib/shop/pricing";
import type { ShippingOption } from "@/lib/shop/shipping-rates";
import { all, one, transaction } from "./db";

export type OrderSummary = {
  id: string;
  number: string;
  /** Progress of each part. `null` when the order does not have that part. */
  shippingStatus: string | null;
  pickupStatus: string | null;
  paymentStatus: string;
  subtotalCents: number;
  itemCount: number;
  unpricedCount: number;
  discountCents: number;
  /** `null` until confirmed. */
  shippingCents: number | null;
  taxCents: number | null;
  shippingService: string | null;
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
  fulfillment: Fulfillment;
};
export type OrderEvent = { part: string; status: string; note: string; at: number };
export type Order = OrderSummary & CustomerFields & { /** `null` for pickup-only orders. */ address: AddressFields | null; notes: string; items: OrderItem[]; events: OrderEvent[] };

const summaryColumns = `id, number, shipping_status AS shippingStatus, pickup_status AS pickupStatus, payment_status AS paymentStatus,
  subtotal_cents AS subtotalCents, item_count AS itemCount, unpriced_count AS unpricedCount, discount_cents AS discountCents,
  shipping_cents AS shippingCents, tax_cents AS taxCents, shipping_service AS shippingService, carrier, tracking_number AS trackingNumber, created_at AS createdAt`;

/** Every query is limited to the customer's own orders. */
export const listOrders = (userId: string) =>
  all<OrderSummary>(`SELECT ${summaryColumns} FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 200`, [userId]);

export const listEvents = (orderId: string) =>
  all<OrderEvent>("SELECT part, status, note, at FROM order_events WHERE order_id = ? ORDER BY at, rowid", [orderId]);

export async function getOrder(userId: string, number: string): Promise<Order | null> {
  const row = await one<OrderSummary & CustomerFields & { address: string; notes: string }>(
    `SELECT ${summaryColumns}, address, notes, customer_first_name AS firstName, customer_last_name AS lastName,
            customer_email AS email, customer_phone AS phone
     FROM orders WHERE user_id = ? AND number = ?`,
    [userId, number],
  );
  if (!row) return null;
  const [items, events] = await Promise.all([
    all<OrderItem>(
      `SELECT slug, name, code, image, finish, unit_price_cents AS unitCents, quantity, fulfillment
       FROM order_items WHERE order_id = ? ORDER BY position`,
      [row.id],
    ),
    listEvents(row.id),
  ]);
  return { ...row, address: row.address ? (JSON.parse(row.address) as AddressFields) : null, items, events };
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
  customer: CustomerFields;
  /** Required when something is shipped. */
  address: AddressFields | null;
  /** The confirmed shipping price, or `null` when the team still has to confirm one. */
  shippingOption: ShippingOption | null;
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
  const has = (part: Fulfillment) => order.lines.some((line) => line.fulfillment === part);
  if (has("shipping") && !order.address) throw new Error("A shipped order needs an address.");
  // Pickup never costs shipping.
  const shippingCents = has("shipping") ? (order.shippingOption?.cents ?? null) : 0;
  await transaction([
    {
      sql: `INSERT INTO orders (id, number, attempt, user_id, status, address, notes, subtotal_cents, item_count, unpriced_count, created_at,
              customer_first_name, customer_last_name, customer_email, customer_phone,
              shipping_status, pickup_status, shipping_cents, shipping_service, carrier)
            VALUES (?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        id,
        number,
        order.attempt,
        order.userId,
        order.address ? JSON.stringify(order.address) : "",
        order.notes,
        order.subtotalCents,
        order.itemCount,
        order.unpricedCount,
        now,
        order.customer.firstName,
        order.customer.lastName,
        order.customer.email,
        order.customer.phone,
        has("shipping") ? "pending" : null,
        has("pickup") ? "pending" : null,
        shippingCents,
        order.shippingOption?.service ?? null,
        order.shippingOption?.carrier ?? null,
      ],
    },
    ...order.lines.map((line, position) => ({
      sql: `INSERT INTO order_items (order_id, position, slug, name, code, image, finish, unit_price_cents, quantity, fulfillment)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
        line.fulfillment,
      ],
    })),
    ...(["shipping", "pickup"] as const).filter(has).map((part) => ({
      sql: "INSERT INTO order_events (order_id, part, status, at) VALUES (?, ?, 'pending', ?)",
      args: [id, part, now],
    })),
    { sql: "DELETE FROM cart_items WHERE user_id = ?", args: [order.userId] },
    ...(order.also ?? []),
  ]);
  return number;
}
