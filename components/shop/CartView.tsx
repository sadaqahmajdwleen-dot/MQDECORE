"use client";

import Link from "next/link";
import { useMemo } from "react";
import ProductMedia from "@/components/products/ProductMedia";
import { buttonClasses } from "@/components/ui/Button";
import { ArrowLeftIcon, ArrowRightIcon, CartIcon, TrashIcon } from "@/components/ui/Icons";
import type { Fulfillment } from "@/lib/shop/fulfillment";
import { describeCart, formatCents, type CartDetail } from "@/lib/shop/pricing";
import { FulfillmentBadge } from "./FulfillmentBadge";
import OrderTotals from "./OrderTotals";
import QuantityStepper from "./QuantityStepper";
import { EmptyState, ListSkeleton } from "./ShopPage";
import { removeFromCart, setFinish, setQuantity, useShop } from "./store";

export default function CartView() {
  const ready = useShop((state) => state.ready);
  const cart = useShop((state) => state.cart);
  const user = useShop((state) => state.user);
  const details = useMemo(() => describeCart(cart), [cart]);

  if (!ready) return <ListSkeleton />;
  if (details.lines.length === 0) {
    return (
      <EmptyState icon={<CartIcon className="size-9" />} title="Your cart is empty" text="Add panels, mirrors, plants or lighting, and they will wait for you here.">
        <Link href="/products/all" className={buttonClasses("primary", "lg")}>
          Browse All Products
        </Link>
        <Link href="/favorites" className={buttonClasses("outlineDark", "lg")}>
          View Favorites
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10">
      <div>
        <div className="space-y-8">
          <CartGroup type="shipping" lines={details.shipping} />
          <CartGroup type="pickup" lines={details.pickup} />
        </div>
        <Link
          href="/products/all"
          className="group mt-6 inline-flex min-h-11 items-center gap-2 rounded-sm text-[15px] font-bold text-gold-dark hover:text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <ArrowLeftIcon className="size-4 transition-transform duration-300 group-hover:-translate-x-1" strokeWidth={2} />
          Continue Shopping
        </Link>
      </div>

      <section aria-labelledby="summary-title" className="rounded-lg border-t-2 border-gold bg-white p-6 ring-1 ring-[#e7dfd0] lg:sticky lg:top-28">
        <h2 id="summary-title" className="mb-5 font-display text-2xl font-semibold text-espresso">
          Order Summary
        </h2>
        <OrderTotals {...details} shippingNote="Calculated at checkout" />
        {/* The server decides: guests are sent to log in first, then straight back to checkout. */}
        <Link href="/checkout" prefetch={false} className={`group mt-6 w-full ${buttonClasses("primary", "lg")}`}>
          Proceed to Checkout
          <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} />
        </Link>
        <p className="mt-4 text-[13px] leading-5 text-ink-soft">
          {user ? "" : "You will log in or create an account at checkout. Your cart stays as it is. "}
          No online payment: our team confirms availability{details.shippingCount > 0 && ", shipping"}{details.pickupCount > 0 && ", pickup"} and payment with you.
        </p>
      </section>
    </div>
  );
}

const groups = {
  shipping: { title: "Shipping Items", text: "Shipped to your address in any of the 50 U.S. states." },
  pickup: { title: "Local Pickup Items", text: "You collect these products in person. They cannot be shipped and have no shipping charge." },
};

/** Cart lines that reach the customer the same way, with their own subtotal. */
function CartGroup({ type, lines }: { type: Fulfillment; lines: CartDetail[] }) {
  if (lines.length === 0) return null;
  const { title, text } = groups[type];
  const priced = lines.filter((line) => line.unitCents !== null);
  const subtotal = priced.reduce((sum, line) => sum + (line.unitCents ?? 0) * line.quantity, 0);
  const id = `${type}-items`;
  return (
    <section aria-labelledby={id}>
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2 id={id} className="font-display text-2xl font-semibold text-espresso">
          {title}
        </h2>
        <FulfillmentBadge type={type} />
        <p className="w-full text-[15px] leading-6 text-ink-soft">{text}</p>
      </div>
      <div className="rounded-lg bg-white ring-1 ring-[#e7dfd0]">
        <ul aria-labelledby={id} className="divide-y divide-[#efe8da]">
          {lines.map((line) => (
            <CartRow key={`${line.slug}|${line.finish}`} line={line} />
          ))}
        </ul>
        <p className="flex items-baseline justify-between gap-4 border-t border-[#e2d9c8] px-4 py-3.5 text-[15px] text-ink sm:px-5">
          {title} subtotal
          <strong className="text-right text-espresso tabular-nums">
            {priced.length > 0 ? formatCents(subtotal) : "On request"}
            {priced.length > 0 && priced.length < lines.length && " + items on request"}
          </strong>
        </p>
      </div>
    </section>
  );
}

function CartRow({ line }: { line: CartDetail }) {
  const { product, finish, quantity, unitCents } = line;
  const href = `/products/${product.slug}`;
  const label = `${product.name}${product.code ? ` (${product.code})` : ""}${finish ? `, ${finish}` : ""}`;

  return (
    <li className="grid grid-cols-[88px_minmax(0,1fr)] gap-x-4 gap-y-4 p-4 sm:grid-cols-[120px_minmax(0,1fr)_auto] sm:gap-x-6 sm:p-5">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="relative block aspect-square self-start overflow-hidden rounded-[6px] bg-white ring-1 ring-[#e7dfd0]">
        <ProductMedia view={product.gallery[0]} sizes="120px" alt="" />
      </Link>

      <div className="min-w-0">
        {product.code && <p className="text-[12px] font-medium tracking-[0.06em] text-gold-dark tabular-nums">{product.code}</p>}
        <h3 className="font-display text-lg leading-snug font-semibold text-espresso">
          <Link href={href} className="rounded-sm hover:text-gold-dark focus-visible:outline-2 focus-visible:outline-gold">
            {product.name}
          </Link>
        </h3>
        <p className="mt-0.5 text-[15px] text-ink-soft tabular-nums">{product.price ?? "Price on request"}</p>
        {product.finishes.length > 0 && (
          <label className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink">
            Finish
            <select
              value={finish}
              onChange={(event) => setFinish(line, event.target.value)}
              className="h-10 max-w-full rounded-[3px] border border-[#d9cfbd] bg-white px-2 text-base focus:border-gold-dark focus:ring-2 focus:ring-gold/30 focus:outline-none sm:text-sm"
            >
              {product.finishes.map((item) => (
                <option key={item.name}>{item.name}</option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="col-span-2 flex items-center justify-between gap-4 sm:col-span-1 sm:flex-col sm:items-end">
        <p className="order-2 font-semibold text-espresso tabular-nums sm:order-none">
          {unitCents === null ? "On request" : formatCents(unitCents * quantity)}
        </p>
        <div className="flex items-center gap-1">
          <QuantityStepper value={quantity} onChange={(value) => setQuantity(line, value)} label={`Quantity of ${label}`} />
          <button
            type="button"
            aria-label={`Remove from cart: ${label}`}
            title="Remove"
            onClick={() => removeFromCart(line)}
            className="flex size-11 items-center justify-center rounded-[3px] text-ink-soft transition-colors hover:text-red-700 focus-visible:outline-2 focus-visible:outline-gold"
          >
            <TrashIcon className="size-5" />
          </button>
        </div>
      </div>
    </li>
  );
}
