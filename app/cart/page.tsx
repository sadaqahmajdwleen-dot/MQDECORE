import type { Metadata } from "next";
import CartView from "@/components/shop/CartView";
import ShopPage from "@/components/shop/ShopPage";

export const metadata: Metadata = { title: "Shopping Cart", robots: { index: false } };

export default function CartPage() {
  return (
    <ShopPage title="Shopping Cart" crumbs={[{ label: "Shopping Cart" }]}>
      <CartView />
    </ShopPage>
  );
}
