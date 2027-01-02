import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import { Suspense } from "react";
import CheckoutForm from "@/components/shop/CheckoutForm";
import ShopPage, { ListSkeleton } from "@/components/shop/ShopPage";
import { listAddresses } from "@/lib/server/addresses";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <ShopPage title="Checkout" crumbs={[{ label: "Shopping Cart", href: "/cart" }, { label: "Checkout" }]}>
      <Suspense fallback={<ListSkeleton />}>
        <Content />
      </Suspense>
    </ShopPage>
  );
}

async function Content() {
  const user = await requireUser("/checkout");
  return (
    <CheckoutForm
      addresses={await listAddresses(user.id)}
      customer={{ firstName: user.firstName, lastName: user.lastName, email: user.email, phone: user.phone }}
      attempt={randomUUID()}
    />
  );
}
