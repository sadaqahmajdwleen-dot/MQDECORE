import Link from "next/link";
import AddToCartButton from "@/components/shop/AddToCartButton";
import FavoriteButton from "@/components/shop/FavoriteButton";
import { getCategory, type Product } from "@/lib/catalog";
import { resolveFinish } from "@/lib/shop/pricing";
import ProductMedia from "./ProductMedia";

/** Sheets and tiles are patterns, so their cards show the surface edge to edge. */
const SURFACES = new Set(["decorative-sheets", "acrylic-mirror-sheets", "ceiling-tiles"]);

type CatalogProductCardProps = {
  product: Product;
  imageSizes?: string;
  headingLevel?: "h2" | "h3";
  /** Shows the “Request a Quote” button under “View Details”. */
  showQuote?: boolean;
};

/**
 * Product card shared by the catalog, New Arrivals, related products, the
 * Catalog page and solution pages: photo, item code, exact product name,
 * category, confirmed price (if any), a favorite heart, then “Add to Cart”,
 * “View Details” and (optionally) “Request a Quote”.
 */
export default function CatalogProductCard({
  product,
  imageSizes = "(min-width: 1280px) 280px, (min-width: 768px) 30vw, 48vw",
  headingLevel: Heading = "h3",
  showQuote = false,
}: CatalogProductCardProps) {
  const cover = product.gallery[0];
  const category = getCategory(product.category);
  const isPhoto = Boolean(cover?.image);
  const href = `/products/${product.slug}`;
  const fullName = `${product.name}${product.code ? ` (${product.code})` : ""}`;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg bg-white shadow-[0_14px_34px_-24px_rgba(21,19,17,0.55)] ring-1 ring-[#e7dfd0] transition-[box-shadow,transform] duration-500 ease-out hover:-translate-y-1 hover:shadow-[0_26px_50px_-28px_rgba(21,19,17,0.6)] hover:ring-gold/60 motion-reduce:hover:translate-y-0">
      <Link href={href} tabIndex={-1} aria-hidden="true" className={`relative block aspect-square overflow-hidden ${isPhoto ? "bg-white" : "bg-neutral-200"}`}>
        <span className="zoom-media absolute inset-0">{cover && <ProductMedia view={cover} sizes={imageSizes} alt="" fit={SURFACES.has(product.category) ? "cover" : "contain"} />}</span>
      </Link>
      <FavoriteButton slug={product.slug} name={fullName} className="absolute top-2 right-2" />

      <div className="flex flex-1 flex-col border-t border-[#efe8da] px-3 pt-3 pb-3 sm:px-3.5 sm:pt-3.5 sm:pb-3.5">
        {product.code && (
          <p className="text-[11px] font-medium tracking-[0.08em] text-gold-dark tabular-nums">
            <span className="sr-only">Item code </span>
            {product.code}
          </p>
        )}
        <Heading className="mt-1 font-display text-[14px] leading-snug font-semibold text-espresso sm:text-[15px]">
          <Link href={href} className="hover:text-gold-dark focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
            {product.name}
          </Link>
        </Heading>
        {category && <p className="mt-0.5 truncate text-[11.5px] text-ink-soft">{category.name}</p>}
        <p className={`mt-1.5 ${product.price ? "text-[14px] font-semibold text-espresso tabular-nums" : "text-[12.5px] text-ink-soft"}`}>
          {product.price ?? "Price on request"}
        </p>

        <div className="mt-auto grid gap-1.5 pt-3">
          <AddToCartButton
            slug={product.slug}
            name={product.name}
            code={product.code}
            finish={resolveFinish(product)}
            className="h-10 rounded-md text-[12.5px]"
          />
          <Link
            href={href}
            aria-label={`View details: ${fullName}`}
            className="flex h-9 items-center justify-center rounded-md bg-espresso text-[12px] font-semibold text-white transition-colors duration-300 hover:bg-walnut focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            View Details
          </Link>
          {showQuote && (
            <Link
              href={`/contact?product=${product.slug}#contact-form`}
              aria-label={`Request a quote for ${fullName}`}
              className="flex h-9 items-center justify-center rounded-md border border-gold text-[12px] font-semibold text-gold-dark transition-colors duration-300 hover:bg-gold hover:text-on-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              Request a Quote
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
