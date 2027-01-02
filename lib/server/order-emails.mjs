/**
 * Order emails, used by the website (new orders) and scripts/admin.mjs (updates).
 * Shipped and pickup items are always listed separately, and nothing is stated
 * that is not recorded on the order.
 */
import { getTrackingUrl } from "../shop/order-status.mjs";
import { pickupDetails } from "../shop/pickup.mjs";
import { getTotal } from "../shop/totals.mjs";

/**
 * @typedef {import("../shop/order-status.mjs").Part} Part
 * @typedef {{ name: string, code: string | null, finish: string, quantity: number, unitCents: number | null, fulfillment: string }} Item
 * @typedef {{
 *   number: string, firstName: string, email: string,
 *   carrier: string | null, trackingNumber: string | null,
 *   subtotalCents: number, unpricedCount: number, discountCents: number, shippingCents: number | null, taxCents: number | null,
 * }} EmailOrder
 * @typedef {import("./email-core.mjs").Email} Email
 */

/** @param {number} cents */
export const formatMoney = (cents) => `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** @param {Item[]} items @param {Part} part */
function itemSection(items, part) {
  const own = items.filter((item) => item.fulfillment === part);
  if (own.length === 0) return [];
  const lines = own.map(
    (item) =>
      `${item.quantity} × ${[item.name + (item.code ? ` (${item.code})` : ""), item.finish].filter(Boolean).join(", ")}: ${
        item.unitCents === null ? "price on request" : formatMoney(item.unitCents * item.quantity)
      }`,
  );
  return [{ title: part === "pickup" ? "Local pickup items (collected in person, never shipped)" : "Shipping items", lines }];
}

const pickupSection = () => {
  const lines = pickupDetails();
  return lines.length > 0 ? [{ title: "Pickup location", lines }] : [];
};

/** @param {EmailOrder} order */
const action = (order) => ({ label: "View Your Order", path: `/account/orders/${order.number}` });

/** @param {EmailOrder} order @param {Item[]} items @returns {Email} */
export function receivedEmail(order, items) {
  const ships = items.some((item) => item.fulfillment === "shipping");
  const pickup = items.some((item) => item.fulfillment === "pickup");
  const total = getTotal(order);
  const money = [
    `Items: ${formatMoney(order.subtotalCents)}${order.unpricedCount ? ` + ${order.unpricedCount} with a price on request` : ""}`,
    ...(ships ? [`Shipping: ${order.shippingCents === null ? "to be confirmed by our team" : formatMoney(order.shippingCents)}`] : []),
    ...(pickup ? ["Local pickup: no shipping charge"] : []),
    `Taxes: ${order.taxCents === null ? "to be confirmed by our team" : formatMoney(order.taxCents)}`,
    `${total.isFinal ? "Total" : "Total so far"}: ${formatMoney(total.cents)}`,
  ];
  return {
    to: order.email,
    subject: `We received your order ${order.number}`,
    paragraphs: [
      `Hello ${order.firstName},`,
      `Thank you for your order ${order.number}. Our team will contact you to confirm availability${ships ? ", shipping" : ""}${
        pickup ? ", your pickup" : ""
      } and payment. Nothing has been charged.`,
      ...(pickup && pickupDetails().length === 0 ? ["We will tell you where and when to collect your pickup items once they are ready."] : []),
    ],
    sections: [...itemSection(items, "shipping"), ...itemSection(items, "pickup"), ...(pickup ? pickupSection() : []), { title: "Summary", lines: money }],
    action: action(order),
  };
}

/** @param {EmailOrder} order */
function trackingLines({ carrier, trackingNumber }) {
  if (!trackingNumber) return [];
  const url = getTrackingUrl(carrier, trackingNumber);
  return [`Tracking number: ${trackingNumber}${carrier ? ` (${carrier})` : ""}`, ...(url ? [`Follow your shipment: ${url}`] : [])];
}

/**
 * The email for a new status, or `null` when this status does not need one.
 * @param {EmailOrder} order @param {Item[]} items @param {Part} part @param {string} status @param {string} note
 * @returns {Email | null}
 */
export function statusEmail(order, items, part, status, note) {
  const base = { to: order.email, action: action(order) };
  const hello = `Hello ${order.firstName},`;
  const extra = note ? [note] : [];
  if (status === "shipped") {
    const tracking = trackingLines(order);
    return {
      ...base,
      subject: `Your order ${order.number} has shipped`,
      paragraphs: [hello, `The items below from your order ${order.number} have been handed to the carrier.`, ...extra],
      sections: [...itemSection(items, part), ...(tracking.length > 0 ? [{ title: "Tracking", lines: tracking }] : [])],
    };
  }
  if (status === "ready_for_pickup") {
    return {
      ...base,
      subject: `Your order ${order.number} is ready for pickup`,
      paragraphs: [hello, `The items below from your order ${order.number} are ready. Please collect them in person and bring your order number.`, ...extra],
      sections: [...itemSection(items, part), ...pickupSection()],
    };
  }
  if (status === "cancelled") {
    return {
      ...base,
      subject: `Cancelled: ${part === "pickup" ? "pickup" : "shipping"} items in order ${order.number}`,
      paragraphs: [hello, `The items below from your order ${order.number} have been cancelled.`, ...extra],
      sections: itemSection(items, part),
    };
  }
  return null;
}

/** @param {EmailOrder} order @param {Item[]} items @returns {Email} */
export const trackingEmail = (order, items) => ({
  to: order.email,
  subject: `Tracking information for your order ${order.number}`,
  paragraphs: [`Hello ${order.firstName},`, `You can now follow the shipped items from your order ${order.number}.`],
  sections: [{ title: "Tracking", lines: trackingLines(order) }, ...itemSection(items, "shipping")],
  action: action(order),
});

/** @param {EmailOrder} order @returns {Email} */
export const paymentEmail = (order) => ({
  to: order.email,
  subject: `We received your payment for order ${order.number}`,
  paragraphs: [`Hello ${order.firstName},`, `We have recorded your payment of ${formatMoney(getTotal(order).cents)} for order ${order.number}. Thank you.`],
  action: action(order),
});
