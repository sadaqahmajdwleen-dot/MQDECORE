"use client";

import Link from "next/link";
import CatalogProductCard from "@/components/products/CatalogProductCard";
import { buttonClasses } from "@/components/ui/Button";
import { HeartIcon, TrashIcon } from "@/components/ui/Icons";
import { getProduct } from "@/lib/catalog";
import { EmptyState, ListSkeleton } from "./ShopPage";
import { toggleFavorite, useShop } from "./store";

export default function FavoritesView() {
  const ready = useShop((state) => state.ready);
  const favorites = useShop((state) => state.favorites);
  const user = useShop((state) => state.user);
  const products = favorites.map(getProduct).filter((product) => product !== undefined);

  if (!ready) return <ListSkeleton />;
  if (products.length === 0) {
    return (
      <EmptyState icon={<HeartIcon className="size-9" />} title="No favorites yet" text="Tap the heart on any product to keep it here while you decide.">
        <Link href="/products/all" className={buttonClasses("primary", "lg")}>
          Browse All Products
        </Link>
      </EmptyState>
    );
  }

  return (
    <>
      <p className="mb-5 text-base leading-7 text-ink-soft">
        {products.length} {products.length === 1 ? "product" : "products"}.{" "}
        {!user && (
          <>
            Saved on this device.{" "}
            <Link href="/login?next=%2Ffavorites" className="font-bold text-gold-dark underline underline-offset-4 hover:text-espresso">
              Log in
            </Link>{" "}
            to keep them in your account.
          </>
        )}
      </p>
      <ul aria-label="Favorite products" className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4">
        {products.map((product) => (
          <li key={product.slug} className="flex flex-col">
            <div className="flex-1">
              <CatalogProductCard product={product} headingLevel="h2" />
            </div>
            <button
              type="button"
              aria-label={`Remove from favorites: ${product.name}${product.code ? ` (${product.code})` : ""}`}
              onClick={() => toggleFavorite(product.slug)}
              className="mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-sm text-sm text-ink-soft transition-colors hover:text-red-700 focus-visible:outline-2 focus-visible:outline-gold"
            >
              <TrashIcon className="size-4" />
              Remove
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
