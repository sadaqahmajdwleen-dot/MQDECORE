import type { Metadata } from "next";
import Link from "next/link";
import AccountPage, { panelClass } from "@/components/account/AccountPage";
import { formatDate, KindBadge, OrderProgress } from "@/components/account/OrderParts";
import { EmptyState } from "@/components/shop/ShopPage";
import ButtonLink from "@/components/ui/Button";
import { DeliveryIcon } from "@/components/ui/Icons";
import { listEvents, listOrders } from "@/lib/server/orders";
import { requireUser } from "@/lib/server/session";
import { isOpenOrder } from "@/lib/shop/order-status.mjs";

export const metadata: Metadata = { title: "Order Tracking" };

export default function TrackingPage() {
  return (
    <AccountPage title="Order Tracking" intro="Orders that are still on their way to you or waiting for pickup.">
      <Content />
    </AccountPage>
  );
}

async function Content() {
  const user = await requireUser("/account/tracking");
  const open = (await listOrders(user.id)).filter((order) => isOpenOrder(order));
  if (open.length === 0) {
    return (
      <EmptyState icon={<DeliveryIcon className="size-9" />} title="Nothing on its way" text="You have no open orders at the moment.">
        <ButtonLink href="/account/orders" size="lg">
          View All Orders
        </ButtonLink>
      </EmptyState>
    );
  }
  const events = await Promise.all(open.map((order) => listEvents(order.id)));
  return (
    <ul className="grid items-start gap-5 xl:grid-cols-2">
      {open.map((order, index) => (
        <li key={order.id} className={panelClass}>
          <h2 className="font-display text-xl font-semibold text-espresso tabular-nums">
            <Link href={`/account/orders/${order.number}`} className="rounded-sm hover:text-gold-dark focus-visible:outline-2 focus-visible:outline-gold">
              {order.number}
            </Link>
          </h2>
          <p className="mb-2 text-[15px] text-ink-soft">
            Placed on {formatDate(order.createdAt)}, {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
          </p>
          <p className="mb-6">
            <KindBadge order={order} />
          </p>
          <OrderProgress order={order} events={events[index]} />
        </li>
      ))}
    </ul>
  );
}
