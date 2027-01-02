import type { ReactNode } from "react";
import { formatCents } from "@/lib/shop/pricing";
import { getTotal } from "@/lib/shop/totals.mjs";

type OrderTotalsProps = {
  itemCount: number;
  subtotalCents: number;
  unpricedCount: number;
  /** Pieces that are shipped, and pieces that are collected. */
  shippingCount: number;
  pickupCount: number;
  /** `null` while the price is not confirmed. */
  shippingCents?: number | null;
  /** Shown instead of a price that is not confirmed. */
  shippingNote?: string;
  taxCents?: number | null;
  discountCents?: number;
};

const count = (value: number) => `${value} ${value === 1 ? "item" : "items"}`;

/** Every amount of an order. Whatever is not confirmed is named, never counted as free. */
export default function OrderTotals({
  itemCount,
  subtotalCents,
  unpricedCount,
  shippingCount,
  pickupCount,
  shippingCents = null,
  shippingNote = "Confirmed by our team",
  taxCents = null,
  discountCents = 0,
}: OrderTotalsProps) {
  const hasPrices = itemCount > unpricedCount;
  const shipping = shippingCount > 0 ? shippingCents : 0;
  const total = getTotal({ subtotalCents, unpricedCount, discountCents, shippingCents: shipping, taxCents });
  const line = (label: string, value: ReactNode) => (
    <div className="flex items-baseline justify-between gap-4">
      <dt>{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  );

  return (
    <dl className="space-y-3 text-[15px] text-ink tabular-nums">
      {shippingCount > 0 && line("Shipping items", count(shippingCount))}
      {pickupCount > 0 && line("Local pickup items", count(pickupCount))}
      {hasPrices && line("Subtotal", formatCents(subtotalCents))}
      {unpricedCount > 0 && line("Price on request", count(unpricedCount))}
      {discountCents > 0 && line("Discount", `-${formatCents(discountCents)}`)}
      {shippingCount > 0 && line("Shipping", shipping === null ? shippingNote : formatCents(shipping))}
      {pickupCount > 0 && line("Local pickup", "No shipping charge")}
      {line("Taxes", taxCents === null ? "Confirmed by our team" : formatCents(taxCents))}
      <div className="flex items-baseline justify-between gap-4 border-t border-[#e2d9c8] pt-4 font-display text-xl font-semibold text-espresso">
        <dt>{total.isFinal ? "Total" : "Estimated total"}</dt>
        <dd>{hasPrices ? formatCents(total.cents) : "On request"}</dd>
      </div>
      {!total.isFinal && hasPrices && (
        <div className="text-[13px] leading-5 text-ink-soft">
          <dt className="sr-only">Note</dt>
          <dd>Anything still to be confirmed is not included in this total.</dd>
        </div>
      )}
    </dl>
  );
}
