import Link from "next/link";
import ProductMedia from "@/components/products/ProductMedia";
import AddToCartButton from "@/components/shop/AddToCartButton";
import FavoriteButton from "@/components/shop/FavoriteButton";
import { getCategory, type Product } from "@/lib/catalog";
import { resolveFinish } from "@/lib/shop/pricing";

/** Sheets and tiles are patterns, so their cards show the surface edge to edge. */
export const SURFACES = new Set(["decorative-sheets", "acrylic-mirror-sheets", "ceiling-tiles", "pvc-marble-sheets"]);

export type CardLayout = "grid" | "list";

/** Product card of the product browser: photo, badge, heart, name, price and Add to Cart. */
export default function ShopProductCard({ product, layout = "grid" }: { product: Product; layout?: CardLayout }) {
  const cover = product.gallery[0];
  const category = getCategory(product.category);
  const href = `/products/${product.slug}`;
  const fullName = `${product.name}${product.code ? ` (${product.code})` : ""}`;
  const badge = product.isBestSeller ? "Best Seller" : product.isNewArrival ? "New" : null;
  const [amount, unit] = product.price?.split(/\s*\/\s*/) ?? [];
  const list = layout === "list";

  return (
    <article
      className={`group @container relative flex h-full overflow-hidden rounded-xl bg-[#fffdf8] shadow-[0_14px_30px_-22px_rgba(59,40,27,0.6)] ring-1 ring-[#eadfca] transition-[box-shadow] duration-300 hover:shadow-[0_22px_40px_-22px_rgba(59,40,27,0.65)] hover:ring-gold/70 ${list ? "flex-row" : "flex-col"}`}
    >
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className={`relative block shrink-0 overflow-hidden bg-white ${list ? "w-[38%] max-w-[240px]" : "aspect-square sm:aspect-[3/2]"}`}
      >
        {cover && (
          <span className="zoom-media absolute inset-0">
            <ProductMedia
              view={cover}
              sizes={list ? "240px" : "(min-width: 1280px) 320px, (min-width: 768px) 32vw, 48vw"}
              alt=""
              fit={SURFACES.has(product.category) ? "cover" : "contain"}
            />
          </span>
        )}
      </Link>
      {badge && (
        <span className="absolute top-2.5 left-2.5 rounded-full bg-[#f6cf86] px-3 py-1 text-[13px] leading-5 font-bold text-ink">{badge}</span>
      )}
      <FavoriteButton slug={product.slug} name={fullName} className="absolute top-2.5 right-2.5" />

      <div className={`flex min-w-0 flex-1 flex-col px-3 pt-3 pb-3 sm:px-4 sm:pb-4 ${list ? "pr-14 sm:py-5 sm:pr-16" : ""}`}>
        <h3 className="text-[15px] leading-snug font-bold text-ink sm:text-base">
          <Link
            href={href}
            className="rounded-sm transition-colors hover:text-gold-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-dark"
          >
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 truncate text-[13px] text-ink-soft">{[product.code, category?.name].filter(Boolean).join("  |  ")}</p>
        {list && <p className="mt-2 line-clamp-2 text-[15px] leading-6 text-ink-soft max-sm:hidden">{product.shortDescription}</p>}

        <div className="mt-auto flex flex-col gap-2.5 pt-3 @[270px]:flex-row @[270px]:items-center @[270px]:justify-between">
          {amount ? (
            <p className="text-[1.3rem] leading-tight font-bold text-navy tabular-nums">
              {amount}
              {unit && <span className="text-[13px] font-normal text-ink-soft"> / {unit}</span>}
            </p>
          ) : (
            <p className="text-[14px] leading-tight font-bold text-navy">Price on request</p>
          )}
          <AddToCartButton
            slug={product.slug}
            name={product.name}
            code={product.code}
            finish={resolveFinish(product)}
            className="h-11 shrink-0 rounded-full bg-[#f6d599]! px-4 text-[14px] whitespace-nowrap hover:bg-gold! sm:h-10"
          />
        </div>
      </div>
    </article>
  );
}
