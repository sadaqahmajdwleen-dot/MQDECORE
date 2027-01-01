import type { Metadata } from "next";
import Link from "next/link";
import AccountPage, { panelClass } from "@/components/account/AccountPage";
import { OrderList } from "@/components/account/OrderParts";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { listAddresses } from "@/lib/server/addresses";
import { listOrders } from "@/lib/server/orders";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "My Profile" };

const linkClass =
  "group inline-flex min-h-11 items-center gap-2 rounded-sm text-[15px] font-bold text-gold-dark hover:text-espresso focus-visible:outline-2 focus-visible:outline-gold";

export default function ProfilePage() {
  return (
    <AccountPage title="My Profile">
      <Content />
    </AccountPage>
  );
}

async function Content() {
  const user = await requireUser("/account");
  const [orders, addresses] = await Promise.all([listOrders(user.id), listAddresses(user.id)]);
  const address = addresses[0];
  const arrow = <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} />;

  return (
    <div className="space-y-10">
      <div className="grid gap-5 md:grid-cols-2">
        <section aria-labelledby="details-title" className={panelClass}>
          <h2 id="details-title" className="font-display text-2xl font-semibold text-espresso">
            {user.firstName} {user.lastName}
          </h2>
          <p className="mt-3 text-base leading-7 break-words text-ink">
            {user.email}
            <br />
            {user.phone}
          </p>
          <Link href="/account/profile" className={`mt-3 ${linkClass}`}>
            Edit personal information {arrow}
          </Link>
        </section>
        <section aria-labelledby="address-title" className={panelClass}>
          <h2 id="address-title" className="font-display text-2xl font-semibold text-espresso">
            Delivery address
          </h2>
          <p className="mt-3 text-base leading-7 text-ink">
            {address
              ? [address.fullName, address.line1, address.line2, address.city, address.region, address.postalCode, address.country].filter(Boolean).join(", ")
              : "You have not saved an address yet."}
          </p>
          <Link href="/account/addresses" className={`mt-3 ${linkClass}`}>
            {address ? "Manage addresses" : "Add an address"} {arrow}
          </Link>
        </section>
      </div>

      <section aria-labelledby="recent-title">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4">
          <h2 id="recent-title" className="font-display text-2xl font-semibold text-espresso">
            Recent orders
          </h2>
          {orders.length > 3 && (
            <Link href="/account/orders" className={linkClass}>
              View all orders {arrow}
            </Link>
          )}
        </div>
        {orders.length > 0 ? (
          <OrderList orders={orders.slice(0, 3)} />
        ) : (
          <div className={panelClass}>
            <p className="text-base leading-7 text-ink">You have not placed an order yet.</p>
            <Link href="/products/all" className={`mt-2 ${linkClass}`}>
              Browse all products {arrow}
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
