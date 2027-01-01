import type { Metadata } from "next";
import FavoritesView from "@/components/shop/FavoritesView";
import ShopPage from "@/components/shop/ShopPage";

export const metadata: Metadata = { title: "My Favorites", robots: { index: false } };

export default function FavoritesPage() {
  return (
    <ShopPage title="My Favorites" crumbs={[{ label: "My Favorites" }]}>
      <FavoritesView />
    </ShopPage>
  );
}
