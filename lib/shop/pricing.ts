import { getProduct, getProductPhoto, type Product } from "@/lib/catalog";
import { getFulfillment, type Fulfillment } from "./fulfillment";
import type { CartLine } from "./types";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const formatCents = (cents: number) => usd.format(cents / 100);

/** "$249 / piece" → 24900. `null` when the product has no confirmed price. */
export function getPriceCents(product: Product): number | null {
  const match = product.price?.match(/^\$([\d,]+(?:\.\d{1,2})?)(?:\s*\/|$)/);
  return match ? Math.round(Number(match[1].replaceAll(",", "")) * 100) : null;
}

/** The finish to use when none (or an unknown one) was chosen. */
export function resolveFinish(product: Product, finish = "") {
  if (product.finishes.length === 0) return "";
  return product.finishes.some((item) => item.name === finish) ? finish : product.finishes[0].name;
}

export type CartDetail = CartLine & { product: Product; unitCents: number | null; fulfillment: Fulfillment };

/**
 * Joins cart lines with the catalog. Lines whose product no longer exists are
 * dropped. Prices and fulfillment always come from the catalog, never from the browser.
 */
export function describeCart(cart: CartLine[]) {
  const lines = cart.flatMap((line): CartDetail[] => {
    const product = getProduct(line.slug);
    return product ? [{ ...line, product, unitCents: getPriceCents(product), fulfillment: getFulfillment(product) }] : [];
  });
  const countPieces = (fulfillment?: Fulfillment) =>
    lines.reduce((sum, line) => sum + (!fulfillment || line.fulfillment === fulfillment ? line.quantity : 0), 0);
  return {
    lines,
    /** Either list can be empty. A mixed order has both. */
    shipping: lines.filter((line) => line.fulfillment === "shipping"),
    pickup: lines.filter((line) => line.fulfillment === "pickup"),
    itemCount: countPieces(),
    shippingCount: countPieces("shipping"),
    pickupCount: countPieces("pickup"),
    subtotalCents: lines.reduce((sum, line) => sum + (line.unitCents ?? 0) * line.quantity, 0),
    /** Pieces that still need a price from the team. */
    unpricedCount: lines.reduce((sum, line) => sum + (line.unitCents === null ? line.quantity : 0), 0),
  };
}

/** Identifies exactly what the customer reviewed, so an order is never placed for a different cart. */
export const cartSignature = (lines: CartDetail[]) =>
  lines
    .map((line) => `${line.slug}|${line.finish}|${line.quantity}|${line.unitCents ?? "-"}|${line.fulfillment}`)
    .sort()
    .join("\n");

export const coverImage = (product: Product) => getProductPhoto(product)?.src ?? null;
