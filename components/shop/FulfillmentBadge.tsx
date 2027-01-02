import Link from "next/link";
import { DeliveryIcon, MapPinIcon } from "@/components/ui/Icons";
import type { Product } from "@/lib/catalog";
import { getFulfillment, PICKUP_MESSAGE, type Fulfillment } from "@/lib/shop/fulfillment";

/** Gold for shipping, dark walnut for local pickup, so the two are never confused. */
export function FulfillmentBadge({ type, className = "" }: { type: Fulfillment; className?: string }) {
  const pickup = type === "pickup";
  const Icon = pickup ? MapPinIcon : DeliveryIcon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-[13px] leading-5 font-bold ${
        pickup ? "bg-espresso tracking-[0.05em] text-gold-light" : "bg-[#f3e6cb] text-[#5f4519]"
      } ${className}`}
    >
      <Icon className="size-4 shrink-0" strokeWidth={1.8} />
      {pickup ? "LOCAL PICKUP ONLY" : "Ships Across the USA"}
    </span>
  );
}

/** How the customer receives this product. Shown beside Add to Cart on product pages. */
export function FulfillmentNotice({ product, className = "" }: { product: Product; className?: string }) {
  const type = getFulfillment(product);
  return (
    <div className={`rounded-[6px] border border-gold/60 bg-[#faf5ea] p-4 ${className}`}>
      <FulfillmentBadge type={type} />
      <p className="mt-2 text-[15px] leading-6 text-ink">
        {type === "pickup" ? PICKUP_MESSAGE : "We ship this product to all 50 U.S. states."}{" "}
        <Link
          href={type === "pickup" ? "/shipping#pickup" : "/shipping"}
          className="rounded-sm font-bold text-gold-dark underline underline-offset-4 hover:text-espresso focus-visible:outline-2 focus-visible:outline-gold"
        >
          {type === "pickup" ? "How pickup works" : "How shipping works"}
        </Link>
      </p>
    </div>
  );
}
