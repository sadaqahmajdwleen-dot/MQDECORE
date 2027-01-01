import { formatCents } from "@/lib/shop/pricing";

type OrderTotalsProps = { itemCount: number; subtotalCents: number; unpricedCount: number; totalLabel?: string };

/** Quantity, subtotal and total. Items without a confirmed price are named, never counted as free. */
export default function OrderTotals({ itemCount, subtotalCents, unpricedCount, totalLabel = "Total" }: OrderTotalsProps) {
  const pricedCount = itemCount - unpricedCount;
  const row = "flex items-baseline justify-between gap-4";
  return (
    <dl className="space-y-3 text-[15px] text-ink tabular-nums">
      <div className={row}>
        <dt>Total quantity</dt>
        <dd>{itemCount}</dd>
      </div>
      {pricedCount > 0 && (
        <div className={row}>
          <dt>Subtotal</dt>
          <dd>{formatCents(subtotalCents)}</dd>
        </div>
      )}
      {unpricedCount > 0 && (
        <div className={row}>
          <dt>Price on request</dt>
          <dd>
            {unpricedCount} {unpricedCount === 1 ? "item" : "items"}
          </dd>
        </div>
      )}
      <div className={row}>
        <dt>Delivery</dt>
        <dd>Confirmed by our team</dd>
      </div>
      <div className={`${row} border-t border-[#e2d9c8] pt-4 font-display text-xl font-semibold text-espresso`}>
        <dt>{totalLabel}</dt>
        <dd>{pricedCount > 0 ? formatCents(subtotalCents) : "On request"}</dd>
      </div>
      {unpricedCount > 0 && pricedCount > 0 && (
        <div className="text-[13px] leading-5 text-ink-soft">
          <dt className="sr-only">Note</dt>
          <dd>The total does not include items with a price on request.</dd>
        </div>
      )}
    </dl>
  );
}
