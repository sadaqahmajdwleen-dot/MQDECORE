/**
 * Order progress. Shared by the website and scripts/admin.mjs.
 *
 * An order has up to two parts, shipping and local pickup, and each part moves
 * through its own steps. `null` means the order does not have that part.
 *
 * @typedef {"shipping" | "pickup"} Part
 * @typedef {{ shippingStatus: string | null, pickupStatus: string | null }} PartStatuses
 */
const PENDING = { status: "pending", label: "Pending", text: "We have your order and will contact you to confirm it." };

export const STEPS = {
  shipping: [
    PENDING,
    { status: "processing", label: "Processing", text: "Your items are being prepared for shipping." },
    { status: "ready_for_shipment", label: "Ready for Shipment", text: "Your items are packed and waiting for the carrier." },
    { status: "shipped", label: "Shipped", text: "Your items have been handed to the carrier." },
    { status: "in_transit", label: "In Transit", text: "Your items are on their way to you." },
    { status: "delivered", label: "Delivered", text: "Your items have arrived." },
  ],
  pickup: [
    PENDING,
    { status: "processing", label: "Processing", text: "Your items are being prepared for pickup." },
    { status: "ready_for_pickup", label: "Ready for Pickup", text: "Your items are ready. Please collect them in person." },
    { status: "picked_up", label: "Picked Up", text: "You have collected your items." },
  ],
};

export const CANCELLED = { status: "cancelled", label: "Cancelled", text: "This part of the order was cancelled." };

export const PART_LABELS = { shipping: "Shipping", pickup: "Local pickup" };
export const KIND_LABELS = { shipping: "SHIPPING", pickup: "LOCAL PICKUP", mixed: "MIXED FULFILLMENT" };

/** @param {Part} part @param {string} status */
export const getStep = (part, status) => [...STEPS[part], CANCELLED].find((step) => step.status === status) ?? PENDING;

/** @param {string | null} status */
const isOpen = (status) => status !== null && !["delivered", "picked_up", "cancelled"].includes(status);

/** @param {PartStatuses} order */
export const isOpenOrder = (order) => isOpen(order.shippingStatus) || isOpen(order.pickupStatus);

/** @param {PartStatuses} order @returns {{ part: Part, status: string }[]} */
export const getParts = ({ shippingStatus, pickupStatus }) => [
  ...(shippingStatus ? [{ part: /** @type {Part} */ ("shipping"), status: shippingStatus }] : []),
  ...(pickupStatus ? [{ part: /** @type {Part} */ ("pickup"), status: pickupStatus }] : []),
];

/** @param {PartStatuses} order @returns {"shipping" | "pickup" | "mixed"} */
export const getOrderKind = ({ shippingStatus, pickupStatus }) => (shippingStatus && pickupStatus ? "mixed" : pickupStatus ? "pickup" : "shipping");

/** One status for the whole order: pending, processing, completed or cancelled. @param {PartStatuses} order */
export function getOverallStatus(order) {
  const statuses = getParts(order).map((part) => part.status);
  if (statuses.every((status) => status === "cancelled")) return "cancelled";
  if (!isOpenOrder(order)) return "completed";
  return statuses.every((status) => status === "pending" || status === "cancelled") ? "pending" : "processing";
}

export const PAYMENT_LABELS = { unpaid: "Not paid yet", paid: "Paid", failed: "Payment failed", refunded: "Refunded" };

/** Public tracking pages of the carriers. @param {string | null} carrier @param {string | null} number */
export function getTrackingUrl(carrier, number) {
  if (!carrier || !number) return null;
  const code = encodeURIComponent(number);
  switch (carrier.trim().toUpperCase()) {
    case "UPS":
      return `https://www.ups.com/track?tracknum=${code}`;
    case "FEDEX":
      return `https://www.fedex.com/fedextrack/?trknbr=${code}`;
    case "USPS":
      return `https://tools.usps.com/go/TrackConfirmAction?tLabels=${code}`;
    default:
      return null;
  }
}
