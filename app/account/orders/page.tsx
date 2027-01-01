import type { Metadata } from "next";
import AccountPage from "@/components/account/AccountPage";
import { OrderList } from "@/components/account/OrderParts";
import { EmptyState } from "@/components/shop/ShopPage";
import ButtonLink from "@/components/ui/Button";
import { BoxIcon } from "@/components/ui/Icons";
import { listOrders } from "@/lib/server/orders";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "My Orders" };

export default function OrdersPage() {
  return (
    <AccountPage title="My Orders">
      <Content />
    </AccountPage>
  );
}

async function Content() {
  const user = await requireUser("/account/orders");
  const orders = await listOrders(user.id);
  if (orders.length > 0) return <OrderList orders={orders} />;
  return (
    <EmptyState icon={<BoxIcon className="size-9" />} title="No orders yet" text="Once you place an order, you can follow it here.">
      <ButtonLink href="/products/all" size="lg">
        Browse All Products
      </ButtonLink>
    </EmptyState>
  );
}
