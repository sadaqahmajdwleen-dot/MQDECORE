import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AccountSkeleton, panelClass } from "@/components/account/AccountPage";
import { FormMessage } from "@/components/account/fields";
import { formatDate, KindBadge, OrderProgress, StatusBadges } from "@/components/account/OrderParts";
import { FulfillmentBadge } from "@/components/shop/FulfillmentBadge";
import OrderTotals from "@/components/shop/OrderTotals";
import PickupInfo from "@/components/shop/PickupInfo";
import { ArrowLeftIcon } from "@/components/ui/Icons";
import { getProduct } from "@/lib/catalog";
import { getOrder, type OrderItem } from "@/lib/server/orders";
import { requireUser } from "@/lib/server/session";
import type { Fulfillment } from "@/lib/shop/fulfillment";
import { PAYMENT_LABELS } from "@/lib/shop/order-status.mjs";
import { formatCents } from "@/lib/shop/pricing";

export const metadata: Metadata = { title: "Order Details" };

type Props = PageProps<"/account/orders/[number]">;

export default function OrderPage(props: Props) {
  return (
    <Suspense fallback={<AccountSkeleton />}>
      <Content {...props} />
    </Suspense>
  );
}

async function Content({ params, searchParams }: Props) {
  const { number } = await params;
  const { placed } = await searchParams;
  const user = await requireUser(`/account/orders/${encodeURIComponent(number)}`);
  const order = await getOrder(user.id, number);
  if (!order) notFound();
  const { address } = order;
  const itemsFor = (type: Fulfillment) => order.items.filter((item) => item.fulfillment === type);
  const pieces = (type: Fulfillment) => itemsFor(type).reduce((sum, item) => sum + item.quantity, 0);
  const payment = PAYMENT_LABELS[order.paymentStatus as keyof typeof PAYMENT_LABELS];

  return (
    <>
      <Link
        href="/account/orders"
        className="group inline-flex min-h-11 items-center gap-2 rounded-sm text-[15px] font-bold text-gold-dark hover:text-espresso focus-visible:outline-2 focus-visible:outline-gold"
      >
        <ArrowLeftIcon className="size-4 transition-transform duration-300 group-hover:-translate-x-1" strokeWidth={2} />
        My Orders
      </Link>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="font-display text-[1.9rem] leading-tight font-semibold text-espresso tabular-nums sm:text-[2.4rem]">{order.number}</h1>
        <KindBadge order={order} />
        <StatusBadges order={order} />
      </div>
      <p className="mt-1 text-base text-ink-soft">Placed on {formatDate(order.createdAt)}</p>
      {placed === "1" && (
        <div className="mt-6">
          <FormMessage tone="success">
            <strong>Thank you, {user.firstName}. We have your order.</strong> Our team will contact you on {order.phone} to confirm
            availability, {address ? "shipping" : "pickup"} and payment.
          </FormMessage>
        </div>
      )}

      <div className="mt-7 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <section aria-labelledby="items-title" className={panelClass}>
            <h2 id="items-title" className="font-display text-2xl font-semibold text-espresso">
              Items
            </h2>
            <ItemGroup type="shipping" items={itemsFor("shipping")} />
            <ItemGroup type="pickup" items={itemsFor("pickup")} />
          </section>
          <section aria-labelledby="totals-title" className={panelClass}>
            <h2 id="totals-title" className="mb-4 font-display text-2xl font-semibold text-espresso">
              Summary
            </h2>
            <OrderTotals {...order} shippingCount={pieces("shipping")} pickupCount={pieces("pickup")} />
            <p className="mt-4 border-t border-[#efe8da] pt-4 text-[15px] text-ink">
              Payment: <strong>{payment}</strong>
            </p>
          </section>
        </div>

        <div className="space-y-6">
          <section aria-labelledby="progress-title" className={panelClass}>
            <h2 id="progress-title" className="mb-5 font-display text-2xl font-semibold text-espresso">
              Progress
            </h2>
            <OrderProgress order={order} events={order.events} />
          </section>
          {address && (
            <section aria-labelledby="shipping-title" className={panelClass}>
              <h2 id="shipping-title" className="font-display text-2xl font-semibold text-espresso">
                Shipping address
              </h2>
              <address className="mt-3 text-base leading-7 text-ink not-italic">
                <strong>{address.fullName}</strong>
                <br />
                {[address.line1, address.line2].filter(Boolean).join(", ")}
                <br />
                {[address.city, address.region, address.postalCode].filter(Boolean).join(", ")}
                <br />
                {address.country}
                <br />
                {address.phone}
              </address>
            </section>
          )}
          {order.pickupStatus && (
            <section aria-labelledby="pickup-title" className={panelClass}>
              <h2 id="pickup-title" className="font-display text-2xl font-semibold text-espresso">
                Local pickup
              </h2>
              <PickupInfo className="mt-3 text-base leading-7 text-ink" />
            </section>
          )}
          <section aria-labelledby="customer-title" className={panelClass}>
            <h2 id="customer-title" className="font-display text-2xl font-semibold text-espresso">
              Contact
            </h2>
            <p className="mt-3 text-base leading-7 break-words text-ink">
              {order.firstName} {order.lastName}
              <br />
              {order.email}
              <br />
              {order.phone}
            </p>
            {order.notes && (
              <>
                <h3 className="mt-5 font-bold text-espresso">Your notes</h3>
                <p className="mt-1 text-base leading-7 break-words whitespace-pre-line text-ink">{order.notes}</p>
              </>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

function ItemGroup({ type, items }: { type: Fulfillment; items: OrderItem[] }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h3 className="font-bold text-espresso">{type === "pickup" ? "Local pickup items" : "Shipping items"}</h3>
        {type === "pickup" && <FulfillmentBadge type="pickup" />}
      </div>
      <ul className="mt-3 divide-y divide-[#efe8da]">
        {items.map((item) => (
          <li key={`${item.slug}|${item.finish}`} className="flex items-center gap-4 py-4 text-[15px] leading-6 last:pb-0">
            <span className="relative size-16 shrink-0 overflow-hidden rounded-[4px] bg-slot-light ring-1 ring-[#e7dfd0]">
              {item.image && <Image src={item.image} alt="" fill sizes="64px" className="bg-white object-contain p-1" />}
            </span>
            <div className="min-w-0 flex-1">
              {getProduct(item.slug) ? (
                <Link href={`/products/${item.slug}`} className="rounded-sm font-bold text-espresso hover:text-gold-dark focus-visible:outline-2 focus-visible:outline-gold">
                  {item.name}
                </Link>
              ) : (
                <span className="font-bold text-espresso">{item.name}</span>
              )}
              <p className="text-ink-soft tabular-nums">
                {[item.code, item.finish, `${item.quantity} × ${item.unitCents === null ? "price on request" : formatCents(item.unitCents)}`].filter(Boolean).join(", ")}
              </p>
            </div>
            <span className="text-right font-semibold text-espresso tabular-nums">
              {item.unitCents === null ? "On request" : formatCents(item.unitCents * item.quantity)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
