import "server-only";
import type { CartDetail } from "@/lib/shop/pricing";
import { getShippingOptions, type Destination, type Parcel, type ShippingOption, type ShippingRate } from "@/lib/shop/shipping-rates";
import { all } from "./db";

/**
 * Where shipping prices come from. Today: the rate table kept by the MQ team.
 *
 * A live UPS, FedEx or USPS connection is one more function of this type, added
 * to `sources`. It needs the company's carrier account, its API keys (server-only
 * environment variables) and a ship-from address, none of which exist yet.
 */
type RateSource = (parcels: Parcel[], to: Destination) => Promise<ShippingOption[]>;

const rateTable: RateSource = async (parcels, to) =>
  getShippingOptions(
    await all<ShippingRate>(
      `SELECT id, service, carrier, states, zip_prefix AS zipPrefix, base_cents AS baseCents, per_item_cents AS perItemCents,
              per_lb_cents AS perLbCents, max_weight_lb AS maxWeightLb, max_length_in AS maxLengthIn, dim_divisor AS dimDivisor
       FROM shipping_rates`,
    ),
    parcels,
    to,
  );

const sources: RateSource[] = [rateTable];

/** Prices for the shippable lines only. Empty when no rate covers the order: the team then confirms the price. */
export async function quoteShipping(lines: CartDetail[], to: Destination): Promise<ShippingOption[]> {
  const shippable = lines.filter((line) => line.fulfillment === "shipping");
  if (shippable.length === 0) return [];
  const sizes = new Map(
    (
      await all<Omit<Parcel, "quantity"> & { slug: string }>(
        `SELECT slug, weight_lb AS weightLb, length_in AS lengthIn, width_in AS widthIn, height_in AS heightIn
         FROM product_shipping WHERE slug IN (${shippable.map(() => "?").join(", ")})`,
        shippable.map((line) => line.slug),
      )
    ).map((row) => [row.slug, row]),
  );
  const unknown = { weightLb: null, lengthIn: null, widthIn: null, heightIn: null };
  const parcels = shippable.map((line) => ({ ...(sizes.get(line.slug) ?? unknown), quantity: line.quantity }));
  return (await Promise.all(sources.map((source) => source(parcels, to)))).flat().sort((a, b) => a.cents - b.cents);
}
