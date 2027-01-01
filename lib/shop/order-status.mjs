/** Order progress, in order. Shared by the website and scripts/admin.mjs. */
export const ORDER_STEPS = [
  { status: "received", label: "Order received", text: "We have your order and will contact you to confirm it." },
  { status: "confirmed", label: "Confirmed", text: "Availability, delivery and payment are agreed." },
  { status: "preparing", label: "Being prepared", text: "Your items are being prepared for delivery." },
  { status: "shipped", label: "On its way", text: "Your order has left our warehouse." },
  { status: "delivered", label: "Delivered", text: "Your order has arrived." },
];

export const CANCELLED = { status: "cancelled", label: "Cancelled", text: "This order was cancelled." };

/** @param {string} status */
export const getOrderStep = (status) => [...ORDER_STEPS, CANCELLED].find((step) => step.status === status) ?? ORDER_STEPS[0];

/** @param {string} status */
export const isOpenOrder = (status) => status !== "delivered" && status !== "cancelled";
