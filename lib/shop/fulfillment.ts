import { getProductCollection, type CollectionSlug, type Product } from "@/lib/catalog";

export type Fulfillment = "shipping" | "pickup";

/**
 * THE fulfillment rule. Every product in these collections, now or added later,
 * is collected in person and never shipped. Everything else ships to all 50 states.
 */
const PICKUP_ONLY: ReadonlySet<CollectionSlug> = new Set<CollectionSlug>(["wall-panels"]); // Wall & Ceiling Panels

export function getFulfillment(product: Product): Fulfillment {
  const collection = getProductCollection(product);
  return collection && PICKUP_ONLY.has(collection.slug) ? "pickup" : "shipping";
}

export const PICKUP_MESSAGE = "Local Pickup Only – This product is available for in-store pickup and cannot be shipped.";
